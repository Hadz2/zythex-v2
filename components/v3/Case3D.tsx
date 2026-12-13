"use client";

// Launch Case in real 3D (Three.js via React Three Fiber). Loaded lazily, only when the dialog opens.
// Independent parts: base shell, rim, foam insert with the glowing slot, lid on a rear hinge (with
// lining and top logo), two latches, handle and hinge knuckles. The reward cards are 3D planes that
// rise out of the slot.
//
// Interaction is the approved one: one continuous back-and-forth swipe charges the case (distance
// along the pointer path, jitter under 2 px ignored, lifting keeps progress, pointerup never counts).
// The case trembles under the finger; latches pop at 32% and 68%; at 100% the lid swings to 99° and
// settles at 96° over 1.05 s; then the rewards cycle upward out of the slot, slowing to a result that
// was picked before the reveal began. Demo only: nothing is issued.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { LAUNCH_CASE as C } from "./case.config";
import { LIVE_CASE, RARITY_LABEL, pickReward, revealSequence, revealTimings, type Reward } from "./reward.config";
import { Icon, T } from "./ui";
import { useTone } from "./LaunchCase";

type Phase = "closed" | "cycling" | "landed";

/** Shared mutable state between the pointer handlers (DOM) and the render loop (WebGL). */
type S = {
  charge: number; n: number; impulse: number; kick: number;
  angle: number; swingAt: number | null; revealAt: number | null; skip: boolean;
  seq: Reward[]; times: number[]; k: number; landed: boolean; landAt: number;
  /** locked until the email step is done (live build); the case idles and ignores swipes */
  locked: boolean; unlockAt: number | null;
};

/* ------------------------------------------------------------------ dimensions (scene units) */

const W = 3.2, D = 2.1, BODY = 0.78, RIM = 0.16, WALL = 0.11, LID = 0.5;
const TOP = BODY + RIM;          // top of the base rim = hinge height
const FOAM = BODY + 0.02;        // foam surface
const SLOT_Z = 0.18;
const CARD_W = 1.86, CARD_H = 1.18;

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
/** wait after the first card rises before the swaps start, and before the last card counts as landed */
const RISE_GAP = 420, LAND_GAP = 300;

/* ------------------------------------------------------------------ textures */

function fontFamily() {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-jakarta").trim() || "system-ui";
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}

const IMG_CACHE = new Map<string, Promise<HTMLImageElement | null>>();
const img = (src: string) => { if (!IMG_CACHE.has(src)) IMG_CACHE.set(src, loadImg(src)); return IMG_CACHE.get(src)!; };

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/** Draws one reward card to a canvas (1024 × 650). Images are filled in when they load. */
function useCardTexture(r: Reward) {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 650;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const draw = (logo: HTMLImageElement | null, prod: HTMLImageElement | null) => {
      const g = c.getContext("2d")!, f = fontFamily();
      g.clearRect(0, 0, 1024, 650); g.save(); rr(g, 0, 0, 1024, 650, 64); g.clip();
      const grad = g.createLinearGradient(0, 0, 1024, 650);
      r.tex.stops.forEach((s, i) => grad.addColorStop(i / Math.max(1, r.tex.stops.length - 1), s));
      g.fillStyle = grad; g.fillRect(0, 0, 1024, 650);
      if (r.rarity === "common") { g.globalAlpha = 0.08; g.fillStyle = "#fff"; for (let x = 0; x < 1024; x += 3) g.fillRect(x, 0, 1, 650); g.globalAlpha = 1; }
      if (r.tex.holo) {
        const h = g.createLinearGradient(0, 0, 1024, 650);
        [["#8FF3E6", 0], ["#B9A8FF", 0.35], ["#FFC6E6", 0.6], ["#5FD7C9", 1]].forEach(([col, o]) => h.addColorStop(o as number, col as string));
        g.globalAlpha = 0.45; g.fillStyle = h; g.fillRect(0, 0, 1024, 650); g.globalAlpha = 1;
      }
      const glow = g.createRadialGradient(840, 120, 10, 840, 120, 520);
      glow.addColorStop(0, r.tex.gold ? "rgba(255,226,140,.5)" : "rgba(255,255,255,.5)"); glow.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = glow; g.fillRect(0, 0, 1024, 650);
      if (r.tex.gold) { g.strokeStyle = "rgba(232,184,74,.85)"; g.lineWidth = 12; rr(g, 30, 30, 964, 590, 42); g.stroke(); }
      if (logo) g.drawImage(logo, 70, 62, 300, 300 * (510 / 2160));
      // rarity pill
      g.font = `700 34px ${f}, system-ui`; const label = RARITY_LABEL[r.rarity], tw = g.measureText(label).width;
      g.strokeStyle = r.finish.soft; g.lineWidth = 3; rr(g, 954 - tw - 48, 56, tw + 48, 60, 30); g.stroke();
      g.fillStyle = r.finish.ink; g.fillText(label, 954 - tw - 24, 98);
      if (prod) { const h = r.rarity === "epic" ? 330 : 470, w = (prod.width / prod.height) * h; g.drawImage(prod, 960 - w, r.rarity === "epic" ? 260 : 210, w, h); }
      // title + sub, wrapped to the left 62%
      g.fillStyle = r.finish.ink;
      const size = r.rarity === "legendary" && r.title.length <= 5 ? 260 : r.title.length > 16 ? 92 : r.title.length > 12 ? 108 : 150;
      g.font = `800 ${size}px ${f}, system-ui`;
      const words = r.title.split(" "), lines: string[] = []; let cur = "";
      for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (g.measureText(t).width > 620 && cur) { lines.push(cur); cur = w; } else cur = t; }
      lines.push(cur);
      const base = 560 - 58; let y = base - (lines.length - 1) * size * 0.92;
      for (const l of lines) { g.fillText(l, 70, y); y += size * 0.92; }
      g.fillStyle = r.finish.soft; g.font = `600 40px ${f}, system-ui`; g.fillText(r.sub, 72, 585);
      g.restore();
      tex.needsUpdate = true;
    };
    draw(null, null);
    Promise.all([img(`/c5v/logo/zythex-${r.finish.logo}.svg`), r.image ? img(r.image) : Promise.resolve(null)]).then(([l, p]) => draw(l, p));
    return tex;
  }, [r]);
}

/** Brushed-metal "Launch Edition" plate for the lid. */
function usePlateTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = 640; c.height = 112;
    const g = c.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 112);
    grad.addColorStop(0, "#f1f4f5"); grad.addColorStop(0.5, "#c3cbcd"); grad.addColorStop(1, "#e3e8e9");
    rr(g, 0, 0, 640, 112, 18); g.fillStyle = grad; g.fill();
    g.globalAlpha = 0.18; for (let x = 0; x < 640; x += 2) { g.fillStyle = x % 4 ? "#fff" : "#8a979a"; g.fillRect(x, 0, 1, 112); } g.globalAlpha = 1;
    g.strokeStyle = "rgba(60,72,75,.45)"; g.lineWidth = 3; rr(g, 2, 2, 636, 108, 16); g.stroke();
    g.fillStyle = "#6f7c7f"; for (const x of [26, 614]) { g.beginPath(); g.arc(x, 56, 7, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#2f3b3d"; g.font = `600 40px ${fontFamily()}, system-ui`; g.fillText("LAUNCH EDITION", 56, 70);
    g.strokeStyle = "#4c595c"; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = 440 + i * 10, h = i % 3 ? 12 : 26; g.beginPath(); g.moveTo(x, 56 - h / 2); g.lineTo(x, 56 + h / 2); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, []);
}

function useLogoTexture(color: "white" | "teal") {
  return useMemo(() => {
    const t = new THREE.TextureLoader().load(`/c5v/logo/zythex-${color}.svg`);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [color]);
}

/** Fine procedural grain so the plastic shell and foam don't look flat (until the ChatGPT textures arrive). */
function useGrain(strength: number) {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d")!, d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 255 * strength; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
    return t;
  }, [strength]);
}

/* ------------------------------------------------------------------ the case */

function Latch({ x, idx, s }: { x: number; idx: number; s: React.RefObject<S> }) {
  const g = useRef<THREE.Group>(null);
  const open = useRef(0);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9dfe1", metalness: 1, roughness: 0.22 }), []);
  useFrame((_, dt) => {
    const want = s.current!.n > idx ? 1 : 0;
    open.current += (want - open.current) * Math.min(1, dt * 14);
    if (g.current) g.current.rotation.x = open.current * 1.05;
  });
  // pivot at the bottom of the plate, on the front face of the base
  return (
    <group position={[x, BODY - 0.42, D / 2 + 0.035]}>
      <group ref={g}>
        <RoundedBox args={[0.34, 0.56, 0.06]} radius={0.025} position={[0, 0.28, 0]} material={metal} />
        <RoundedBox args={[0.22, 0.08, 0.1]} radius={0.02} position={[0, 0.52, 0.02]} material={metal} />
        <mesh position={[0, 0.17, 0.035]} material={metal}><cylinderGeometry args={[0.035, 0.035, 0.24, 16]} /></mesh>
      </group>
      <RoundedBox args={[0.42, 0.1, 0.07]} radius={0.02} position={[0, -0.02, -0.005]} material={metal} />
    </group>
  );
}

function Card({ r, s, i }: { r: Reward; s: React.RefObject<S>; i: number }) {
  const m = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  const tex = useCardTexture(r);
  useFrame((st) => {
    const S = s.current!, mesh = m.current; if (!mesh || !mat.current) return;
    const now = st.clock.elapsedTime * 1000;
    if (S.revealAt === null) { mesh.visible = false; return; }
    const k = S.k, rel = i - k;
    // only the current card and the one leaving are drawn
    if (rel > 0 || rel < -1) { mesh.visible = false; return; }
    mesh.visible = true;
    const swapDur = Math.min(420, Math.max(90, (S.times[Math.max(k, 0)] ?? 400) * 0.85));
    const since = now - (S.revealAt + S.times.slice(0, k).reduce((a, b) => a + b, 0) + (k > 0 ? RISE_GAP : 0));
    const t = Math.max(0, Math.min(1, since / (k === 0 ? C.feel.riseMs : swapDur)));
    const up = FOAM + 0.8;
    if (rel === 0) {
      const e = 1 - Math.pow(1 - t, 3);
      mesh.position.y = FOAM - CARD_H * 0.6 + (up - (FOAM - CARD_H * 0.6)) * e;
      mat.current.opacity = 1;
      let sc = 1;
      if (S.landed) {
        const lt = (now - S.landAt) / 1000;
        sc = 1 + 0.07 * Math.exp(-lt * 3) * Math.sin(Math.min(lt, 1) * Math.PI);
        // gentle float of the final reward
        mesh.position.y = up + 0.05 + Math.sin(lt * (Math.PI * 2) / C.feel.bobS) * 0.05;
        mesh.rotation.z = Math.sin(lt * (Math.PI * 2) / C.feel.bobS) * 0.025;
      } else mesh.rotation.z = 0;
      mesh.scale.setScalar(sc);
    } else {
      const e = t * t;
      mesh.position.y = up + e * 0.7;
      mat.current.opacity = 1 - e;
      mesh.scale.setScalar(1);
    }
  });
  return (
    <mesh ref={m} position={[0, FOAM - 1, SLOT_Z]} rotation={[-0.12, 0, 0]} visible={false} renderOrder={2}>
      <planeGeometry args={[CARD_W, CARD_H]} />
      <meshPhysicalMaterial ref={mat} map={tex} transparent roughness={0.35} metalness={r.rarity === "common" || r.rarity === "epic" ? 0.35 : 0.1} clearcoat={1} clearcoatRoughness={0.15} side={THREE.DoubleSide} />
    </mesh>
  );
}

function CaseModel({ s, seq, onSwingDone, onTick, onLanded }: { s: React.RefObject<S>; seq: Reward[]; onSwingDone: () => void; onTick: (k: number) => void; onLanded: () => void }) {
  const root = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const slot = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.PointLight>(null);
  const grain = useGrain(0.18), foamGrain = useGrain(0.5);
  const logoW = useLogoTexture("white");
  const plate = usePlateTexture();
  const runner = useRef<THREE.Mesh>(null);
  // classic finish: deep teal, matte moulded plastic with a soft satin sheen
  const shell = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#073b3b", roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.55, bumpMap: grain, bumpScale: 0.45, sheen: 0.2, sheenColor: new THREE.Color("#3f9e95") }), [grain]);
  const foam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0a3a3a", roughness: 1, bumpMap: foamGrain, bumpScale: 2 }), [foamGrain]);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d4dadb", metalness: 1, roughness: 0.3 }), []);
  const seam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#45ffe6", emissive: "#45ffe6", emissiveIntensity: 1.6, toneMapped: false }), []);
  const done = useRef({ swing: false, k: -1, landed: false });

  useFrame((st) => {
    const S = s.current!, now = st.clock.elapsedTime * 1000;
    // tremble under the finger: strength fades 165 ms after the last move
    const strength = Math.max(0, 1 - (now - S.impulse) / 165);
    if (root.current) {
      if (strength > 0 && S.charge > 0 && S.swingAt === null) {
        const p = strength * (1 + S.charge * 4) * 0.006;
        root.current.position.x = S.kick * strength * 0.004 + p * Math.sin(now * 0.095);
        root.current.position.y = p * Math.cos(now * 0.14);
        root.current.rotation.set(0, 0, p * 0.9 * Math.sin(now * 0.088));
        root.current.scale.setScalar(1 + strength * S.charge * 0.02);
      } else if (S.swingAt === null && S.charge === 0) {
        // idle: a slow float and sway while it waits (locked or not yet swiped)
        root.current.position.set(0, Math.sin(now * 0.0016) * 0.05, 0);
        root.current.rotation.set(0, Math.sin(now * 0.0009) * 0.09, Math.sin(now * 0.0012) * 0.008);
        root.current.scale.setScalar(1);
      } else { root.current.position.set(0, 0, 0); root.current.rotation.set(0, 0, 0); root.current.scale.setScalar(1); }
    }
    // lid: 0 → 99° → settles at 96°
    if (S.swingAt === null && !S.skip) S.angle = 0;
    if (S.swingAt !== null) {
      const t = S.skip ? 1 : Math.min(1, (now - S.swingAt) / C.feel.swingMs);
      S.angle = t < 0.82 ? 99 * ease(t / 0.82) : 99 - 3 * ease((t - 0.82) / 0.18);
      if (t >= 1 && !done.current.swing) { done.current.swing = true; S.revealAt = now + 120; onSwingDone(); }
    }
    if (lid.current) lid.current.rotation.x = -THREE.MathUtils.degToRad(S.angle);
    // reveal clock: which card is showing
    if (S.revealAt !== null && !S.landed) {
      const el = now - S.revealAt - RISE_GAP;
      let k = 0, acc = 0;
      while (k < S.seq.length - 1 && el > acc + S.times[k]) { acc += S.times[k]; k++; }
      if (el < 0) k = 0;
      if (k !== done.current.k) { done.current.k = k; S.k = k; if (k > 0) onTick(k); }
      if (k === S.seq.length - 1 && el > acc + LAND_GAP && !S.landed) { S.landed = true; S.landAt = now; onLanded(); }
    }
    if (S.revealAt === null) { done.current.k = -1; done.current.swing = S.swingAt !== null && done.current.swing; }
    // slot glow brightens as the case charges and when the result lands
    const cur = S.seq[S.k];
    // seam: dim while locked; on unlock a bright light runs across the front seam and both locks
    const u = S.unlockAt === null ? 1 : Math.min(1, (now - S.unlockAt) / 750);
    seam.emissiveIntensity = S.locked ? 0.35 + 0.15 * Math.sin(now * 0.003) : 0.6 + 1.0 * Math.min(1, u * 1.4) + (S.unlockAt !== null && u < 1 ? 1.2 * Math.sin(u * Math.PI) : 0);
    if (runner.current) { runner.current.visible = S.unlockAt !== null && u < 1; runner.current.position.x = -W / 2 + W * ease(u); }
    if (slot.current) slot.current.emissiveIntensity = 0.8 + S.charge * 1.6 + (S.revealAt !== null ? 1.2 : 0);
    if (glow.current) {
      glow.current.intensity = S.landed ? 3 + 2 * Math.exp(-(now - S.landAt) / 500) : S.revealAt !== null ? 2 : 0;
      if (cur) glow.current.color.set(cur.finish.glow);
    }
  });
  useEffect(() => { if (s.current!.swingAt === null) done.current = { swing: false, k: -1, landed: false }; });

  return (
    <group ref={root}>
      {/* base: body, rim walls, foam insert, glowing slot */}
      <RoundedBox args={[W, BODY, D]} radius={0.12} smoothness={6} position={[0, BODY / 2, 0]} material={shell} castShadow receiveShadow />
      <RoundedBox args={[W, RIM, WALL]} radius={0.04} position={[0, BODY + RIM / 2 - 0.02, D / 2 - WALL / 2]} material={shell} />
      <RoundedBox args={[W, RIM, WALL]} radius={0.04} position={[0, BODY + RIM / 2 - 0.02, -D / 2 + WALL / 2]} material={shell} />
      <RoundedBox args={[WALL, RIM, D]} radius={0.04} position={[W / 2 - WALL / 2, BODY + RIM / 2 - 0.02, 0]} material={shell} />
      <RoundedBox args={[WALL, RIM, D]} radius={0.04} position={[-W / 2 + WALL / 2, BODY + RIM / 2 - 0.02, 0]} material={shell} />
      <mesh position={[0, FOAM, 0]} rotation={[-Math.PI / 2, 0, 0]} material={foam} receiveShadow><planeGeometry args={[W - WALL * 2, D - WALL * 2]} /></mesh>
      <mesh position={[0, FOAM + 0.004, SLOT_Z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[CARD_W + 0.12, 0.09]} />
        <meshStandardMaterial ref={slot} color="#45ffe6" emissive="#45ffe6" emissiveIntensity={1} toneMapped={false} />
      </mesh>
      <mesh position={[0, BODY - 0.005, D / 2 + 0.002]} material={seam}><boxGeometry args={[W - 0.2, 0.018, 0.01]} /></mesh>
      <mesh position={[0, BODY - 0.005, -D / 2 - 0.002]} material={seam}><boxGeometry args={[W - 0.2, 0.018, 0.01]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * (W / 2 + 0.002), BODY - 0.005, 0]} material={seam}><boxGeometry args={[0.01, 0.018, D - 0.2]} /></mesh>)}
      <mesh ref={runner} position={[0, BODY - 0.005, D / 2 + 0.012]} visible={false}>
        <boxGeometry args={[0.5, 0.05, 0.02]} />
        <meshBasicMaterial color="#c9fff7" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      {/* handle */}
      <group position={[0, BODY * 0.42, D / 2 + 0.02]}>
        <RoundedBox args={[0.9, 0.12, 0.16]} radius={0.05} position={[0, -0.22, 0.12]} material={shell} />
        <RoundedBox args={[0.12, 0.3, 0.14]} radius={0.05} position={[-0.42, -0.1, 0.06]} material={shell} />
        <RoundedBox args={[0.12, 0.3, 0.14]} radius={0.05} position={[0.42, -0.1, 0.06]} material={shell} />
        {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.02, 0.06]} rotation={[0, 0, Math.PI / 2]} material={metal}><cylinderGeometry args={[0.055, 0.055, 0.17, 20]} /></mesh>)}
      </group>
      <Latch x={-1.0} idx={0} s={s} />
      <Latch x={1.0} idx={1} s={s} />
      {/* hinge knuckles */}
      {[-1.05, 1.05].map((x) => <mesh key={x} position={[x, TOP - 0.02, -D / 2 - 0.02]} rotation={[0, 0, Math.PI / 2]} material={metal}><cylinderGeometry args={[0.05, 0.05, 0.36, 20]} /></mesh>)}

      {/* lid: pivots on the rear hinge edge */}
      <group ref={lid} position={[0, TOP - 0.02, -D / 2]}>
        <group position={[0, 0, D / 2]}>
          <RoundedBox args={[W, LID, D]} radius={0.14} smoothness={6} position={[0, LID / 2, 0]} material={shell} castShadow />
          {/* lining: dark foam with the white logo, seen when open */}
          <mesh position={[0, -0.002, 0]} rotation={[Math.PI / 2, 0, 0]} material={foam}><planeGeometry args={[W - 0.24, D - 0.24]} /></mesh>
          <mesh position={[0, -0.004, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 1.5 * (510 / 2160)]} />
            <meshBasicMaterial map={logoW} transparent opacity={0.9} toneMapped={false} />
          </mesh>
          {/* moulded corner bumpers and side ribs, as on the classic case */}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
            <RoundedBox key={`${x}${z}`} args={[0.42, 0.08, 0.36]} radius={0.04} position={[x * (W / 2 - 0.2), LID + 0.012, z * (D / 2 - 0.17)]} material={shell} />
          ))}
          {[-1, 1].flatMap((x) => [0, 1].map((j) => (
            <RoundedBox key={`r${x}${j}`} args={[0.05, 0.04, 0.62]} radius={0.018} position={[x * (W / 2 - 0.2 - j * 0.1), LID + 0.01, 0]} material={shell} />
          )))}
          <mesh position={[0.72, LID + 0.004, 0.66]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.0, 0.175]} />
            <meshStandardMaterial map={plate} metalness={0.85} roughness={0.32} />
          </mesh>
          {/* top logo */}
          <mesh position={[0, LID + 0.003, -0.12]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.95, 1.95 * (510 / 2160)]} />
            <meshStandardMaterial map={logoW} transparent roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.012, D / 2 + 0.002]} material={seam}><boxGeometry args={[W - 0.2, 0.018, 0.01]} /></mesh>
        </group>
      </group>

      {/* rewards rise out of the slot */}
      {seq.map((r, i) => <Card key={`${i}-${r.id}`} r={r} s={s} i={i} />)}
      <pointLight ref={glow} position={[0, FOAM + 0.8, SLOT_Z + 0.9]} distance={4} intensity={0} />
    </group>
  );
}

function Rig() {
  const { camera, size } = useThree();
  useEffect(() => {
    // pull back a little on narrow stages so the open lid stays in frame
    const narrow = size.width / size.height < 1.05;
    camera.position.set(0, narrow ? 4.4 : 4.1, narrow ? 8.6 : 7.6);
    camera.lookAt(0, 1.25, 0);
  }, [camera, size]);
  return null;
}

/* ------------------------------------------------------------------ stage: pointer charge + effects */

export default function CaseStage3D({ onState, sound, onLater, locked = false, onLockedTouch }: { onState: (n: number, phase: Phase, r: Reward) => void; sound: boolean; onLater?: () => void; locked?: boolean; onLockedTouch?: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLCanvasElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const { tone, on } = useTone();
  on.current = sound;
  const init = () => { const r = pickReward(); const seq = revealSequence(r); return { r, seq }; };
  const [{ r: result, seq }, setRun] = useState(init);
  const s = useRef<S>({ charge: 0, n: 0, impulse: 0, kick: 0, angle: 0, swingAt: null, revealAt: null, skip: false, seq, times: revealTimings(seq.length), k: 0, landed: false, landAt: 0, locked, unlockAt: null });
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<Phase>("closed");
  const [ready, setReady] = useState(false);
  const clock = useRef<() => number>(() => performance.now());

  useEffect(() => { onState(n, phase, result); }, [n, phase, result, onState]);
  // unlock: the prize was just drawn on the server, so pick the sequence again (it now ends on that prize)
  const lockedRef = useRef(locked);
  const touchLocked = useRef(onLockedTouch); touchLocked.current = onLockedTouch;
  useEffect(() => {
    s.current.locked = locked;
    if (lockedRef.current && !locked) {
      const { r, seq } = init();
      Object.assign(s.current, { seq, times: revealTimings(seq.length), unlockAt: clock.current() });
      setRun({ r, seq });
      tone(660, 990, 0.25, 0, 0.05); navigator.vibrate?.(20);
    }
    lockedRef.current = locked;
  }, [locked, tone]);
  // dev-only hook for the QA scripts (reads which card is showing); stripped from production builds
  useEffect(() => { if (process.env.NODE_ENV !== "production") (window as unknown as { __case3d?: S }).__case3d = s.current; });

  const onSwingDone = useCallback(() => setPhase("cycling"), []);
  const onTick = useCallback((k: number) => tone(900 + (k % 2) * 160, 700, 0.05, 0, 0.03), [tone]);
  const onLanded = useCallback(() => {
    setPhase("landed");
    [523, 659, 784, 1047].forEach((v, i) => tone(v, v, 0.6, i * 0.07, 0.05));
    navigator.vibrate?.(30);
  }, [tone]);

  useEffect(() => {
    const Wr = wrap.current!, St = stage.current!, cv = fx.current!, ctx = cv.getContext("2d")!;
    let id: number | null = null, raf = 0, alive = true, beat = 0;
    let last = { x: 0, y: 0, t: 0 };
    let path: { x: number; y: number; t: number; first?: boolean; arc?: boolean }[] = [], dust: { x: number; y: number; vx: number; vy: number; t: number; life: number }[] = [];
    let box = Wr.getBoundingClientRect();
    const resize = () => { box = Wr.getBoundingClientRect(); const sc = Math.min(2, devicePixelRatio); cv.width = box.width * sc; cv.height = box.height * sc; ctx.setTransform(sc, 0, 0, sc, 0, 0); };
    const ro = new ResizeObserver(resize); ro.observe(Wr); resize();
    const spark = (x: number, y: number, num: number, sp: number) => { for (let i = 0; i < num; i++) { const a = Math.random() * 6.28, v = Math.random() * sp; dust.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26, t: performance.now(), life: 280 + Math.random() * 500 }); } };
    const run = () => { if (!raf && alive) raf = requestAnimationFrame(draw); };
    function draw(now: number) {
      raf = 0;
      ctx.clearRect(0, 0, box.width, box.height); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      path = path.filter((p) => now - p.t < 335);
      const charge = s.current.charge;
      for (const [w, col] of [[34, "#00b6c042"], [15, "#12eedd86"], [6, "#6effef"], [2.6, "white"]] as [number, string][]) {
        ctx.strokeStyle = col;
        for (let i = 1; i < path.length; i++) {
          const a = path[i - 1], p = path[i], k = Math.min(1, 1 - (now - p.t) / 335);
          if (p.first) continue;
          ctx.globalAlpha = k; ctx.lineWidth = w * k * (1 + charge * 0.8);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
      }
      // 20% of segments throw a short electric arc
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], p = path[i]; if (!p.arc) continue;
        const k = Math.max(0, 1 - (now - p.t) / 220); if (!k) continue;
        ctx.globalAlpha = k; ctx.strokeStyle = i % 2 ? "#e9fffb" : "#7ff6ea"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        const nx = -(p.y - a.y), ny = p.x - a.x, len = Math.hypot(nx, ny) || 1;
        for (let j = 1; j < 5; j++) { const off = (Math.random() - 0.5) * 22 * (1 + charge); ctx.lineTo(a.x + ((p.x - a.x) * j) / 5 + (nx / len) * off, a.y + ((p.y - a.y) * j) / 5 + (ny / len) * off); }
        ctx.lineTo(p.x + (Math.random() - 0.5) * 30, p.y + (Math.random() - 0.5) * 30); ctx.stroke();
      }
      dust = dust.filter((p) => now - p.t < p.life);
      for (const p of dust) { const dt = Math.max(0, now - p.t) / 1000; ctx.globalAlpha = 1 - (dt * 1000) / p.life; ctx.fillStyle = "#97ffed"; ctx.beginPath(); ctx.arc(p.x + p.vx * dt, p.y + p.vy * dt + 70 * dt * dt, 1.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (path.length || dust.length) run();
    }
    const point = (e: PointerEvent, first = false) => { const p = { x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now(), first, arc: !first && Math.random() < 0.2 }; path.push(p); spark(p.x, p.y, first ? 1 : 2, 64); run(); return p; };
    const progress = () => { fill.current!.style.transform = `scaleX(${s.current.charge})`; meter.current!.setAttribute("aria-valuenow", String(Math.floor(s.current.charge * 100))); };

    const down = (e: PointerEvent) => {
      if (s.current.n === 3 || id !== null || e.button !== 0) return;
      if (s.current.locked) { touchLocked.current?.(); return; }
      box = Wr.getBoundingClientRect(); id = e.pointerId; St.setPointerCapture(id); last = point(e, true);
    };
    const move = (e: PointerEvent) => {
      const S = s.current;
      if (id !== e.pointerId || S.n === 3) return;
      const dx = e.clientX - box.left - last.x, dy = e.clientY - box.top - last.y, dist = Math.hypot(dx, dy);
      if (dist < 2) return;
      last = point(e);
      const target = Math.min(St.clientWidth * 0.88, C.feel.travelCap / C.feel.travel) * C.feel.travel;
      S.charge = Math.min(1, S.charge + dist / target);
      S.impulse = clock.current(); S.kick = Math.max(-6, Math.min(6, dx * 0.55));
      progress();
      const [l1, l2] = C.feel.latches;
      const next = S.charge >= 1 ? 3 : S.charge >= l2 ? 2 : S.charge >= l1 ? 1 : 0;
      if (next === S.n) { if (last.t - beat > 125) { beat = last.t; tone(110 + S.charge * 180, 65, 0.09, 0, 0.045); navigator.vibrate?.(8); } return; }
      S.n = next; setN(next);
      navigator.vibrate?.(next === 3 ? 36 : 15);
      tone(1100 + next * 230, 320, 0.12, 0, 0.08); tone(190, 67, 0.2, 0.04, 0.12);
      spark(box.width * (next === 1 ? 0.36 : next === 2 ? 0.64 : 0.5), box.height * 0.62, next === 3 ? 140 : 26, next === 3 ? 550 : 180); run();
      if (next === 3) { id = null; [440, 660, 880, 1320].forEach((v, i) => tone(v, v, 0.8, 1.04 + i * 0.085, 0.045)); S.swingAt = clock.current(); }
    };
    const up = (e: PointerEvent) => { if (id === e.pointerId) id = null; };
    St.addEventListener("pointerdown", down); St.addEventListener("pointermove", move);
    St.addEventListener("pointerup", up); St.addEventListener("pointercancel", up); St.addEventListener("lostpointercapture", up);
    return () => { alive = false; ro.disconnect(); cancelAnimationFrame(raf); St.removeEventListener("pointerdown", down); St.removeEventListener("pointermove", move); St.removeEventListener("pointerup", up); St.removeEventListener("pointercancel", up); St.removeEventListener("lostpointercapture", up); };
  }, [tone]);

  const skip = () => {
    const S = s.current; if (S.swingAt !== null) return;
    S.charge = 1; S.n = 3; setN(3); S.skip = true; S.swingAt = clock.current();
    fill.current!.style.transform = "scaleX(1)";
  };
  const replay = () => {
    const { r, seq } = init();
    Object.assign(s.current, { charge: 0, n: 0, impulse: 0, kick: 0, angle: 0, swingAt: null, revealAt: null, skip: false, seq, times: revealTimings(seq.length), k: 0, landed: false, landAt: 0, locked: false, unlockAt: null });
    fill.current!.style.transform = "scaleX(0)";
    setN(0); setPhase("closed"); setRun({ r, seq });
  };
  const done = phase !== "closed";

  return (
    <div ref={wrap} className="lc relative">
      <div ref={stage} data-stage="3d" className={`relative mx-auto aspect-[1/0.92] w-full max-w-[520px] select-none ${done ? "" : "cursor-grab touch-none"}`} aria-hidden>
        <Canvas shadows dpr={[1, 2]} camera={{ fov: 30, position: [0, 4.2, 7.8] }} gl={{ antialias: true, alpha: true }}
          onCreated={({ clock: c }) => { clock.current = () => c.elapsedTime * 1000; setReady(true); }}>
          <Rig />
          <ambientLight intensity={0.35} />
          <directionalLight position={[3, 6, 4]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[8, 3, 1]} rotation-x={Math.PI / 2.4} />
            <Lightformer form="rect" intensity={1.6} color="#8FD9CF" position={[-5, 2, 1]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} />
            <Lightformer form="rect" intensity={1.2} position={[5, 2, -1]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} />
            <Lightformer form="circle" intensity={2} color="#45ffe6" position={[0, -1, 4]} scale={2} />
          </Environment>
          <CaseModel s={s} seq={seq} onSwingDone={onSwingDone} onTick={onTick} onLanded={onLanded} />
          <ContactShadows position={[0, -0.001, 0]} opacity={0.45} scale={8} blur={2.4} far={3} color="#003834" />
        </Canvas>
        {!ready && <div className="absolute inset-0 grid place-items-center text-[13px] font-semibold" style={{ color: T.muted }}>Loading the case…</div>}
        {!done && <div className="lc-hint">{locked ? <><Icon d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" size={17} />Locked</> : <><Icon d="M7 14V7a1.5 1.5 0 0 1 3 0v6-2q2-2 3 0q2-1 3 1q3-1 3 2v4l-2 4H9l-6-7q0-3 4-1M3 5Q10 0 19 4" size={18} />{C.copy.hint[n]}</>}</div>}
      </div>
      <canvas ref={fx} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
      <div ref={meter} className={`mx-auto mt-3 w-[220px] ${done || locked ? "invisible" : ""}`} role="progressbar" aria-label="Case charge" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <span className="block h-1.5 overflow-hidden rounded-full" style={{ background: "rgba(9,60,59,.11)" }}>
          <span ref={fill} className="block h-full w-full origin-left rounded-full" style={{ background: "linear-gradient(90deg,#076664,#00b4a6)", transform: "scaleX(0)" }} />
        </span>
      </div>
      <div className={`mt-4 flex flex-wrap items-center justify-center gap-x-2 ${locked ? "hidden" : ""}`}>
        {!done && n === 0 && onLater && <button onClick={onLater} className="h-11 px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.muted }}>Maybe later</button>}
        {phase === "cycling" ? <p className="h-12 text-[14px] font-semibold leading-[48px]" style={{ color: T.muted }} aria-hidden>Revealing…</p>
          : phase === "landed" ? <button onClick={replay} className="h-12 rounded-full px-7 text-[15px] font-bold text-white" style={{ background: T.ink }}>{LIVE_CASE ? "Watch again" : "Replay case"}</button>
          : <button onClick={skip} disabled={n === 3} className="h-11 px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.ink }}>Skip animation</button>}
      </div>
    </div>
  );
}
