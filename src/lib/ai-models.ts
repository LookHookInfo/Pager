/**
 * Single source of truth for every AI model used in the app. Each accessor
 * reads its .env override at call time (server-side runtime config) and falls
 * back to a default verified against the live AnyModel gateway.
 *
 * If a model needs to change, change it HERE — every caller picks it up.
 */

/** Primary text model for all LLM calls (rewrites, translations, analysis). */
export const ANYMODEL_TEXT_MODEL = () =>
  process.env.ANYMODEL_TEXT_MODEL?.trim() || "ag/gemini-3-flash";

/**
 * Fallback text model — used when the primary returns 429/5xx/timeout.
 * Falls back to gemini-2.5-flash-lite if the primary text model is
 * rate-limited. gpt-5.4-mini is no longer served by the gateway (404).
 */
export const ANYMODEL_FALLBACK_TEXT_MODEL = () =>
  process.env.ANYMODEL_FALLBACK_TEXT_MODEL?.trim() || "ag/gemini-2.5-flash-lite";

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
  "anymedia/fibo-lite": { skipProbe: true },
  "xai/grok-imagine-image": { skipProbe: true },
  "anymedia/fibo-2": { skipProbe: true },
  "xai/grok-imagine-image-2.0": { skipProbe: true },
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
 *   xai/grok-imagine-image      — ~8s, good quality          [PRIMARY]
 *   xai/grok-imagine-image-2.0  — ~18s ($0.02)               [FALLBACK]
 *   anymedia/fibo-2             — ~22s                       [FALLBACK2]
 *   anymedia/fibo-lite          — ~8s, cheapest, LOW QUALITY [EXTRA/last]
 *
 * Currently down / unusable (kept for the day they recover):
 *   am/flux.2-klein-4b          — 503 Service Unavailable
 *   cx/gpt-image-2              — 165s for a 256px render (exceeds budget)
 *   ag/gemini-3.1-flash-image, flow/nano-banana*, ag/flux.1-* — retired
 *
 * Every configured engine is render-first (skipProbe) — see the probe policy
 * above. When the whole chain fails the route refunds the 10 credits and serves
 * the branded SVG placeholder (the client retries once).
 * ==============================================================================
 */

/** First fallback engine — newer xai tier, verified (~18s at 1280x720 with I2I). */
export const ANYMODEL_IMAGE_FALLBACK_MODEL = () =>
  process.env.ANYMODEL_IMAGE_FALLBACK_MODEL?.trim() || "xai/grok-imagine-image-2.0";

/** Second fallback engine — verified (~22s at 1280x720 with I2I). */
export const ANYMODEL_IMAGE_FALLBACK2_MODEL = () =>
  process.env.ANYMODEL_IMAGE_FALLBACK2_MODEL?.trim() || "anymedia/fibo-2";

/**
 * Lowest-priority spare engines. anymedia/fibo-lite is kept here as the
 * last resort: cheap and fast but noticeably lower quality.
 */
export const ANYMODEL_IMAGE_EXTRA_MODELS = (): string[] =>
  (process.env.ANYMODEL_IMAGE_EXTRA_MODELS || "anymedia/fibo-lite")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * The full, ordered candidate list the reliable banner engine tries in order:
 * primary → fallback → fallback2 → extra spares. Deduplicated.
 * Default chain: xai/grok-imagine-image → xai/grok-imagine-image-2.0 →
 * anymedia/fibo-2 → anymedia/fibo-lite.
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
