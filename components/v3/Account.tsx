"use client";

// Account area of the v3 preview. Every screen uses clearly labelled DEMO data: there is no real
// sign-in, nothing is saved, and no order, payment, membership or reward is real.

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LINKS, PLANS, bySku, money } from "./config";
import { Field } from "./Info";
import { DemoNote, PageHeader } from "./PageHeader";
import { I, Icon, T, VialImg } from "./ui";

const ring = { boxShadow: "inset 0 0 0 1px rgba(11,42,44,.06), 0 20px 40px -34px rgba(11,42,44,.5)" };

type Order = { id: string; date: string; status: "Delivered" | "Shipped" | "Processing"; lines: [string, number][]; shipping: number };
export const DEMO_ORDERS: Order[] = [
  { id: "ZX-10428", date: "Dec 4, 2026", status: "Delivered", lines: [["bpc-157-10mg", 2], ["ghk-cu-50mg", 1]], shipping: 9.99 },
  { id: "ZX-10391", date: "Nov 18, 2026", status: "Delivered", lines: [["zl-r3-20mg", 2], ["tb-500-10mg", 2]], shipping: 0 },
  { id: "ZX-10466", date: "Dec 11, 2026", status: "Processing", lines: [["mots-c-10mg", 1], ["zythex-h2o-10ml", 2]], shipping: 9.99 },
];
const total = (o: Order) => o.lines.reduce((s, [sku, q]) => s + bySku(sku).v.price * q, 0) + o.shipping;

/* ------------------------------------------------------------------ sign in / register / forgot */

export function AccountAuth() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "register" | "forgot">("signin");
  const [sent, setSent] = useState(false);
  useEffect(() => { const m = new URLSearchParams(location.search).get("mode"); if (m === "register" || m === "forgot") setMode(m); }, []);
  const go = (e: React.FormEvent) => { e.preventDefault(); if (mode === "forgot") setSent(true); else router.push(LINKS.dashboard); };
  const tabs: [typeof mode, string][] = [["signin", "Sign in"], ["register", "Create account"]];
  return (
    <>
      <PageHeader icon={I.user} eyebrow="My account" title={mode === "forgot" ? "Reset your password" : mode === "register" ? "Create your account" : "Welcome back"} sub="An account is needed to order. This preview has no real sign-in: any details take you to a demo account." compact />
      <section className="mx-auto mt-8 max-w-[520px] px-4">
        <div className="rounded-[30px] bg-white p-6 sm:p-8" style={ring}>
          {mode !== "forgot" && (
            <div className="mb-6 grid grid-cols-2 rounded-full p-1" style={{ background: T.mist }} role="tablist">
              {tabs.map(([m, l]) => <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setSent(false); }} className="h-11 rounded-full text-[14px] font-bold transition-colors" style={mode === m ? { background: "#fff", color: T.ink, boxShadow: "0 4px 12px -6px rgba(11,42,44,.3)" } : { color: T.muted }}>{l}</button>)}
            </div>
          )}
          <form onSubmit={go} className="grid gap-4">
            {mode === "register" && <Field id="a-name" label="Full name" autoComplete="name" />}
            <Field id="a-email" label="Email" type="email" autoComplete="email" />
            {mode !== "forgot" && <Field id="a-pass" label="Password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} />}
            {mode === "register" && (
              <label className="flex items-start gap-3 text-[14px]" style={{ color: T.ink }}><input type="checkbox" required className="mt-1 size-5 accent-[#0E7F7A]" />I am 21 or older and purchasing for laboratory research only.</label>
            )}
            <button className="mt-1 h-13 rounded-full py-3.5 text-[15px] font-bold text-white" style={{ background: T.ink }}>{mode === "forgot" ? "Send reset link" : mode === "register" ? "Create account" : "Sign in"}</button>
            <p className="min-h-5 text-[13px]" aria-live="polite" style={{ color: T.teal }}>{sent ? "Preview only: no email was sent." : ""}</p>
          </form>
          <div className="mt-2 text-center text-[14px]">
            {mode === "forgot"
              ? <button onClick={() => { setMode("signin"); setSent(false); }} className="min-h-11 font-semibold underline underline-offset-4" style={{ color: T.teal }}>Back to sign in</button>
              : <button onClick={() => setMode("forgot")} className="min-h-11 font-semibold underline underline-offset-4" style={{ color: T.teal }}>Forgot your password?</button>}
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ signed-in layout */

const NAV: [string, string, string][] = [
  ["Dashboard", LINKS.dashboard, I.grid], ["Orders", LINKS.orders, I.doc], ["Addresses", `${LINKS.account}/addresses`, I.pin],
  ["Rewards", LINKS.rewards, I.gift], ["Membership", `${LINKS.account}/membership`, I.star], ["Launch Case rewards", `${LINKS.account}/launch-case`, I.case], ["Settings", `${LINKS.account}/settings`, I.gear],
];

export function AccountShell({ path, title, children }: { path: string; title: string; children: ReactNode }) {
  return (
    <>
      <DemoNote>Demo account: sample data, nothing here is real or saved</DemoNote>
      <section className="mx-auto mt-4 grid max-w-[1320px] gap-6 px-4 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Account" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:self-start lg:rounded-[26px] lg:bg-white lg:p-3 lg:[box-shadow:inset_0_0_0_1px_rgba(11,42,44,.06)]">
          {NAV.map(([l, h, ic]) => {
            const on = path === h;
            return <a key={h} href={h} aria-current={on ? "page" : undefined} className="flex h-11 shrink-0 items-center gap-2.5 rounded-full px-4 text-[14px] font-semibold lg:rounded-2xl" style={on ? { background: T.ink, color: "#fff" } : { background: "#fff", color: T.ink }}><Icon d={ic} size={16} />{l}</a>;
          })}
          <a href={LINKS.account} className="flex h-11 shrink-0 items-center gap-2.5 rounded-full bg-white px-4 text-[14px] font-semibold lg:rounded-2xl" style={{ color: T.muted }}><Icon d={I.out} size={16} />Sign out</a>
        </nav>
        <div className="min-w-0">
          <h1 className="text-[clamp(30px,7vw,46px)] font-extrabold leading-[1.02] tracking-[-0.045em]" style={{ color: T.ink }}>{title}</h1>
          <div className="mt-6">{children}</div>
        </div>
      </section>
    </>
  );
}

function Box({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[24px] bg-white p-5 sm:p-6 ${className}`} style={ring}>{children}</div>;
}

function Status({ s }: { s: Order["status"] }) {
  const st = s === "Delivered" ? { background: "#DDF5EF", color: T.teal } : s === "Shipped" ? { background: "#E5F0FF", color: "#1D4E89" } : { background: "#FFF4E5", color: "#8A4B00" };
  return <span className="rounded-full px-2.5 py-1 text-[12px] font-bold" style={st}>{s}</span>;
}

function OrderRow({ o }: { o: Order }) {
  return (
    <a href={`${LINKS.orders}/${o.id}`} className="flex items-center gap-4 rounded-[20px] bg-white p-4 transition-shadow hover:shadow-md" style={ring}>
      <div className="flex -space-x-4">{o.lines.slice(0, 3).map(([sku]) => <span key={sku} className="grid h-14 w-11 place-items-center rounded-xl ring-2 ring-white" style={{ background: "linear-gradient(180deg,#EAF6F4,#CCE9E3)" }}><VialImg src={bySku(sku).v.image} alt="" sizes="30px" className="h-12 w-auto" /></span>)}</div>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-bold" style={{ color: T.ink }}>{o.id}</p>
        <p className="text-[13px]" style={{ color: T.muted }}>{o.date} · {o.lines.reduce((s, [, q]) => s + q, 0)} items · {money(total(o))}</p>
      </div>
      <Status s={o.status} />
    </a>
  );
}

export function Dashboard() {
  return (
    <AccountShell path={LINKS.dashboard} title="Hi, researcher">
      <div className="grid gap-4 md:grid-cols-3">
        <Box><p className="text-[13px] font-bold" style={{ color: T.teal }}>Reward points</p><p className="mt-1 text-[34px] font-extrabold tracking-[-0.04em]" style={{ color: T.ink }}>1,240</p><p className="text-[13px]" style={{ color: T.muted }}>Sample balance</p></Box>
        <Box><p className="text-[13px] font-bold" style={{ color: T.teal }}>Membership</p><p className="mt-1 text-[22px] font-extrabold" style={{ color: T.ink }}>None yet</p><a href={LINKS.membership} className="mt-2 inline-block text-[13.5px] font-semibold underline" style={{ color: T.teal }}>See Plus & Elite</a></Box>
        <Box><p className="text-[13px] font-bold" style={{ color: T.teal }}>Launch Case</p><p className="mt-1 text-[22px] font-extrabold" style={{ color: T.ink }}>No rewards</p><p className="text-[13px]" style={{ color: T.muted }}>The case is a preview</p></Box>
      </div>
      <h2 className="mt-8 text-[20px] font-extrabold" style={{ color: T.ink }}>Recent orders</h2>
      <div className="mt-3 grid gap-2.5">{DEMO_ORDERS.slice(0, 2).map((o) => <OrderRow key={o.id} o={o} />)}</div>
    </AccountShell>
  );
}

export function Orders() {
  return <AccountShell path={LINKS.orders} title="Order history"><div className="grid gap-2.5">{DEMO_ORDERS.map((o) => <OrderRow key={o.id} o={o} />)}</div></AccountShell>;
}

export function OrderDetail({ id }: { id: string }) {
  const o = DEMO_ORDERS.find((x) => x.id === id);
  if (!o) return <AccountShell path={LINKS.orders} title="Order not found"><Box><p style={{ color: T.muted }}>There's no order {id} in this demo account.</p><a href={LINKS.orders} className="mt-3 inline-block font-semibold underline" style={{ color: T.teal }}>Back to orders</a></Box></AccountShell>;
  const sub = total(o) - o.shipping;
  return (
    <AccountShell path={LINKS.orders} title={`Order ${o.id}`}>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Box>
          <div className="flex items-center justify-between"><p className="text-[14px]" style={{ color: T.muted }}>Placed {o.date}</p><Status s={o.status} /></div>
          <ul className="mt-4 divide-y" style={{ borderColor: T.line }}>
            {o.lines.map(([sku, q]) => { const { c, v } = bySku(sku); return (
              <li key={sku} className="flex items-center gap-4 py-3">
                <span className="grid h-16 w-12 place-items-center rounded-xl" style={{ background: "linear-gradient(180deg,#EAF6F4,#CCE9E3)" }}><VialImg src={v.image} alt="" sizes="36px" className="h-14 w-auto" /></span>
                <div className="flex-1"><p className="font-bold" style={{ color: T.ink }}>{c.name}</p><p className="text-[13px]" style={{ color: T.muted }}>{v.strength} · Qty {q}</p></div>
                <p className="font-bold tabular-nums" style={{ color: T.ink }}>{money(v.price * q)}</p>
              </li>
            ); })}
          </ul>
        </Box>
        <Box className="self-start">
          <dl className="grid gap-2 text-[14.5px]">
            <div className="flex justify-between"><dt style={{ color: T.muted }}>Subtotal</dt><dd className="font-semibold tabular-nums">{money(sub)}</dd></div>
            <div className="flex justify-between"><dt style={{ color: T.muted }}>Shipping</dt><dd className="font-semibold tabular-nums">{o.shipping ? money(o.shipping) : "Free"}</dd></div>
            <div className="flex justify-between border-t pt-2 text-[16px]" style={{ borderColor: T.line }}><dt className="font-bold">Total</dt><dd className="font-extrabold tabular-nums">{money(total(o))}</dd></div>
          </dl>
          <a href={LINKS.orderStatus} className="mt-5 flex h-12 items-center justify-center rounded-full text-[14.5px] font-bold text-white" style={{ background: T.ink }}>Track this order</a>
        </Box>
      </div>
    </AccountShell>
  );
}

export function Addresses() {
  return (
    <AccountShell path={`${LINKS.account}/addresses`} title="Addresses">
      <div className="grid gap-4 md:grid-cols-2">
        <Box><p className="text-[13px] font-bold" style={{ color: T.teal }}>Default shipping</p><address className="mt-2 not-italic leading-relaxed" style={{ color: T.ink }}>Sample Lab<br />100 Example Street<br />Chicago, IL 60601</address></Box>
        <button className="grid min-h-[140px] place-items-center rounded-[24px] border-2 border-dashed text-[15px] font-bold" style={{ borderColor: "rgba(11,42,44,.15)", color: T.teal }}><span className="flex items-center gap-2"><Icon d={I.plus} size={17} />Add an address</span></button>
      </div>
    </AccountShell>
  );
}

export function Rewards() {
  return (
    <AccountShell path={LINKS.rewards} title="Rewards">
      <Box>
        <p className="text-[13px] font-bold" style={{ color: T.teal }}>Sample balance</p>
        <p className="mt-1 text-[44px] font-extrabold tracking-[-0.05em]" style={{ color: T.ink }}>1,240 <span className="text-[18px] font-semibold opacity-50">points</span></p>
        <p className="mt-2 max-w-[520px] text-[14.5px]" style={{ color: T.muted }}>The rewards program is being finalised. Point rates, redemption and expiry will be published before it launches.</p>
      </Box>
    </AccountShell>
  );
}

export function MembershipStatus() {
  return (
    <AccountShell path={`${LINKS.account}/membership`} title="Membership">
      <div className="grid gap-4 md:grid-cols-2">
        {PLANS.map((p) => <Box key={p.id}><p className="text-[15px] font-bold" style={{ color: T.ink }}>{p.name}</p><p className="mt-1 text-[28px] font-extrabold" style={{ color: T.ink }}>{money(p.price)}<span className="text-[14px] opacity-50">/mo</span></p><button disabled className="mt-4 h-11 rounded-full px-5 text-[14px] font-bold text-white opacity-70" style={{ background: T.ink }}>Coming soon</button></Box>)}
      </div>
      <p className="mt-4 text-[13.5px]" style={{ color: T.muted }}>Billing is switched off in this preview. You are not a member and nothing will be charged.</p>
    </AccountShell>
  );
}

export function CaseRewards() {
  return (
    <AccountShell path={`${LINKS.account}/launch-case`} title="Launch Case rewards">
      <Box className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl" style={{ background: T.mist, color: T.teal }}><Icon d={I.case} size={24} /></span>
        <p className="mt-4 text-[20px] font-extrabold" style={{ color: T.ink }}>No rewards yet</p>
        <p className="mx-auto mt-2 max-w-[420px] text-[14.5px]" style={{ color: T.muted }}>The Launch Case is a preview, so rewards from it are never saved here. When a live campaign starts, its rewards will appear on this page.</p>
        <a href={LINKS.launchCase} className="mt-5 inline-flex h-11 items-center rounded-full px-6 text-[14px] font-bold text-white" style={{ background: T.ink }}>About the Launch Case</a>
      </Box>
    </AccountShell>
  );
}

export function Settings() {
  const [saved, setSaved] = useState(false);
  return (
    <AccountShell path={`${LINKS.account}/settings`} title="Settings">
      <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }} className="grid max-w-[640px] gap-4 rounded-[24px] bg-white p-6" style={ring}>
        <Field id="s-name" label="Full name" autoComplete="name" defaultValue="Sample Researcher" />
        <Field id="s-email" label="Email" type="email" autoComplete="email" defaultValue="researcher@example.com" />
        <label className="flex items-center gap-3 text-[14.5px]" style={{ color: T.ink }}><input type="checkbox" defaultChecked className="size-5 accent-[#0E7F7A]" />Email me about restocks and new lab reports</label>
        <button className="h-12 rounded-full text-[15px] font-bold text-white sm:w-48" style={{ background: T.ink }}>Save changes</button>
        <p className="min-h-5 text-[13px]" aria-live="polite" style={{ color: T.teal }}>{saved ? "Preview only: changes aren't saved." : ""}</p>
      </form>
    </AccountShell>
  );
}
