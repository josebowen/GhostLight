// Decodes the sculpted figures and gives them materials.
import * as THREE from 'three';
import { MeshoptDecoder } from 'meshoptimizer/meshopt_decoder_reference.js';
import { FIGS } from './figures.js';
const b64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
// order: skin hair cloth trim steel gold linen leather wood eye iris lip  -> [color, roughness, metalness]
const BASE = [['#c99a7c', 0.5, 0], ['#3a2417', 0.62, 0], ['#2a2d3a', 0.93, 0], ['#5a2730', 0.85, 0], ['#a9b0b8', 0.3, 1], ['#d9a441', 0.32, 1], ['#e9e2d2', 0.9, 0], ['#3b271a', 0.6, 0], ['#6d4a2c', 0.6, 0], ['#e6dfd6', 0.16, 0], ['#2b1c12', 0.1, 0], ['#a4665a', 0.42, 0]];
export const LOOK = {
  horatio: { 1: ['#4a2d1a'], 2: ['#33405e'], 3: ['#7a2f33'] }, bust: { 1: ['#4a2d1a'], 2: ['#33405e'], 3: ['#7a2f33'] },
  ghost: { 0: ['#b9b3aa'], 1: ['#a9a49b'], 2: ['#7d1420'], 4: ['#9aa3ad', 0.27, 1], 11: ['#8f7f7a'] },
  marcellus: { 1: ['#5b4632'], 2: ['#3f4a34'], 3: ['#8a6a2c'], 0: ['#a97455'] }, barnardo: { 1: ['#7a7067'], 2: ['#4a3626'], 3: ['#6d3b22'], 0: ['#8d5f42'] },
};
export const ready = MeshoptDecoder.ready;
export function figureGeo(name) {
  const F = FIGS[name], vb = new Uint8Array(F.nv * 12), ib = new Uint8Array(F.ni * 4); MeshoptDecoder.decodeVertexBuffer(vb, F.nv, 12, b64(F.v)); MeshoptDecoder.decodeIndexBuffer(ib, F.ni, 4, b64(F.i));
  const dv = new DataView(vb.buffer), P = new Float32Array(F.nv * 3), N = new Float32Array(F.nv * 3), C = new Float32Array(F.nv * 3), R = new Float32Array(F.nv * 3), c = new THREE.Color(), L = BASE.map((b, i) => ({ ...b, ...((LOOK[name] || {})[i] || []) })), pal = L.map((l) => [new THREE.Color(l[0]), l[1], l[2]]);
  for (let i = 0; i < F.nv; i++) { const o = i * 12; for (let j = 0; j < 3; j++) { P[i * 3 + j] = (dv.getInt16(o + j * 2, true) / 32767) * F.s; N[i * 3 + j] = dv.getInt8(o + 6 + j) / 127; } const m = pal[dv.getUint8(o + 10)]; c.copy(m[0]); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; R[i * 3] = m[1]; R[i * 3 + 1] = m[2]; R[i * 3 + 2] = dv.getUint8(o + 9) / 255; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('rma', new THREE.BufferAttribute(R, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(ib.buffer), 1)); g.computeBoundingSphere(); return g;
}
export function figureMat(env) { // roughness, metalness and baked occlusion per vertex; fine weave and hammer marks from noise
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMap: env || null, envMapIntensity: 1 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rma; varying vec3 vRma; varying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRma = rma; vOP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRma; varying vec3 vOP;
      float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <roughnessmap_fragment>', 'float fn=n3(vOP*38.),fm=n3(vOP*9.); float roughnessFactor = clamp(vRma.x*(vRma.y>.5?(.72+.7*fm*fn+.35*fm):(.94+.12*fn)),.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRma.y;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= (vRma.y>.5?.85+.3*n3(vOP*13.):.9+.2*n3(vOP*60.));')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat ao = vRma.z; reflectedLight.indirectDiffuse *= ao*ao; reflectedLight.indirectSpecular *= ao*ao; reflectedLight.directDiffuse *= mix(.55,1.,ao); reflectedLight.directSpecular *= mix(.35,1.,ao);');
  };
  return m;
}

// eyeballs: crisp spheres so the catchlight is real. Head placement matches tools/sculpt.c
const HEAD = { horatio: [[0, 1.655, 0.012], 0.06, -0.04], ghost: [[0, 1.83, 0.015], -0.12, 0.05], marcellus: [[0, 1.635, 0.012], -0.1, 0], barnardo: [[0, 1.635, 0.012], 0.18, 0], bust: [[0, 0, 0], 0, 0] };
let eyeT = null; function eyeTex(pale) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = pale ? '#cfd0cf' : '#bdb3a8'; x.fillRect(0, 0, 512, 256); const g = x.createRadialGradient(256, 128, 4, 256, 128, 36); if (pale) { g.addColorStop(0, '#0b0f12'); g.addColorStop(0.36, '#0b0f12'); g.addColorStop(0.42, '#8fa7b0'); g.addColorStop(0.9, '#5d757f'); g.addColorStop(1, '#2c3a40'); } else { g.addColorStop(0, '#050302'); g.addColorStop(0.38, '#050302'); g.addColorStop(0.44, '#7a5230'); g.addColorStop(0.88, '#4a2d18'); g.addColorStop(1, '#1d110a'); } x.fillStyle = g; x.beginPath(); x.ellipse(256, 128, 36, 36, 0, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function addEyes(mesh, name, gazeX = 0, gazeY = 0) {
  const [h, ry, rx] = HEAD[name], G = new THREE.Group(); G.position.set(...h); G.rotation.set(-rx, 0, 0); const O = new THREE.Group(); O.position.copy(G.position); G.position.set(0, 0, 0); O.rotation.y = ry; O.add(G); mesh.add(O);
  const geo = new THREE.SphereGeometry(0.0131, 32, 20); geo.rotateY(-Math.PI / 2); const mat = new THREE.MeshStandardMaterial({ map: eyeTex(name === 'ghost'), roughness: 0.12 }); const E = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(geo, mat); e.position.set(s * 0.0312, 0.0008, 0.0685); e.rotation.set(gazeY, gazeX, 0); e.receiveShadow = true; G.add(e); E.push(e); } return E;
}
