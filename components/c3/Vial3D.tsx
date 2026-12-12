"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, PresentationControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { useInView } from "motion/react";
import * as THREE from "three";

function useLabelTexture(name: string, mg: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 2048; c.height = 640;
    const g = c.getContext("2d")!;
    g.fillStyle = "#F6EFE7"; g.fillRect(0, 0, c.width, c.height);
    // sun band
    const grad = g.createLinearGradient(0, 0, c.width, 0);
    grad.addColorStop(0, "#FFB25E"); grad.addColorStop(0.5, "#F2793F"); grad.addColorStop(1, "#C9542E");
    g.fillStyle = grad; g.fillRect(0, 0, c.width, 26); g.fillRect(0, c.height - 26, c.width, 26);
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-bricolage") || "system-ui";
    // front panel centred around x = 1024 (faces camera at rotation 0)
    g.save(); g.translate(1024, 0);
    g.strokeStyle = "#E8743B"; g.lineWidth = 7;
    g.beginPath(); g.arc(0, 170, 62, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(-82, 170); g.lineTo(82, 170); g.stroke();
    g.fillStyle = "#E8743B"; g.beginPath(); g.arc(0, 170, 30, Math.PI, 0); g.fill();
    g.fillStyle = "#15181E"; g.textAlign = "center";
    g.font = `800 132px ${font}, system-ui`; g.fillText(name, 0, 380);
    g.fillStyle = "#E8743B"; g.font = `700 54px ${font}, system-ui`; g.fillText(mg.toUpperCase(), 0, 456);
    g.fillStyle = "#15181E"; g.font = `800 46px ${font}, system-ui`; g.fillText("Z Y T H E X", 0, 560);
    g.restore();
    // back panel: batch info
    g.fillStyle = "rgba(21,24,30,.55)"; g.textAlign = "left"; g.font = `500 34px ${font}, system-ui`;
    ["Lot ZX-2612-G", "HPLC 99.86%", "Store at −20 °C", "For in vitro research only"].forEach((t, i) => g.fillText(t, 120, 210 + i * 66));
    g.fillText("Lyophilised powder", 1640, 210); g.fillText("Reconstitute before use", 1640, 276);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return tex;
  }, [name, mg]);
}

function VialModel({ name, mg }: { name: string; mg: string }) {
  const group = useRef<THREE.Group>(null);
  const label = useLabelTexture(name, mg);
  const glass = useMemo(() => {
    const pts = [
      [0, 0], [0.9, 0], [0.99, 0.06], [1, 0.16], [1, 3.0], [0.97, 3.14], [0.82, 3.26], [0.6, 3.34], [0.56, 3.42], [0.56, 3.6],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 96);
  }, []);

  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.25;
  });

  return (
    <group ref={group} position={[0, -2.05, 0]} rotation={[0, 0, 0]}>
      {/* glass */}
      <mesh geometry={glass} castShadow>
        <meshPhysicalMaterial color="#3a332c" transmission={0.92} thickness={0.35} roughness={0.08} ior={1.5} clearcoat={1} clearcoatRoughness={0.05} attenuationColor="#5a4636" attenuationDistance={1.6} side={THREE.DoubleSide} envMapIntensity={1.4} />
      </mesh>
      {/* powder cake */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.32, 64]} />
        <meshStandardMaterial color="#efe6da" roughness={0.95} />
      </mesh>
      {/* label wrap */}
      <mesh position={[0, 1.62, 0]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[1.012, 1.012, 1.85, 128, 1, true]} />
        <meshPhysicalMaterial map={label} roughness={0.55} clearcoat={0.3} side={THREE.FrontSide} />
      </mesh>
      {/* crimp collar */}
      <mesh position={[0, 3.62, 0]}>
        <cylinderGeometry args={[0.64, 0.64, 0.34, 64]} />
        <meshStandardMaterial color="#c9cdd2" metalness={1} roughness={0.22} />
      </mesh>
      {/* copper flip cap */}
      <mesh position={[0, 3.94, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.36, 64]} />
        <meshStandardMaterial color="#c47443" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, 4.125, 0]}>
        <cylinderGeometry args={[0.66, 0.7, 0.03, 64]} />
        <meshStandardMaterial color="#d98a58" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

export default function Vial3D({ name = "GHK-Cu", mg = "50 mg" }: { name?: string; mg?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  // Only render while the hero is on screen: saves GPU and battery, and keeps page animations smooth.
  const visible = useInView(wrap, { margin: "100px" });
  return (
    <div ref={wrap} className="h-full w-full">
    <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 2]} camera={{ position: [0, 0.5, 11], fov: 30 }} gl={{ antialias: true, alpha: true }} style={{ touchAction: "pan-y" }}>
      <ambientLight intensity={0.25} />
      <spotLight position={[5, 6, 4]} angle={0.4} penumbra={1} intensity={60} color="#ffd2a8" />
      <pointLight position={[-4, 2, -3]} intensity={30} color="#ff8a4c" />
      <PresentationControls global={false} snap polar={[-0.1, 0.15]} azimuth={[-0.7, 0.7]}>
        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
          <VialModel name={name} mg={mg} />
        </Float>
      </PresentationControls>
      <ContactShadows position={[0, -2.15, 0]} opacity={0.55} scale={7} blur={2.6} far={3} color="#000" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#ffd9b8" position={[3, 2, 4]} scale={[3, 5, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#ff9a5c" position={[-4, 1, 2]} scale={[2, 6, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, 4, -4]} scale={3} />
        <Lightformer form="rect" intensity={0.8} color="#7a8aa6" position={[0, -3, 3]} scale={[8, 1, 1]} />
      </Environment>
    </Canvas>
    </div>
  );
}
