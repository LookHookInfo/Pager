import { NextResponse } from "next/server";
import { getCharacterSystemPrompt } from "@/lib/character";
import { resolveDna } from "@/lib/character/resolve";
import { verifySessionAnyAction } from "@/lib/auth";
import { finalFormat } from "@/lib/utils";
import { getTokenByAddress, getTokenCandles, calculateSMA, calculateRSI } from "@/lib/dexscreener";
import { getTokenContext } from "@/lib/token-context";
import { chatAnyModelJson } from "@/lib/anymodel";
import { resolveAtmosphere } from "@/lib/atmospheres";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** Format a token price as plain decimals (never "6.59e-5"). */
function fmtPrice(p: number): string {
  if (!Number.isFinite(p) || p <= 0) return "N/A";
  if (p >= 1) return `$${p.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  if (p >= 0.01) return `$${p.toFixed(4)}`;
  if (p >= 0.0001) return `$${p.toFixed(6)}`;
  return `$${p.toFixed(10).replace(/0+$/, "").replace(/\.$/, "")}`;
}

/** Compact USD formatting for volume/liquidity/fdv/market cap. */
function fmtUsd(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "N/A";
  const a = Math.abs(n);
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

/** Percentage with an explicit "N/A" for genuinely missing data (never 0). */
function fmtPct(v: number | null): string {
  if (v == null || !Number.isFinite(v)) return "N/A";
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tokenAddress, mood = "neutral", atmosphere = "Surrealism", nftTokenId, userAddress, signature, message } = body;

    if (!userAddress) return NextResponse.json({ error: "User address required" }, { status: 400 });
    if (!tokenAddress) return NextResponse.json({ error: "Token address required" }, { status: 400 });
    if (!nftTokenId) return NextResponse.json({ error: "NFT Mascot required" }, { status: 400 });

    const normalizedAddress = userAddress.toLowerCase();

    const authError = await verifySessionAnyAction(normalizedAddress, signature, message);
    if (authError) return authError;

    const activeDna = await resolveDna(nftTokenId);
    if (!activeDna) return NextResponse.json({ error: `Mascot DNA not found for token #${nftTokenId}` }, { status: 404 });

    const { cfg: atmosphereCfg } = resolveAtmosphere(atmosphere);
    const bannerScenes = atmosphereCfg.anti_repeat.scenes.length
      ? atmosphereCfg.anti_repeat.scenes.join("; ")
      : `a concrete scene native to ${atmosphere}`;
    const bannerForbidden = atmosphereCfg.anti_repeat.forbidden
      .filter(item => item !== "text on image" && item !== "readable text")
      .slice(0, 12)
      .join(", ");

    const tokenData = await getTokenByAddress(tokenAddress);
    if (!tokenData) return NextResponse.json({ error: "Token not found on DEXScreener" }, { status: 404 });

    // Project context (what this token actually is) — CoinGecko categories +
    // description, falling back to DexScreener name/site/socials.
    const tokenContext = await getTokenContext(tokenData.address, {
      website: tokenData.website,
      socials: tokenData.socials,
      name: tokenData.name,
      symbol: tokenData.symbol,
    });

    let candleData = null;
    let indicators = null;
    if (tokenData.pairAddress) {
      candleData = await getTokenCandles(tokenData.pairAddress);
      if (candleData.length > 0) {
        const closes = candleData.map((c) => c.close);
        indicators = {
          sma20: calculateSMA(closes, 20),
          sma50: calculateSMA(closes, 50),
          rsi: calculateRSI(closes, 14),
        };
      }
    }

    const latestRsi = indicators?.rsi?.[indicators.rsi.length - 1] ?? null;
    const sma20Val = indicators?.sma20?.[indicators.sma20.length - 1] ?? null;
    const sma50Val = indicators?.sma50?.[indicators.sma50.length - 1] ?? null;

    const systemPrompt = getCharacterSystemPrompt(mood, activeDna, atmosphere);

    const dataSummary = `
EXACT TOKEN DATA (aggregated across ${tokenData.pairsCount} live trading pair(s) on Base; DO NOT fabricate — use ONLY these values):
NAME: ${tokenData.name}
SYMBOL: ${tokenData.symbol}
CONTRACT: ${tokenData.address}
CHAIN: Base
PRIMARY DEX: ${tokenData.dex}
PAIR: ${tokenData.pairAddress}

PRICE: ${fmtPrice(tokenData.priceUsd)}

CHANGE:
- 1H: ${fmtPct(tokenData.priceChange1h)}
- 6H: ${fmtPct(tokenData.priceChange6h)}
- 24H: ${fmtPct(tokenData.priceChange24h)}

VOLUME 24H: ${fmtUsd(tokenData.volume24h)}
LIQUIDITY: ${fmtUsd(tokenData.liquidity)}
FDV: ${fmtUsd(tokenData.fdv)}
MARKET CAP: ${fmtUsd(tokenData.marketCap)}

MARKET METRICS:
- Volume/Liquidity ratio: ${tokenData.liquidity > 0 ? (tokenData.volume24h / tokenData.liquidity).toFixed(2) : "N/A"}

${latestRsi != null ? `TECHNICAL INDICATORS:
- RSI(14): ${latestRsi.toFixed(1)}${latestRsi > 70 ? " — OVERBOUGHT territory" : latestRsi < 30 ? " — OVERSOLD territory" : " — neutral zone"}
${sma20Val !== null && sma20Val !== undefined ? `- SMA20: $${sma20Val.toFixed(8)}` : ""}
${sma50Val !== null && sma50Val !== undefined ? `- SMA50: $${sma50Val.toFixed(8)}` : ""}
${sma20Val !== null && sma20Val !== undefined && tokenData.priceUsd > 0 ? `- Price ${tokenData.priceUsd > sma20Val ? "ABOVE" : "BELOW"} SMA20 (${tokenData.priceUsd > sma20Val ? "bullish signal" : "bearish signal"})` : ""}
${sma20Val != null && sma50Val != null && sma20Val !== undefined && sma50Val !== undefined ? `- SMA20 vs SMA50: ${sma20Val > sma50Val ? "GOLDEN CROSS zone — bullish momentum" : "DEATH CROSS zone — bearish pressure"}` : ""}` : "TECHNICAL INDICATORS: No candle data available for this pair."}
`.trim();

    const contextLines = [
      `NAME: ${tokenContext.name || tokenData.name} (${tokenContext.symbol || tokenData.symbol})`,
    ];
    if (tokenContext.description) contextLines.push(`DESCRIPTION: ${tokenContext.description}`);
    if (tokenContext.categories.length) contextLines.push(`CATEGORIES: ${tokenContext.categories.join(", ")}`);
    if (tokenContext.website) contextLines.push(`WEBSITE: ${tokenContext.website}`);
    if (tokenContext.socials.length) {
      contextLines.push(`SOCIALS: ${tokenContext.socials.map((s) => `${s.type}: ${s.url}`).join(" | ")}`);
    }
    if (!tokenContext.description) {
      contextLines.push(
        tokenContext.categories.length
          ? "NOTE: No written description is available — describe the token ONLY from its name and categories above."
          : "NOTE: No project context is available — do NOT invent what the token is; analyse the market data only.",
      );
    }
    const projectContext = `PROJECT CONTEXT (from CoinGecko / on-chain metadata):\n${contextLines.join("\n")}`;

    const links = [
      `- DEXScreener: https://dexscreener.com/base/${tokenData.pairAddress}`,
      `- Pager Token Page: https://pager.lookhook.info/token/${tokenData.address}`,
      tokenContext.website ? `- Project website: ${tokenContext.website}` : "",
    ].filter(Boolean).join("\n");

    const userPrompt = `
TASK: Write a sharp, data-driven token analysis for ${tokenData.symbol} as ${activeDna.name}.

GROUNDING RULES (HIGHEST PRIORITY — override style if they conflict):
- Use ONLY the TOKEN DATA and PROJECT CONTEXT below. Never invent numbers, partnerships, funding, roadmap, founders, technology, or history.
- Copy numbers exactly as given. If a value says "N/A", explicitly say that data is unavailable — never present it as 0 or "flat".
- Describe WHAT the token/project is using PROJECT CONTEXT (name, categories, description). If no description is given, infer ONLY from the name and categories; if even those are absent, stick to market data.
- It is always better to say "unknown" in character than to fabricate a fact.

TOKEN DATA:
${dataSummary}

${projectContext}

WRITING RULES:
1. Write 3-5 paragraphs mixing technical analysis with your unique character voice.
2. Every paragraph must reference at least ONE specific real data point from TOKEN DATA (or explicitly note its absence when it is N/A).
3. Weave in at least ONE factual line about what the project is (from PROJECT CONTEXT — its categories/narrative).
4. Include a clear verdict: bullish, bearish, or neutral — backed by the data.
5. Never break character. Use your DNA personality and mood style.
6. End with a one-line "Pager Signal" summary for ${tokenData.symbol}.

BRANDING:
- Mention "Pager" (https://pager.sh) as the source at least once naturally.
${links}
- Keep branding natural, not spammy.

OUTPUT FORMAT: STRICT JSON
{
  "title": "Short catchy analysis title with ${tokenData.symbol}",
  "body": "The analysis with HTML tags (<strong>, <em>, <a href='...'>) — embed links where natural. Every data point must be wrapped in <strong> tags.",
  "banner_description": "${activeDna.name} in a ${atmosphere} scene, holding or referencing the ${tokenData.symbol} token symbol/coin. Background: ${bannerScenes}. Add 1-2 atmosphere-native visual effects that reflect ${mood}. ${bannerForbidden ? `Never include: ${bannerForbidden}.` : ""}"
}
`;

    const result = await chatAnyModelJson({
      messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
      temperature: 0.8,
      maxTokens: 4000,
      timeoutMs: 40000,
    });

    const finalTitle = (result.title || `${tokenData.symbol} Analysis`).replace(/["']/g, "").trim();
    let finalBody = finalFormat(result.body || "");
    if (!finalBody.includes("<p")) {
      finalBody = finalBody.split("\n\n").map((p: string) => `<p style="margin-bottom: 24px;">${p}</p>`).join("");
    }

    return NextResponse.json({
      title: finalTitle,
      content: finalBody,
      banner_description: result.banner_description || `${activeDna.name} in a ${atmosphere} scene with ${tokenData.symbol} token symbol`,
      token_address: tokenData.address,
      token_symbol: tokenData.symbol,
      token: tokenData,
    });
  } catch (error: any) {
    console.error("Token commentary error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
