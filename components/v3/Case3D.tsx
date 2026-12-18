"use client";

// Launch Case in real 3D (Three.js via React Three Fiber). Loaded lazily, only when the dialog opens.
// Independent parts: base shell, rim, foam insert with the glowing slot, lid on a rear hinge (with
// lining and top logo), two latches, handle and hinge knuckles. The reward cards are 3D planes that
// rise out of the slot, textured with the final card artwork (1200 × 720 WebP, 5:3).
//
// Interaction is the approved one: one continuous back-and-forth swipe charges the case (distance
// along the pointer path, jitter under 2 px ignored, lifting keeps progress, pointerup never counts).
// Keyboard: arrow keys charge it the same way, Enter or Space opens it. The case trembles under the
// finger; latches pop at 32% and 68%; at 100% the lid swings to 99° and settles at 96°; then the
// rewards rise out of the slot one after another, slowing to the result that was fixed before the
// reveal began (drawn by the server on the live site).
//
// Reveal performance: all nine card textures are decoded and uploaded to the GPU before the reveal;
// the card shader is compiled during a hidden warm-up frame; motion is a pure function of elapsed time
// (one continuous curve, subpixel, no rounding); nothing calls React state while cards move; and the
// shadow passes, which re-rendered the whole scene every frame, are frozen once the lid is open
// (nothing in the reveal casts a shadow, so the picture is the same).

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { LAUNCH_CASE as C } from "./case.config";
import { CAMPAIGN, REWARDS, cardImage, revealPos, revealSequence, type Reward } from "./reward.config";
import { T } from "./ui";
import { useTone } from "./LaunchCase";

type Phase = "closed" | "cycling" | "landed";

/** Shared mutable state between the pointer handlers (DOM) and the render loop (WebGL). */
type S = {
  charge: number; n: number; impulse: number; kick: number;
  angle: number; swingAt: number | null; revealAt: number | null; skip: boolean;
  seq: Reward[]; k: number; landed: boolean; landAt: number;
  /** locked until the email step is done (live build); the case idles and ignores swipes */
  locked: boolean; unlockAt: number | null;
  /** all nine card textures are on the GPU */
  texReady: boolean;
};

/* ------------------------------------------------------------------ dimensions (scene units) */

const W = 3.2, D = 2.1, BODY = 0.78, RIM = 0.16, WALL = 0.11, LID = 0.5;
const TOP = BODY + RIM;          // top of the base rim = hinge height
const FOAM = BODY + 0.02;        // foam surface
const SLOT_Z = 0.18;
/** Cards keep the artwork's 5:3 ratio. */
const CARD_W = 1.86, CARD_H = CARD_W * 0.6;

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
/** wait after the first card rises before the cycle starts, and before the last card counts as landed */
const RISE_GAP = 420, LAND_GAP = 300;
/** after landing, the winning card glides forward to face the camera, large enough to read */
const PRESENT_MS = 760;

/* ------------------------------------------------------------------ textures */

function fontFamily() {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-jakarta").trim() || "system-ui";
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/** One GPU texture per card artwork, shared by every render (module cache: reopening the case reuses them). */
const CARD_TEX = new Map<string, Promise<THREE.Texture | null>>();
function cardTexture(r: Reward, gl: THREE.WebGLRenderer) {
  let p = CARD_TEX.get(r.src);
  if (!p) {
    p = cardImage(r.src).then((im) => {
      if (!im) return null;
      const t = new THREE.Texture(im);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true;
      t.needsUpdate = true;
      gl.initTexture(t); // upload now, not on the frame the card first shows
      return t;
    });
    CARD_TEX.set(r.src, p);
  }
  return p;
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
    // PNG, not SVG: Safari can upload an SVG image to WebGL as a blank texture
    const t = new THREE.TextureLoader().load(`/c5v/logo/zythex-${color}.png`);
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

/* ------------------------------------------------------------------ reward cards */

// Subtle moving reflection on the waves at the right of the card, only after landing. It brightens
// the artwork's own light lines (luminance-weighted), inside the card's alpha (rounded corners).
const SHINE_VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }";
const SHINE_FS = `
uniform sampler2D uMap; uniform float uTime; uniform float uOpacity; varying vec2 vUv;
void main(){
  vec4 c = texture2D(uMap, vUv);
  float lum = dot(c.rgb, vec3(.299,.587,.114));
  float mask = smoothstep(.50,.64,vUv.x) * smoothstep(.985,.93,vUv.x) * smoothstep(.05,.16,vUv.y) * smoothstep(.95,.84,vUv.y);
  float s = vUv.x * .9 + vUv.y * .45;
  float pos = mod(uTime * .3, 2.0) + .25;
  float band = exp(-pow((s - pos) / .075, 2.0));
  float a = band * mask * c.a * (.2 + .8 * lum * lum) * uOpacity * .42;
  gl_FragColor = vec4(vec3(a), a);
}`;

const TMP_V = new THREE.Vector3(), TMP_DIR = new THREE.Vector3(), TMP_Q = new THREE.Quaternion();
const BASE_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.12, 0, 0));
const LOOK = new THREE.Vector3(0, 1.25, 0);

/**
 * The two card planes. Card i of the sequence is always drawn by mesh i % 2, so a mesh never changes
 * card mid-move. Position is p (in cards), a continuous function of the reveal clock; per frame the code
 * only writes transforms, opacity and (on a change of card) which shared, pre-uploaded material to use.
 */
function Cards({ s, onTick, onLanded }: { s: React.RefObject<S>; onTick: (k: number) => void; onLanded: () => void }) {
  const gl = useThree((st) => st.gl);
  const meshes = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];
  const shines = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];
  const shown = useRef<[number, number]>([-2, -2]);
  const last = useRef({ k: -2, landed: false });
  const glow = useRef<THREE.PointLight>(null);
  const colors = useMemo(() => new Map(REWARDS.map((r) => [r.id, new THREE.Color(r.glow)])), []);
  // one material per reward, created once; maps are attached when the textures arrive
  const mats = useMemo(() => new Map(REWARDS.map((r) => [r.id, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, side: THREE.DoubleSide, opacity: 1 })])), []);
  const shine = useMemo(() => new THREE.ShaderMaterial({ vertexShader: SHINE_VS, fragmentShader: SHINE_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uMap: { value: null }, uTime: { value: 0 }, uOpacity: { value: 0 } }, polygonOffset: true, polygonOffsetFactor: -1 }), []);

  useEffect(() => {
    let live = true;
    Promise.all(REWARDS.map((r) => cardTexture(r, gl))).then((list) => {
      if (!live) return;
      list.forEach((t, i) => { const m = mats.get(REWARDS[i].id)!; m.map = t; m.needsUpdate = true; });
      shine.uniforms.uMap.value = list[0];
      s.current!.texReady = true;
    });
    return () => { live = false; };
  }, [gl, mats, shine, s]);

  useFrame((st) => {
    const S = s.current!, now = st.clock.elapsedTime * 1000;
    const B = meshes[1].current;
    if (!meshes[0].current || !B) return;
    const set = (j: number, i: number) => {
      const m = meshes[j].current!;
      if (shown.current[j] !== i) { shown.current[j] = i; m.material = mats.get(S.seq[i].id)!; }
      return m;
    };
    if (S.revealAt === null || !S.texReady) {
      // warm-up: card 0 is drawn tiny inside the closed base (hidden by the shell) so its shader and the
      // shine shader compile before the reveal, not on its first frame
      last.current = { k: -2, landed: false };
      if (S.seq.length) { const m = set(0, 0); m.visible = true; m.position.set(0, BODY / 2, 0); m.quaternion.copy(BASE_Q); m.scale.setScalar(0.01); (m.material as THREE.MeshBasicMaterial).opacity = 1; }
      B.visible = false;
      shines[0].current!.visible = true; shines[1].current!.visible = false; shine.uniforms.uOpacity.value = 0;
      if (glow.current) glow.current.intensity = 0;
      return;
    }
    const n = S.seq.length, t = now - S.revealAt;
    // position along the sequence: first card rises (-1 → 0), holds, then one decelerating curve to n-1
    let p: number;
    if (t < C.feel.riseMs) { const e = Math.max(0, t) / C.feel.riseMs; p = -1 + (1 - Math.pow(1 - e, 3)); }
    else if (t < C.feel.riseMs + RISE_GAP) p = 0;
    else p = revealPos((t - C.feel.riseMs - RISE_GAP) / CAMPAIGN.cycleMs, n);
    const base = Math.floor(p), f = p - base;
    const up = FOAM + 0.8, below = FOAM - CARD_H * 0.62, rise = up - below;

    // which card is showing (nearest the top position) → tick sound + slot light colour
    const k = Math.max(0, base);
    if (k !== last.current.k) { last.current.k = k; S.k = k; if (k > 0) onTick(k); if (glow.current) glow.current.color.copy(colors.get(S.seq[k].id)!); }
    const doneAt = C.feel.riseMs + RISE_GAP + CAMPAIGN.cycleMs;
    if (!last.current.landed && t >= doneAt + LAND_GAP) { last.current.landed = true; S.landed = true; S.landAt = now; onLanded(); }

    // leaving card: index base, moving up and fading (f = 0 → at rest on top)
    // rising card: index base + 1, coming up from inside the slot (rel = 1 - f)
    for (const [i, rel] of [[base, -f], [base + 1, 1 - f]] as const) {
      const j = ((i % 2) + 2) % 2, m = meshes[j].current!;
      if (i < 0 || i >= n || rel >= 1 || rel <= -1) { m.visible = false; continue; }
      set(j, i); m.visible = true;
      const mat = m.material as THREE.MeshBasicMaterial;
      if (rel >= 0) { m.position.set(0, up - rel * rise, SLOT_Z); mat.opacity = 1; }
      else { const e = -rel; m.position.set(0, up + e * 1.2, SLOT_Z); mat.opacity = Math.pow(1 - e, 1.4); }
      m.quaternion.copy(BASE_Q); m.scale.setScalar(1);
      m.renderOrder = rel >= 0 ? 3 : 2;
    }

    // landed: the winning card glides forward to face the camera, then floats; the shine starts after
    const win = meshes[(n - 1) % 2].current!, sh = shines[(n - 1) % 2].current!;
    shines[n % 2].current!.visible = false;
    if (S.landed) {
      const lt = now - S.landAt, e = Math.min(1, lt / PRESENT_MS), g = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
      const cam = st.camera as THREE.PerspectiveCamera, size = st.size;
      const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), aspect = size.width / size.height;
      const dist = Math.max(CARD_W / (0.8 * 2 * tanH * aspect), CARD_H / (0.6 * 2 * tanH));
      TMP_DIR.copy(LOOK).sub(cam.position).normalize();
      TMP_V.copy(cam.position).addScaledVector(TMP_DIR, dist);
      // float in, amplitude eased from zero so the motion stays continuous
      const amp = Math.min(1, Math.max(0, (lt - PRESENT_MS * 0.6) / 900));
      const bob = Math.sin(((lt - PRESENT_MS * 0.6) / 1000) * (Math.PI * 2) / C.feel.bobS) * 0.025 * amp;
      win.position.set(0 + (TMP_V.x - 0) * g, up + (TMP_V.y + bob - up) * g, SLOT_Z + (TMP_V.z - SLOT_Z) * g);
      TMP_Q.copy(BASE_Q).slerp(cam.quaternion, g);
      win.quaternion.copy(TMP_Q);
      (win.material as THREE.MeshBasicMaterial).opacity = 1;
      win.visible = true;
      sh.visible = true;
      shine.uniforms.uMap.value = (win.material as THREE.MeshBasicMaterial).map;
      const st2 = Math.max(0, lt - PRESENT_MS) / 1000;
      shine.uniforms.uTime.value = st2;
      shine.uniforms.uOpacity.value = Math.min(1, st2 / 0.6);
    } else { sh.visible = false; shine.uniforms.uOpacity.value = 0; }
    if (glow.current) glow.current.intensity = S.landed ? 3 + 2 * Math.exp(-(now - S.landAt) / 500) : 2;
  });

  return (
    <>
      {[0, 1].map((j) => (
        <mesh key={j} ref={meshes[j]} position={[0, FOAM - 1, SLOT_Z]} visible={false} renderOrder={2} frustumCulled={false}>
          <planeGeometry args={[CARD_W, CARD_H]} />
          <mesh ref={shines[j]} position={[0, 0, 0.003]} material={shine} visible={false} renderOrder={4} frustumCulled={false}>
            <planeGeometry args={[CARD_W, CARD_H]} />
          </mesh>
        </mesh>
      ))}
      <pointLight ref={glow} position={[0, FOAM + 0.8, SLOT_Z + 0.9]} distance={4} intensity={0} />
    </>
  );
}

function CaseModel({ s, onSwingDone, onTick, onLanded }: { s: React.RefObject<S>; onSwingDone: () => void; onTick: (k: number) => void; onLanded: () => void }) {
  const root = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const slot = useRef<THREE.MeshStandardMaterial>(null);
  const grain = useGrain(0.18), foamGrain = useGrain(0.5);
  const logoW = useLogoTexture("white");
  const plate = usePlateTexture();
  const runner = useRef<THREE.Mesh>(null);
  // classic finish: deep teal, matte moulded plastic with a soft satin sheen
  const shell = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#2a3345", roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.55, bumpMap: grain, bumpScale: 0.45, sheen: 0.2, sheenColor: new THREE.Color("#678bd3") }), [grain]);
  const foam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#293244", roughness: 1, bumpMap: foamGrain, bumpScale: 2 }), [foamGrain]);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d4dadb", metalness: 1, roughness: 0.3 }), []);
  const seam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#78abed", emissive: "#78abed", emissiveIntensity: 1.6, toneMapped: false }), []);
  const done = useRef({ swing: false });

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
      if (t >= 1 && !done.current.swing) { done.current.swing = true; onSwingDone(); }
      // the reveal starts 120 ms after the lid settles, and never before every card texture is on the GPU
      if (done.current.swing && S.revealAt === null && S.texReady) S.revealAt = now + 120;
    }
    if (lid.current) lid.current.rotation.x = -THREE.MathUtils.degToRad(S.angle);
    // seam: dim while locked; on unlock a bright light runs across the front seam and both locks
    const u = S.unlockAt === null ? 1 : Math.min(1, (now - S.unlockAt) / 750);
    seam.emissiveIntensity = S.locked ? 0.35 + 0.15 * Math.sin(now * 0.003) : 0.6 + 1.0 * Math.min(1, u * 1.4) + (S.unlockAt !== null && u < 1 ? 1.2 * Math.sin(u * Math.PI) : 0);
    if (runner.current) { runner.current.visible = S.unlockAt !== null && u < 1; runner.current.position.x = -W / 2 + W * ease(u); }
    if (slot.current) slot.current.emissiveIntensity = 0.8 + S.charge * 1.6 + (S.revealAt !== null ? 1.2 : 0);
  });
  useEffect(() => { if (s.current!.swingAt === null) done.current = { swing: false }; });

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
        <meshStandardMaterial ref={slot} color="#78abed" emissive="#78abed" emissiveIntensity={1} toneMapped={false} />
      </mesh>
      <mesh position={[0, BODY - 0.005, D / 2 + 0.002]} material={seam}><boxGeometry args={[W - 0.2, 0.018, 0.01]} /></mesh>
      <mesh position={[0, BODY - 0.005, -D / 2 - 0.002]} material={seam}><boxGeometry args={[W - 0.2, 0.018, 0.01]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * (W / 2 + 0.002), BODY - 0.005, 0]} material={seam}><boxGeometry args={[0.01, 0.018, D - 0.2]} /></mesh>)}
      <mesh ref={runner} position={[0, BODY - 0.005, D / 2 + 0.012]} visible={false}>
        <boxGeometry args={[0.5, 0.05, 0.02]} />
        <meshBasicMaterial color="#ecf2ff" toneMapped={false} transparent opacity={0.95} />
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
          <mesh position={[0, -0.01, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 1.5 * (510 / 2160)]} />
            <meshBasicMaterial map={logoW} transparent opacity={0.9} toneMapped={false} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
          </mesh>
          {/* moulded corner bumpers and side ribs, as on the classic case */}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
            <RoundedBox key={`${x}${z}`} args={[0.42, 0.08, 0.36]} radius={0.04} position={[x * (W / 2 - 0.2), LID + 0.012, z * (D / 2 - 0.17)]} material={shell} />
          ))}
          {[-1, 1].flatMap((x) => [0, 1].map((j) => (
            <RoundedBox key={`r${x}${j}`} args={[0.05, 0.04, 0.62]} radius={0.018} position={[x * (W / 2 - 0.2 - j * 0.1), LID + 0.01, 0]} material={shell} />
          )))}
          <mesh position={[0.72, LID + 0.01, 0.66]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.0, 0.175]} />
            <meshStandardMaterial map={plate} metalness={0.85} roughness={0.32} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
          </mesh>
          {/* top logo */}
          <mesh position={[0, LID + 0.01, -0.12]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.95, 1.95 * (510 / 2160)]} />
            <meshStandardMaterial map={logoW} transparent roughness={0.4} metalness={0.2} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
          </mesh>
          <mesh position={[0, 0.012, D / 2 + 0.002]} material={seam}><boxGeometry args={[W - 0.2, 0.018, 0.01]} /></mesh>
        </group>
      </group>

      {/* rewards rise out of the slot */}
      <Cards s={s} onTick={onTick} onLanded={onLanded} />
    </group>
  );
}

/** Camera: the original angle and distances. Only the vertical placement changes: while the case is
 *  closed the view is offset (setViewOffset, no change of angle or perspective) so the case sits in the
 *  middle of the stage; the offset eases back to the original framing as the lid opens. */
function Rig({ s }: { s: React.RefObject<S> }) {
  const { camera, size } = useThree();
  const shift = useRef(0), applied = useRef(-1);
  useEffect(() => {
    // pull back a little on narrow stages so the open lid stays in frame
    const cam = camera as THREE.PerspectiveCamera;
    const narrow = size.width / size.height < 1.05;
    cam.position.set(0, narrow ? 4.4 : 4.1, narrow ? 8.6 : 7.6);
    cam.lookAt(LOOK);
    cam.clearViewOffset(); cam.updateMatrixWorld();
    // where the closed case's middle lands on screen, in pixels below the centre
    const v = new THREE.Vector3(0, (TOP + LID) / 2, 0).project(cam);
    shift.current = Math.max(0, -v.y * size.height / 2);
    applied.current = -1;
  }, [camera, size]);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera, S = s.current!;
    const k = 1 - ease(Math.min(1, Math.max(0, S.angle / 96)));
    if (Math.abs(k - applied.current) < 1e-4) return;
    applied.current = k;
    if (k <= 1e-4) cam.clearViewOffset();
    else cam.setViewOffset(size.width, size.height, 0, k * shift.current, size.width, size.height);
  });
  return null;
}

/** Shadows are drawn every frame while the case moves; once the lid is open nothing that casts a shadow
 *  moves, so the shadow map is kept from the last frame instead of re-rendering the scene each frame. */
function ShadowFreeze({ frozen }: { frozen: boolean }) {
  const gl = useThree((st) => st.gl);
  useEffect(() => { gl.shadowMap.autoUpdate = !frozen; gl.shadowMap.needsUpdate = true; }, [gl, frozen]);
  return null;
}

/* ------------------------------------------------------------------ stage: pointer charge + effects */

type StageProps = {
  /** The outcome, fixed before any animation (null while the live case waits for the email step). */
  result: Reward | null;
  /** Changes when the visitor asks to watch / replay: resets the case for another run. */
  run: number;
  onState: (n: number, phase: Phase) => void;
  sound: boolean;
  locked?: boolean;
  onLockedTouch?: () => void;
  replayLabel: string;
  onReplay: () => void;
};

export default function CaseStage3D({ result, run, onState, sound, locked = false, onLockedTouch, replayLabel, onReplay }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLCanvasElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const { tone, on } = useTone();
  on.current = sound;
  const seqFor = (r: Reward | null) => revealSequence(r ?? REWARDS[0]);
  const s = useRef<S>({ charge: 0, n: 0, impulse: 0, kick: 0, angle: 0, swingAt: null, revealAt: null, skip: false, seq: seqFor(result), k: 0, landed: false, landAt: 0, locked, unlockAt: null, texReady: false });
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<Phase>("closed");
  const [ready, setReady] = useState(false);
  const clock = useRef<() => number>(() => performance.now());
  const api = useRef<{ charge: (d: number, dx: number) => void }>({ charge: () => {} });

  useEffect(() => { onState(n, phase); }, [n, phase, onState]);
  const touchLocked = useRef(onLockedTouch); touchLocked.current = onLockedTouch;

  // a new outcome or a replay: reset the case and build the reveal sequence that ends on the result
  const first = useRef(true);
  const lockedRef = useRef(locked);
  useEffect(() => {
    const wasLocked = lockedRef.current; lockedRef.current = locked;
    s.current.locked = locked;
    if (first.current) { first.current = false; return; }
    Object.assign(s.current, { charge: 0, n: 0, impulse: 0, kick: 0, angle: 0, swingAt: null, revealAt: null, skip: false, seq: seqFor(result), k: 0, landed: false, landAt: 0, unlockAt: wasLocked && !locked ? clock.current() : null });
    if (fill.current) fill.current.style.transform = "scaleX(0)";
    setN(0); setPhase("closed");
    if (wasLocked && !locked) { tone(660, 990, 0.25, 0, 0.05); navigator.vibrate?.(20); }
  }, [result, run, locked, tone]); // eslint-disable-line react-hooks/exhaustive-deps
  // dev-only hook for the QA scripts (reads the reveal state); stripped from production builds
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
      for (const [w, col] of [[34, "#729ef842"], [15, "#b9d0fc86"], [6, "#d7e4fe"], [2.6, "white"]] as [number, string][]) {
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
        ctx.globalAlpha = k; ctx.strokeStyle = i % 2 ? "#f7f9ff" : "#cfdffd"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        const nx = -(p.y - a.y), ny = p.x - a.x, len = Math.hypot(nx, ny) || 1;
        for (let j = 1; j < 5; j++) { const off = (Math.random() - 0.5) * 22 * (1 + charge); ctx.lineTo(a.x + ((p.x - a.x) * j) / 5 + (nx / len) * off, a.y + ((p.y - a.y) * j) / 5 + (ny / len) * off); }
        ctx.lineTo(p.x + (Math.random() - 0.5) * 30, p.y + (Math.random() - 0.5) * 30); ctx.stroke();
      }
      dust = dust.filter((p) => now - p.t < p.life);
      for (const p of dust) { const dt = Math.max(0, now - p.t) / 1000; ctx.globalAlpha = 1 - (dt * 1000) / p.life; ctx.fillStyle = "#dee9fd"; ctx.beginPath(); ctx.arc(p.x + p.vx * dt, p.y + p.vy * dt + 70 * dt * dt, 1.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (path.length || dust.length) run();
    }
    const point = (e: PointerEvent, first = false) => { const p = { x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now(), first, arc: !first && Math.random() < 0.2 }; path.push(p); spark(p.x, p.y, first ? 1 : 2, 64); run(); return p; };
    const progress = () => { fill.current!.style.transform = `scaleX(${s.current.charge})`; meter.current!.setAttribute("aria-valuenow", String(Math.floor(s.current.charge * 100))); };

    /** Adds charge as if the finger travelled `dist` px (swipe or keyboard); latches and opening as before. */
    const charge = (dist: number, dx: number) => {
      const S = s.current;
      if (S.n === 3 || S.locked) return;
      const target = Math.min(St.clientWidth * 0.88, C.feel.travelCap / C.feel.travel) * C.feel.travel;
      S.charge = Math.min(1, S.charge + dist / target);
      S.impulse = clock.current(); S.kick = Math.max(-6, Math.min(6, dx * 0.55));
      progress();
      const [l1, l2] = C.feel.latches;
      const next = S.charge >= 1 ? 3 : S.charge >= l2 ? 2 : S.charge >= l1 ? 1 : 0;
      const t = performance.now();
      if (next === S.n) { if (t - beat > 125) { beat = t; tone(110 + S.charge * 180, 65, 0.09, 0, 0.045); navigator.vibrate?.(8); } return; }
      S.n = next; setN(next);
      navigator.vibrate?.(next === 3 ? 36 : 15);
      tone(1100 + next * 230, 320, 0.12, 0, 0.08); tone(190, 67, 0.2, 0.04, 0.12);
      spark(box.width * (next === 1 ? 0.36 : next === 2 ? 0.64 : 0.5), box.height * 0.55, next === 3 ? 140 : 26, next === 3 ? 550 : 180); run();
      if (next === 3) { id = null; [440, 660, 880, 1320].forEach((v, i) => tone(v, v, 0.8, 1.04 + i * 0.085, 0.045)); S.swingAt = clock.current(); }
    };
    api.current.charge = (d, dx) => { box = Wr.getBoundingClientRect(); charge(d, dx); };

    const down = (e: PointerEvent) => {
      if (s.current.n === 3 || id !== null || e.button !== 0) return;
      if (s.current.locked) { touchLocked.current?.(); return; }
      box = Wr.getBoundingClientRect(); id = e.pointerId; St.setPointerCapture(id); last = point(e, true);
    };
    const move = (e: PointerEvent) => {
      if (id !== e.pointerId || s.current.n === 3) return;
      const dx = e.clientX - box.left - last.x, dy = e.clientY - box.top - last.y, dist = Math.hypot(dx, dy);
      if (dist < 2) return;
      last = point(e);
      charge(dist, dx);
    };
    const up = (e: PointerEvent) => { if (id === e.pointerId) id = null; };
    St.addEventListener("pointerdown", down); St.addEventListener("pointermove", move);
    St.addEventListener("pointerup", up); St.addEventListener("pointercancel", up); St.addEventListener("lostpointercapture", up);
    return () => { alive = false; ro.disconnect(); cancelAnimationFrame(raf); St.removeEventListener("pointerdown", down); St.removeEventListener("pointermove", move); St.removeEventListener("pointerup", up); St.removeEventListener("pointercancel", up); St.removeEventListener("lostpointercapture", up); };
  }, [tone]);

  // keyboard equivalent of the swipe: arrows charge in steps (alternate for the back-and-forth feel),
  // Enter or Space opens the case in one go
  const onKey = (e: React.KeyboardEvent) => {
    if (phase !== "closed") return;
    if (s.current.locked) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); touchLocked.current?.(); } return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); api.current.charge(C.feel.travelCap * 0.12, e.key === "ArrowLeft" ? -8 : 8); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.current.charge(1e6, 0); }
  };
  const done = phase !== "closed";

  return (
    <div ref={wrap} className="lc relative flex h-full flex-col">
      <div className="relative grid min-h-0 flex-1 place-items-center [container-type:size]">
        <div ref={stage} data-stage="3d" tabIndex={done ? -1 : 0} onKeyDown={onKey} role="button"
          aria-label={locked ? "Launch Case, locked. Enter your email below to unlock it." : done ? "Launch Case, open" : "Launch Case. Swipe back and forth on the case, or press Enter, to unlock it."}
          aria-disabled={done || undefined}
          className={`relative aspect-[1/0.92] w-[min(100cqw,560px,calc(100cqh/0.92))] select-none rounded-[28px] outline-none ${done ? "" : "cursor-grab touch-none focus-visible:ring-2 focus-visible:ring-[#2357B5]/60"}`}>
          <Canvas shadows dpr={[1, 2]} camera={{ fov: 30, position: [0, 4.2, 7.8], near: 1, far: 40 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} aria-hidden
            onCreated={({ clock: c }) => { clock.current = () => c.elapsedTime * 1000; setReady(true); }}>
            <Rig s={s} />
            <ShadowFreeze frozen={phase !== "closed"} />
            <ambientLight intensity={0.35} />
            <directionalLight position={[3, 6, 4]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
            <Environment resolution={256}>
              <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[8, 3, 1]} rotation-x={Math.PI / 2.4} />
              <Lightformer form="rect" intensity={1.6} color="#78ABED" position={[-5, 2, 1]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} />
              <Lightformer form="rect" intensity={1.2} position={[5, 2, -1]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} />
              <Lightformer form="circle" intensity={2} color="#78abed" position={[0, -1, 4]} scale={2} />
            </Environment>
            <CaseModel s={s} onSwingDone={onSwingDone} onTick={onTick} onLanded={onLanded} />
            <ContactShadows position={[0, -0.001, 0]} opacity={0.45} scale={8} blur={2.4} far={3} color="#262F41" frames={phase === "closed" ? Infinity : 1} />
          </Canvas>
          {!ready && <div className="absolute inset-0 grid place-items-center text-[13px] font-semibold" style={{ color: T.muted }}>Loading the case…</div>}
        </div>
      </div>
      <canvas ref={fx} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
      <div ref={meter} className={`mx-auto mt-2 w-[220px] shrink-0 ${done || locked ? "hidden" : ""}`} role="progressbar" aria-label="Unlock progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <span className="block h-1.5 overflow-hidden rounded-full" style={{ background: "rgba(43,52,70,.11)" }}>
          <span ref={fill} className="block h-full w-full origin-left rounded-full" style={{ background: "linear-gradient(90deg,#3B5791,#6898fe)", transform: "scaleX(0)" }} />
        </span>
      </div>
      <div className={`mt-2 flex h-12 shrink-0 items-center justify-center ${done ? "" : "hidden"}`}>
        {phase === "landed" && <button ref={(el) => { if (el && document.activeElement === stage.current) el.focus({ preventScroll: true }); }} onClick={onReplay} className="zb2 h-11 rounded-full px-6 text-[14.5px] font-semibold">{replayLabel}</button>}
      </div>
    </div>
  );
}
