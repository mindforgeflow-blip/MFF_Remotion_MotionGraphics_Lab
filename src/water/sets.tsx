import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Box, Cyl, Ball, Plane, paintTex } from '../engine/kit';

export const FLAT = 0, KX = 30, GX = 60;
export const SEAT_Z = -2.2, SEAT_Y = 0.45;

const wood = () => paintTex(512, 512, (c) => {
  c.fillStyle = '#c98f5b'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#c4895a' : '#cf9764'; c.fillRect(0, i * 64, 512, 64); c.fillStyle = '#8a5a35'; c.fillRect(0, i * 64, 512, 3); c.fillRect(((i * 197) % 512), i * 64, 3, 64); }
}, [6, 6]);
const tiles = (a: string, b: string) => paintTex(256, 256, (c) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * 64, y * 64, 64, 64); }
  c.strokeStyle = 'rgba(60,40,50,.35)'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.moveTo(0, i * 64); c.lineTo(256, i * 64); c.stroke(); }
}, [6, 4]);
const wallpaper = (base: string, dotc: string) => paintTex(256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  c.fillStyle = dotc; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.beginPath(); c.arc(x * 64 + (y % 2) * 32 + 16, y * 64 + 32, 5, 0, 7); c.fill(); }
}, [5, 2]);
const flesh = () => paintTex(512, 512, (c) => {
  c.fillStyle = '#f2899a'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,170,185,.55)' : 'rgba(214,92,118,.35)'; c.beginPath(); c.ellipse((i * 137) % 512, (i * 89) % 512, 40 + (i % 5) * 8, 24, i, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(190,60,95,.5)'; c.lineWidth = 4;
  for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo((i * 61) % 512, 0); c.bezierCurveTo(((i * 61) % 512) + 40, 160, ((i * 61) % 512) - 40, 330, ((i * 61) % 512) + 20, 512); c.stroke(); }
}, [4, 2]);

// ---------- the flat (sofa) ----------
export const Flat: React.FC = () => {
  const t = useMemo(() => ({ floor: wood(), wall: wallpaper('#9fc5d9', '#b7d6e6') }), []);
  const X = FLAT;
  return (
    <group>
      <Plane p={[X, 0, 0]} s={[14, 12]} c="#ffffff" r={[-Math.PI / 2, 0, 0]} map={t.floor} />
      <Plane p={[X, 2, -3.5]} s={[14, 4]} c="#ffffff" map={t.wall} />
      <Plane p={[X - 5, 2, 0]} s={[12, 4]} c="#8fb6cc" r={[0, Math.PI / 2, 0]} />
      <Plane p={[X + 5.5, 2, 0]} s={[12, 4]} c="#8fb6cc" r={[0, -Math.PI / 2, 0]} />
      <Box p={[X, 0.06, -3.47]} s={[14, 0.12, 0.04]} c="#f4efe6" ink={0} />
      {/* window */}
      <Box p={[X - 2.6, 1.9, -3.48]} s={[1.7, 1.4, 0.05]} c="#f4efe6" />
      <Box p={[X - 2.6, 1.9, -3.45]} s={[1.5, 1.2, 0.02]} c="#bfe3ff" ink={0} />
      <Box p={[X - 2.6, 1.9, -3.43]} s={[0.05, 1.2, 0.02]} c="#f4efe6" ink={0} />
      <Box p={[X - 2.6, 1.9, -3.43]} s={[1.5, 0.05, 0.02]} c="#f4efe6" ink={0} />
      {/* sofa */}
      <Box p={[X, 0.22, SEAT_Z - 0.05]} s={[2.6, 0.44, 0.95]} c="#e7774a" />
      <Box p={[X, 0.75, SEAT_Z - 0.48]} s={[2.6, 0.75, 0.28]} c="#e7774a" />
      <Box p={[X - 1.38, 0.5, SEAT_Z - 0.05]} s={[0.26, 0.55, 0.95]} c="#d9653a" />
      <Box p={[X + 1.38, 0.5, SEAT_Z - 0.05]} s={[0.26, 0.55, 0.95]} c="#d9653a" />
      <Box p={[X - 0.62, 0.5, SEAT_Z + 0.02]} s={[1.18, 0.14, 0.82]} c="#f08a5c" />
      <Box p={[X + 0.62, 0.5, SEAT_Z + 0.02]} s={[1.18, 0.14, 0.82]} c="#f08a5c" />
      <Box p={[X - 0.95, 0.85, SEAT_Z - 0.28]} s={[0.5, 0.42, 0.14]} c="#ffd166" r={[-0.15, 0.2, 0.1]} />
      {/* coffee table + rug */}
      <Cyl p={[X, 0.006, -0.6]} r={1.9} h={0.01} c="#f6d8a8" ink={0} seg={48} />
      <Box p={[X + 0.2, 0.38, -0.9]} s={[1.3, 0.07, 0.6]} c="#8a5a35" />
      {[[-0.5, -1.12], [0.9, -1.12], [-0.5, -0.68], [0.9, -0.68]].map(([x, z], i) => <Box key={i} p={[X + x, 0.17, z]} s={[0.06, 0.34, 0.06]} c="#6e4527" />)}
      {/* lamp, plant, shelf, frame */}
      <Cyl p={[X + 2.3, 0.02, SEAT_Z]} r={0.18} h={0.04} c="#3d3550" />
      <Cyl p={[X + 2.3, 0.75, SEAT_Z]} r={0.02} h={1.5} c="#3d3550" />
      <Cyl p={[X + 2.3, 1.55, SEAT_Z]} r={0.16} r2={0.3} h={0.34} c="#ffe08a" />
      <Cyl p={[X - 2.3, 0.22, SEAT_Z + 0.1]} r={0.22} r2={0.17} h={0.44} c="#d9653a" />
      <Ball p={[X - 2.3, 0.75, SEAT_Z + 0.1]} r={0.36} c="#4fae5a" s={[1, 1.25, 1]} />
      <Box p={[X + 2.6, 2.05, -3.47]} s={[0.9, 0.65, 0.04]} c="#ffd166" />
      <Box p={[X + 2.6, 2.05, -3.44]} s={[0.72, 0.48, 0.02]} c="#7cc6a4" ink={0} />
      <Box p={[X + 0.2, 2.2, -3.46]} s={[0.6, 0.45, 0.04]} c="#f4efe6" />
      <Box p={[X + 0.2, 2.2, -3.43]} s={[0.46, 0.32, 0.02]} c="#ff8fab" ink={0} />
    </group>
  );
};

// ---------- the kitchen ----------
export const Kitchen: React.FC = () => {
  const t = useMemo(() => ({ floor: tiles('#f4efe6', '#d9cbb5'), wall: wallpaper('#f7e3a5', '#f2d27e'), splash: tiles('#ffffff', '#e3f1f7') }), []);
  const X = KX;
  return (
    <group>
      <Plane p={[X, 0, 0]} s={[14, 12]} c="#ffffff" r={[-Math.PI / 2, 0, 0]} map={t.floor} />
      <Plane p={[X, 2, -3]} s={[14, 4]} c="#ffffff" map={t.wall} />
      <Plane p={[X - 5, 2, 0]} s={[12, 4]} c="#ead18c" r={[0, Math.PI / 2, 0]} />
      <Plane p={[X + 5.5, 2, 0]} s={[12, 4]} c="#ead18c" r={[0, -Math.PI / 2, 0]} />
      <Plane p={[X + 0.5, 1.22, -2.97]} s={[5.4, 0.6]} c="#ffffff" map={t.splash} />
      {/* counter run */}
      <Box p={[X + 0.5, 0.45, -2.62]} s={[5.4, 0.9, 0.7]} c="#5fa8d3" />
      <Box p={[X + 0.5, 0.92, -2.6]} s={[5.5, 0.06, 0.76]} c="#f4efe6" />
      {[-1.6, -0.5, 0.6, 1.7, 2.8].map((x, i) => <Box key={i} p={[X - 1.7 + i * 1.1 + 0.55, 0.47, -2.26]} s={[0.98, 0.76, 0.02]} c="#6cb6df" ink={0.01} />)}
      {[-1.6, -0.5, 0.6, 1.7, 2.8].map((x, i) => <Box key={'k' + i} p={[X - 1.7 + i * 1.1 + 0.55, 0.78, -2.24]} s={[0.22, 0.04, 0.03]} c="#3d3550" ink={0} />)}
      {/* sink + tap */}
      <Box p={[X + 0.6, 0.94, -2.6]} s={[0.8, 0.02, 0.5]} c="#b8c4cc" ink={0.012} />
      <Cyl p={[X + 0.6, 1.1, -2.86]} r={0.03} h={0.32} c="#b8c4cc" />
      <Box p={[X + 0.6, 1.25, -2.76]} s={[0.05, 0.05, 0.22]} c="#b8c4cc" />
      {/* window above sink */}
      <Box p={[X + 0.6, 2.05, -2.98]} s={[1.4, 1.0, 0.05]} c="#f4efe6" />
      <Box p={[X + 0.6, 2.05, -2.95]} s={[1.24, 0.84, 0.02]} c="#bfe3ff" ink={0} />
      <Box p={[X + 0.6, 2.05, -2.93]} s={[0.04, 0.84, 0.02]} c="#f4efe6" ink={0} />
      {/* upper cabinets */}
      <Box p={[X - 1.15, 2.25, -2.8]} s={[1.9, 0.8, 0.4]} c="#5fa8d3" />
      <Box p={[X + 2.35, 2.25, -2.8]} s={[1.5, 0.8, 0.4]} c="#5fa8d3" />
      {/* shelf of glasses */}
      <Box p={[X - 1.15, 1.6, -2.85]} s={[1.6, 0.05, 0.25]} c="#8a5a35" />
      {[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[X - 1.75 + i * 0.3, 1.7, -2.85]} r={0.05} r2={0.04} h={0.16} c="#cfeaff" ink={0.01} />)}
      {/* fridge */}
      <Box p={[X + 3.85, 1.0, -2.5]} s={[0.9, 2.0, 0.8]} c="#f4f6f8" />
      <Box p={[X + 3.85, 1.3, -2.09]} s={[0.88, 0.02, 0.02]} c="#b8c4cc" ink={0} />
      <Box p={[X + 3.5, 1.65, -2.07]} s={[0.04, 0.4, 0.05]} c="#b8c4cc" />
      <Box p={[X + 3.5, 0.85, -2.07]} s={[0.04, 0.4, 0.05]} c="#b8c4cc" />
      {/* clock */}
      <Cyl p={[X + 2.3, 1.55, -2.97]} r={0.2} h={0.04} c="#ffffff" rot={[Math.PI / 2, 0, 0]} />
      {/* table in front */}
      <Box p={[X - 2.6, 0.74, -0.9]} s={[1.2, 0.06, 0.8]} c="#c98f5b" />
      {[[-0.5, -0.33], [0.5, -0.33], [-0.5, 0.33], [0.5, 0.33]].map(([x, z], i) => <Box key={i} p={[X - 2.6 + x, 0.36, -0.9 + z]} s={[0.06, 0.72, 0.06]} c="#8a5a35" />)}
    </group>
  );
};

// ---------- inside the body: the organ crew chamber ----------
export const Gut: React.FC = () => {
  const t = useMemo(() => ({ wall: flesh() }), []);
  const X = GX;
  const wallMat = useMemo(() => new THREE.MeshToonMaterial({ map: t.wall, side: THREE.BackSide, color: '#ffffff' }), [t]);
  return (
    <group>
      <mesh position={[X, 2, -1]} material={wallMat}><cylinderGeometry args={[6, 6, 6, 48, 1, true]} /></mesh>
      <Plane p={[X, 0, -1]} s={[14, 14]} c="#d96a80" r={[-Math.PI / 2, 0, 0]} />
      {/* fleshy two-tier step */}
      <Box p={[X, 0.22, -2.75]} s={[5.6, 0.44, 1.1]} c="#e5788d" />
      <Box p={[X, 0.45, -2.75]} s={[5.62, 0.04, 1.12]} c="#f59aab" ink={0} />
      {/* soft blobs and vessels on the wall */}
      {[[-3.2, 1.6, -4.4, 0.7], [3.4, 2.4, -4.2, 0.6], [-1.2, 3.2, -5.2, 0.5], [2, 0.9, -4.8, 0.45]].map(([x, y, z, r], i) => <Ball key={i} p={[X + x, y, z]} r={r} c={i % 2 ? '#f7a8b6' : '#e56f88'} />)}
      <Cyl p={[X - 4.2, 2, -3.6]} r={0.12} h={4} c="#ff5c7a" rot={[0, 0, 0.25]} />
      <Cyl p={[X + 4.3, 2, -3.4]} r={0.12} h={4} c="#5aa9ff" rot={[0, 0, -0.2]} />
    </group>
  );
};
