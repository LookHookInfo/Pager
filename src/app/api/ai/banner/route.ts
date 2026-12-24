import { NextResponse } from "next/server";
import { getCharacterVisualPrompt } from "@/lib/character";
import { resolveDna } from "@/lib/character/resolve";
import { sanitizeBannerPrompt, generateReliableBanner, generateSvgBanner } from "@/lib/image";
import { MOODS } from "@/lib/moods";
import { verifySessionAnyAction } from "@/lib/auth";
import { withBudget } from "@/lib/with-budget";
import { aiLog, aiWarn } from "@/lib/ai-log";

// Budget covers a full render and IPFS pin while staying safely under
// maxDuration; on total failure a deterministic SVG banner is returned so
// the user can still edit and publish.
export const maxDuration = 150;
export const dynamic = "force-dynamic";

const KNOWN_MOODS = new Set(MOODS.map((m) => m.id));

const ANYMODEL_ATTEMPT_BUDGET_MS = 125000;

type BannerPhase = "probing" | "rendering" | "pinning" | "done";

interface BannerInput {
  mood: string;
  title: string;
  bannerDescription?: string;
  atmosphere?: string;
  nftTokenId: string;
  userAddress: string;
  signature: string;
  message: string;
}

/**
 * Runs the full banner job (authorize not included — caller gates).
 * Writes progress into `emit` (called on phase changes) and resolves to the
 * ready AI banner, or to a deterministic SVG placeholder when every engine failed.
 */
async function runBannerJob(
  input: BannerInput,
  emit: (phase: BannerPhase, model?: string) => void,
  emitProbe?: (model: string, ok: boolean, status?: number) => void,
): Promise<{ url: string; model: string; engine: "anymodel" | "svg" }> {
  const activeDna = await resolveDna(input.nftTokenId);
  if (!activeDna) {
    throw Object.assign(new Error(`Mascot DNA not found for token #${input.nftTokenId}. Try a different mascot.`), { status: 404 });
  }

  // Only allow controlled enums — arbitrary user strings must never reach the
  // image prompt (image models hard-block unexpected content). Unknown values
  // fall back to safe defaults.
  let atmosphere = input.atmosphere
    ? input.atmosphere.replace(/["`${}]/g, "").trim().slice(0, 100)
    : "";
  if (!atmosphere) atmosphere = "Surrealism";
  const safeMood = KNOWN_MOODS.has(input.mood) ? input.mood : "neutral";

  const prompt = sanitizeBannerPrompt(getCharacterVisualPrompt(safeMood, atmosphere, activeDna, input.bannerDescription || input.title, input.title));

  aiLog("banner-route", `start mood=${safeMood} atmosphere=${atmosphere}`);

  const imageResult = await withBudget(
    () => generateReliableBanner(
      prompt,
      { inputImage: activeDna.image_url || undefined },
      undefined,
      (phase, model) => emit(phase, model),
      (probe) => emitProbe?.(probe.model, probe.ok, probe.status),
    ),
    ANYMODEL_ATTEMPT_BUDGET_MS,
  );

  if (imageResult) {
    aiLog("banner-route", `OK model=${imageResult.model}`);
    return { ...imageResult, engine: "anymodel" };
  }

  aiWarn("banner-route", "all engines failed - using deterministic SVG banner");
  const url = await generateSvgBanner(input.title || "Pager", atmosphere);
  return { url, model: "", engine: "svg" };
}

export async function POST(req: Request) {
  const wantsStream = (req.headers.get("accept") || "").includes("text/event-stream");
  const emitProgress = wantsStream
    ? (phase: BannerPhase, model?: string) => {
        // fire-and-forget progress is handled by the stream below
      }
    : () => {};

  if (!wantsStream) {
    try {
      const body = (await req.json()) as BannerInput;
      if (!body.userAddress) return NextResponse.json({ error: "Address required" }, { status: 400 });
      if (!body.nftTokenId) return NextResponse.json({ error: "NFT Mascot required" }, { status: 400 });

      const authError = await verifySessionAnyAction(body.userAddress.toLowerCase(), body.signature, body.message);
      if (authError) return authError;

      const result = await runBannerJob(body, emitProgress);
      return NextResponse.json({
        image_url: result.url,
        image_engine: result.engine,
        image_model: result.model || undefined,
      });
    } catch (error: any) {
      const status = error?.status || 500;
      return NextResponse.json({ error: error.message }, { status });
    }
  }

  // ---- Streaming variant: push phase updates (SSE) then a final result ----
  const encoder = new TextEncoder();
  let body: BannerInput;
  try {
    body = (await req.json()) as BannerInput;
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  if (!body.userAddress) return NextResponse.json({ error: "Address required" }, { status: 400 });
  if (!body.nftTokenId) return NextResponse.json({ error: "NFT Mascot required" }, { status: 400 });

  const authError = await verifySessionAnyAction(body.userAddress.toLowerCase(), body.signature, body.message);
  if (authError) return authError;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (obj: unknown) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch {
          /* stream already closed */
        }
      };

      const emit = (phase: BannerPhase, model?: string) => {
        if (phase === "pinning") return; // brief, inform-only
        send({ type: "progress", phase, model: phase === "rendering" ? model : undefined });
      };

      // Report each engine's live probe verdict so the UI can show the user
      // exactly which model is being tried and whether it's up or down.
      const emitProbe = (model: string, ok: boolean, status?: number) => {
        send({ type: "probe", model, ok, status });
      };

      (async () => {
        try {
          const result = await runBannerJob(body, emit, emitProbe);
          send({
            type: "result",
            image_url: result.url,
            image_engine: result.engine,
            image_model: result.model || undefined,
          });
        } catch (e: any) {
          send({ type: "error", error: e?.message || "Banner generation failed" });
        } finally {
          try {
            controller.close();
          } catch {
            /* noop */
          }
        }
      })();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
