import { NextResponse } from "next/server";
import { getCharacterSystemPrompt } from "@/lib/character";
import { getBtcAnalysisBlock, getMiningSponsorBlock } from "@/lib/character/blocks";
import { resolveDna } from "@/lib/character/resolve";
import { getSupabaseServer } from "@/lib/supabase";
import { verifySessionAnyAction } from "@/lib/auth";
import { finalFormat } from "@/lib/utils";
import { chatAnyModelJson } from "@/lib/anymodel";
import { resolveAtmosphere } from "@/lib/atmospheres";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

function sourceToHtml(text: string): string {
  const clean = text.replace(/^SOURCE:.*\n?/, "").trim();
  return clean
    .split(/\n{2,}/)
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      const heading = trimmed.match(/^#{1,6}\s+(.+)$/);
      if (heading) {
        return `<p style="margin: 28px 0 12px; font-size: 20px; font-weight: 900; text-transform: uppercase;">${finalFormat(heading[1])}</p>`;
      }
      const plain = trimmed.replace(/^\*\s+/gm, "").replace(/\n/g, " ");
      return `<p style="margin-bottom: 24px;">${finalFormat(plain)}</p>`;
    })
    .join("");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { content, title: providedTitle, mood = "neutral", atmosphere: providedAtmosphere, nftTokenId, userAddress, signature, message } = body;

    if (!userAddress) return NextResponse.json({ error: "User address required" }, { status: 400 });
    if (!content) return NextResponse.json({ error: "Content required" }, { status: 400 });
    if (!nftTokenId) return NextResponse.json({ error: "NFT Mascot required" }, { status: 400 });

    const normalizedAddress = userAddress.toLowerCase();

    const authError = await verifySessionAnyAction(normalizedAddress, signature, message);
    if (authError) return authError;

    const supabase = getSupabaseServer();
    const { data: profile } = await supabase.from("profiles").select("*").eq("address", normalizedAddress).maybeSingle();

    const activeDna = await resolveDna(nftTokenId);
    if (!activeDna) return NextResponse.json({ error: `Mascot DNA not found for token #${nftTokenId}. This mascot may not have DNA uploaded. Try a different mascot.` }, { status: 404 });

    let atmosphere = (providedAtmosphere || "Surrealism")
      .replace(/["`${}]/g, "").trim().slice(0, 100);
    if (!atmosphere) atmosphere = "Surrealism";

    const { cfg: atmosphereCfg } = resolveAtmosphere(atmosphere);
    const bannerScenes = atmosphereCfg.anti_repeat.scenes.length
      ? atmosphereCfg.anti_repeat.scenes.join("; ")
      : `a concrete scene native to ${atmosphere}`;
    const bannerForbidden = atmosphereCfg.anti_repeat.forbidden
      .filter(item => item !== "text on image" && item !== "readable text")
      .slice(0, 12)
      .join(", ");

    const systemPrompt = getCharacterSystemPrompt(mood, activeDna, atmosphere);
    const userPrompt = `
      TASK: Rewrite the following article in the absolute style of ${activeDna.name}.
      CHARACTER DNA: ${activeDna.personality}
      CHARACTER VOICE: ${activeDna.voice}
      ATMOSPHERE: ${atmosphere}
      MOOD: ${mood}

      RULES:
      1. Aim for 4-6 meaty paragraphs. No short summaries.
      2. Use extreme character slang, metaphors, and attitude. Never break character.
      3. Keep Web3 facts accurate but wrap in personal narrative and "${atmosphere}" world logic.
      4. CRITICAL: Every paragraph MUST reflect the mood writing instructions above.

      OUTPUT FORMAT: STRICT JSON
      {
        "title": "Short catchy title in character voice",
        "body": "Rewritten article with HTML tags (<strong>, <em>)",
        "analysis": "Short 2-sentence BTC/Web3 market insight",
        "banner": "SHORT VISUAL SCENARIO FOR THE BANNER IMAGE in the selected atmosphere: ${atmosphere}. Read the article and write 4-5 flowing sentences that turn it into a concrete, logical, visually actionable scene inside THAT world. Cover ALL of these: 1. SUBJECT: the article's core story — name the specific coin, protocol, technology, event, or person. 2. BACKGROUND: choose ONLY a setting native to this atmosphere — ${bannerScenes}. Do NOT default to offices, desks, computer screens, trading floors, server rooms, courtrooms, or generic fintech scenes unless this atmosphere explicitly requires them. 3. MASCOT ACTION & GESTURE: exactly what ${activeDna.name} does and how — name ONE clear pose that fits the atmosphere. 4. EFFECTS: 2-3 visual effects that sell the mood and fit this atmosphere. 5. OBJECTS: 3-5 specific objects that belong to this atmosphere and the article topic. ${bannerForbidden ? `Never include: ${bannerForbidden}.` : ""} Rules: the scene must make logical physical sense, have ONE focal point, and immediately communicate what the article is about. ${activeDna.name} is the ONLY character in the scene — no other people, animals, or mascots. Do NOT describe the mascot's clothes or appearance — only what it does and its gesture."
      }

      ARTICLE:
      ${content.slice(0, 10000)}
    `;

    const fallbackTitle = (providedTitle || "New Intel").replace(/["']/g, "").trim();
    const bannerDescription = `${fallbackTitle} — ${activeDna.name} reacting to this story in a ${atmosphere} setting.`;

    try {
      const result = await chatAnyModelJson({
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
        temperature: 0.8,
        timeoutMs: 40000,
      });

      const finalTitle = (result.title || fallbackTitle).replace(/["']/g, "").trim();
      let finalBody = finalFormat(result.body || "");
      if (!finalBody.includes("<p")) {
        finalBody = finalBody.split("\n\n").map(p => `<p style="margin-bottom: 24px;">${p}</p>`).join("");
      }

      const fullHtml = finalBody + getBtcAnalysisBlock(finalFormat(result.analysis || ""), { activeDna, profile }) + getMiningSponsorBlock();

      return NextResponse.json({
        title: finalTitle,
        content: fullHtml,
        banner_description: result.banner || bannerDescription,
        rewritten: true,
      });
    } catch (aiError: any) {
      console.error("All AnyModel text models failed, falling back to scraped source:", aiError.message);
      const fullHtml = sourceToHtml(content) + getMiningSponsorBlock();
      return NextResponse.json({
        title: fallbackTitle,
        content: fullHtml,
        banner_description: bannerDescription,
        rewritten: false,
        notice: "AI models are temporarily unavailable — loaded the original article text. You can edit and publish it.",
      });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
