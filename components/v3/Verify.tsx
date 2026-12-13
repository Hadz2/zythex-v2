"use client";

// Researcher verification: the entry screen of the v3 build.
// Date of birth (21+), research-use attestations, Terms and Privacy, Confirm & Enter, Exit and an
// access-denied state. Nothing typed here is stored: on success only a session flag ("1") is kept.

import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FLOW, LINKS, byCompound } from "./config";
import { WP } from "./site";
import { isVerified, markVerified } from "./gate";
import { Particles } from "./Particles";
import { I, Icon, Logo, T, VialImg } from "./ui";
import { useSafeReduce } from "./useSafeReduce";

const EASE = [0.16, 1, 0.3, 1] as const;

type Field = "dob" | "age" | "research" | "terms";
type Errors = Partial<Record<Field, string>>;

function ageOn(y: number, m: number, d: number, now = new Date()) {
  let a = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) a--;
  return a;
}

function parseDob(mm: string, dd: string, yyyy: string): { y: number; m: number; d: number } | string {
  if (!mm || !dd || !yyyy) return "Enter your full date of birth.";
  const m = +mm, d = +dd, y = +yyyy;
  if (yyyy.length !== 4 || m < 1 || m > 12 || d < 1 || d > 31) return "Enter a real date as MM / DD / YYYY.";
  const dt = new Date(y, m - 1, d);
  if (dt.getMonth() !== m - 1 || dt.getDate() !== d) return "That date doesn't exist. Check the day and month.";
  if (dt > new Date() || y < 1900) return "Enter a date of birth in the past.";
  return { y, m, d };
}

/** Only same-site v3 paths are allowed as the return address. */
const safeNext = (n: string | null) => (n && n.startsWith(WP ? "/" : "/v3") && !n.startsWith("//") && !n.startsWith("/\\") ? n : LINKS.home);

export default function Verify() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const reduce = useSafeReduce();

  const [mm, setMm] = useState(""), [dd, setDd] = useState(""), [yy, setYy] = useState("");
  const [age, setAge] = useState(false), [research, setResearch] = useState(false), [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [denied, setDenied] = useState(false);
  const [entering, setEntering] = useState(false);
  const dRef = useRef<HTMLInputElement>(null), yRef = useRef<HTMLInputElement>(null), mRef = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // already verified this session: go straight in
  useEffect(() => { if (isVerified()) router.replace(next); }, [next, router]);
  useEffect(() => { if (denied) heading.current?.focus(); }, [denied]);

  const digits = (v: string, n: number) => v.replace(/\D/g, "").slice(0, n);

  function submit(e: FormEvent) {
    e.preventDefault();
    const err: Errors = {};
    const dob = parseDob(mm, dd, yy);
    if (typeof dob === "string") err.dob = dob;
    if (!age) err.age = "Confirm that you are 21 or older.";
    if (!research) err.research = "Confirm the research-use statement to continue.";
    if (!terms) err.terms = "Agree to the Terms of Service and Privacy Policy to continue.";
    setErrors(err);
    if (Object.keys(err).length) {
      const first = document.querySelector<HTMLElement>(`[data-field="${Object.keys(err)[0]}"]`);
      first?.focus();
      return;
    }
    if (typeof dob !== "string" && ageOn(dob.y, dob.m, dob.d) < FLOW.minAge) {
      setMm(""); setDd(""); setYy(""); // nothing typed is kept
      setDenied(true);
      return;
    }
    markVerified();
    setEntering(true);
    setTimeout(() => router.replace(next), reduce ? 0 : 420);
  }

  function retry() {
    setDenied(false); setAge(false); setResearch(false); setTerms(false); setErrors({});
    setTimeout(() => mRef.current?.focus(), 30);
  }

  const box = "h-14 w-full rounded-2xl border bg-white/90 text-center text-[17px] font-semibold tabular-nums outline-none transition-[border-color,box-shadow] focus:border-[#0E7F7A] focus:shadow-[0_0_0_4px_rgba(14,127,122,.14)]";
  const err = (f: Field) => errors[f] && <p id={`err-${f}`} className="mt-1.5 text-[13px] font-semibold" style={{ color: "#B42318" }}>{errors[f]}</p>;

  const check = (f: Exclude<Field, "dob">, on: boolean, set: (v: boolean) => void, label: React.ReactNode) => (
    <div>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-white/70 p-3.5 transition-colors hover:bg-white" style={{ borderColor: errors[f] ? "#F04438" : "rgba(11,42,44,.1)" }}>
        <input type="checkbox" data-field={f} checked={on} onChange={(e) => { set(e.target.checked); setErrors((x) => ({ ...x, [f]: undefined })); }} aria-invalid={!!errors[f] || undefined} aria-describedby={errors[f] ? `err-${f}` : undefined} className="peer sr-only" />
        <span aria-hidden className="mt-px grid size-6 shrink-0 place-items-center rounded-lg border-2 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-[#0E7F7A]/25" style={{ borderColor: on ? T.teal : "rgba(11,42,44,.28)", background: on ? T.teal : "#fff", color: "#fff" }}>
          {on && <Icon d={I.check} size={15} sw={2.6} />}
        </span>
        <span className="text-[14px] leading-snug" style={{ color: T.ink }}>{label}</span>
      </label>
      {err(f)}
    </div>
  );

  const trio = [byCompound("ghk-cu"), byCompound("bpc-157"), byCompound("zl-r3")];

  return (
    <div className="v3 relative min-h-[100dvh] overflow-x-clip font-[family-name:var(--font-jakarta)]" style={{ background: T.mist, color: T.ink }}>
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 size-[520px] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(closest-side, #bfeee6, transparent)" }} />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -right-32 size-[560px] rounded-full opacity-50 blur-3xl" style={{ background: "radial-gradient(closest-side, #a7e3da, transparent)" }} />

      <main className="relative mx-auto grid min-h-[100dvh] max-w-[1180px] items-center gap-4 px-4 py-4 sm:px-6 sm:py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        {/* visual: rotating ripple disc, floating vials, particles */}
        <motion.section aria-hidden initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={reduce ? { duration: 0 } : { duration: 1, ease: EASE }}
          className="relative h-[230px] overflow-hidden rounded-[30px] sm:h-[320px] lg:h-[min(720px,calc(100dvh-64px))] lg:rounded-[40px]"
          style={{ background: "radial-gradient(ellipse at 50% 60%, #bdeee7 0%, #e4f6f3 55%, #f4fbfa 100%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.8)" }}>
          <Particles />
          <div className="absolute left-1/2 top-1/2 aspect-square h-[118%] -translate-x-1/2 -translate-y-1/2 lg:h-auto lg:w-[86%]">
            <div className="absolute inset-[8%] overflow-hidden rounded-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/c5v/hero/ripple-disc.webp" srcSet="/c5v/hero/ripple-disc-sm.webp 640w, /c5v/hero/ripple-disc.webp 1200w" sizes="(min-width: 1024px) 480px, 300px" alt="" width={1200} height={1200} draggable={false} className="v3-rotate block h-full w-full select-none" style={{ ["--rot" as string]: `${FLOW.heroRotateS}s` }} />
              <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 34% 28%, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 46%), radial-gradient(circle at 50% 50%, transparent 62%, rgba(14,127,122,.22) 100%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.6)" }} />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-[8%] flex items-end justify-center gap-[2%] lg:bottom-[14%]">
            {trio.map((c, i) => {
              const f = [{ amp: "7px", dur: "4.8s", delay: "-1.2s" }, { amp: "10px", dur: "5.5s", delay: "0s" }, { amp: "8px", dur: "4.3s", delay: "-2.6s" }][i];
              const vars = { ["--amp" as string]: f.amp, ["--dur" as string]: f.dur, ["--delay" as string]: f.delay };
              return (
                <div key={c.id} className={`relative ${i === 1 ? "w-[25%] lg:w-[27%]" : "mb-[3%] w-[20%] lg:w-[22%]"} ${i === 0 ? "-rotate-6" : i === 2 ? "rotate-6" : ""}`} style={{ maxWidth: i === 1 ? 190 : 150 }}>
                  <div className="v3-shadow absolute -bottom-[5%] left-[14%] h-[7%] w-[72%] rounded-[50%]" style={{ ...vars, background: "radial-gradient(closest-side, rgba(10,61,62,.32), transparent)" }} />
                  <div className="v3-float" style={vars}>
                    <VialImg src={c.variants[0].image} alt="" eager sizes="(min-width: 1024px) 190px, 25vw" className="h-auto w-full drop-shadow-[0_22px_20px_rgba(11,42,44,.22)]" />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="absolute left-5 top-5 lg:left-8 lg:top-8"><Logo className="h-6 w-auto lg:h-8" /></div>
        </motion.section>

        {/* form card */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.9, delay: 0.15, ease: EASE }}
          className="relative rounded-[30px] border bg-white/65 p-5 shadow-[0_30px_80px_-40px_rgba(11,42,44,.45)] backdrop-blur-xl sm:p-8 lg:rounded-[40px] lg:p-10"
          style={{ borderColor: "rgba(255,255,255,.9)" }}>
          {!denied ? (
            <form onSubmit={submit} noValidate aria-labelledby="v3-verify-title">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-bold shadow-sm" style={{ color: T.teal }}><Icon d={I.shield} size={15} />Researcher verification</p>
              <h1 id="v3-verify-title" className="mt-4 text-[clamp(30px,8vw,44px)] font-extrabold leading-[1.02] tracking-[-0.045em]">Confirm before you enter.</h1>
              <p className="mt-3 max-w-[440px] text-[15px] leading-relaxed" style={{ color: T.muted }}>Zythex Labs supplies research compounds for laboratory use only. You must be {FLOW.minAge} or older to enter.</p>

              <fieldset className="mt-6" aria-describedby={errors.dob ? "err-dob" : "dob-hint"}>
                <legend className="text-[14px] font-bold">Date of birth</legend>
                <div className="mt-2 grid grid-cols-[1fr_1fr_1.5fr] gap-2.5">
                  {([["Month", "MM", mm, setMm, 2, mRef, dRef], ["Day", "DD", dd, setDd, 2, dRef, yRef], ["Year", "YYYY", yy, setYy, 4, yRef, null]] as const).map(([label, ph, val, set, n, ref, nextRef], i) => (
                    <label key={label} className="block">
                      <span className="sr-only">{label}</span>
                      <input ref={ref} data-field={i === 0 ? "dob" : undefined} value={val} placeholder={ph} inputMode="numeric" autoComplete="off" maxLength={n} aria-invalid={!!errors.dob || undefined}
                        onChange={(e) => { const v = digits(e.target.value, n); set(v); setErrors((x) => ({ ...x, dob: undefined })); if (v.length === n) nextRef?.current?.focus(); }}
                        className={box} style={{ borderColor: errors.dob ? "#F04438" : "rgba(11,42,44,.14)", color: T.ink }} />
                    </label>
                  ))}
                </div>
                {errors.dob ? err("dob") : <p id="dob-hint" className="mt-1.5 text-[13px]" style={{ color: T.muted }}>Used only to check your age. It isn&apos;t saved.</p>}
              </fieldset>

              <div className="mt-5 space-y-2.5">
                {check("age", age, setAge, <>I am <b>{FLOW.minAge} or older</b> and the date above is correct.</>)}
                {check("research", research, setResearch, <>I am purchasing for <b>in vitro / laboratory research only</b>, not for human or veterinary use.</>)}
                {check("terms", terms, setTerms, <>I agree to the <a href={LINKS.terms} target="_blank" rel="noopener" className="font-bold underline underline-offset-2" style={{ color: T.teal }}>Terms of Service</a> and <a href={LINKS.privacy} target="_blank" rel="noopener" className="font-bold underline underline-offset-2" style={{ color: T.teal }}>Privacy Policy</a>.</>)}
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
                <button type="submit" disabled={entering} className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full text-[15.5px] sm:flex-1 font-bold text-white transition-transform active:scale-[.98]" style={{ background: T.ink }}>
                  {entering ? <><Icon d={I.check} size={18} sw={2.4} />Verified</> : <>Confirm &amp; Enter<span className="grid size-8 place-items-center rounded-full" style={{ background: T.aqua, color: T.ink }}><Icon d={I.arrow} size={14} /></span></>}
                </button>
                <a href={FLOW.exitUrl} className="inline-flex h-14 items-center justify-center rounded-full border bg-white/70 px-7 text-[15px] font-bold transition-colors hover:bg-white" style={{ borderColor: "rgba(11,42,44,.14)" }}>Exit</a>
              </div>
              <p className="mt-4 text-[12.5px] leading-relaxed" style={{ color: T.muted }}>We don&apos;t keep your date of birth or your answers. Your browser remembers only that you confirmed, until you close it. Read the <a href={LINKS.researchUse} target="_blank" rel="noopener" className="font-semibold underline underline-offset-2">Research Use Policy</a>.</p>
            </form>
          ) : (
            <div role="alert" className="py-4 text-center sm:py-8">
              <span className="mx-auto grid size-16 place-items-center rounded-full" style={{ background: "#FDECEA", color: "#B42318" }}><Icon d={I.x} size={26} sw={2.2} /></span>
              <h1 ref={heading} tabIndex={-1} className="mt-5 text-[clamp(30px,8vw,42px)] font-extrabold leading-[1.04] tracking-[-0.045em] outline-none">Access denied</h1>
              <p className="mx-auto mt-3 max-w-[380px] text-[15px] leading-relaxed" style={{ color: T.muted }}>You must be {FLOW.minAge} or older to enter Zythex Labs. The date you entered wasn&apos;t saved.</p>
              <a href={FLOW.exitUrl} className="mt-7 inline-flex h-14 w-full max-w-[320px] items-center justify-center rounded-full text-[15.5px] font-bold text-white" style={{ background: T.ink }}>Exit</a>
              <button type="button" onClick={retry} className="mx-auto mt-3 block min-h-11 px-4 text-[14px] font-semibold underline underline-offset-2" style={{ color: T.teal }}>Entered the wrong date? Go back</button>
            </div>
          )}
        </motion.section>
      </main>
    </div>
  );
}
