"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, PresentationControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import * as THREE from "three";
import { HEX_LEFT, HEX_RIGHT, T } from "./Brand";

const CAM_Y = 0.5;
const CAM_Z = 11;
const FOV = 30;
const VIAL_H = 4.14;
const VIEW_H = 2 * CAM_Z * Math.tan(((FOV / 2) * Math.PI) / 180);

function useLabelTexture(name: string, mg: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 2048; c.height = 640;
    const g = c.getContext("2d")!;
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = T.teal; g.fillRect(0, 0, c.width, 30);
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-jakarta") || "system-ui";
    // front panel, centred at x = 1024
    g.save(); g.translate(1024 - 66, 92); g.scale(3.3, 3.3);
    g.save(); g.translate(-1.4, 0); g.fillStyle = T.ink; g.fill(new Path2D(HEX_LEFT)); g.restore();
    g.save(); g.translate(1.4, 0); g.fillStyle = T.teal; g.fill(new Path2D(HEX_RIGHT)); g.restore();
    g.restore();
    g.textAlign = "center";
    g.fillStyle = T.ink; g.font = `800 ${name.length > 7 ? 104 : 124}px ${font}, system-ui`; g.fillText(name, 1024, 372);
    g.fillStyle = T.teal; g.font = `700 56px ${font}, system-ui`; g.fillText(mg, 1024, 446);
    g.fillStyle = "rgba(7,42,43,.14)"; g.fillRect(824, 486, 400, 3);
    g.fillStyle = T.ink; g.font = `800 40px ${font}, system-ui`; g.fillText("Z Y T H E X   L A B S", 1024, 556);
    // back panel
    g.textAlign = "left"; g.fillStyle = "rgba(7,42,43,.55)"; g.font = `500 34px ${font}, system-ui`;
    ["Lyophilised powder", "Store at -20 °C", "Laboratory research", "use only"].forEach((t, i) => g.fillText(t, 110, 210 + i * 62));
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return tex;
  }, [name, mg]);
}

type Place = { surfacePx: number; vialPx: number; submerge: number };

function VialModel({ name, mg, place, spin }: { name: string; mg: string; place: Place; spin: boolean }) {
  const group = useRef<THREE.Group>(null);
  const label = useLabelTexture(name, mg);
  const { size } = useThree();
  // Sizes are given in CSS pixels so the vial meets the DOM waterline exactly at any canvas size.
  const perPx = VIEW_H / size.height;
  const scale = (place.vialPx * perPx) / VIAL_H;
  const baseFromTop = size.height - place.surfacePx + place.submerge * place.vialPx;
  const y = CAM_Y + (0.5 - baseFromTop / size.height) * VIEW_H;
  const glass = useMemo(() => {
    const pts = [[0, 0], [0.9, 0], [0.99, 0.06], [1, 0.16], [1, 3.0], [0.97, 3.14], [0.82, 3.26], [0.6, 3.34], [0.56, 3.42], [0.56, 3.6]].map(([x, yy]) => new THREE.Vector2(x, yy));
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  // A slow sway rather than a full spin keeps the label readable; dragging still turns it all the way.
  useFrame(({ clock }) => { if (spin && group.current) group.current.rotation.y = Math.sin(clock.elapsedTime * 0.4) * 0.28; });
  return (
    <group position={[0, y, 0]} scale={scale}>
      <group ref={group}>
        <mesh geometry={glass}>
          <meshPhysicalMaterial color="#e6f6f3" transparent opacity={0.28} roughness={0.03} metalness={0} clearcoat={1} clearcoatRoughness={0.03} specularIntensity={1} envMapIntensity={1.6} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 0.32, 64]} />
          <meshStandardMaterial color="#ffffff" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.62, 0]} rotation={[0, Math.PI, 0]}>
          <cylinderGeometry args={[1.012, 1.012, 1.85, 128, 1, true]} />
          <meshPhysicalMaterial map={label} emissiveMap={label} emissive="#ffffff" emissiveIntensity={0.18} roughness={0.5} clearcoat={0.4} />
        </mesh>
        <mesh position={[0, 3.62, 0]}>
          <cylinderGeometry args={[0.64, 0.64, 0.34, 64]} />
          <meshStandardMaterial color="#d3dcdd" metalness={1} roughness={0.2} />
        </mesh>
        <mesh position={[0, 3.94, 0]}>
          <cylinderGeometry args={[0.7, 0.7, 0.36, 64]} />
          <meshPhysicalMaterial color={T.teal} roughness={0.32} clearcoat={0.8} clearcoatRoughness={0.2} />
        </mesh>
        <mesh position={[0, 4.125, 0]}>
          <cylinderGeometry args={[0.66, 0.7, 0.03, 64]} />
          <meshPhysicalMaterial color="#1a9a92" roughness={0.25} clearcoat={1} />
        </mesh>
      </group>
    </group>
  );
}

export default function VialTide3D({ name = "GHK-Cu", mg = "50 mg", place }: { name?: string; mg?: string; place: Place }) {
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useInView(wrap, { margin: "100px" });
  const reduce = useReducedMotion();
  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 2]} camera={{ position: [0, CAM_Y, CAM_Z], fov: FOV }} gl={{ antialias: true, alpha: true }} style={{ touchAction: "pan-y" }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[5, 7, 5]} angle={0.45} penumbra={1} intensity={55} color="#ffffff" />
        <pointLight position={[-5, 1, -3]} intensity={26} color="#7fe0d4" />
        <PresentationControls global={false} snap polar={[-0.1, 0.15]} azimuth={[-0.8, 0.8]}>
          <Float speed={reduce ? 0 : 1.2} rotationIntensity={0.12} floatIntensity={0.35}>
            <VialModel name={name} mg={mg} place={place} spin={!reduce} />
          </Float>
        </PresentationControls>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[3, 2, 4]} scale={[3, 5, 1]} />
          <Lightformer form="rect" intensity={2} color="#9fe6dc" position={[-4, 1, 2]} scale={[2, 6, 1]} />
          <Lightformer form="ring" intensity={1.4} color="#ffffff" position={[0, 4, -4]} scale={3} />
          <Lightformer form="rect" intensity={1.2} color="#0e7f7a" position={[0, -3, 3]} scale={[8, 1, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}
