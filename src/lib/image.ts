import sharp from "sharp";
import { ANYMODEL_IMAGE_MODEL, ANYMODEL_IMAGE_FALLBACK_MODEL, ANYMODEL_IMAGE_FALLBACK2_MODEL, ANYMODEL_IMAGE_CANDIDATES } from "@/lib/ai-models";
import { aiLog, aiWarn } from "@/lib/ai-log";
import { prewarmIpfs, ipfsGatewayVariants } from "@/lib/ipfs";
import { uploadBannerToStorage } from "@/lib/storage";

const PINATA_TIMEOUT = 12000;

// Upper bound for a single AnyModel image request. A healthy engine renders in
// ~8-22s, so 40s is enough without letting one hung model eat the whole chain.
const ANYMODEL_IMAGE_TIMEOUT_MS = 40000;
const ANYMODEL_BANNER_DEADLINE_MS = 115000;
let lastWorkingModel: string | null = null;

const BANNER_MODERATED_TERMS: Array<[RegExp, string]> = [
  // Trademarked / real-world characters.
  [/pepe\s+the\s+frog/gi, "a cheerful green frog"],
  [/\bpepe\b/gi, "the green frog"],
  // Image-model moderation is word-sensitive; these phrases have tripped
  // content filters in live tests (Vera's DNA, Anime v1). Each swap keeps the
  // visual meaning.
  [/\bfists?\b/gi, "hands"],
  [/\bresistance\b/gi, "determination"],
  [/\bstrikes?\b/gi, "moves"],
  [/\bblades?\b/gi, "edges"],
  [/\bimpact\b/gi, "energy"],
  [/\bthrust\b/gi, "raised"],
  [/\bweapons?\b/gi, "gadgets"],
  [/\bskull\b/gi, "emblem"],
  [/\bblood\b/gi, "glow"],
  [/\bsmoke\b/gi, "glow"],
  [/\bcigarettes?\b/gi, "pens"],
];

export function sanitizeBannerPrompt(prompt: string): string {
  let out = prompt;
  for (const [re, replacement] of BANNER_MODERATED_TERMS) {
    out = out.replace(re, replacement);
  }
  return out;
}

async function tryPinataWithBuffer(
  compressed: Buffer,
  authType: "jwt" | "apikey",
  jwt?: string,
  apiKey?: string,
  apiSecret?: string,
): Promise<string | null> {
  const formData = new FormData();
  formData.append("file", new Blob([new Uint8Array(compressed)], { type: "image/webp" }), `banner-${Date.now()}.webp`);
  formData.append("pinataMetadata", JSON.stringify({ name: `pager-${Date.now()}`, keyvalues: { project: "Pager", format: "webp" } }));
  formData.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));

  const headers: Record<string, string> = {};
  if (authType === "jwt" && jwt) {
    headers["Authorization"] = `Bearer ${jwt}`;
  } else if (authType === "apikey" && apiKey && apiSecret) {
    headers["pinata_api_key"] = apiKey;
    headers["pinata_secret_api_key"] = apiSecret;
  } else {
    return null;
  }

  let attempts = 0;
  const maxAttempts = 3;
  const baseDelay = 2000;

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers,
        body: formData,
        signal: AbortSignal.timeout(PINATA_TIMEOUT),
      });

      if (!res.ok) {
        const err = await res.text().catch(() => "unknown");
        if (res.status === 403 && err.includes("Account blocked due to plan usage limit")) {
          if (attempts < maxAttempts) {
            const delay = baseDelay * attempts;
            aiWarn("pinata", `plan limit hit, retry #${attempts} after ${delay}ms`);
            await new Promise((r) => setTimeout(r, delay));
            continue;
          }
          aiWarn("pinata", "plan usage limit exceeded after all retries");
          return null;
        }
        const hint = res.status === 403 && err.includes("NO_SCOPES_FOUND")
          ? " — Pinata key is missing the pinFileToIPFS scope (recreate the key with Pinning scopes)"
          : "";
        console.error(`Pinata ${authType} failed: ${res.status} — ${err.slice(0, 200)}${hint}`);
        return null;
      }

      const data = await res.json();
      const gateway = process.env.NEXT_PUBLIC_PINATA_GATEWAY || "https://gateway.pinata.cloud/ipfs/";
      return `${gateway.replace(/\/+$/, "")}/${data.IpfsHash}`;
    } catch (e: any) {
      if (attempts < maxAttempts) {
        const delay = baseDelay * attempts;
        aiWarn("pinata", `network error, retry #${attempts} after ${delay}ms`);
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      console.error(`Pinata ${authType} fetch error after ${attempts} attempts: ${e.message}`);
      return null;
    }
  }
  return null;
}

async function pinBufferToPinata(compressed: Buffer): Promise<string | null> {
  const pinataJwt = process.env.PINATA_JWT?.trim().replace(/^["'\s]+|["'\s]+$/g, "");
  const pinataApiKey = process.env.PINATA_API_KEY?.trim();
  const pinataApiSecret = process.env.PINATA_API_SECRET?.trim();

  // Try JWT first (1 attempt), then API key (1 attempt)
  if (pinataJwt) {
    const url = await tryPinataWithBuffer(compressed, "jwt", pinataJwt);
    if (url) return url;
  }

  if (pinataApiKey && pinataApiSecret) {
    const url = await tryPinataWithBuffer(compressed, "apikey", undefined, pinataApiKey, pinataApiSecret);
    if (url) return url;
  }

  return null;
}

/** Fetch a remote image and return it as a base64 data URL (AnyModel reference format). */
async function imageToDataUrl(url: string): Promise<string | null> {
  // Public gateways go down and rate-limit independently (a single blocked
  // gateway used to cost the whole mascot reference), so every gateway variant
  // is tried in turn before giving up.
  const variants = ipfsGatewayVariants(url);
  if (variants.length === 0) return null;

  for (const variant of variants) {
    try {
      const res = await fetch(variant, {
        // The gateways are slow — 10s used to lose the reference on
        // half the requests. 25s covers connect + body for a typical mascot.
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) continue;
      const mime = res.headers.get("content-type")?.split(";")[0]?.trim() || "image/png";
      return `data:${mime};base64,${buf.toString("base64")}`;
    } catch (e: any) {
      console.warn(`imageToDataUrl ${variant.split("/")[2]}:`, e.message);
    }
  }
  console.warn("imageToDataUrl: no gateway served the reference image");
  return null;
}

export interface AnyModelImageOptions {
  model?: string;
  size?: string;
  quality?: string;
  inputImage?: string;
}

// Sizes reported by ag/gemini-3.1-flash-image in the AnyModel catalog, plus
// 1280x720 which is proven to work against the live gateway. Anything else is
// clamped to the default to avoid a 400 from the image endpoint.
const ANYMODEL_IMAGE_SIZES = new Set([
  "1280x720",
  "256x256",
  "512x512",
  "1024x1024",
  "1024x1536",
  "1536x1024",
  "1024x1792",
  "1792x1024",
]);
const DEFAULT_ANYMODEL_IMAGE_SIZE = "1792x1024";

/**
 * One raw AnyModel image request returning the raw image buffer (pre-compress,
 * pre-pin), or null when the model returns no usable image. Does not swallow
 * HTTP errors — callers decide how to react.
 */
async function rawAnyModelImage(
  target: string,
  prompt: string,
  opts: {
    apiKey: string;
    size: string;
    timeoutMs: number;
    inputImage?: string;
    quality?: string;
    maxAttempts?: number;
  },
): Promise<Buffer | null> {
  const body: Record<string, unknown> = {
    prompt,
    n: 1,
    quality: opts.quality || "medium",
    output_format: "png",
    response_format: "b64_json",
    model: target,
    size: opts.size,
  };
  if (opts.inputImage) {
    const dataUrl = opts.inputImage.startsWith("data:")
      ? opts.inputImage
      : await imageToDataUrl(opts.inputImage);
    if (dataUrl) body.image = dataUrl;
  }

  const maxAttempts = opts.maxAttempts ?? 2;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const res = await fetch("https://anymodel.org/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${opts.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(opts.timeoutMs),
    });

    if (!res.ok) {
      const err = await res.text().catch(() => "unknown");
      const retryable = [408, 409, 425, 429, 500, 502, 503, 504].includes(res.status);
      if (retryable && attempt < maxAttempts - 1) {
        const waitMs = Math.min(5000, (attempt + 1) * 1500);
        aiWarn("image.raw", `${target} HTTP ${res.status}, retrying in ${Math.round(waitMs / 1000)}s`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      const hint =
        res.status === 402
          ? " — AnyModel balance empty (top up in cabinet)"
          : res.status === 401
            ? " — AnyModel key invalid/revoked"
              : res.status === 404 || res.status === 406
                ? " — image model not found/unsupported"
                : "";
      aiWarn("image.raw", `${target} HTTP ${res.status}: ${err.slice(0, 220)}${hint}`);
      const e = new Error(`AnyModel image error (${res.status})`) as Error & { status?: number };
      e.status = res.status;
      throw e;
    }

    const data = await res.json();
    const item = data?.data?.[0];
    if (item?.b64_json) {
      return Buffer.from(item.b64_json, "base64");
    }
    if (item?.url) {
      const imgRes = await fetch(item.url, { signal: AbortSignal.timeout(10000) });
      if (imgRes.ok) return Buffer.from(await imgRes.arrayBuffer());
    }
    aiLog("image.raw", `${target} returned no image data`);
    return null;
  }

  return null;
}

async function prepareReferenceImage(dataUrl: string): Promise<string> {
  try {
    const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
    const webp = await sharp(Buffer.from(base64, "base64"))
      .resize(512, 512, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    return `data:image/webp;base64,${webp.toString("base64")}`;
  } catch {
    return dataUrl;
  }
}

/**
 * Render-first chain across different provider families. Each render reports its
 * real HTTP status to the UI; transient 429/5xx models get one second pass after
 * a cooldown, while 404/401/402/406 are skipped immediately. The last working
 * model is tried first on subsequent calls.
 *
 * @param prompt        the sanitized visual prompt
 * @param options       size/quality/inputImage (mascot I2I reference)
 * @param candidates    ordered model list to try (defaults to the full chain)
 * @param onProgress    optional callback to observe pipeline phase changes
 * @param onProbe       optional per-model verdict (model + ok + HTTP status)
 */
export async function generateReliableBanner(
  prompt: string,
  options: AnyModelImageOptions = {},
  candidates?: string[],
  onProgress?: (phase: "probing" | "rendering" | "pinning" | "done", model?: string) => void,
  onProbe?: (result: { model: string; ok: boolean; status?: number }) => void,
): Promise<{ url: string; model: string } | null> {
  const apiKey = process.env.ANYMODEL_API_KEY?.trim();
  if (!apiKey) return null;

  const baseChain = (candidates && candidates.length ? candidates : ANYMODEL_IMAGE_CANDIDATES()).filter(Boolean);
  if (baseChain.length === 0) {
    aiWarn("banner", "no image models configured");
    return null;
  }
  const chain = lastWorkingModel
    ? [lastWorkingModel, ...baseChain.filter((m) => m !== lastWorkingModel)]
    : baseChain;

  const requestedSize = options.size || process.env.ANYMODEL_IMAGE_SIZE?.trim() || DEFAULT_ANYMODEL_IMAGE_SIZE;
  const size = ANYMODEL_IMAGE_SIZES.has(requestedSize) ? requestedSize : DEFAULT_ANYMODEL_IMAGE_SIZE;

  const inputImage = options.inputImage;
  let dataUrl: string | undefined;
  if (inputImage) {
    const raw = inputImage.startsWith("data:") ? inputImage : (await imageToDataUrl(inputImage)) || undefined;
    dataUrl = raw ? await prepareReferenceImage(raw) : undefined;
  }

  const started = Date.now();
  const remaining = () => ANYMODEL_BANNER_DEADLINE_MS - (Date.now() - started);
  const transientFailures: string[] = [];
  const reported = new Set<string>();

  for (let pass = 0; pass < 2; pass++) {
    const list = pass === 0 ? chain : transientFailures;
    if (list.length === 0) continue;
    if (pass === 1) {
      if (remaining() < 10000) break;
      await new Promise((r) => setTimeout(r, 2000));
    }

    for (const model of list) {
      if (remaining() < 10000) break;
      const start = Date.now();
      onProgress?.("rendering", model);
      try {
        const buffer = await rawAnyModelImage(model, prompt, {
          apiKey,
          size,
          timeoutMs: Math.min(ANYMODEL_IMAGE_TIMEOUT_MS, Math.max(5000, remaining())),
          inputImage: dataUrl,
          quality: options.quality,
          maxAttempts: 1,
        });
        if (!buffer) {
          aiWarn("banner", `${model} returned no image`);
          if (!reported.has(model)) {
            onProbe?.({ model, ok: false });
            reported.add(model);
          }
          continue;
        }
        onProbe?.({ model, ok: true });
        onProgress?.("pinning");
        const compressed = await sharp(buffer).webp({ quality: 85, effort: 4 }).toBuffer();
        const pinned = (await pinBufferToPinata(compressed)) || (await uploadBannerToStorage(compressed, "image/webp"));
        if (!pinned) {
          aiWarn("banner", `${model} rendered but pin AND storage fallback failed`);
          continue;
        }
        await prewarmIpfs(pinned);
        lastWorkingModel = model;
        aiLog("banner", `${model} OK in ${Date.now() - start}ms size ${size}`);
        onProgress?.("done", model);
        return { url: pinned, model };
      } catch (e: any) {
        const status = e?.status;
        aiWarn("banner", `${model} render failed${status ? ` (${status})` : ""}: ${e.message}`);
        if (!reported.has(model)) {
          onProbe?.({ model, ok: false, status });
          reported.add(model);
        }
        if (status === 401 || status === 402 || status === 404 || status === 406) continue;
        if (pass === 0) transientFailures.push(model);
      }
    }
  }

  aiWarn("banner", "all engines failed - no banner rendered");
  return null;
}

/**
 * @deprecated kept as a plain cascade for direct/fallback callers; prefer
 * generateReliableBanner. Primary banner engine: AnyModel
 * (https://anymodel.org/v1). Returns the rendered+bound URL + model, or null.
 */
export async function generateAnyModelImage(
  prompt: string,
  options: AnyModelImageOptions = {},
): Promise<{ url: string; model: string } | null> {
  return generateReliableBanner(prompt, options, options.model ? [options.model] : undefined);
}


const SVG_PALETTES: [string, string][] = [
  ["#0f0c29", "#7b2ff7"],
  ["#0d0221", "#00f0ff"],
  ["#1a0033", "#ff2975"],
  ["#100c08", "#c98a4b"],
  ["#0b1d3a", "#2dd4bf"],
  ["#3a0b0b", "#fbbf24"],
  ["#1a0e00", "#ff6b00"],
  ["#f5efe0", "#d4a95c"],
  ["#3a5a2f", "#8fbf5f"],
  ["#e8d8c8", "#b06a4a"],
];

const ATMOSPHERE_PALETTE_INDEX: Record<string, number> = {
  "Surrealism": 0, surrealism: 0,
  "Pixel Art": 1, pixel_art: 1,
  "Brick Style": 3, brick: 3,
  "Anime Style": 4, anime: 4,
  "Graffiti": 2, graffiti: 2,
  "Comics": 5, comics: 5,
  "GTA Style": 6, gta: 6,
  "Origami": 7, origami: 7,
  "Minecraft": 8, minecraft: 8,
  "Yarn Style": 9, yarn: 9,
  "Custom Atmosphere": 0, custom: 0,
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapTitle(text: string, maxChars: number): string[] {
  const words = text.split(" ").filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines.slice(0, 4) : ["Pager"];
}

/**
 * Deterministic last-resort banner: renders title + atmosphere palette to an
 * SVG, rasterizes with sharp, pins to Pinata, falls back to a base64 data URL.
 * Minimalist — just a gradient by atmosphere and the article title, no branding.
 * Never depends on external APIs, so it cannot fail to produce an image.
 */
export async function generateSvgBanner(
  title: string,
  atmosphere: string = "Surrealism",
): Promise<string> {
  const cleanTitle =
    (title || "Pager")
      .replace(/<[^>]*>/g, "")
      .replace(/&(nbsp|amp|quot|#39);/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140) || "Pager";

  const normalizedAtmosphere = atmosphere.trim() || "Surrealism";
  const paletteIndex = ATMOSPHERE_PALETTE_INDEX[normalizedAtmosphere] ?? (
    [...normalizedAtmosphere].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % SVG_PALETTES.length
  );
  const [c1, c2] = SVG_PALETTES[paletteIndex] || SVG_PALETTES[0];

  const fontSize = cleanTitle.length > 80 ? 52 : cleanTitle.length > 40 ? 64 : 78;
  const maxChars = Math.floor(1120 / (fontSize * 0.58));
  const lines = wrapTitle(cleanTitle, maxChars);
  const lineHeight = Math.round(fontSize * 1.25);
  const textY = 384 - ((lines.length - 1) * lineHeight) / 2;

  const titleLines = lines.map((line, i) =>
    `<text x="672" y="${textY + i * lineHeight}" text-anchor="middle" font-size="${fontSize}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="bold" fill="#ffffff">${escapeXml(line)}</text>`
  ).join("\n");

  const svg = `<svg width="1344" height="768" viewBox="0 0 1344 768" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="1344" height="768" fill="url(#bg)"/>
  ${titleLines}
</svg>`;

  try {
    const webp = await sharp(Buffer.from(svg), { density: 150 })
      .webp({ quality: 85, effort: 3 })
      .toBuffer();

    const pinned = (await pinBufferToPinata(webp)) || (await uploadBannerToStorage(webp, "image/webp", "placeholder"));
    if (pinned) {
      await prewarmIpfs(pinned);
      return pinned;
    }

    return `data:image/webp;base64,${webp.toString("base64")}`;
  } catch (e: any) {
    console.error("generateSvgBanner error:", e.message);
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  }
}
