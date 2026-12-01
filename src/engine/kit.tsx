// three.js building blocks: toon material, ink-outlined boxes/cylinders, canvas cards.
import React, { useMemo, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

const ramp = (() => {
  const d = new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const mats = new Map<string, THREE.Material>();
export const toon = (col: string) => {
  if (!mats.has(col)) mats.set(col, new THREE.MeshLambertMaterial({ color: col }));
  return mats.get(col)!;
};
const inkMat = new THREE.MeshBasicMaterial({ color: '#141018', side: THREE.BackSide });
void ramp;

type V3 = [number, number, number];
export type BoxP = { p: V3; s: V3; c: string; r?: V3; ink?: number };
// ink hull: a slightly bigger back-faced copy
export const Box: React.FC<BoxP> = ({ p, s, c, r, ink = 0 }) => (
  <group position={p} rotation={r ?? [0, 0, 0]}>
    <mesh material={toon(c)}><boxGeometry args={s} /></mesh>
    {ink > 0 && <mesh material={inkMat}><boxGeometry args={[s[0] + ink * 2, s[1] + ink * 2, s[2] + ink * 2]} /></mesh>}
  </group>
);
export const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; rot?: V3; seg?: number; ink?: number }> = ({ p, r, r2, h, c, rot, seg = 28, ink = 0 }) => (
  <group position={p} rotation={rot ?? [0, 0, 0]}>
    <mesh material={toon(c)}><cylinderGeometry args={[r, r2 ?? r, h, seg]} /></mesh>
    {ink > 0 && <mesh material={inkMat}><cylinderGeometry args={[r + ink, (r2 ?? r) + ink, h + ink * 2, seg]} /></mesh>}
  </group>
);
export const Ball: React.FC<{ p: V3; r: number; c: string; s?: V3; ink?: number }> = ({ p, r, c, s, ink = 0 }) => (
  <group position={p} scale={s ?? [1, 1, 1]}>
    <mesh material={toon(c)}><sphereGeometry args={[r, 28, 18]} /></mesh>
    {ink > 0 && <mesh material={inkMat}><sphereGeometry args={[r + ink, 28, 18]} /></mesh>}
  </group>
);
export const Plane: React.FC<{ p: V3; s: [number, number]; c: string; r?: V3; map?: THREE.Texture }> = ({ p, s, c, r, map }) => {
  const m = useMemo(() => (map ? new THREE.MeshLambertMaterial({ map, color: c }) : toon(c)), [map, c]);
  return <mesh position={p} rotation={r ?? [0, 0, 0]} material={m}><planeGeometry args={s} /></mesh>;
};

// painted textures
export const paintTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t;
};

// A camera-facing canvas card. Bottom-centre anchored at `p`.
export type Draw = (c: CanvasRenderingContext2D) => void;
export const Card: React.FC<{ p: V3; h: number; px: [number, number]; draw: Draw; frame: number; face?: 'cam' | 'fixed'; ry?: number; tint?: string; shadow?: number; order?: number; light?: boolean }> =
  ({ p, h, px, draw, frame, face = 'cam', ry = 0, tint = '#ffffff', shadow = 0, order = 0, light = false }) => {
    const { camera } = useThree();
    const { cv, tex, mat, mask } = useMemo(() => {
      const cv = document.createElement('canvas'); cv.width = px[0]; cv.height = px[1];
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, toneMapped: false, depthWrite: true });
      const mask = new THREE.MeshBasicMaterial({ map: tex, color: '#000000', alphaTest: 0.5 });
      return { cv, tex, mat, mask };
    }, [px[0], px[1]]);
    useLayoutEffect(() => {
      const c = cv.getContext('2d')!; c.clearRect(0, 0, cv.width, cv.height); draw(c); tex.needsUpdate = true;
    });
    mat.color.set(tint); void light;
    const w = (h * px[0]) / px[1];
    let rot = ry;
    if (face === 'cam') rot = Math.atan2(camera.position.x - p[0], camera.position.z - p[2]);
    void frame;
    return (
      <group position={p}>
        {shadow > 0 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} renderOrder={1}>
          <circleGeometry args={[shadow, 32]} /><meshBasicMaterial color="#000" transparent opacity={0.22} depthWrite={false} /></mesh>}
        <mesh rotation={[0, rot, 0]} position={[0, h / 2, 0]} material={mat} renderOrder={order} userData={{ card: true, mask }}><planeGeometry args={[w, h]} /></mesh>
      </group>
    );
  };
