# Pager: The Decentralized Web3 Media Protocol

**Pager** is a high-tech media platform on the **Base** network, built around the **$HASH** and **$PAGER** tokens. The project combines principles of decentralized finance (DeFi), artificial intelligence (AI), and classic storytelling. Users create **NFT mascots** with their own DNA (character + appearance), then publish AI-rewritten crypto articles with banners that show their own mascot.

---

## 🏗 System Architecture (Under the Hood)

Pager is built on a hybrid architecture that combines blockchain transactions (Base / Thirdweb SDK) with traditional cloud computing (Supabase, AnyModel, Pinata) to ensure speed and scalability.

### 1. Authentication & Sync System
The project uses the **Thirdweb SDK** for wallet interactions.
*   **AccountSync:** On every connection, this component checks for the address in the `profiles` table (Supabase).
*   **Auto-provisioning:** If the user is not in the database, a new profile is created with default settings. This allows users to interact with the platform immediately without filling out registration forms.

### 2. DNA Protocol: Mascots & Their Two Traits
Mascots are **ERC-1155 "keys"** on Base (one token ID per mascot, up to 10,000 keys each). The token stores only economics; the character itself is **DNA**, stored off-chain and resolved DB-first:

1.  **`mascots_dna` table (Supabase)** — primary source. Columns: `name`, `personality`, `voice`, `physical_desc`, `image_url`, `creator_address`, `price`, `contract_address`.
2.  **Contract URI** — fallback. `uri(tokenId)` returns `<baseURI><tokenId>.json`; `baseURI` points at the app's `/api/metadata/[slug]` endpoint, which builds the JSON (including `pager_dna`) from Supabase.

`resolveDna(tokenId)` (`src/lib/character/resolve.ts`) tries `resolveDnaFromDb(tokenId)` first and only then falls back to `resolveNftDna(tokenId)`. It normalizes either source into `CustomDna { name, personality, voice, physical_description, image_url }`.

| DNA field | DB column | What it means | Where it is used |
| :--- | :--- | :--- | :--- |
| **Character DNA** | `personality` (+ legacy `voice`) | Who the character *is* **and** how it speaks: temperament, values, worldview, vocabulary, rhythm, catchphrases. | LLM system prompt (`getCharacterSystemPrompt`), NFT `description`, Telegram mint post, profile/market UI. Required. `voice` is kept for older rows and falls back to `personality`. |
| **Physical DNA** | `physical_desc` | How the character *looks*: silhouette, species, colors, clothing, textures. | Banner prompts only (`getCharacterVisualPrompt` → `getMascotAppearance`). Environment/style tail sections are stripped so they don't fight the chosen atmosphere. Never sent to text models. |

So in short: **Character DNA drives the writing; Physical DNA drives the image.** The mascot's `image_url` is additionally passed to the banner engine as an image-to-image reference.

### 3. Mascot Contract — `PagerMascotKeysV3` (ERC-1155, Base)
**V3 (currently wired into the app):** `0x2C09C349541d8a4D8A5Dc8A0dfa35dd1fa3B3bc6`. PAGER token: `0x31cF45b15c17BeFA20F8e031a935DaA398568e40`. App ABI: `src/lib/contracts/mascots-abi.ts`; addresses: `src/lib/web3.ts`. Solidity: `contracts/PagerMascotKeysV3.sol`, mirrored with the ABI in `contract.txt`.

*   **Create paid** (`createMascot(price)`): creator pays `CREATION_FEE = 500 $PAGER` to `teamWallet` (must `approve` PAGER first), receives 1 key, and sets the key price (in $PAGER, wei).
*   **Create free** (`createFreeMascot()`): no fee, `price = 0`; anyone can mint for free.
*   **Mint** (`mintKey(tokenId)`): buyer pays `price`; **5 %** goes to `teamWallet`, **95 %** to the mascot creator; `totalMinted` +1, one key minted. A `price == 0` mascot needs no approval.
*   **Discard** (`discardMascot(tokenId)`): transfers 1 key to `teamWallet` without burning it.

*   **PAGER instead of HASH:** `CREATION_FEE = 500 PAGER`, mint split still 5 % team / 95 % creator.
*   **Free mascots:** `createFreeMascot()` costs nothing and creates a mascot with `price = 0`, which anyone can mint for free. `setPrice(id, 0)` makes an existing mascot free; `isFree(id)` exposes the flag. Paid creation keeps `createMascot(price)`.
*   **Cleaner accounting:** a single `totalMinted` counter replaces `currentSupply` + `totalSold`. `MAX_SUPPLY = 10 000` keys per mascot, `MAX_MASCOTS = 10 000`.
*   **Non-colliding IDs:** V3 token IDs start at `TOKEN_ID_OFFSET = 1 000 000`, because `mascots_dna` is keyed by `id` alone; this prevents V3 mint #0 from overwriting V2 row #0.
*   **Safer delete:** `deleteMascot` is owner-only and reverts unless `totalMinted == 1` (no keys sold).
*   **Removed dead surface:** `getAllMascots`, `batchGetKeys`, `batchHasBalance`, `getUserMascotsCompact`, `getUserMascotCount`, `withdrawETH`.
*   **Shared:** ERC-2981 royalties (20 % to `teamWallet`), `uri(id)` = `baseURI + id + ".json"`, owner-settable `baseURI` / collection metadata / team wallet, views `getActiveMascots` and `getUserMascots`.

> `MASCOTS_CONTRACT_ADDRESS` and `PAGER_TOKEN_ADDRESS` live in `src/lib/web3.ts`; the ABI is mirrored from `contract.txt` into `src/lib/contracts/mascots-abi.ts`. `HASH_TOKEN_ADDRESS` is kept for the GemFun buy-card only.

**Lifecycle:** upload image → AI DNA scan → approve `CREATION_FEE` → `createMascot(price)` (or `createFreeMascot()`) → on success write the `mascots_dna` row at `id = tokenId`. Buying is `approve(price)` → `mintKey(id)` (or `mintKey(id)` directly when `price == 0`). The "active" mascot is only a profile pointer (`profiles.ai_nft_token_id`); it has no effect on ownership.

### 4. Creating a Mascot (Forge) — `/mascots`
1.  **Image upload** → `/api/upload` → pinned to **IPFS (Pinata)** → `image_url`.
2.  **AI DNA scan** (`/api/ai/analyze`, Gemini 2.5 Flash via AnyModel) optionally extracts **Character DNA** (`personality`, which already contains voice/tone) and **Physical DNA** (`visual_desc`) from the image.
3.  **Required fields:** `name`, `personality`, `image_url`, `price` (`visual_desc` optional).
4.  `createMascot(price)` runs on-chain with a `$PAGER` approval of `CREATION_FEE` (`createFreeMascot()` needs no approval and stores `price = 0`). Only after the mint succeeds is the row `upsert`ed into `mascots_dna` at `id = nextTokenId`, so a rejected transaction never leaves an orphaned row.
5.  The profile page exposes a second entry point ("Ignite") that promotes an existing `mascots_dna` row into a real key.

### 5. AI Pipeline (Publishing Workflow) — `/write`
1.  **Mascot selection:** `getUserMascots(address)` (on-chain) → active owned token IDs → matched against `mascots_dna` → the user picks a mascot (default: profile `ai_nft_token_id`, else first owned).
2.  **Scraping:** **Jina Reader (r.jina.ai)** fetches and cleans content from an external URL into structured Markdown.
3.  **Rewriting:** The text is rewritten with **Gemini 2.5 Flash (via AnyModel)** applying the selected **Mood** (Sarcastic, Bullish, Bearish, Humorous, Negative, FOMO, Happy, Neutral) and the mascot's **Character DNA** (`personality`, with `voice` as a legacy fallback) from `getCharacterSystemPrompt`.
4.  **Visual generation:** See the *Banner Pipeline* below.
5.  **Distribution:** The engine adapts and posts content to the user's connected **Telegram** channels and **Binance Square** accounts.

### 6. Banner Pipeline (how a banner is actually made)
The banner always depicts **the user's chosen mascot**. Two mechanisms enforce this:

*   **Reference image (I2I):** the mascot's `image_url` is sent to AnyModel as the `input_image` reference (`src/lib/image.ts` → `generateAnyModelImage`). Only models with image-to-image support use it; others simply ignore it.
*   **Appearance DNA:** the mascot's `physical_description` is embedded in the prompt. Only the *character core* (~400 chars: proportions, skin/fur, eyes, clothing) is used — environment/style sections are dropped so they don't conflict with the selected atmosphere.

**Safety design:** the image prompt (`getCharacterVisualPrompt` in `src/lib/character/index.ts`) is built **only** from controlled inputs — mascot DNA appearance + `mood`/`atmosphere` enums. Raw user article content (title, article text, scene descriptions) is **never** included, because image models hard-block arbitrary user text. Inputs are validated:

*   `atmosphere` must be one of `Surrealism | Pixel Art | Brick Style | Anime Style | Graffiti | Comics`, otherwise → `Surrealism`.
*   `mood` must be in the known `MOODS`, otherwise → `neutral`.
*   `sanitizeBannerPrompt()` swaps trademarked terms (e.g. `Pepe the Frog` → `a cheerful green frog`) before the prompt reaches the engine.

**Execution flow (`POST /api/ai/banner`) — synchronous and free:**

1.  Session verification (wallet signature only — no payment, no credits).
2.  `resolveDna(nftTokenId)` → if no DNA: `404`.
3.  Build + sanitize the prompt; call **`generateReliableBanner`** — the ordered engine chain from `src/lib/ai-models.ts`, with the mascot reference passed as a base64 data URL. Engines are exempted from the 256×256 probe via `IMAGE_MODEL_PROBE_POLICY`; the render is budget-bounded via `withBudget` (140s). If every engine fails, the client retries once after a cooldown.
4.  On success the image is compressed to WebP (**sharp**), pinned to **IPFS (Pinata)**, and the ready gateway URL is returned inline (`image_engine: "anymodel"`).
5.  On total failure the route returns an error (no charge, nothing to refund).

Because generation is synchronous, the client `requestBannerJob` (`src/lib/banner-client.ts`) waits up to 140s for the inline result. `maxDuration = 150` covers the AnyModel call + pinning.

### 7. Publishing
Publishing is free and permissionless for any connected wallet:
*   **Step 1 (Client):** The user signs a message (`publish article`) — no on-chain transaction.
*   **Step 2 (Off-chain Verification):** `/api/article/create` verifies the signature.
*   **Step 3 (Database):** A server-side client (Service Role) creates the record in the database, bypassing RLS (Row Level Security).

### 8. GemFun Integration (Mem-Token Launchpad)

Any profile can pin a **GemFun meme token** (launched on https://hashcoin.farm/gem). The token's address is stored in the profile (`gemfun_token`) and its buy-card is rendered on the author's Tape page.

*   **Where it lives:** `gemfun_token` column in the `profiles` table. Set in profile editing (`ProfileIdentity` → "GemFun Token Contract"), validated + lowercased on the server (`POST /api/profile`).
*   **On-chain reads (2 per profile, SSR):** `tokenCore()` + `tokens()` on the GemFun factory (`GEMFUN_ADDRESS` = `0xea48...e86`) → name, symbol, description (logo), sold, raised, mining reserve, migration state, curve %. No aggregator calls, no event polling — budget-friendly.
*   **Logo:** packed into `description` as `ipfs://<CID>|text`, resolved through the Pinata gateway (`gemLogoUrl`).
*   **Bonding-curve math (`src/lib/gemfun.ts`):**
    `reserve(sold) = sold/1000 + sold²/(45e9·1e18)`, `costFor(sold, memeOut)` — the $HASH price of `memeOut` tokens, and `memeOutForCost(sold, C)` — the exact quadratic inverse (how many tokens a given $HASH amount buys). All bigint, computed locally — **zero extra RPC** while dragging.
*   **Buy UI (`GemFunCard`):** a smooth 0–100% slider where **100% = the user's entire $HASH balance**. The handle is clamped by construction — you can only spend what you hold. The cost readout (`X / Y $HASH`) is drawn on the track itself.
*   **Transaction flow:** if `allowance < cost` → `approve(GemFun, MAX_UINT)` → `buy(token, memeOut, maxHashIn)` with 10% slippage capped at the balance. When the curve is complete or migrated (`isMigrated` / `isCurveCompleted`) the buy UI is hidden and replaced by a status note.

---

## 👤 Profile Settings & Their Impact

User profiles hide several mechanisms for customizing the protocol's operation:

| Setting | Impact on the System |
| :--- | :--- |
| **Banners** | Free. Rendered by the AnyModel engine chain with the mascot reference image, then pinned to IPFS via Pinata. |
| **Monetization** | Custom CTA links for Telegram channels, Forums, and Referral networks integrated into every article. |
| **GemFun Token** | A meme-token address from hashcoin.farm/gem. Pins the **GemFunCard** (bonding-curve progress + buy slider) under the bio on the author's Tape page. |

---

## 🛠 Tech Stack

*   **Frontend:** Next.js 14 (App Router) + TypeScript.
*   **Styling:** Tailwind CSS 4 (Native CSS variable configuration).
*   **Blockchain:** Thirdweb SDK + Base Network (mascot NFT contract priced in $PAGER, GemFun in $HASH).
*   **Launchpad:** GemFun (hashcoin.farm/gem) — bonding-curve meme-token buy-card on profile pages.
*   **Database/Auth:** Supabase (`profiles`, `mascots_dna`).
*   **AI Engine:** AnyModel (ordered text + image model chains), Jina Reader (scraping).
*   **Media:** Pinata (IPFS), sharp (WebP compression).

---

## 🔑 Environment Variables

Required in `.env` / Vercel:

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side (RLS bypass) access |
| `ANYMODEL_API_KEY` | AnyModel gateway key (text + image generation) |
| `ANYMODEL_TEXT_MODEL` | Primary text model (`ag/gemini-3-flash` by default). |
| `ANYMODEL_FALLBACK_TEXT_MODEL` | Retry text model on 429/5xx/timeout (`ag/gemini-2.5-flash-lite` by default). |
| `ANYMODEL_IMAGE_MODEL` | Primary banner engine (`xai/grok-imagine-image` by default, supports I2I, ~8s). |
| `ANYMODEL_IMAGE_FALLBACK_MODEL` / `ANYMODEL_IMAGE_FALLBACK2_MODEL` / `ANYMODEL_IMAGE_EXTRA_MODELS` | Ordered fallback chain: `flow/nano-banana-lite` → `ag/gemini-3.1-flash-image` → `xai/grok-imagine-image-2.0` → `xai/grok-imagine-image-quality` → `cx/gpt-image-2`. All defaults live in `src/lib/ai-models.ts`. |
| `ANYMODEL_VISION_FALLBACK_MODEL` | Vision model for the DNA scan (`/api/ai/analyze`), `ag/gemini-2.5-flash-lite` by default. |
| `ANYMODEL_IMAGE_SIZE` | Banner size — see `ANYMODEL_IMAGE_SIZES` in `src/lib/image.ts` (16:9, default `1792x1024`; `1280x720` is proven against the live gateway). |
| `JINA_API_KEY` | Jina Reader scraping (`/api/ai/scrape`) |
| `PINATA_JWT` | IPFS pinning (JWT auth) |
| `PINATA_API_KEY` / `PINATA_API_SECRET` | IPFS pinning (key/secret auth fallback) |
| `NEXT_PUBLIC_PINATA_GATEWAY` | Public gateway for pinned assets |
| `NEXT_PUBLIC_THIRDWEB_CLIENT_ID` | Thirdweb client for wallet + Base contract reads |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (metadata, links, OG) |
| `TG_MASCOT_BOT_TOKEN` / `TG_MASCOT_CHAT_ID` / `TG_MASCOT_TOPIC_ID` | Optional Telegram forum notifications on mascot mint |

Pinata keys must include the `pinFileToIPFS` scope (a key without it fails with `403 NO_SCOPES_FOUND`).

---

## 📦 Deployment

1.  Clone the repository.
2.  Configure `.env` (Supabase, Thirdweb, AnyModel, Pinata keys).
3.  Run `npm install` and `npm run dev`.
4.  Deploy to Vercel. `/api/ai/banner` runs synchronously (or streams SSE progress) with `maxDuration = 150` and a 140s engine-chain budget. On total failure it returns `502`; the client retries once after a cooldown. Streaming requires a plan that allows long-running functions.

---

*Pager — Media owned by those who create and support it. $HASH Power.*
