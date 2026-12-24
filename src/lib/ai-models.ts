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

export const ANYMODEL_TEXT_EXTRA_MODELS = (): string[] =>
  (process.env.ANYMODEL_TEXT_EXTRA_MODELS ?? "ag/gemini-3-flash,ag/gemini-2.5-flash-lite")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export const ANYMODEL_TEXT_CANDIDATES = (): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of [
    ANYMODEL_TEXT_MODEL(),
    ...ANYMODEL_TEXT_EXTRA_MODELS(),
    ANYMODEL_FALLBACK_TEXT_MODEL(),
  ]) {
    if (!m || seen.has(m)) continue;
    seen.add(m);
    out.push(m);
  }
  return out;
};

/**
 * Banner / image generation model — primary engine.
 * Verified on the live gateway (2026-12): xai/grok-imagine-image renders
 * 1280x720 + mascot reference (I2I) in ~8s with good quality.
 */
export const ANYMODEL_IMAGE_MODEL = () =>
  process.env.ANYMODEL_IMAGE_MODEL?.trim() || "xai/grok-imagine-image";

/**
 * ==============================================================================
 * Banner engine status (live gateway, 2026-12)
 * ==============================================================================
 * xai/grok-imagine-image* — currently 429 (rate-limited / quota exhausted)
 * am/flux.2-klein-4b      — 404 (removed from the gateway)
 * cx/gpt-image-2          — ~165s for a 256px render (exceeds budget)
 *
 * The chain therefore mixes provider families so one throttled pool does not
 * take down banner generation. All models are overridable from .env; when the
 * whole chain fails the route returns a deterministic SVG banner and the client
 * retries once after a short cooldown.
 * ==============================================================================
 */

/** First fallback engine — different provider family from the primary. */
export const ANYMODEL_IMAGE_FALLBACK_MODEL = () =>
  process.env.ANYMODEL_IMAGE_FALLBACK_MODEL?.trim() || "flow/nano-banana-lite";

/** Second fallback engine — another provider family. */
export const ANYMODEL_IMAGE_FALLBACK2_MODEL = () =>
  process.env.ANYMODEL_IMAGE_FALLBACK2_MODEL?.trim() || "ag/gemini-3.1-flash-image";

/**
 * Lowest-priority spare engines across other provider families.
 */
export const ANYMODEL_IMAGE_EXTRA_MODELS = (): string[] =>
  (process.env.ANYMODEL_IMAGE_EXTRA_MODELS ||
    "xai/grok-imagine-image-2.0,xai/grok-imagine-image-quality,cx/gpt-image-2")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * The full, ordered candidate list the reliable banner engine tries in order:
 * primary → fallback → fallback2 → extra spares. Deduplicated.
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
