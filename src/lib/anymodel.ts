import { extractJson } from "@/lib/utils";
import { ANYMODEL_TEXT_CANDIDATES } from "@/lib/ai-models";

const UPSTREAM_RETRYABLE = new Set([400, 408, 425, 429, 500, 502, 503, 504]);

export interface AnyModelMessage {
  role: "system" | "user" | "assistant";
  content: unknown;
}

export interface ChatAnyModelOptions {
  messages: AnyModelMessage[];
  temperature?: number;
  json?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
  model?: string;
  fallback?: string;
}

export async function chatAnyModel(options: ChatAnyModelOptions): Promise<string> {
  const apiKey = process.env.ANYMODEL_API_KEY?.trim();
  if (!apiKey) throw new Error("ANYMODEL_API_KEY missing");

  const candidates = options.model
    ? [options.model]
    : options.fallback
      ? [ANYMODEL_TEXT_CANDIDATES()[0], options.fallback]
      : ANYMODEL_TEXT_CANDIDATES();

  const chain = [...new Set(candidates.filter(Boolean))];

  const buildBody = (model: string, strictJson: boolean): Record<string, unknown> => {
    const body: Record<string, unknown> = {
      model,
      messages: options.messages,
    };
    if (strictJson && options.json) body.response_format = { type: "json_object" };
    if (options.temperature != null) body.temperature = options.temperature;
    if (options.maxTokens) body.max_tokens = options.maxTokens;
    return body;
  };

  const attempt = async (model: string, timeoutMs: number, strictJson: boolean): Promise<string> => {
    const res = await fetch("https://anymodel.org/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildBody(model, strictJson)),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (res.ok) {
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error("Empty response from AnyModel");
      return content as string;
    }

    const err = await res.text().catch(() => "unknown");
    const hint =
      res.status === 401
        ? " — AnyModel key invalid/revoked"
        : res.status === 402
          ? " — AnyModel balance empty (top up in cabinet)"
          : res.status === 404 || res.status === 406
            ? " — text model not found/supported (check ANYMODEL_TEXT_MODEL in .env)"
            : "";
    console.error(`AnyModel ${model} failed: ${res.status} — ${err.slice(0, 300)}${hint}`);
    const e = new Error(`AnyModel AI error (${res.status})`) as Error & { status?: number };
    e.status = res.status;
    throw e;
  };

  const perAttemptMs = Math.min(options.timeoutMs || 30000, 25000);
  const budgetMs = Math.min(Math.max(options.timeoutMs || 30000, 45000), 55000);
  const started = Date.now();
  let lastError: any;

  for (let i = 0; i < chain.length; i++) {
    const left = budgetMs - (Date.now() - started);
    if (left < 2000) break;

    const model = chain[i];
    try {
      return await attempt(model, Math.min(perAttemptMs, left), true);
    } catch (e: any) {
      lastError = e;
      console.warn(`AnyModel model ${model} failed: ${e.message}`);
      const status = e?.status;
      const retryable =
        e?.name === "TimeoutError" ||
        status === undefined ||
        (status && UPSTREAM_RETRYABLE.has(status));
      if (!retryable) throw e;

      if (status === 400 && options.json) {
        const plainLeft = budgetMs - (Date.now() - started);
        if (plainLeft >= 2000) {
          try {
            return await attempt(model, Math.min(perAttemptMs, plainLeft), false);
          } catch (plainErr: any) {
            lastError = plainErr;
          }
        }
      }

      if (i < chain.length - 1) await new Promise((r) => setTimeout(r, 600));
    }
  }

  throw lastError || new Error("AnyModel AI error (503)");
}

export async function chatAnyModelJson(options: Omit<ChatAnyModelOptions, "json">): Promise<any> {
  const content = await chatAnyModel({ ...options, json: true });
  return extractJson(content);
}
