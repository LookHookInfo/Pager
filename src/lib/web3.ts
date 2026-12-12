import { createThirdwebClient } from "thirdweb";
import { MASCOTS_ABI } from "@/lib/contracts/mascots-abi";

export const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID || "",
});

export const HASH_TOKEN_ADDRESS = "0xA9B631ABcc4fd0bc766d7C0C8fCbf866e2bB0445";
export const PAGER_TOKEN_ADDRESS = "0x31cF45b15c17BeFA20F8e031a935DaA398568e40";
export const MASCOTS_CONTRACT_ADDRESS = "0x2C09C349541d8a4D8A5Dc8A0dfa35dd1fa3B3bc6";

export { MASCOTS_ABI };
