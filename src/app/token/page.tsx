import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Coins, Droplets, FileText, Layers, Lock, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Whitepaper — Pager (PAGER)",
  description:
    "A plain-language whitepaper for PAGER by Look Hook: fair launch on GemFun, live Uniswap V3 trading, and the onchain mascot economy powered by PAGER.",
};

const tokenAddress = "0x31cf45b15c17befa20f8e031a935daa398568e40";
const mascotAddress = "0x2C09C349541d8a4D8A5Dc8A0dfa35dd1fa3B3bc6";
const gemFunUrl = "https://hashcoin.farm/gem/0x31cf45b15c17befa20f8e031a935daa398568e40";
const uniswapPoolUrl = "https://app.uniswap.org/explore/pools/base/0xFd39C7CAf9B1Cc5317989d6bAAF98141B2a81644";
const uniswapPoolAddress = "0xFd39C7CAf9B1Cc5317989d6bAAF98141B2a81644";
const tokenBasescanUrl = "https://basescan.org/token/0x31cf45b15c17befa20f8e031a935daa398568e40";
const mascotBasescanUrl = "https://basescan.org/address/0x2C09C349541d8a4D8A5Dc8A0dfa35dd1fa3B3bc6";
const lookHookUrl = "https://lookhook.info";
const founderLinkedInUrl = "https://www.linkedin.com/in/konstantin-moiseev/";

const distribution = [
  {
    name: "Bonding Curve",
    value: "30%",
    width: "w-[30%]",
    color: "bg-[var(--accent)]",
    description:
      "Available for the community at the early stage. The price increases gradually according to a mathematical bonding curve.",
  },
  {
    name: "Liquidity Lock",
    value: "30%",
    width: "w-[30%]",
    color: "bg-[var(--text-dim)]",
    description:
      "Upon completion of the sale, these tokens are automatically burned along with the liquidity pair on Uniswap V3. Rug-pull is impossible.",
  },
  {
    name: "Mining Reserve",
    value: "30%",
    width: "w-[30%]",
    color: "bg-[var(--yellow)]",
    description:
      "Held in reserve for future NFT-based mining and community incentives. Staking is not live yet.",
  },
  {
    name: "CEX Listing",
    value: "10%",
    width: "w-[10%]",
    color: "bg-[#a371f7]",
    description:
      "Reserved for listing on centralized exchanges (expected). CEX in development.",
  },
];

const launchSteps = [
  {
    number: "01",
    title: "Fair launch on GemFun",
    text: "Everyone buys through the same public bonding curve. No presale, no VC allocation, no special entry price.",
  },
  {
    number: "02",
    title: "Transfers stay closed",
    text: "While the curve is running, wallet-to-wallet transfers are disabled. This blocks front-running and off-market deals.",
  },
  {
    number: "03",
    title: "Migration to Uniswap V3",
    text: "When the curve completes, liquidity moves to Uniswap V3 and trading unlocks automatically.",
  },
  {
    number: "04",
    title: "PAGER goes to work",
    text: "Creators use PAGER to forge mascots and mint Keys. The same token carries creation fees, mint payments and royalties.",
  },
];

const securityPoints = [
  {
    icon: Lock,
    title: "Activation is hardcoded",
    text: "startTrading() is the final step of migration. It cannot be skipped or moved earlier.",
  },
  {
    icon: ShieldCheck,
    title: "Contracts are open",
    text: "GemFun, PAGER and mascot contracts are published and verified on Basescan for public review.",
  },
  {
    icon: Droplets,
    title: "Liquidity cannot be pulled",
    text: "Liquidity management is transferred to a dead address after migration.",
  },
  {
    icon: Coins,
    title: "Supply is capped",
    text: "The 1,000,000,000 supply limit and all distributions are enforced by contract code.",
  },
];

const glossary = [
  {
    term: "Bonding curve",
    meaning: "A public sale where the token price rises by a fixed rule as more people buy.",
  },
  {
    term: "DEX",
    meaning: "A decentralized exchange. For PAGER this is Uniswap V3 on Base.",
  },
  {
    term: "CEX",
    meaning: "A centralized exchange. The 10% CEX allocation is reserved for a future listing.",
  },
  {
    term: "Liquidity / LP",
    meaning: "The pool of tokens that lets people trade without a middleman.",
  },
  {
    term: "Mascot Key",
    meaning: "An ERC-1155 token on Base representing one share of a mascot. Each mascot is capped at 10,000 Keys.",
  },
  {
    term: "Royalty",
    meaning: "A 20% fee set by ERC-2981 and paid to the team on secondary sales.",
  },
];

function Section({
  id,
  index,
  title,
  lead,
  children,
}: {
  id: string;
  index: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-[var(--border)] pt-12 md:pt-16 space-y-8">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="section-label">{index}</span>
          <span className="h-px w-8 bg-[var(--border)]" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>
        {lead && (
          <p className="typography-body text-[var(--text-dim)] max-w-2xl text-base md:text-lg">{lead}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function KeyValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 border-b border-[var(--border)] last:border-b-0">
      <span className="text-[13px] text-[var(--text-dim)]">{label}</span>
      <span className="text-[13px] font-semibold text-right">{value}</span>
    </div>
  );
}

export default function WhitepaperPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <Navbar />

      <header className="border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-14 md:pb-20">
          <div className="max-w-3xl space-y-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge--accent">Whitepaper</span>
              <span className="badge badge--dim">Base</span>
              <span className="badge badge--dim">By Look Hook</span>
              <span className="badge badge--dim">GemFun launch</span>
              <span className="badge badge--dim">Mascots in PAGER</span>
              <span className="badge badge--green">Live on Uniswap</span>
            </div>

            <div className="space-y-5">
              <p className="section-label">Pager / PAGER</p>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.05]">
                A simple token for an open media ecosystem.
              </h1>
              <p className="typography-body text-lg md:text-xl text-[var(--text-dim)] max-w-2xl">
                Pager turns crypto writing into onchain identity. NFT mascots give every author a voice and a face.
                PAGER powers the economy around them: forging mascots, minting Keys and creator rewards.
              </p>
            </div>

            <div className="card p-5 md:p-6 max-w-2xl">
              <p className="section-label mb-3">In one sentence</p>
              <p className="text-[15px] md:text-base leading-relaxed">
                PAGER is the utility token of Pager: launched fairly through a bonding curve, traded on Uniswap V3,
                and used onchain to create and mint mascot Keys.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a href="#summary" className="btn btn--primary">
                Read the paper <ArrowRight size={14} />
              </a>
              <a href={gemFunUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                Launchpad <ArrowUpRight size={14} />
              </a>
              <a href={uniswapPoolUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                Uniswap pool <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[180px_minmax(0,1fr)] gap-10 md:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-3">
              <p className="section-label">Contents</p>
              {[
                ["summary", "Summary"],
                ["utility", "Utility"],
                ["tokenomics", "Tokenomics"],
                ["launch", "Launch"],
                ["mascots", "Mascot economy"],
                ["security", "Security"],
                ["team", "Team"],
                ["rollout", "Pager rollout"],
                ["details", "Contract & glossary"],
              ].map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="block text-[13px] text-[var(--text-dim)] hover:text-[var(--text)] transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </aside>

          <div className="min-w-0 space-y-14 md:space-y-20">
            <Section
              id="summary"
              index="00"
              title="The short version"
              lead="No long forms and no insider lists. The rules live in the contract and apply to everyone equally."
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    icon: FileText,
                    title: "For authors",
                    text: "A token for publishing and reader rewards inside Pager.",
                  },
                  {
                    icon: Layers,
                    title: "For holders",
                    text: "Mascot Keys are forged, minted and traded entirely in PAGER.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "For everyone",
                    text: "A capped supply, a public launch and liquidity beyond team control.",
                  },
                ].map((item) => (
                  <div key={item.title} className="card p-5 space-y-3">
                    <item.icon size={18} className="text-[var(--text-dim)]" />
                    <h3 className="text-[15px] font-semibold">{item.title}</h3>
                    <p className="text-[13px] leading-relaxed text-[var(--text-dim)]">{item.text}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section
              id="utility"
              index="01"
              title="Why PAGER exists"
              lead="Pager is a place to write and publish. Writing, AI rewriting, banners and distribution are free — the product is built around storytelling, not paywalls. PAGER is the token that ties the live onchain economy together."
            >
              <div className="card overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="p-5 md:p-6 border-b md:border-b-0 md:border-r border-[var(--border)] space-y-3">
                    <p className="section-label">Now</p>
                    <p className="text-[15px] leading-relaxed">
                      Publishing, AI rewriting and banner generation are free for every connected wallet. Creating and
                      minting mascots is paid in PAGER.
                    </p>
                  </div>
                  <div className="p-5 md:p-6 space-y-3">
                    <p className="section-label">Next update</p>
                    <p className="text-[15px] leading-relaxed">
                      More of the Pager economy — reader rewards and on-chain incentives — settles in PAGER.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-2">
                <KeyValue label="Network" value="Base" />
                <KeyValue label="Token" value="PAGER" />
                <KeyValue label="Launch" value="GemFun Protocol" />
                <KeyValue label="Mascot payments" value="PAGER" />
                <KeyValue label="Market" value="Uniswap V3" />
                <KeyValue label="Royalties" value="20% (ERC-2981)" />
              </div>

              <div className="border-l-2 border-[var(--accent)] pl-5 py-1">
                <p className="text-[15px] leading-relaxed">
                  Pager is fully self-contained: everything inside the mascot economy is priced in PAGER. You do not need
                  any other token to create, mint or trade mascots.
                </p>
              </div>
            </Section>

            <Section
              id="tokenomics"
              index="02"
              title="Tokenomics"
              lead="The supply is strictly capped at 1,000,000,000 PAGER. The split below is enforced by the smart contract, not by a spreadsheet."
            >
              <div className="card p-5 md:p-6 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="section-label">Total supply</p>
                      <p className="text-3xl md:text-4xl font-bold tracking-tight mt-1">1,000,000,000</p>
                    </div>
                    <span className="text-[13px] text-[var(--text-dim)]">PAGER</span>
                  </div>
                  <div className="h-3 w-full flex overflow-hidden rounded-full bg-[var(--surface-dim)]">
                    {distribution.map((item) => (
                      <div key={item.name} className={`${item.width} ${item.color}`} />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  {distribution.map((item) => (
                    <div key={item.name} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{item.value}</span>
                        <span className="text-[13px] font-semibold">{item.name}</span>
                      </div>
                      <p className="text-[13px] leading-relaxed text-[var(--text-dim)]">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    icon: Coins,
                    title: "0% protocol fee",
                    text: "No hidden fee is taken by the launch protocol during the curve.",
                  },
                  {
                    icon: Check,
                    title: "No presale, no VC round",
                    text: "Every participant enters through the same public mechanism.",
                  },
                  {
                    icon: ArrowUpRight,
                    title: "CEX listing in development",
                    text: "10% of the supply is reserved for a future centralized exchange listing.",
                  },
                  {
                    icon: Layers,
                    title: "One token, one economy",
                    text: "Mascot creation fees, mint payments and royalties all settle in PAGER.",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3 p-4 border border-[var(--border)] rounded-xl">
                    <item.icon size={16} className="mt-0.5 shrink-0 text-[var(--text-dim)]" />
                    <div className="space-y-1">
                      <p className="text-[14px] font-semibold">{item.title}</p>
                      <p className="text-[13px] leading-relaxed text-[var(--text-dim)]">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Section
              id="launch"
              index="03"
              title="How the launch works"
              lead="The launch has two phases: a public bonding curve on GemFun, then a permanent market on Uniswap V3."
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {launchSteps.map((step) => (
                  <div key={step.number} className="card p-5 md:p-6 space-y-3">
                    <span className="section-label">{step.number}</span>
                    <h3 className="text-[17px] font-semibold tracking-tight">{step.title}</h3>
                    <p className="text-[14px] leading-relaxed text-[var(--text-dim)]">{step.text}</p>
                  </div>
                ))}
              </div>

              <div className="card p-5 md:p-6">
                <p className="section-label mb-3">Why transfers are disabled during the curve</p>
                <p className="text-[14px] md:text-[15px] leading-relaxed text-[var(--text-dim)]">
                  Before migration, PAGER could only be bought and sold through the bonding curve. Wallet-to-wallet
                  transfers were switched off so nobody could sell OTC ahead of the public market or front-run the listing.
                  Full trading opened once Uniswap V3 went live.
                </p>
              </div>

              <div className="card p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="section-label">Live market</p>
                  <span className="badge badge--green">Trading now</span>
                </div>
                <p className="text-[14px] md:text-[15px] leading-relaxed text-[var(--text-dim)]">
                  PAGER is trading on Uniswap V3 on Base. The migrated pool is public and can be checked directly.
                </p>
                <div className="space-y-1">
                  <p className="text-[11px] text-[var(--text-dim)]">Pool address</p>
                  <p className="font-mono text-[12px] md:text-[13px] break-all">{uniswapPoolAddress}</p>
                </div>
                <a href={uniswapPoolUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                  Open Uniswap pool <ArrowUpRight size={13} />
                </a>
              </div>
            </Section>

            <Section
              id="mascots"
              index="04"
              title="The mascot economy"
              lead="PAGER is already the currency of the mascot market on Base. Every mascot is an ERC-1155 Key, and every payment is in PAGER."
            >
              <div className="card p-5 md:p-6 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-8 items-center">
                <div className="space-y-4">
                  <p className="section-label">How it works</p>
                  <ol className="space-y-3 text-[14px] md:text-[15px] leading-relaxed">
                    <li className="flex gap-3">
                      <span className="font-bold">1.</span>
                      <span>
                        Forge a mascot. A paid mascot costs 500 PAGER; free mascots cost nothing. You receive the first
                        Key and set the mint price.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold">2.</span>
                      <span>Mint Keys. Buyers pay the price in PAGER: 95% goes to the creator, 5% to the team.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold">3.</span>
                      <span>Trade on the secondary market. A 20% royalty (ERC-2981) goes to the team on every resale.</span>
                    </li>
                  </ol>
                  <p className="text-[13px] text-[var(--text-dim)]">
                    Each mascot is capped at 10,000 Keys, and the whole collection at 10,000 mascots. Creators can change
                    the price at any time — setting it to 0 makes the mascot free to mint.
                  </p>
                  <Link href="/mascots" className="btn btn--primary btn--sm">
                    Explore mascots <ArrowRight size={13} />
                  </Link>
                </div>
                <div className="border border-[var(--border)] rounded-xl p-5 bg-[var(--surface)] text-center space-y-2">
                  <Layers size={20} className="mx-auto text-[var(--text-dim)]" />
                  <p className="text-3xl font-bold tracking-tight">10k</p>
                  <p className="section-label">Keys per mascot</p>
                </div>
              </div>

              <div className="border-l-2 border-[var(--accent)] pl-5 py-1">
                <p className="text-[15px] leading-relaxed">
                  A 30% mining reserve is held for future community incentives and NFT-based rewards. Staking is not live
                  yet; the mascot economy is live now.
                </p>
              </div>
            </Section>

            <Section
              id="security"
              index="05"
              title="Security by design"
              lead="The important rules are not promises from a team. They are written into the contracts that run on Base."
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {securityPoints.map((point) => (
                  <div key={point.title} className="card p-5 md:p-6 space-y-3">
                    <point.icon size={18} className="text-[var(--text-dim)]" />
                    <h3 className="text-[15px] font-semibold">{point.title}</h3>
                    <p className="text-[13px] md:text-[14px] leading-relaxed text-[var(--text-dim)]">{point.text}</p>
                  </div>
                ))}
              </div>

              <div className="border-l-2 border-[var(--accent)] pl-5 py-1">
                <p className="text-[15px] leading-relaxed">
                  After migration, liquidity management is moved to a dead address. The pool cannot be withdrawn by the
                  team, and ownership is renounced permanently.
                </p>
              </div>
            </Section>

            <Section
              id="team"
              index="06"
              title="Built by Look Hook"
              lead="Pager is developed by Look Hook, a Web3 team building open products around identity, media and onchain communities."
            >
              <div className="card p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p className="section-label">Development team</p>
                  <h3 className="text-2xl font-bold tracking-tight">Look Hook</h3>
                  <p className="text-[14px] leading-relaxed text-[var(--text-dim)]">
                    The team behind Pager and the wider Look Hook ecosystem: product, smart contracts, AI media tooling and
                    long-term ecosystem development.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a href={lookHookUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                      Website <ArrowUpRight size={13} />
                    </a>
                    <a href="https://x.com/LookHookInfo" target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                      X / Twitter <ArrowUpRight size={13} />
                    </a>
                    <a href="mailto:admin@lookhook.info" className="btn btn--ghost btn--sm">
                      Email <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>

                <div className="space-y-4 md:border-l md:border-[var(--border)] md:pl-8">
                  <p className="section-label">Founder</p>
                  <h3 className="text-2xl font-bold tracking-tight">Konstantin Moiseev</h3>
                  <p className="text-[14px] leading-relaxed text-[var(--text-dim)]">
                    Founder of the Look Hook team. He contributed $15,000 in early investment to bring Pager and the PAGER
                    ecosystem to life.
                  </p>
                  <a
                    href={founderLinkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold hover:text-[var(--text-dim)] transition-colors"
                  >
                    LinkedIn <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-6 items-center border border-[var(--border)] rounded-xl p-5 md:p-6">
                <div>
                  <p className="text-3xl font-bold tracking-tight">$15,000</p>
                  <p className="section-label mt-1">Founder investment</p>
                </div>
                <p className="text-[14px] leading-relaxed text-[var(--text-dim)]">
                  Initial funding was provided by the team founder. It does not change the public launch rules: there is no
                  presale, no VC allocation and no special price for early participants.
                </p>
              </div>
            </Section>

            <Section
              id="rollout"
              index="07"
              title="Pager rollout"
              lead="The token becomes useful step by step. The media product and the mascot economy work now; broader rewards come next."
            >
              <div className="space-y-4">
                {[
                  {
                    stage: "Stage 1 — live",
                    title: "Media layer",
                    text: "Authors publish stories with mascot Keys. Writing, AI banners and the PAGER mascot market are live.",
                  },
                  {
                    stage: "Stage 2 — next",
                    title: "PAGER rewards",
                    text: "PAGER powers reader and creator rewards across Pager.",
                  },
                  {
                    stage: "Stage 3 — later",
                    title: "Mining & ecosystem",
                    text: "Mascot-based rewards open, and PAGER becomes the link between readers, authors and Key holders.",
                  },
                ].map((item) => (
                  <div
                    key={item.stage}
                    className="grid grid-cols-1 md:grid-cols-[160px_minmax(0,1fr)] gap-2 md:gap-6 py-5 border-b border-[var(--border)] last:border-b-0"
                  >
                    <span className="section-label pt-1">{item.stage}</span>
                    <div className="space-y-1.5">
                      <h3 className="text-[16px] font-semibold">{item.title}</h3>
                      <p className="text-[14px] leading-relaxed text-[var(--text-dim)]">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Section
              id="details"
              index="08"
              title="Contract & glossary"
              lead="Check the contract yourself before buying. If you are new to crypto, the short definitions below explain the words used in this paper."
            >
              <div className="card p-5 md:p-6 space-y-5">
                <div className="space-y-2">
                  <p className="section-label">PAGER contract · Base</p>
                  <p className="font-mono text-[12px] md:text-[13px] break-all leading-relaxed">{tokenAddress}</p>
                </div>
                <div className="space-y-2">
                  <p className="section-label">Mascot Keys contract · Base</p>
                  <p className="font-mono text-[12px] md:text-[13px] break-all leading-relaxed">{mascotAddress}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a href={gemFunUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                    GemFun launch <ArrowUpRight size={13} />
                  </a>
                  <a href={uniswapPoolUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                    Uniswap pool <ArrowUpRight size={13} />
                  </a>
                  <a href={tokenBasescanUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                    PAGER on Basescan <ArrowUpRight size={13} />
                  </a>
                  <a href={mascotBasescanUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                    Mascot contract <ArrowUpRight size={13} />
                  </a>
                  <Link href="/mascots" className="btn btn--ghost btn--sm">
                    Explore mascots <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                {glossary.map((item) => (
                  <div key={item.term} className="py-4 border-b border-[var(--border)] space-y-1.5">
                    <p className="text-[14px] font-semibold">{item.term}</p>
                    <p className="text-[13px] leading-relaxed text-[var(--text-dim)]">{item.meaning}</p>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <p className="text-[12px] leading-relaxed text-[var(--text-dim)]">
                  This page is a plain-language summary of the PAGER protocol. Final parameters are enforced by the smart
                  contracts on Base. Always verify the contract address and understand the risks before participating.
                </p>
              </div>
            </Section>
          </div>
        </div>
      </div>
    </main>
  );
}
