/**
 * Launch Case rewards: the nine cards in case-rewards.json (a verbatim copy of the artwork's rewards.json;
 * the parent theme reads the same file in inc/case.php). Card text and rarity are baked into the artwork.
 *
 * Odds: integer weights totalling 100 000, in file order. An opening draws ONE uniform integer 0–99 999 and
 * takes the first reward whose cumulative (exclusive) upper bound is above it. On the live site the server
 * draws and stores the result before the case opens; the preview simulates that in the browser. Either way
 * the outcome is fixed BEFORE the reveal animation starts; the cycling is presentation only.
 */

import { WP } from "./site";
import FILE from "./case-rewards.json";

export type Rarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary" | "Mythic";
export type Reward = {
  id: string;
  rarity: Rarity;
  /** Accessible name of the reward (the card artwork carries the same text). */
  reward: string;
  /** Integer weight out of TOTAL. */
  weight: number;
  /** Card artwork, 1200 × 720 WebP with transparent rounded corners (5:3). */
  src: string;
  /** Light colour for the slot glow while this card shows. */
  glow: string;
};

export const TOTAL = 100000;
const GLOW: Record<Rarity, string> = { Common: "#DCE7FA", Uncommon: "#78ABED", Rare: "#78abed", Epic: "#B58CFF", Legendary: "#F2C76B", Mythic: "#9FE8FF" };
type Row = { id: string; rarity: string; reward: string; weight: number; webp: string };

function build(rows: Row[]): Reward[] {
  return rows.map((r) => ({ id: r.id, rarity: r.rarity as Rarity, reward: r.reward, weight: r.weight, src: `/c5v/rewards/${r.webp}`, glow: GLOW[r.rarity as Rarity] ?? "#78abed" }));
}

/** The table is only usable when it is exactly what the brief says: integer weights summing to TOTAL. */
export function validTable(list: { weight: number }[]) {
  return list.length > 0 && list.every((r) => Number.isInteger(r.weight) && r.weight > 0) && list.reduce((a, r) => a + r.weight, 0) === TOTAL;
}

/** On WordPress the page also gets the server's copy (window.ZXWP.caseRewards); both come from the same file. */
function table(): Reward[] {
  const own = build(FILE as Row[]);
  if (!WP || typeof window === "undefined") return own;
  const srv = (window as unknown as { ZXWP?: { caseRewards?: Row[] } }).ZXWP?.caseRewards;
  if (srv && srv.length === own.length && srv.every((r, i) => r.id === own[i].id && r.weight === own[i].weight)) return own;
  return srv && srv.length ? build(srv) : own;
}

export const REWARDS: Reward[] = table();
export const LIVE_CASE = WP;
export const byId = (id: string) => REWARDS.find((r) => r.id === id);

/** Displayed odds, from the same weights the draw uses: 65%, 2.75%, 0.195%, 0.005%… */
export const oddsPct = (r: Reward) => `${r.weight / (TOTAL / 100)}%`;

/** Cumulative exclusive upper bounds, in file order. */
export function bounds(list: { weight: number }[] = REWARDS) {
  let acc = 0;
  return list.map((r) => (acc += r.weight));
}
/** The reward index for one integer outcome 0…TOTAL-1 (−1 only for an invalid table). */
export function indexFor(n: number, ub = bounds()) {
  for (let i = 0; i < ub.length; i++) if (n < ub[i]) return i;
  return -1;
}
/** Uniform secure integer 0…max-1 (rejection sampling, no modulo bias). */
export function secureInt(max = TOTAL) {
  const lim = Math.floor(0x100000000 / max) * max, a = new Uint32Array(1);
  for (;;) { crypto.getRandomValues(a); if (a[0] < lim) return a[0] % max; }
}

export const CAMPAIGN = {
  id: "launch",
  name: "Zythex Launch Case",
  /** Reveal length (ms) after the first card has risen, and number of cards shown. */
  cycleMs: 3400,
  swaps: 18,
};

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

/**
 * Reveal position, in cards, after `u` of the cycle (0…1): one continuous curve from 0 to n-1, fast at first
 * and decelerating to rest exactly on the last card (zero velocity at u = 1, so there is nothing to snap).
 * A 6% ease-in softens the start. Pure function of elapsed time: frame drops never change where it lands.
 */
export function revealPos(u: number, n = CAMPAIGN.swaps) {
  if (u <= 0) return 0;
  if (u >= 1) return n - 1;
  const decel = 1 - Math.pow(1 - u, 2.4);
  const s = Math.min(1, u / 0.06), easeIn = s * s * (3 - 2 * s);
  return (n - 1) * decel * easeIn;
}

/* ------------------------------------------------------------------ assets */

const DECODED = new Map<string, Promise<HTMLImageElement | null>>();
/** Load and decode one card image once; every caller shares the same decoded element. */
export function cardImage(src: string) {
  let p = DECODED.get(src);
  if (!p) {
    p = new Promise<HTMLImageElement | null>((res) => {
      const im = new Image(); im.decoding = "async"; im.src = src;
      im.decode().then(() => res(im), () => (im.complete && im.naturalWidth ? res(im) : res(null)));
    });
    DECODED.set(src, p);
  }
  return p;
}
/** Preload and decode all nine cards (called when the case opens, before any reveal). */
export const preloadCards = () => Promise.all(REWARDS.map((r) => cardImage(r.src)));
