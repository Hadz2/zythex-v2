/**
 * Launch Case reward pool. DEMO ONLY: no reward is issued, saved, claimed or redeemed.
 *
 * The outcome is chosen (weighted) BEFORE the reveal animation starts; the cycling is presentation.
 * Weights are placeholders pending the owner's decision and a legal review of promotional rules.
 * Gold is reserved for the legendary voucher.
 */

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export type Reward = {
  id: string;
  rarity: Rarity;
  /** Big text on the card and the dialog headline. */
  title: string;
  /** One line under the title. */
  sub: string;
  /** Relative weight. PLACEHOLDER until confirmed. */
  weight: number;
  image?: string;
  finish: { bg: string; ink: string; soft: string; glow: string; logo: "teal" | "white" };
  /** The same finish for the 3D card (canvas texture): gradient stops plus optional effects. */
  tex: { stops: string[]; holo?: boolean; gold?: boolean };
};

export const RARITY_LABEL: Record<Rarity, string> = { common: "Common", uncommon: "Uncommon", rare: "Rare", epic: "Epic", legendary: "Legendary" };

export const REWARDS: Reward[] = [
  {
    id: "bogo", rarity: "common", title: "BOGO", sub: "Buy one, get one free", weight: 62,
    image: "/c5f/vials/bpc-157-10mg-sm.webp",
    tex: { stops: ["#F7F9F9", "#CDD4D4", "#F0F3F3", "#BAC3C3"] },
    finish: { bg: "repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 1px,transparent 1px 3px),linear-gradient(128deg,#F7F9F9 0%,#CDD4D4 34%,#F0F3F3 56%,#BAC3C3 82%,#E5EAEA 100%)", ink: "#0A3D3E", soft: "#3E5F5F", glow: "#d9e6e6", logo: "teal" },
  },
  {
    id: "bogo-h2o", rarity: "uncommon", title: "BOGO + H₂O", sub: "Plus a free Zythex H₂O", weight: 20,
    image: "/c5f/vials/zythex-h2o-10ml-sm.webp",
    tex: { stops: ["#E9FBF8", "#B4ECE4", "#8FD9CF"] },
    finish: { bg: "radial-gradient(circle at 80% 20%,rgba(255,255,255,.75),transparent 55%),linear-gradient(135deg,#E9FBF8 0%,#B4ECE4 45%,#8FD9CF 100%)", ink: "#0A3D3E", soft: "#2F6662", glow: "#8FD9CF", logo: "teal" },
  },
  {
    id: "bogo-ghk", rarity: "rare", title: "BOGO + GHK-Cu", sub: "Plus a free GHK-Cu 50 mg", weight: 12,
    image: "/c5f/vials/ghk-cu-50mg-sm.webp",
    tex: { stops: ["#0E5E6B", "#0A3D52", "#0B2A44"] },
    finish: { bg: "radial-gradient(circle at 78% 18%,rgba(120,200,255,.45),transparent 55%),linear-gradient(140deg,#0E5E6B 0%,#0A3D52 55%,#0B2A44 100%)", ink: "#FFFFFF", soft: "rgba(220,240,255,.8)", glow: "#3AA8E0", logo: "white" },
  },
  {
    id: "bogo-ship", rarity: "epic", title: "BOGO + Free Shipping", sub: "Plus free shipping on the order", weight: 5.5,
    image: "/c5f/pouch/final-sm.webp",
    tex: { stops: ["#F4F6F8", "#D9DEE4", "#F1F3F5"], holo: true },
    finish: { bg: "linear-gradient(115deg,rgba(143,243,230,.55),rgba(185,168,255,.5) 35%,rgba(255,198,230,.5) 60%,rgba(95,215,201,.55)),linear-gradient(135deg,#F4F6F8 0%,#D9DEE4 50%,#F1F3F5 100%)", ink: "#0B2A2C", soft: "#4A5560", glow: "#C9B8FF", logo: "teal" },
  },
  {
    id: "voucher-800", rarity: "legendary", title: "$800", sub: "Zythex store voucher", weight: 0.5,
    tex: { stops: ["#0A3D3E", "#0B2A2C", "#06201F"], gold: true },
    finish: { bg: "radial-gradient(circle at 82% 22%,rgba(255,226,140,.55),transparent 50%),linear-gradient(135deg,#0A3D3E 0%,#0B2A2C 55%,#06201F 100%)", ink: "#F4D27A", soft: "rgba(244,210,122,.82)", glow: "#E8B84A", logo: "white" },
  },
];

export const CAMPAIGN = {
  id: "launch",
  name: "Zythex Launch Case",
  /** Demo mode is forced on: there is no issuing, claiming or redemption code anywhere. */
  demo: true,
  /** Shown in the disclosure until real odds are approved. */
  oddsPending: true,
  /** Reveal length (ms) and number of swaps. Brief: 4–6 s, slowing down. */
  cycleMs: 5200,
  swaps: 26,
};

export function pickReward(rand = Math.random): Reward {
  const total = REWARDS.reduce((s, r) => s + r.weight, 0);
  let x = rand() * total;
  for (const r of REWARDS) { if ((x -= r.weight) < 0) return r; }
  return REWARDS[0];
}

/** Display order for the reveal: rewards alternate (never the same twice in a row) and end on the result. */
export function revealSequence(result: Reward, n = CAMPAIGN.swaps, rand = Math.random): Reward[] {
  const seq: Reward[] = [];
  let prev = -1;
  for (let i = 0; i < n - 1; i++) {
    let k = Math.floor(rand() * REWARDS.length);
    if (k === prev) k = (k + 1) % REWARDS.length;
    seq.push(REWARDS[k]); prev = k;
  }
  if (seq[seq.length - 1] === result) seq[seq.length - 1] = REWARDS[(REWARDS.indexOf(result) + 1) % REWARDS.length];
  seq.push(result);
  return seq;
}

/** Time each item stays on screen: fast at first, slowing to a stop, summing to CAMPAIGN.cycleMs. */
export function revealTimings(n = CAMPAIGN.swaps, total = CAMPAIGN.cycleMs, min = 55): number[] {
  const w = Array.from({ length: n }, (_, i) => Math.pow(i / (n - 1), 2.6));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => min + ((total - min * n) * x) / sum);
}
