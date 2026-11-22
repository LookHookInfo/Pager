import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
let cache: { items: NewsItem[]; ts: number } = { items: [], ts: 0 };

interface FeedSource {
  name: string;
  url: string;
  icon: string;
  category: string;
}

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  source: string;
  sourceIcon: string;
  category: string;
}

const FEEDS: FeedSource[] = [
  { name: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", icon: "📰", category: "general" },
  { name: "CoinTelegraph", url: "https://cointelegraph.com/rss", icon: "⚡", category: "general" },
  { name: "crypto.news", url: "https://crypto.news/feed/", icon: "🪙", category: "general" },
  { name: "Decrypt", url: "https://decrypt.co/feed", icon: "🔐", category: "web3" },
  { name: "The Block", url: "https://www.theblock.co/rss.xml", icon: "🔍", category: "research" },
  { name: "Bitcoin Magazine", url: "https://bitcoinmagazine.com/feed", icon: "₿", category: "bitcoin" },
  { name: "Watcher Guru", url: "https://watcher.guru/feed/", icon: "👁", category: "breaking" },
  { name: "U.Today", url: "https://u.today/rss", icon: "📋", category: "breaking" },
  { name: "CryptoPotato", url: "https://cryptopotato.com/feed/", icon: "📈", category: "analysis" },
  { name: "BeInCrypto", url: "https://beincrypto.com/feed/", icon: "📊", category: "analysis" },
  { name: "CoinPedia", url: "https://coinpedia.org/feed/", icon: "🪙", category: "analysis" },
  { name: "The Defiant", url: "https://thedefiant.io/feed", icon: "🦇", category: "defi" },
];

function decode(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pickTag(block: string, tags: string[]): string {
  for (const tag of tags) {
    const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
    if (m?.[1]) return decode(m[1]);
  }
  return "";
}

function pickLink(block: string): string {
  const href = block.match(/<link[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i)?.[1];
  if (href) return href.trim();
  const atomLink = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1];
  if (atomLink) return decode(atomLink);
  const guid = block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/i)?.[1];
  const g = guid ? decode(guid) : "";
  return g.startsWith("http") ? g : "";
}

function parseFeed(xml: string, source: FeedSource): NewsItem[] {
  const blocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) || [];
  const items: NewsItem[] = [];

  for (const block of blocks) {
    const title = pickTag(block, ["title"]);
    const link = pickLink(block);
    const pubDateRaw = pickTag(block, ["pubDate", "published", "updated", "dc:date"]);
    const ts = new Date(pubDateRaw).getTime();
    const description = pickTag(block, ["description", "summary", "content:encoded", "content"]).slice(0, 300);

    if (!title || !link || !Number.isFinite(ts) || ts <= 0) continue;

    items.push({
      title,
      link,
      pubDate: new Date(ts).toISOString(),
      description,
      source: source.name,
      sourceIcon: source.icon,
      category: source.category,
    });
  }

  return items;
}

async function fetchFeed(source: FeedSource): Promise<NewsItem[]> {
  try {
    const res = await fetch(source.url, {
      signal: AbortSignal.timeout(15000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; PagerBot/1.0)",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseFeed(xml, source);
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const now = Date.now();
  const { searchParams } = new URL(request.url);
  const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 60, 1), 120);
  const source = searchParams.get("source") || "all";
  const cutoff = now - MAX_AGE_MS;

  if (now - cache.ts < CACHE_TTL_MS) {
    const fresh = cache.items.filter((i) => new Date(i.pubDate).getTime() >= cutoff);
    if (fresh.length > 0) {
      return NextResponse.json({
        items: fresh.slice(0, limit),
        sources: FEEDS.map((f) => ({ name: f.name, icon: f.icon, category: f.category })),
        total: fresh.length,
      });
    }
  }

  const feeds = source === "all" ? FEEDS : FEEDS.filter((f) => f.name.toLowerCase() === source.toLowerCase());
  const results = await Promise.allSettled(feeds.map(fetchFeed));
  const items = results
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .filter((i) => new Date(i.pubDate).getTime() >= cutoff)
    .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  if (items.length > 0) cache = { items, ts: now };

  return NextResponse.json({
    items: items.slice(0, limit),
    sources: FEEDS.map((f) => ({ name: f.name, icon: f.icon, category: f.category })),
    total: items.length,
  });
}