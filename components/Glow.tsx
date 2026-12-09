"use client";

import { type Ref, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import { book } from "@/lib/store";

/**
 * Soft camera-facing light glows for the winter night.
 *
 * Solid translucent spheres read as flat beige "discs" with hard edges over white snow, so lamp /
 * lantern / gift halos use a radial-gradient sprite with additive blending instead: it fades smoothly
 * to nothing and brightens what is behind it, like real light bloom.
 */

let glowTex: THREE.CanvasTexture | null = null;
export function getGlowTexture(): THREE.CanvasTexture | null {
  if (glowTex) return glowTex;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,0.72)");
  g.addColorStop(0.42, "rgba(255,255,255,0.26)");
  g.addColorStop(0.7, "rgba(255,255,255,0.07)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

let beamTex: THREE.CanvasTexture | null = null;
/** Vertical light-beam gradient: bright at the bottom, fading out toward the top. */
export function getBeamTexture(): THREE.CanvasTexture | null {
  if (beamTex) return beamTex;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.35, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  beamTex = new THREE.CanvasTexture(c);
  return beamTex;
}

export function Glow({
  size,
  color,
  opacity = 0.8,
  position,
  ref,
}: {
  size: number;
  color: string;
  opacity?: number;
  position?: [number, number, number];
  ref?: Ref<THREE.Group>;
}) {
  const tex = getGlowTexture();
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const base = useMemo(() => new THREE.Color(color), [color]);
  const lastGain = useRef(-1);
  // Additive glow strength = colour brightness, so the 灯光光晕 slider scales colour
  // (opacity is owned by the page fade system)
  useFrame(() => {
    const g = book.light.glow;
    if (!matRef.current || g === lastGain.current) return;
    lastGain.current = g;
    matRef.current.color.copy(base).multiplyScalar(g);
  });
  return (
    <Billboard ref={ref} position={position}>
      <mesh renderOrder={2}>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial
          ref={matRef}
          map={tex ?? undefined}
          color={color}
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </Billboard>
  );
}

/** Warm point light whose intensity follows the 暖光灯照明 slider. */
export function WarmLight({
  intensity,
  ...rest
}: {
  intensity: number;
  position?: [number, number, number];
  color?: string;
  distance?: number;
  decay?: number;
}) {
  const own = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (own.current) own.current.intensity = intensity * book.light.warm;
  });
  return <pointLight ref={own} intensity={intensity} {...rest} />;
}
