import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Coins, Droplets, FileText, Layers, Lock, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Whitepaper — Pager (PAGER)",
  description:
    "A plain-language whitepaper for PAGER by Look Hook: fair launch on GemFun, live Uniswap V3 trading, NFT mining and token utility inside Pager.",
};

const tokenAddress = "0x31cf45b15c17befa20f8e031a935daa398568e40";
const gemFunUrl = "https://hashcoin.farm/gem/0x31cf45b15c17befa20f8e031a935daa398568e40";
const uniswapPoolUrl = "https://app.uniswap.org/explore/pools/base/0xFd39C7CAf9B1Cc5317989d6bAAF98141B2a81644";
const uniswapPoolAddress = "0xFd39C7CAf9B1Cc5317989d6bAAF98141B2a81644";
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
      "Locked within the smart contract. Accessible only through NFT Inventory staking.",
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
    text: "Everyone buys through the same bonding curve using HASH. No presale, no VC allocation, no special entry price.",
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
    title: "NFT mining starts",
    text: "After the DEX listing is live, Inventory NFTs can be staked to mine from the 30% contract reserve.",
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
    text: "GemFun contracts are published and verified on Basescan for public review.",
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
    term: "Staking",
    meaning: "Locking an NFT in a contract to earn rewards over time.",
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
              <span className="badge badge--green">Live on Uniswap</span>
            </div>

            <div className="space-y-5">
              <p className="section-label">Pager / PAGER</p>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.05]">
                A simple token for an open media ecosystem.
              </h1>
              <p className="typography-body text-lg md:text-xl text-[var(--text-dim)] max-w-2xl">
                Pager turns crypto writing into onchain identity. NFT mascots give every author a voice and a face.
                PAGER connects the economy around them: publishing, rewards and NFT mining.
              </p>
            </div>

            <div className="card p-5 md:p-6 max-w-2xl">
              <p className="section-label mb-3">In one sentence</p>
              <p className="text-[15px] md:text-base leading-relaxed">
                PAGER is the utility token of Pager: launched fairly through a bonding curve, traded on Uniswap V3,
                and distributed to the community through NFT mining.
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
                ["mining", "NFT mining"],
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
                    text: "Inventory NFTs unlock access to the mining reserve.",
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
              lead="Pager is a place to write, publish and be rewarded. Today some paid actions still use HASH. The next stage moves them to PAGER, so the value created by the community stays inside the ecosystem."
            >
              <div className="card overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="p-5 md:p-6 border-b md:border-b-0 md:border-r border-[var(--border)] space-y-3">
                    <p className="section-label">Now</p>
                    <p className="text-[15px] leading-relaxed">
                      Likes and publication payments are temporarily paid in HASH while the media layer is being tested.
                    </p>
                  </div>
                  <div className="p-5 md:p-6 space-y-3">
                    <p className="section-label">Next update</p>
                    <p className="text-[15px] leading-relaxed">
                      These flows will move to PAGER: readers pay in the ecosystem token, authors earn it, and the token
                      becomes the default unit of Pager’s economy.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-2">
                <KeyValue label="Network" value="Base" />
                <KeyValue label="Token" value="PAGER" />
                <KeyValue label="Launch" value="GemFun Protocol" />
                <KeyValue label="Quote asset" value="HASH" />
                <KeyValue label="Market" value="Uniswap V3" />
                <KeyValue label="Extra utility" value="Inventory NFT staking" />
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
                  Before migration, PAGER can only be bought and sold through the bonding curve against HASH. Wallet-to-wallet
                  transfers are switched off so nobody can sell OTC ahead of the public market or front-run the listing.
                  Full trading opens only after Uniswap V3 is live.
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
              id="mining"
              index="04"
              title="NFT mining"
              lead="The 30% mining reserve is not distributed by hand. It stays locked in the contract and becomes available through Inventory NFT staking after the DEX listing."
            >
              <div className="card p-5 md:p-6 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-8 items-center">
                <div className="space-y-4">
                  <p className="section-label">Mining flow</p>
                  <ol className="space-y-3 text-[14px] md:text-[15px] leading-relaxed">
                    <li className="flex gap-3">
                      <span className="font-bold">1.</span>
                      <span>Get an eligible item from the Inventory collection.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold">2.</span>
                      <span>Stake it after migration is complete.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold">3.</span>
                      <span>Mine PAGER from the locked 30% contract reserve.</span>
                    </li>
                  </ol>
                  <p className="text-[13px] text-[var(--text-dim)]">
                    Rewards depend on the contract rules and the amount of time the NFT is staked. No fixed APY is promised.
                  </p>
                  <a href={gemFunUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                    Start Mining <ArrowUpRight size={13} />
                  </a>
                </div>
                <div className="border border-[var(--border)] rounded-xl p-5 bg-[var(--surface)] text-center space-y-2">
                  <Layers size={20} className="mx-auto text-[var(--text-dim)]" />
                  <p className="text-3xl font-bold tracking-tight">30%</p>
                  <p className="section-label">Mining reserve</p>
                </div>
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
              lead="The token becomes useful step by step. The media product works now; the PAGER payment layer comes next."
            >
              <div className="space-y-4">
                {[
                  {
                    stage: "Stage 1 — live",
                    title: "Media layer",
                    text: "Authors publish stories with NFT mascots. Likes and publication fees currently use HASH.",
                  },
                  {
                    stage: "Stage 2 — next",
                    title: "PAGER payments",
                    text: "Likes and publication fees switch from HASH to PAGER, making the token the default unit of Pager.",
                  },
                  {
                    stage: "Stage 3 — after DEX",
                    title: "Mining & ecosystem",
                    text: "NFT staking opens, and PAGER becomes the link between readers, authors and Inventory holders.",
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
                <div className="flex flex-wrap gap-3">
                  <a href={gemFunUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                    GemFun launch <ArrowUpRight size={13} />
                  </a>
                  <a href={uniswapPoolUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                    Uniswap pool <ArrowUpRight size={13} />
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
