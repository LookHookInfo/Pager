/**
 * Single source of truth for every AI model used in the app. Each accessor
 * reads its .env override at call time (server-side runtime config) and falls
 * back to a default verified against the live AnyModel gateway.
 *
 * If a model needs to change, change it HERE — every caller picks it up.
 */

/** Primary text model for all LLM calls (rewrites, translations, analysis). */
export const ANYMODEL_TEXT_MODEL = () =>
  process.env.ANYMODEL_TEXT_MODEL?.trim() || "xai/grok-4.20-0309-non-reasoning";

/**
 * Fallback text model — used when the primary returns 429/5xx/timeout.
 * Verified working on the AnyModel gateway (2026-12); Gemini gc/ag tiers were
 * returning long 429 unavailability windows, so Grok is the reliable default.
 */
export const ANYMODEL_FALLBACK_TEXT_MODEL = () =>
  process.env.ANYMODEL_FALLBACK_TEXT_MODEL?.trim() || "xai/grok-4.20-0309-reasoning";

/**
 * Banner / image generation model — primary engine.
 * Verified on the live gateway (2026-12): xai/grok-imagine-image renders
 * 1280x720 + mascot reference (I2I) in ~8s with good quality.
 */
export const ANYMODEL_IMAGE_MODEL = () =>
  process.env.ANYMODEL_IMAGE_MODEL?.trim() || "xai/grok-imagine-image";

/**
 * Probe policy for the banner engine's health-check (see ANYMODEL_PROBE_TIMEOUT_MS
 * in src/lib/image.ts).
 *
 * Banner engines are render-first (`skipProbe`) on purpose. Every configured
 * model renders quickly (fibo-lite ~8s, xai ~8s, fibo-2 ~22s), so a probe only
 * adds latency, doubles the requests to the gateway and — as measured — makes
 * the provider answer 429 (probe + render issued back-to-back). A dead engine
 * fails the full render fast and reports its own real HTTP status to the UI.
 *
 * cx/gpt-image-2 is retained but measured at 165s for a 256px render (2026-12),
 * far beyond the route budget; am/flux.2-klein-4b currently returns 503. Both
 * stay in the policy for the day they recover.
 */
export const IMAGE_MODEL_PROBE_POLICY: Record<string, { skipProbe?: boolean }> = {
  "xai/grok-imagine-image": { skipProbe: true },
  "xai/grok-imagine-image-2.0": { skipProbe: true },
  "xai/grok-imagine-image-quality": { skipProbe: true },
  "am/flux.2-klein-4b": { skipProbe: true },
  "cx/gpt-image-2": { skipProbe: true },
};

/** True when this model must not be health-checked before rendering. */
export const imageModelSkipsProbe = (model: string): boolean =>
  IMAGE_MODEL_PROBE_POLICY[model]?.skipProbe === true;

/**
 * ==============================================================================
 * Banner engine status (verified on the live gateway, 2026-12)
 * ==============================================================================
 * Working now, in the order ANYMODEL_IMAGE_CANDIDATES() tries them:
 *   xai/grok-imagine-image         — ~8s, good quality          [PRIMARY]
 *   xai/grok-imagine-image-2.0     — ~18s ($0.02)               [FALLBACK]
 *   xai/grok-imagine-image-quality — quality xAI tier           [FALLBACK2]
 *   am/flux.2-klein-4b             — fast, prompt-sensitive     [EXTRA/last]
 *
 * Currently down / unusable (kept for the day they recover):
 *   cx/gpt-image-2              — 165s for a 256px render (exceeds budget)
 *   anymedia/fibo-2, anymedia/fibo-lite — removed (quality not preferred)
 *   ag/gemini-3.1-flash-image, flow/nano-banana*, ag/flux.1-* — retired
 *
 * Every configured engine is render-first (skipProbe) — see the probe policy
 * above. When the whole chain fails the route reports the error and the client
 * retries once.
 * ==============================================================================
 */

/** First fallback engine — newer xai tier, verified (~18s at 1280x720 with I2I). */
export const ANYMODEL_IMAGE_FALLBACK_MODEL = () =>
  process.env.ANYMODEL_IMAGE_FALLBACK_MODEL?.trim() || "xai/grok-imagine-image-2.0";

/** Second fallback engine — xAI quality tier. */
export const ANYMODEL_IMAGE_FALLBACK2_MODEL = () =>
  process.env.ANYMODEL_IMAGE_FALLBACK2_MODEL?.trim() || "xai/grok-imagine-image-quality";

/**
 * Lowest-priority spare engines.
 */
export const ANYMODEL_IMAGE_EXTRA_MODELS = (): string[] =>
  (process.env.ANYMODEL_IMAGE_EXTRA_MODELS || "am/flux.2-klein-4b")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * The full, ordered candidate list the reliable banner engine tries in order:
 * primary → fallback → fallback2 → extra spares. Deduplicated.
 * Default chain: xai/grok-imagine-image → xai/grok-imagine-image-2.0 →
 * xai/grok-imagine-image-quality → am/flux.2-klein-4b.
 */
export const ANYMODEL_IMAGE_CANDIDATES = (): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of [
    ANYMODEL_IMAGE_MODEL(),
    ANYMODEL_IMAGE_FALLBACK_MODEL(),
    ANYMODEL_IMAGE_FALLBACK2_MODEL(),
    ...ANYMODEL_IMAGE_EXTRA_MODELS(),
  ]) {
    if (!m || seen.has(m)) continue;
    seen.add(m);
    out.push(m);
  }
  return out;
};

/**
 * Vision-capable text fallback — used for calls that include image_url content
 * (e.g. DNA scan). gemini-2.5-flash-lite is a confirmed vision-capable model;
 * gpt-5.4-mini rejected image inputs and was removed from the gateway (404).
 */
export const ANYMODEL_VISION_FALLBACK_MODEL = () =>
  process.env.ANYMODEL_VISION_FALLBACK_MODEL?.trim() || "ag/gemini-2.5-flash-lite";
