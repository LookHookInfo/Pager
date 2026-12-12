/**
 * Shared utility functions used across API routes and pages.
 */

const WEI_PER_TOKEN = 10n ** 18n;

/**
 * Normalizes a stored mascot price to wei.
 * Older DB rows stored whole tokens (e.g. "100"); newer rows store wei.
 * Values >= 1e18 are treated as wei, smaller integers as whole tokens.
 */
export function priceToWei(price: string | number | bigint | null | undefined): bigint {
  if (price === null || price === undefined || price === "") return 0n;
  if (typeof price === "bigint") return price;
  const raw = String(price).trim();
  if (!raw) return 0n;
  if (/^\d+$/.test(raw)) {
    const n = BigInt(raw);
    return n >= WEI_PER_TOKEN ? n : n * WEI_PER_TOKEN;
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0n;
  return BigInt(Math.round(n * Number(WEI_PER_TOKEN)));
}

/** Formats a stored price (whole tokens or wei) as a whole-token string. */
export function formatPagerPrice(price: string | number | bigint | null | undefined): string {
  return (priceToWei(price) / WEI_PER_TOKEN).toString();
}

/** Strip HTML tags from a string, returning plain text. Safe for null/undefined input. */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html.replace(/<[^>]*>?/gm, "");
}

/** Convert markdown bold/italic to HTML tags */
export function finalFormat(text: string): string {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/__(.*?)__/g, "<strong>$1</strong>")
    .replace(/_(.*?)_/g, "<em>$1</em>")
    .trim();
}

/** Sanitize a string for safe JSON embedding (strip control characters) */
function sanitizeJsonString(raw: string): string {
  return raw.replace(/[\u0000-\u001F\u007F-\u009F]/g, "")
    .replace(/\\(?!["\\/bfnrtu])/g, "\\\\");
}

/** Retry JSON.parse with progressive cleaning strategies */
function tryParse(raw: string): any {
  const strategies = [
    (s: string) => JSON.parse(s),
    (s: string) => { const m = s.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); throw new Error("no json object"); },
    (s: string) => JSON.parse(sanitizeJsonString(s)),
    (s: string) => { const m = s.match(/\{[\s\S]*\}/); if (m) return JSON.parse(sanitizeJsonString(m[0])); throw new Error("no json object"); },
  ];
  for (const fn of strategies) {
    try { return fn(raw); } catch { continue; }
  }
  throw new Error("parse failed");
}

/** Extract the first JSON object from an AI response string */
export function extractJson(text: string): any {
  if (!text) throw new Error("Empty AI response");
  try {
    const cleaned = text
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .replace(/^[\s\S]*?(\{)/, "$1")        // strip everything before first {
      .replace(/(\})[\s\S]*$/, "$1")          // strip everything after last }
      .trim();

    if (!cleaned.startsWith("{")) {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("No JSON object found");
      return tryParse(match[0]);
    }
    return tryParse(cleaned);
  } catch (e) {
    const preview = text.replace(/[\r\n]/g, " ").slice(0, 150);
    console.error("❌ [Utils] JSON Parse Error:", (e as Error).message, "| Preview:", preview);
    throw new Error("AI returned invalid JSON format. Please try again.");
  }
}
