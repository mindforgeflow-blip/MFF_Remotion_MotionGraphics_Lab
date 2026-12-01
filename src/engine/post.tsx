// Post: world ink lines from depth + normals, depth-of-field blur, vignette and a light grade.
// Card meshes (userData.card) carry their own ink; in the normal pass they render as flat masks.
import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

const quadVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const inkFS = `
uniform sampler2D tColor; uniform sampler2D tNormal; uniform sampler2D tDepth;
uniform vec2 res; uniform float near; uniform float far; uniform float inkW;
varying vec2 vUv;
float lin(float d){ float z = d * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
void main(){
  vec4 col = texture2D(tColor, vUv);
  vec2 px = inkW / res;
  float z0 = lin(texture2D(tDepth, vUv).r);
  vec3 n0 = texture2D(tNormal, vUv).rgb;
  float e = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 o = i == 0 ? vec2(px.x, 0.) : i == 1 ? vec2(-px.x, 0.) : i == 2 ? vec2(0., px.y) : vec2(0., -px.y);
    float z = lin(texture2D(tDepth, vUv + o).r);
    vec3 n = texture2D(tNormal, vUv + o).rgb;
    e = max(e, smoothstep(0.035, 0.08, abs(z - z0) / max(z0, 0.1)));
    e = max(e, smoothstep(0.25, 0.45, length(n - n0)));
  }
  float fade = 1. - smoothstep(9., 30., z0) * 0.6;
  col.rgb = mix(col.rgb, vec3(0.07, 0.03, 0.08), e * 0.92 * fade);
  gl_FragColor = col;
}`;

const dofFS = `
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform vec2 res; uniform float near; uniform float far; uniform float focus; uniform float cInf; uniform float vig;
uniform vec3 lift; uniform float sat;
varying vec2 vUv;
float lin(float d){ float z = d * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
float coc(vec2 uv){ float z = lin(texture2D(tDepth, uv).r); return clamp(cInf * abs(1. - focus / z), 0., cInf); }
void main(){
  float c0 = coc(vUv);
  vec3 acc = texture2D(tColor, vUv).rgb; float w = 1.;
  const int N = 20;
  for (int i = 0; i < N; i++) {
    float a = float(i) * 2.39996; float r = sqrt((float(i) + 0.5) / float(N));
    vec2 o = vec2(cos(a), sin(a)) * r * c0 / res;
    vec2 uv = vUv + o;
    float cs = coc(uv);
    float wt = smoothstep(0., 1., cs / max(c0, 0.001) + 0.15);
    acc += texture2D(tColor, uv).rgb * wt; w += wt;
  }
  vec3 col = acc / w;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, sat) + lift;
  vec2 q = vUv - 0.5; q.x *= res.x / res.y;
  col *= 1. - vig * smoothstep(0.35, 1.05, length(q));
  col = mix(col * 12.92, 1.055 * pow(max(col, vec3(0.)), vec3(1. / 2.4)) - 0.055, step(0.0031308, col));
  gl_FragColor = vec4(col, 1.);
}`;

export type PostOpts = { focus: number; cInf: number; ink?: number; vig?: number; sat?: number };

export const Post: React.FC<PostOpts> = ({ focus, cInf, ink = 1.6, vig = 0.32, sat = 1.04 }) => {
  const { gl, size, scene, camera } = useThree();
  const W = size.width, H = size.height;
  const r = useMemo(() => {
    const mk = (depth: boolean) => {
      const t = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
      if (depth) { t.depthTexture = new THREE.DepthTexture(W, H); t.depthTexture.type = THREE.UnsignedIntType; }
      return t;
    };
    const color = mk(true), normal = mk(false), inked = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
    const normalMat = new THREE.MeshNormalMaterial();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const inkM = new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader: inkFS, uniforms: {
      tColor: { value: color.texture }, tNormal: { value: normal.texture }, tDepth: { value: color.depthTexture }, res: { value: new THREE.Vector2(W, H) }, near: { value: 0.05 }, far: { value: 80 }, inkW: { value: 1.6 } } });
    const dofM = new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader: dofFS, uniforms: {
      tColor: { value: inked.texture }, tDepth: { value: color.depthTexture }, res: { value: new THREE.Vector2(W, H) }, near: { value: 0.05 }, far: { value: 80 },
      focus: { value: 2 }, cInf: { value: 10 }, vig: { value: 0.3 }, lift: { value: new THREE.Vector3(0.004, 0.001, 0.007) }, sat: { value: 1.04 } } });
    return { color, normal, inked, normalMat, quad, qs, qc, inkM, dofM };
  }, [W, H]);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const k = Math.min(W, H) / 1080;
    // pass 1: colour + depth
    gl.setRenderTarget(r.color); gl.clear(); gl.render(scene, cam);
    // pass 2: normals; cards become flat masks
    const swapped: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { swapped.push([m, m.material]); m.material = m.userData.card ? (m.userData.mask as THREE.Material) : r.normalMat; } });
    const bg = scene.background; scene.background = null;
    gl.setRenderTarget(r.normal); gl.setClearColor(0x000000, 1); gl.clear(); gl.render(scene, cam);
    swapped.forEach(([m, mat]) => (m.material = mat)); scene.background = bg;
    // pass 3: ink
    r.quad.material = r.inkM; r.inkM.uniforms.inkW.value = ink * k; r.inkM.uniforms.near.value = cam.near; r.inkM.uniforms.far.value = cam.far;
    gl.setRenderTarget(r.inked); gl.render(r.qs, r.qc);
    // pass 4: depth of field, grade, vignette
    r.quad.material = r.dofM; const u = r.dofM.uniforms;
    u.focus.value = focus; u.cInf.value = cInf * k; u.vig.value = vig; u.sat.value = sat; u.near.value = cam.near; u.far.value = cam.far;
    gl.setRenderTarget(null); gl.render(r.qs, r.qc);
  }, 1);
  return null;
};
