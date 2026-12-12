import { resolveDnaFromDb, resolveNftDna } from "./nft";
import { normalizeIpfs } from "@/lib/ipfs";
import type { CustomDna } from "./index";

/**
 * Resolves mascot DNA and returns a ready-to-use CustomDna object.
 * Supabase is the source of truth, so it is queried first (one query);
 * the on-chain URI is only used as a fallback for external tokens.
 * Returns null if the token has no DNA.
 */
export async function resolveDna(tokenId: string): Promise<CustomDna | null> {
  const metadata = (await resolveDnaFromDb(tokenId)) || (await resolveNftDna(tokenId));
  if (!metadata) return null;

  return {
    name: metadata.name,
    personality: metadata.pager_dna.personality,
    voice: metadata.pager_dna.voice || metadata.pager_dna.personality,
    physical_description: metadata.pager_dna.physical_description,
    image_url: normalizeIpfs(metadata.image),
  };
}
