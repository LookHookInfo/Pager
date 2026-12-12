import { NextResponse } from "next/server";
import { chatAnyModel } from "@/lib/anymodel";
import { ANYMODEL_VISION_FALLBACK_MODEL } from "@/lib/ai-models";
import { extractJson } from "@/lib/utils";

export const maxDuration = 60;

const DNA_PROMPT = `Analyze this mascot image and return JSON with exactly two fields:
"personality": 2-3 sentences covering both WHO the character is (temperament, values, worldview, analytical style) and HOW they speak (vocabulary, sentence rhythm, catchphrases, slang).
"visual": Compact 300-500 character description of the CHARACTER ONLY for AI image generation. Cover silhouette/proportions, species, colors, facial features, materials and clothing. Do NOT describe any environment, background or scene — the atmosphere is chosen separately.`;

/** Fetch image from URL and convert to a base64 data URL that AnyModel's
 *  upstream providers can process (they can't reach IPFS gateways directly). */
async function toDataUrl(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Image fetch failed (${res.status})`);
  const ct = res.headers.get("content-type") || "image/png";
  const buf = Buffer.from(await res.arrayBuffer());
  return `data:${ct};base64,${buf.toString("base64")}`;
}

export async function POST(req: Request) {
  try {
    const { imageUrl, userAddress } = await req.json();
    if (!imageUrl || !userAddress) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    try {
      const dataUrl = await toDataUrl(imageUrl);

      const result = extractJson(await chatAnyModel({
        model: ANYMODEL_VISION_FALLBACK_MODEL(),
        messages: [{
          role: "user",
          content: [
            { type: "text", text: DNA_PROMPT },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        }],
        maxTokens: 2000,
        timeoutMs: 40000,
      }));
      const personality = result.personality || "Mysterious entity.";
      return NextResponse.json({
        personality,
        voice: personality,
        visual: result.visual || "Default character look.",
      });
    } catch (e) {
      console.error("❌ [DNA Scan] AnyModel failed:", (e as Error).message);
      return NextResponse.json({ error: "All AI providers failed" }, { status: 502 });
    }
  } catch (error: any) {
    console.error("❌ [DNA Scan] Critical:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
