/**
 * One Launch Case opening = one draw, stored before any animation.
 *
 * Live (WordPress): the browser makes an opening id once and keeps it; the server (zx_case_open in the
 * parent theme's inc/case.php) checks eligibility, draws with random_int, saves the result against the
 * email and opening id, and only then answers. Sending the same email and opening id again (a retry
 * after a dropped connection) returns the saved result, never a new draw. The answer is also kept in
 * localStorage so a reload shows the same reward without asking the server.
 *
 * Preview (no WordPress): the same draw is simulated in the browser with crypto.getRandomValues and kept
 * in localStorage. Nothing is issued. `?case=<reward id>` forces a reward there for testing (preview only).
 */

import { WP, wpData } from "./site";
import { REWARDS, TOTAL, byId, indexFor, secureInt, validTable, type Reward } from "./reward.config";

export type Opening = {
  opening: string;
  id: string;
  /** Single-use code, when the server issued one. Empty while a reward cannot be redeemed yet. */
  code?: string;
  /** The server could issue this reward at checkout. */
  redeem?: boolean;
  hint?: string;
};

const RES = "zx_case_res";
const PENDING = "zx_case_opening";
/** The Holiday Wheel's saved prize (parent theme). One prize per visitor is shared with it. */
const LEGACY = "zx_welcome_res";

const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: the server keeps it */ } };

export function savedOpening(): Opening | null {
  const o = read<Opening>(RES);
  return o && typeof o.opening === "string" && byId(o.id) ? o : null;
}
export function legacyWin(): { name: string; code?: string } | null {
  const j = read<{ name?: string; code?: string }>(LEGACY);
  return j && j.name && j.code ? { name: j.name, code: j.code } : null;
}

function newId() {
  const a = new Uint8Array(16); crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}
/** The id for this visitor's opening, made once and kept until the result is saved. */
function openingId() {
  let id = read<string>(PENDING);
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id)) { id = newId(); write(PENDING, id); }
  return id;
}

/** Preview: draw now (or reuse the stored opening), store, then return. */
export function previewOpen(fresh = false): { o: Opening; r: Reward } {
  if (!fresh) { const s = savedOpening(); if (s) return { o: s, r: byId(s.id)! }; }
  const forced = typeof location !== "undefined" ? new URLSearchParams(location.search).get("case") : null;
  let r = forced && !WP ? byId(forced) : undefined;
  if (!r) {
    if (!validTable(REWARDS)) throw new Error("Launch Case odds table is invalid");
    r = REWARDS[indexFor(secureInt(TOTAL))];
  }
  const o: Opening = { opening: newId(), id: r.id };
  write(RES, o);
  return { o, r };
}
export function clearPreview() { try { localStorage.removeItem(RES); } catch {} }

/** Live: ask the server to open this visitor's case. Retries reuse the same opening id. */
export async function liveOpen(email: string): Promise<{ ok: true; o: Opening; r: Reward } | { ok: false; msg: string }> {
  const d = wpData();
  if (!d) return { ok: false, msg: "Something went wrong. Please try again." };
  const opening = openingId();
  const fd = new FormData(); fd.append("action", "zx_case_open"); fd.append("email", email); fd.append("opening", opening);
  let j: { ok?: boolean; msg?: string; id?: string; code?: string; redeem?: boolean; hint?: string } | null = null;
  try { j = await (await fetch(d.ajax, { method: "POST", body: fd, credentials: "same-origin" })).json(); }
  catch { return { ok: false, msg: "Could not reach the server. Please try again." }; }
  if (!j || !j.ok || !j.id) return { ok: false, msg: j?.msg || "Something went wrong. Please try again." };
  const r = byId(j.id);
  // never show a different card than the one the server drew
  if (!r) return { ok: false, msg: "This reward could not be shown. Please contact support." };
  const o: Opening = { opening, id: r.id, code: j.code || "", redeem: !!j.redeem, hint: j.hint || "" };
  write(RES, o);
  try { localStorage.removeItem(PENDING); } catch {}
  return { ok: true, o, r };
}
