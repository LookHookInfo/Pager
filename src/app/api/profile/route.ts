import { NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase';
import { verifySignature, getAuthMessage } from '@/lib/auth';
import { encryptData, maskKey, isEncrypted, sanitizeProfile } from '@/lib/security';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json({ error: 'Address is required' }, { status: 400 });
    }

    const supabaseServer = getSupabaseServer();
    const { data, error } = await supabaseServer
      .from('profiles')
      .select('*')
      .eq('address', address.toLowerCase())
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ profile: null });
    }

    const safeProfile = sanitizeProfile(data, { maskChannels: true });

    const response = NextResponse.json({ profile: safeProfile });
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    return response;
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { address, signature, message } = body;

    if (!address) {
      return NextResponse.json({ error: 'Address is required' }, { status: 400 });
    }

    const normalizedAddress = address.toLowerCase();

    // 1. ВЕРИФИКАЦИЯ ПОДПИСИ
    if (!signature || !message) {
      return NextResponse.json({ error: 'Authentication required (signature missing)' }, { status: 401 });
    }

    const expectedMessage = getAuthMessage("update Pager profile", normalizedAddress);
    if (message !== expectedMessage) {
       return NextResponse.json({ error: 'Invalid auth message' }, { status: 401 });
    }

    const isAuthorized = await verifySignature(message, signature, normalizedAddress);
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    // PATCH semantics: only touch fields that were actually sent. This prevents
    // partial updates (e.g. changing the active mascot) from wiping unrelated
    // profile data like gemfun_token or binance_accounts.
    const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);
    const updates: Record<string, any> = {};

    for (const key of ['name', 'bio', 'website', 'avatar_url', 'telegram_channels', 'telegram_chat_id', 'cta_links', 'ref_links', 'cmc_username']) {
      if (has(key)) updates[key] = body[key];
    }
    if (has('ai_nft_token_id')) updates.ai_nft_token_id = body.ai_nft_token_id;

    // НОРМАЛИЗАЦИЯ GEMFUN-ТОКЕНА (адрес мем-токена с лаунчпада)
    const isToken = (v: any) => !!v && /^0x[a-fA-F0-9]{40}$/.test(String(v).trim());
    if (has('gemfun_token')) {
      const value = body.gemfun_token;
      updates.gemfun_token = isToken(value) ? String(value).trim().toLowerCase() : null;
    }

    const supabaseServer = getSupabaseServer();

    // 2. ОБРАБОТКА И ШИФРОВАНИЕ КЛЮЧЕЙ BINANCE И AI (только если поле пришло)
    let currentProfile: { binance_accounts?: any[]; ai_api_key?: string } | null = null;
    if (has('ai_api_key') || has('binance_accounts')) {
      const { data } = await supabaseServer
        .from('profiles')
        .select('binance_accounts, ai_api_key')
        .eq('address', normalizedAddress)
        .maybeSingle();
      currentProfile = data;
    }

    if (has('binance_accounts')) {
      const isMaskedKey = (v: string) => !!v && (v.includes('•') || v.includes('...'));
      updates.binance_accounts = (body.binance_accounts || []).map((acc: any, idx: number) => {
        const currentAcc = currentProfile?.binance_accounts?.[idx];
        // Маска (••• или xxx...yyy) означает «ключ не менялся» — берём текущий.
        let finalKey = acc.apiKey;
        if (isMaskedKey(acc.apiKey)) {
          finalKey = currentAcc?.apiKey || "";
        } else if (acc.apiKey && !isEncrypted(acc.apiKey)) {
          finalKey = encryptData(acc.apiKey);
        }
        return { ...acc, apiKey: finalKey };
      });
    }

    if (has('ai_api_key')) {
      // AI API key: keep existing if masked/empty, otherwise encrypt the new value
      const isMaskedKey = (v: string) => !!v && (v.includes('...') || v.includes('•'));
      const ai_api_key = body.ai_api_key;
      let finalAiApiKey: string | null;
      if (!ai_api_key || isMaskedKey(ai_api_key) || ai_api_key === currentProfile?.ai_api_key) {
        finalAiApiKey = currentProfile?.ai_api_key || null;
      } else if (isEncrypted(ai_api_key)) {
        finalAiApiKey = ai_api_key;
      } else {
        try {
          finalAiApiKey = encryptData(ai_api_key);
        } catch (e: any) {
          console.warn("⚠️ [Profile] Failed to encrypt AI key, storing raw:", e.message);
          finalAiApiKey = ai_api_key;
        }
      }
      updates.ai_api_key = finalAiApiKey;
    }

    const { data, error } = await supabaseServer
      .from('profiles')
      .upsert({ address: normalizedAddress, ...updates }, { onConflict: 'address' })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message || "Database error" }, { status: 500 });
    }

    const safeProfile = sanitizeProfile(data, { maskChannels: true });

    const response = NextResponse.json({ success: true, profile: safeProfile });
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    return response;
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
