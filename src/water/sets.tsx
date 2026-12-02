import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Box, Cyl, Ball, Plane, paintTex } from '../engine/kit';

export const FLAT = 0, KX = 30, GX = 60;
export const SEAT_Z = -2.2, SEAT_Y = 0.45;

// ---------- painted textures ----------
const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const blotch = (base: string, a: string, b: string, n = 60, rep: [number, number] = [2, 1]) => paintTex(1024, 512, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < n; i++) { c.globalAlpha = 0.18 + rnd(i) * 0.18; c.fillStyle = i % 2 ? a : b; c.beginPath();
    c.ellipse(rnd(i + 3) * 1024, rnd(i + 7) * 512, 50 + rnd(i + 11) * 90, 40 + rnd(i + 13) * 70, rnd(i) * 3, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}, rep);
const wood = (base: string, line: string, rep: [number, number]) => paintTex(1024, 1024, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; c.fillRect(0, i * 64, 1024, 64); c.fillStyle = line; c.fillRect(0, i * 64, 1024, 3); c.fillRect(Math.floor(rnd(i) * 1024), i * 64, 3, 64); }
  c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const y = rnd(i + 50) * 1024; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + 10, 700, y - 10, 1024, y); c.stroke(); }
}, rep);
const streaks = (base: string, a: string, b: string, rep: [number, number], blobs = true) => paintTex(1024, 1024, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 1024, 1024);
  c.lineWidth = 10;
  for (let i = 0; i < 46; i++) { c.strokeStyle = i % 2 ? a : b; c.globalAlpha = 0.35; const y = rnd(i) * 1024; c.beginPath(); c.moveTo(-20, y);
    c.bezierCurveTo(250, y + (rnd(i + 1) - 0.5) * 80, 700, y + (rnd(i + 2) - 0.5) * 80, 1044, y); c.stroke(); }
  if (blobs) for (let i = 0; i < 40; i++) { c.globalAlpha = 0.25; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(rnd(i + 90) * 1024, rnd(i + 91) * 1024, 12 + rnd(i) * 20, 7 + rnd(i) * 10, rnd(i) * 3, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}, rep);
const tiles = (a: string, b: string, rep: [number, number]) => paintTex(512, 512, (c) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * 64, y * 64, 64, 64); }
  c.strokeStyle = 'rgba(40,30,60,.25)'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 512); c.moveTo(0, i * 64); c.lineTo(512, i * 64); c.stroke(); }
}, rep);
const panels = (base: string, line: string) => paintTex(1024, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 1024, 256); c.fillStyle = line; for (let i = 0; i < 8; i++) c.fillRect(i * 128, 0, 5, 256);
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 8; i++) c.fillRect(i * 128 + 10, 0, 40, 256);
}, [3, 1]);

const Poster: React.FC<{ p: [number, number, number]; w: number; h: number; bg: string; a: string; b: string }> = ({ p, w, h, bg, a, b }) => (
  <group position={p}>
    <Box p={[0, 0, 0]} s={[w + 0.08, h + 0.08, 0.03]} c="#f4f1ea" />
    <Box p={[0, 0, 0.02]} s={[w, h, 0.01]} c={bg} />
    <Cyl p={[0, h * 0.2, 0.03]} r={w * 0.28} h={0.01} c={a} rot={[Math.PI / 2, 0, 0]} />
    <Box p={[0, -h * 0.25, 0.03]} s={[w * 0.6, h * 0.22, 0.01]} c={b} />
  </group>
);

// ---------- the flat (sofa) ----------
export const Flat: React.FC<{ table?: boolean }> = ({ table = true }) => {
  const t = useMemo(() => ({ floor: wood('#c8874f', '#7d4a28', [5, 5]), wall: blotch('#4f8a91', '#6aa0a6', '#3f747c', 70, [3, 1]), dado: panels('#3e6178', '#2c4a5e') }), []);
  const X = FLAT;
  return (
    <group>
      <Plane p={[X, 0, 0]} s={[16, 14]} c="#ffffff" r={[-Math.PI / 2, 0, 0]} map={t.floor} />
      <Plane p={[X, 2.55, -3.5]} s={[16, 2.9]} c="#ffffff" map={t.wall} />
      <Plane p={[X, 0.55, -3.49]} s={[16, 1.1]} c="#ffffff" map={t.dado} />
      <Box p={[X, 1.12, -3.46]} s={[16, 0.09, 0.08]} c="#a59aaa" />
      <Box p={[X, 0.05, -3.46]} s={[16, 0.1, 0.05]} c="#2c3e50" />
      <Plane p={[X - 6, 2, 0]} s={[14, 4]} c="#ffffff" r={[0, Math.PI / 2, 0]} map={t.wall} />
      <Plane p={[X + 6, 2, 0]} s={[14, 4]} c="#ffffff" r={[0, -Math.PI / 2, 0]} map={t.wall} />
      <Box p={[X - 3.4, 2.1, -3.47]} s={[1.5, 1.3, 0.06]} c="#f4f1ea" />
      <Box p={[X - 3.4, 2.1, -3.43]} s={[1.32, 1.12, 0.02]} c="#a9dcf5" />
      <Box p={[X - 3.4, 2.1, -3.41]} s={[0.05, 1.12, 0.02]} c="#f4f1ea" />
      <Box p={[X - 3.4, 2.1, -3.41]} s={[1.32, 0.05, 0.02]} c="#f4f1ea" />
      <Poster p={[X - 0.4, 2.35, -3.45]} w={0.8} h={1.0} bg="#1d2f7a" a="#f2d22e" b="#e8401c" />
      <Poster p={[X + 1.7, 2.45, -3.45]} w={0.75} h={0.62} bg="#e8401c" a="#f4f1ea" b="#f2d22e" />
      {/* sofa: mauve body, orange seat and arms */}
      <Box p={[X, 0.2, SEAT_Z - 0.05]} s={[2.7, 0.4, 0.95]} c="#8c4467" />
      <Box p={[X, 0.8, SEAT_Z - 0.46]} s={[2.7, 0.85, 0.3]} c="#8c4467" />
      <Box p={[X, 1.23, SEAT_Z - 0.46]} s={[2.72, 0.04, 0.32]} c="#f05a2c" />
      <Box p={[X - 1.42, 0.52, SEAT_Z - 0.05]} s={[0.3, 0.42, 0.95]} c="#f05a2c" />
      <Box p={[X + 1.42, 0.52, SEAT_Z - 0.05]} s={[0.3, 0.42, 0.95]} c="#f05a2c" />
      <Box p={[X, 0.47, SEAT_Z + 0.02]} s={[2.5, 0.14, 0.86]} c="#f26a34" />
      <Cyl p={[X, 0.006, -0.7]} r={2.0} h={0.01} c="#e9a03b" seg={48} />
      {table && <Box p={[X + 0.2, 0.36, -0.7]} s={[1.3, 0.07, 0.6]} c="#7d4a28" />}
      {table && [[-0.5, -0.92], [0.9, -0.92], [-0.5, -0.48], [0.9, -0.48]].map(([x, z], i) => <Box key={i} p={[X + x, 0.16, z]} s={[0.06, 0.32, 0.06]} c="#5e351c" />)}
      <Cyl p={[X + 2.4, 0.02, SEAT_Z]} r={0.18} h={0.04} c="#2c2438" />
      <Cyl p={[X + 2.4, 0.78, SEAT_Z]} r={0.022} h={1.55} c="#2c2438" />
      <Cyl p={[X + 2.4, 1.62, SEAT_Z]} r={0.16} r2={0.3} h={0.34} c="#f6c453" />
      <Cyl p={[X - 2.4, 0.22, SEAT_Z + 0.1]} r={0.22} r2={0.17} h={0.44} c="#e8401c" />
      <Ball p={[X - 2.4, 0.78, SEAT_Z + 0.1]} r={0.38} c="#3f9a4d" s={[1, 1.25, 1]} />
    </group>
  );
};

// ---------- the kitchen ----------
export const Kitchen: React.FC = () => {
  const t = useMemo(() => ({ floor: tiles('#e8e1d6', '#9fb2c4', [7, 6]), wall: blotch('#e7c873', '#f1d892', '#d6b15d', 70, [3, 1]), splash: tiles('#f4f6f8', '#d9ebf3', [6, 1]) }), []);
  const X = KX;
  return (
    <group>
      <Plane p={[X, 0, 0]} s={[16, 14]} c="#ffffff" r={[-Math.PI / 2, 0, 0]} map={t.floor} />
      <Plane p={[X, 2, -3]} s={[16, 4]} c="#ffffff" map={t.wall} />
      <Plane p={[X - 6, 2, 0]} s={[14, 4]} c="#ffffff" r={[0, Math.PI / 2, 0]} map={t.wall} />
      <Plane p={[X + 6, 2, 0]} s={[14, 4]} c="#ffffff" r={[0, -Math.PI / 2, 0]} map={t.wall} />
      <Plane p={[X + 0.5, 1.22, -2.98]} s={[5.4, 0.6]} c="#ffffff" map={t.splash} />
      <Box p={[X + 0.5, 0.45, -2.62]} s={[5.4, 0.9, 0.7]} c="#3f7fa8" />
      <Box p={[X + 0.5, 0.93, -2.6]} s={[5.5, 0.07, 0.76]} c="#f2eee6" />
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[X - 1.7 + i * 1.1 + 0.55, 0.47, -2.26]} s={[1.0, 0.76, 0.02]} c="#4a8db6" />)}
      {[0, 1, 2, 3, 4].map((i) => <Box key={'k' + i} p={[X - 1.7 + i * 1.1 + 0.55, 0.78, -2.24]} s={[0.24, 0.04, 0.04]} c="#2c2438" />)}
      <Box p={[X + 0.6, 0.955, -2.6]} s={[0.8, 0.02, 0.5]} c="#aab6c0" />
      <Cyl p={[X + 0.6, 1.12, -2.86]} r={0.03} h={0.34} c="#aab6c0" />
      <Box p={[X + 0.6, 1.27, -2.76]} s={[0.05, 0.05, 0.22]} c="#aab6c0" />
      <Box p={[X + 0.6, 2.05, -2.97]} s={[1.4, 1.0, 0.06]} c="#f4f1ea" />
      <Box p={[X + 0.6, 2.05, -2.93]} s={[1.24, 0.84, 0.02]} c="#a9dcf5" />
      <Box p={[X + 0.6, 2.05, -2.91]} s={[0.05, 0.84, 0.02]} c="#f4f1ea" />
      <Box p={[X - 1.15, 2.3, -2.8]} s={[1.9, 0.8, 0.4]} c="#3f7fa8" />
      <Box p={[X + 2.35, 2.3, -2.8]} s={[1.5, 0.8, 0.4]} c="#3f7fa8" />
      <Box p={[X - 1.15, 1.6, -2.85]} s={[1.6, 0.05, 0.25]} c="#7d4a28" />
      {[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[X - 1.75 + i * 0.3, 1.71, -2.85]} r={0.055} r2={0.045} h={0.17} c="#cfeaff" />)}
      <Poster p={[X - 3.0, 2.15, -2.96]} w={0.7} h={0.9} bg="#1d2f7a" a="#f2d22e" b="#e8401c" />
      <Box p={[X + 3.85, 1.0, -2.5]} s={[0.9, 2.0, 0.8]} c="#eef2f5" />
      <Box p={[X + 3.85, 1.3, -2.09]} s={[0.88, 0.02, 0.02]} c="#aab6c0" />
      <Box p={[X + 3.5, 1.65, -2.07]} s={[0.04, 0.4, 0.05]} c="#aab6c0" />
      <Box p={[X + 3.5, 0.85, -2.07]} s={[0.04, 0.4, 0.05]} c="#aab6c0" />
      <Cyl p={[X + 2.3, 1.55, -2.96]} r={0.2} h={0.04} c="#ffffff" rot={[Math.PI / 2, 0, 0]} />
      <Box p={[X - 2.6, 0.74, -0.9]} s={[1.2, 0.06, 0.8]} c="#c8874f" />
      {[[-0.5, -0.33], [0.5, -0.33], [-0.5, 0.33], [0.5, 0.33]].map(([x, z], i) => <Box key={i} p={[X - 2.6 + x, 0.36, -0.9 + z]} s={[0.06, 0.72, 0.06]} c="#7d4a28" />)}
    </group>
  );
};

// ---------- inside the body ----------
export const Gut: React.FC = () => {
  const t = useMemo(() => ({ wall: streaks('#9a5a86', '#b578a2', '#874a74', [3, 1], false), floor: streaks('#eaa2b2', '#f6c2cc', '#d98597', [3, 3]) }), []);
  const X = GX;
  const wallMat = useMemo(() => new THREE.MeshLambertMaterial({ map: t.wall, side: THREE.BackSide }), [t]);
  const villi: [number, number, number, number][] = [];
  for (let i = 0; i < 16; i++) { const a = -2.6 + (i / 15) * 2.4; villi.push([X + Math.cos(a) * 5.2, -1 + Math.sin(a) * 5.2, 2.2 + rnd(i) * 1.6, 0.22 + rnd(i + 4) * 0.08]); }
  return (
    <group>
      <mesh position={[X, 2.5, -1]} material={wallMat}><cylinderGeometry args={[6.2, 6.2, 7, 48, 1, true]} /></mesh>
      <Plane p={[X, 0, -1]} s={[16, 16]} c="#ffffff" r={[-Math.PI / 2, 0, 0]} map={t.floor} />
      {villi.map(([x, z, h, r], i) => <group key={i}><Cyl p={[x, h / 2, z]} r={r} h={h} c="#e48aa1" /><Ball p={[x, h, z]} r={r} c="#f8d3dc" s={[1, 0.8, 1]} /></group>)}
      <Box p={[X, 0.29, -2.75]} s={[5.8, 0.58, 1.1]} c="#8e4a7c" />
      <Box p={[X, 0.59, -2.75]} s={[5.82, 0.03, 1.12]} c="#f1aabb" />
    </group>
  );
};
