/**
 * Project context enrichment for Token Intel.
 *
 * DexScreener gives us price/market data and a website/socials, but no written
 * description of *what the token is*. CoinGecko's contract endpoint fills that
 * gap with categories (e.g. "Meme, Cat-Themed, Base Native") and — when the
 * project provides it — a description. We cache results in-memory per token so
 * the free, rate-limited endpoint (429-prone) is hit at most once per TTL.
 *
 * Everything is best-effort: on any failure we fall back to the hints already
 * provided by the caller (DexScreener name/symbol/website/socials) and return
 * an empty-but-valid context so generation never blocks.
 */
import { aiLog } from "@/lib/ai-log";

export interface TokenContext {
  source: "coingecko" | "none";
  description: string | null;
  categories: string[];
  website: string | null;
  socials: { type: string; url: string }[];
  name: string | null;
  symbol: string | null;
}

interface ContextHints {
  website?: string;
  socials?: { type: string; url: string }[];
  name?: string;
  symbol?: string;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const COINGECKO_TIMEOUT_MS = 8000;

const cache = new Map<string, { value: TokenContext; ts: number }>();

function cleanDescription(html: string): string {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function socialsFromCoinGecko(data: any): { type: string; url: string }[] {
  const out: { type: string; url: string }[] = [];
  const twitter = data?.links?.twitter_screen_name;
  if (twitter) out.push({ type: "twitter", url: `https://x.com/${twitter}` });
  const telegram = data?.links?.telegram_channel_identifier;
  if (telegram) out.push({ type: "telegram", url: `https://t.me/${telegram}` });
  const chat = data?.links?.chat_url;
  if (Array.isArray(chat)) {
    for (const url of chat.slice(0, 2)) {
      if (typeof url === "string" && url) out.push({ type: "chat", url });
    }
  }
  return out;
}

export async function getTokenContext(
  address: string,
  hints: ContextHints = {},
): Promise<TokenContext> {
  const key = address.toLowerCase();
  const cached = cache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.value;

  const fallback: TokenContext = {
    source: "none",
    description: null,
    categories: [],
    website: hints.website || null,
    socials: hints.socials || [],
    name: hints.name || null,
    symbol: hints.symbol || null,
  };

  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/base/contract/${key}`,
      {
        headers: { Accept: "application/json", "User-Agent": "PagerBot/1.0" },
        signal: AbortSignal.timeout(COINGECKO_TIMEOUT_MS),
        cache: "no-store",
      },
    );

    if (!res.ok) {
      aiLog("token-context", `coingecko ${res.status} for ${key}`);
      return fallback;
    }

    const data: any = await res.json();
    const description = cleanDescription(data?.description?.en || "");
    const categories = Array.isArray(data?.categories)
      ? data.categories.filter((c: unknown) => typeof c === "string" && c.trim())
      : [];
    const cgSocials = socialsFromCoinGecko(data);
    const homepages = Array.isArray(data?.links?.homepage) ? data.links.homepage : [];

    const context: TokenContext = {
      source: "coingecko",
      description: description || null,
      categories,
      website:
        hints.website ||
        homepages.find((url: unknown) => typeof url === "string" && url) ||
        null,
      socials: hints.socials?.length ? hints.socials : cgSocials,
      name: data?.name || hints.name || null,
      symbol: data?.symbol || hints.symbol || null,
    };

    cache.set(key, { value: context, ts: Date.now() });
    return context;
  } catch (e: any) {
    aiLog("token-context", `coingecko failed for ${key}: ${e?.message || e}`);
    return fallback;
  }
}
