// Mundo low-poly del juego: zonas de Leonida (inventadas, estilo DATAZO), utilería y obstáculos.
import * as THREE from 'three';
import { hornear } from './hornear.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, ...o });
const E = (c, i = 1.2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, flatShading: true });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const mesh = (g, m, p = [0, 0, 0], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); return o; };
const grp = (...kids) => { const g = new THREE.Group(); kids.forEach(k => g.add(k)); return g; };

// ---------- texto en textura (letreros de las puertas, neones) ----------
const _texCache = new Map();
export function textTex(lines, o = {}) { const k = JSON.stringify([lines, o]); if (!_texCache.has(k)) _texCache.set(k, _textTex(lines, o)); return _texCache.get(k); }
function _textTex(lines, { w = 512, h = 256, bg = null, fg = '#fff', font = 'Anton', size = 110, stroke = null } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${size}px ${font}, Impact, sans-serif`;
  const L = Array.isArray(lines) ? lines : [lines];
  L.forEach((t, i) => {
    const y = h / 2 + (i - (L.length - 1) / 2) * size * 1.05;
    if (stroke) { c.lineWidth = size * 0.12; c.strokeStyle = stroke; c.strokeText(t, w / 2, y); }
    c.fillStyle = fg; c.fillText(t, w / 2, y);
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- ZONAS ----------
// Cada zona: cielo arriba/abajo, niebla, luz, suelo de los lados y utilería.
export const ZONAS = [
  { nombre: 'VICE BEACH', sub: 'Sol, arena y cero preocupaciones', top: '#3fb6ff', bot: '#ffd9a8', fog: '#ffd9b8', sun: '#fff2d6', sunI: 2.2, hemiT: '#cfeeff', hemiB: '#f3c58f', hemiI: 1.1,
    izq: 'agua', der: 'arena', camino: '#d9c9a8', linea: '#ffffff', props: 'playa', sol: [0.6, 0.55], estrellas: 0, largo: 620 },
  { nombre: 'KEY LENTO', sub: 'Aquí hasta los pelícanos te roban', top: '#3a2f8f', bot: '#ff8a5c', fog: '#ff9a72', sun: '#ffb37a', sunI: 2.0, hemiT: '#9c8cff', hemiB: '#ff8f6b', hemiI: 1.0,
    izq: 'agua', der: 'agua', camino: '#6f6a78', linea: '#ffe066', props: 'cayos', sol: [0.0, 0.12], estrellas: 0.2, largo: 620 },
  { nombre: 'GRASSRIVERS', sub: 'Tierra de los matones. ¡Corre, Croco!', top: '#6f9b8a', bot: '#d6e6c8', fog: '#b9d1b5', sun: '#f4ffe0', sunI: 1.4, hemiT: '#d8f0d0', hemiB: '#5f7d4a', hemiI: 1.2,
    izq: 'pantano', der: 'pantano', camino: '#8a7a5a', linea: '#f4e7b0', props: 'pantano', sol: [-0.5, 0.35], estrellas: 0, largo: 680 },
  { nombre: 'BAJO EL AGUA', sub: '¡Se abrió el puente!', top: '#0b5f8c', bot: '#38c2d6', fog: '#1784a6', sun: '#c8fbff', sunI: 1.5, hemiT: '#b8f6ff', hemiB: '#0f6a80', hemiI: 1.6,
    izq: 'fondo', der: 'fondo', camino: '#e2cf98', linea: '#e2cf98', props: 'mar', sol: [0.0, 0.95], estrellas: 0, agua: true, largo: 780 },
  { nombre: 'PORT GELLHORN', sub: 'Pueblo, playa y vecinos chismosos', top: '#6fb0d8', bot: '#f6e4c2', fog: '#eadcc6', sun: '#fff1d0', sunI: 2.0, hemiT: '#d6ecff', hemiB: '#c9b27a', hemiI: 1.1,
    izq: 'agua', der: 'pasto', camino: '#7d7a76', linea: '#fff3c4', props: 'gellhorn', sol: [-0.55, 0.5], estrellas: 0, largo: 640 },
  { nombre: 'VICE CITY', sub: 'De noche, con neones y cero sueño', top: '#140a3a', bot: '#7a2a8a', fog: '#3b1d5a', sun: '#ffc2ea', sunI: 1.0, hemiT: '#9a8cff', hemiB: '#ff5fb0', hemiI: 1.0,
    izq: 'ciudad', der: 'ciudad', camino: '#5a566c', linea: '#ffd166', props: 'ciudad', sol: [0.35, 0.3], estrellas: 1, largo: 680 },
  { nombre: 'AMBROSIA', sub: 'Caña, refinería y gallinas sin miedo', top: '#e59a55', bot: '#ffe3ad', fog: '#f2cf9c', sun: '#ffd08a', sunI: 2.1, hemiT: '#ffe6bf', hemiB: '#9c8a3a', hemiI: 1.1,
    izq: 'cana', der: 'cana', camino: '#9a8466', linea: '#fff0b8', props: 'ambrosia', sol: [0.5, 0.22], estrellas: 0, largo: 660 },
  { nombre: 'MONTE KALAGA', sub: 'Bosque, niebla... y algo raro en el cielo', top: '#5f86a8', bot: '#d4e2dc', fog: '#bccbc6', sun: '#fff4dc', sunI: 1.7, hemiT: '#dcefff', hemiB: '#4f6b3e', hemiI: 1.15,
    izq: 'bosque', der: 'bosque', camino: '#8a7a62', linea: '#efe3c2', props: 'kalaga', sol: [-0.45, 0.42], estrellas: 0, largo: 700 },
];
export const ZONA_LARGO = 650; // metros por zona

const C = (h) => new THREE.Color(h);
export function mezclaZona(a, b, k) {
  const r = {}; for (const key of ['top', 'bot', 'fog', 'sun', 'hemiT', 'hemiB', 'camino', 'linea']) r[key] = C(a[key]).lerp(C(b[key]), k);
  r.sunI = a.sunI + (b.sunI - a.sunI) * k; r.hemiI = a.hemiI + (b.hemiI - a.hemiI) * k; r.estrellas = a.estrellas + (b.estrellas - a.estrellas) * k;
  r.sol = [a.sol[0] + (b.sol[0] - a.sol[0]) * k, a.sol[1] + (b.sol[1] - a.sol[1]) * k];
  return r;
}

// ---------- CIELO ----------
export function crearCielo(scene) {
  const u = { top: { value: C('#3fb6ff') }, bot: { value: C('#ffd9a8') }, sunDir: { value: new THREE.Vector3(0.3, 0.3, -1).normalize() }, sunC: { value: C('#fff') }, stars: { value: 0 }, t: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunC; uniform float stars; uniform float t; varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
      void main(){ float y = clamp(vP.y*1.6+0.12, 0.0, 1.0); vec3 c = mix(bot, top, pow(y, 0.8));
        float d = max(dot(normalize(vP), sunDir), 0.0); c += sunC * (pow(d, 900.0)*2.5 + pow(d, 12.0)*0.35);
        vec3 q = floor(vP*260.0); float s = step(0.996, h(q)) * stars * smoothstep(0.05, 0.4, vP.y) * (0.6+0.4*sin(t*3.0+h(q)*20.0));
        gl_FragColor = vec4(c + vec3(s), 1.0); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), mat); sky.renderOrder = -1; scene.add(sky);
  return u;
}

// ---------- SUELO que se desliza ----------
function texCamino() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256);
  // tablones / asfalto con grano
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; c.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); }
  c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < 256; y += 32) c.fillRect(0, y, 256, 2);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); return t;
}
function texLineas() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
  c.clearRect(0, 0, 256, 256); c.fillStyle = '#fff';
  // dos líneas punteadas entre carriles y bordes continuos
  [256 * (1 / 3), 256 * (2 / 3)].forEach(x => c.fillRect(x - 3, 0, 6, 150));
  c.fillRect(0, 0, 8, 256); c.fillRect(248, 0, 8, 256);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); return t;
}
function texAgua() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,0.0)'; c.strokeStyle = `rgba(0,40,80,${0.08 + Math.random() * 0.1})`; c.lineWidth = 2; c.beginPath(); const x = Math.random() * 256, y = Math.random() * 256; c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 5, x + 22, y); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 40); return t;
}
export const ANCHO_CAMINO = 8.6;
export function crearSuelo(scene) {
  const L = 260, z0 = -L / 2 + 14;
  const camino = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO_CAMINO, L), new THREE.MeshStandardMaterial({ color: '#d9c9a8', map: texCamino(), roughness: 0.95 }));
  camino.rotation.x = -Math.PI / 2; camino.position.set(0, 0, z0); scene.add(camino);
  const lineas = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO_CAMINO, L), new THREE.MeshBasicMaterial({ color: '#fff', map: texLineas(), transparent: true, depthWrite: false }));
  lineas.rotation.x = -Math.PI / 2; lineas.position.set(0, 0.01, z0); scene.add(lineas);
  // bordes (banqueta) con color propio
  const bordeM = M('#f4efe6');
  const bordes = [-1, 1].map(s => { const b = mesh(box(0.5, 0.35, L), bordeM, [s * (ANCHO_CAMINO / 2 + 0.25), 0.17, z0]); scene.add(b); return b; });
  const aguaTex = texAgua();
  const lados = [-1, 1].map(s => {
    const m = new THREE.MeshStandardMaterial({ color: '#2ab3d6', map: aguaTex, roughness: 0.35, metalness: 0.1 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(120, L), m); p.rotation.x = -Math.PI / 2; p.position.set(s * (ANCHO_CAMINO / 2 + 0.5 + 60), -0.05, z0); scene.add(p); return p;
  });
  const aguaC = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO_CAMINO + 1.2, L), new THREE.MeshStandardMaterial({ color: '#22b0d2', map: aguaTex, roughness: 0.35, metalness: 0.1 }));
  aguaC.rotation.x = -Math.PI / 2; aguaC.position.set(0, 0.04, z0); aguaC.visible = false; scene.add(aguaC);
  return { camino, lineas, lados, aguaTex, bordeM, bordes, aguaC };
}
const LADO = { agua: '#22b0d2', arena: '#f2d9a4', pantano: '#5d7d4c', ciudad: '#24203a', fondo: '#cdb985', bosque: '#4c6b39', pasto: '#7fa857', cana: '#8fa83f' };
export function pintarSuelo(S, mz, za, zb, k, scroll) {
  S.camino.material.color.copy(mz.camino); S.lineas.material.color.copy(mz.linea);
  S.camino.material.map.offset.y = scroll / 8.6; S.lineas.material.map.offset.y = scroll / 8.6;
  S.aguaTex.offset.y = scroll / 6.5; S.aguaTex.offset.x = performance.now() * 0.00002;
  ['izq', 'der'].forEach((lado, i) => S.lados[i].material.color.copy(C(LADO[za[lado]]).lerp(C(LADO[zb[lado]]), k)));
  const night = mz.estrellas; S.bordeM.color.copy(C('#f4efe6').lerp(C('#3a3550'), night));
  const agua = za.agua ? 1 : 0; S.lineas.material.opacity = 1 - agua; S.bordes.forEach(b => b.visible = !agua);
}

// ---------- UTILERÍA DE LOS LADOS ----------
const MAT = {
  tronco: M('#9a6b3f'), hoja: M('#2fa45a'), hojaO: M('#1f7a43'), arena: M('#f2d9a4'), blanco: M('#fff8ee'), rosa: M('#ff7fb8'), turq: M('#36d6c8'), amar: M('#ffd166'), lila: M('#b892ff'), naranja: M('#ff9a3c'),
  vidrio: M('#9fe6ff', { roughness: 0.2, metalness: 0.3 }), gris: M('#8a8f9a'), oscuro: M('#2b2838'), rojo: M('#ff4d4d'), madera: M('#b07a48'), cipres: M('#3f5f3a'), musgo: M('#8fae6e'), caiman: M('#4f7a3a'), ojo: M('#ffe25a'),
  neonR: E('#ff3ea5', 2.2), neonT: E('#1fd1c1', 2.2), neonA: E('#ffd166', 2.0), ventana: E('#ffe9a8', 1.1), ventanaF: M('#3a3f63'),
};
function palmera(alto = 5.5) {
  const g = new THREE.Group(); const segs = 6;
  for (let i = 0; i < segs; i++) { const y = (i / segs) * alto; const s = mesh(new THREE.CylinderGeometry(0.16 - i * 0.012, 0.2 - i * 0.012, alto / segs + 0.05, 6), MAT.tronco, [Math.sin(i / segs * 1.3) * 0.5, y + alto / segs / 2, 0], [0, 0, -0.08 * i]); g.add(s); }
  const top = new THREE.Group(); top.position.set(Math.sin(1.3) * 0.5, alto, 0);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const h = mesh(box(0.5, 0.06, 2.3), i % 2 ? MAT.hoja : MAT.hojaO, [Math.sin(a) * 1.0, -0.25, Math.cos(a) * 1.0], [0.45, a, 0]); top.add(h); }
  top.add(mesh(new THREE.SphereGeometry(0.2, 5, 4), MAT.tronco, [0, -0.15, 0])); g.add(top); return g;
}
function sombrilla(col) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5), MAT.blanco, [0, 1.1, 0]));
  g.add(mesh(new THREE.ConeGeometry(1.4, 0.6, 8), col, [0, 2.3, 0])); g.add(mesh(box(1.6, 0.12, 0.7), MAT.blanco, [0.8, 0.35, 0.3], [0, 0.3, 0])); return g;
}
function salvavidas() {
  const g = new THREE.Group();
  [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].forEach(([x, z]) => g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 5), MAT.blanco, [x, 1.2, z])));
  g.add(mesh(box(2.2, 1.4, 2.0), MAT.turq, [0, 3.0, 0])); g.add(mesh(box(2.6, 0.2, 2.4), MAT.rosa, [0, 3.8, 0])); g.add(mesh(box(1.6, 0.6, 0.05), MAT.vidrio, [0, 3.1, 1.01]));
  g.add(mesh(box(0.9, 0.12, 2.6), MAT.blanco, [0, 1.2, 1.9], [-0.7, 0, 0])); return g;
}
function edificioDeco(h, col, neon) {
  const g = new THREE.Group(); const w = 5 + Math.random() * 2;
  g.add(mesh(box(w, h, 5), col, [0, h / 2, 0]));
  // franjas horizontales y ventanas
  for (let y = 1.6; y < h - 0.6; y += 1.8) { g.add(mesh(box(w + 0.1, 0.18, 5.1), MAT.blanco, [0, y, 0])); for (let x = -w / 2 + 0.9; x < w / 2 - 0.4; x += 1.3) g.add(mesh(box(0.8, 0.9, 0.06), MAT.vidrio, [x, y + 0.75, 2.53])); }
  g.add(mesh(box(w * 0.5, 1.2, 0.3), neon, [0, h + 0.4, 2.2])); g.add(mesh(box(1.2, 0.5, 5.2), MAT.blanco, [-w / 2 + 0.6, h + 0.1, 0]));
  return g;
}
function casaCayo() {
  const g = new THREE.Group(); const col = [MAT.amar, MAT.turq, MAT.rosa, MAT.lila][Math.floor(Math.random() * 4)];
  [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4]].forEach(([x, z]) => g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 5), MAT.madera, [x, 0.2, z])));
  g.add(mesh(box(3.8, 2.2, 3.4), col, [0, 2.1, 0])); g.add(mesh(new THREE.ConeGeometry(3.1, 1.4, 4), MAT.blanco, [0, 3.9, 0], [0, Math.PI / 4, 0]));
  g.add(mesh(box(0.9, 1.3, 0.05), MAT.blanco, [0, 1.7, 1.71])); g.add(mesh(box(0.8, 0.7, 0.05), MAT.vidrio, [1.1, 2.3, 1.71])); return g;
}
function poste(colorLuz) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 5), MAT.gris, [0, 2.1, 0]));
  g.add(mesh(box(1.2, 0.08, 0.08), MAT.gris, [0.55, 4.15, 0])); g.add(mesh(box(0.5, 0.15, 0.3), colorLuz, [1.05, 4.05, 0])); return g;
}
function cipres() {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.35, 0.6, 1.2, 6), MAT.madera, [0, 0.6, 0]));
  const h = 4 + Math.random() * 3; g.add(mesh(new THREE.ConeGeometry(1.2, h, 6), MAT.cipres, [0, 1.2 + h / 2, 0]));
  for (let i = 0; i < 3; i++) g.add(mesh(box(0.08, 1.4, 0.08), MAT.musgo, [Math.cos(i * 2) * 0.9, 2.2 + i * 0.6, Math.sin(i * 2) * 0.9])); return g;
}
function juncos() { const g = new THREE.Group(); for (let i = 0; i < 7; i++) g.add(mesh(box(0.06, 1 + Math.random(), 0.06), MAT.musgo, [(Math.random() - 0.5) * 1.6, 0.5, (Math.random() - 0.5) * 1.6], [(Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4])); return g; }
function caimanAsomado() {
  const g = new THREE.Group(); g.add(mesh(box(1.4, 0.25, 0.7), MAT.caiman, [0, 0.05, 0])); g.add(mesh(box(0.9, 0.18, 0.45), MAT.caiman, [0.9, 0.02, 0]));
  [-0.18, 0.18].forEach(z => g.add(mesh(new THREE.SphereGeometry(0.11, 6, 4), MAT.ojo, [0.15, 0.22, z]))); return g;
}
function torre(h) {
  const g = new THREE.Group(); const w = 5 + Math.random() * 3; const col = [M('#3b2f6b'), M('#22314f'), M('#4a2a5e')][Math.floor(Math.random() * 3)];
  g.add(mesh(box(w, h, 5), col, [0, h / 2, 0]));
  for (let y = 1.5; y < h - 1; y += 1.6) for (let x = -w / 2 + 0.8; x < w / 2 - 0.4; x += 1.2) if (Math.random() < 0.7) g.add(mesh(box(0.7, 0.8, 0.06), Math.random() < 0.55 ? MAT.ventana : MAT.ventanaF, [x, y, 2.53]));
  if (Math.random() < 0.6) g.add(mesh(box(w * 0.7, 0.35, 0.2), Math.random() < 0.5 ? MAT.neonR : MAT.neonT, [0, Math.min(h - 1, 6 + Math.random() * 6), 2.6]));
  return g;
}
function letreroNeon(txt, col) {
  const tex = textTex(txt, { w: 512, h: 160, fg: col, size: 96, font: 'Pricedown' });
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), m); const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 4, 5), MAT.gris, [0, 2, 0])); p.position.set(0, 4.3, 0); g.add(p); return g;
}
// ---------- Monte Kalaga ----------
const MK = { pino: M('#2f5a36'), pinoC: M('#3f7445'), tronco: M('#6b4a2e'), roca: M('#8b8a86'), rocaO: M('#6e6d6a'), nieve: M('#f4f7fb'), cafe: M('#7a4f2e'), techo: M('#3b2a22'), verdeP: M('#1f5c3a') };
function pino(h) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, h * 0.3, 6), MK.tronco, [0, h * 0.15, 0]));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.ConeGeometry(1.6 - i * 0.4, h * 0.38, 7), i % 2 ? MK.pinoC : MK.pino, [0, h * 0.32 + i * h * 0.22, 0]));
  return g;
}
function rocaGrande() { const g = new THREE.Group(); g.add(mesh(new THREE.DodecahedronGeometry(1.6, 0), MK.roca, [0, 1.0, 0], [0.3, Math.random() * 3, 0.2])); g.add(mesh(new THREE.DodecahedronGeometry(0.8, 0), MK.rocaO, [1.4, 0.5, 0.6])); g.add(mesh(box(1.2, 0.08, 0.9), MAT.musgo, [-0.3, 2.3, 0])); return g; }
function cabana() {
  const g = new THREE.Group(); g.add(mesh(box(4, 2.4, 3.2), MK.cafe, [0, 1.2, 0])); for (let y = 0.3; y < 2.4; y += 0.45) g.add(mesh(box(4.05, 0.08, 3.25), MK.tronco, [0, y, 0]));
  const t1 = mesh(box(4.6, 0.2, 2.1), MK.techo, [0, 3.0, 0.8], [0.6, 0, 0]); const t2 = mesh(box(4.6, 0.2, 2.1), MK.techo, [0, 3.0, -0.8], [-0.6, 0, 0]); g.add(t1, t2);
  g.add(mesh(box(0.9, 1.5, 0.05), MK.techo, [0, 0.75, 1.62])); g.add(mesh(box(0.8, 0.6, 0.05), MAT.ventana, [1.2, 1.5, 1.62])); g.add(mesh(box(0.6, 1.4, 0.6), MK.rocaO, [-1.5, 3.2, -0.5])); return g;
}
function letreroParque() {
  const tex = textTex(['MONTE KALAGA', 'PARQUE NACIONAL'], { w: 512, h: 220, bg: '#3b2a22', fg: '#f4e7b0', size: 64 });
  const g = new THREE.Group(); [-1.2, 1.2].forEach(x => g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 6), MK.tronco, [x, 1.3, 0])));
  const b = new THREE.Mesh(box(2.9, 1.25, 0.14), [MK.techo, MK.techo, MK.techo, MK.techo, new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })]); b.position.set(0, 2.1, 0); g.add(b); return g;
}
function torreVigia() {
  const g = new THREE.Group(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => g.add(mesh(box(0.18, 7, 0.18), MK.tronco, [x, 3.5, z], [z * 0.05, 0, -x * 0.05])));
  g.add(mesh(box(2.8, 1.4, 2.8), MK.cafe, [0, 7.6, 0])); g.add(mesh(new THREE.ConeGeometry(2.4, 1.2, 4), MK.techo, [0, 8.9, 0], [0, Math.PI / 4, 0])); g.add(mesh(box(2.0, 0.6, 0.05), MAT.ventana, [0, 7.8, 1.42])); return g;
}
function montana() {
  const g = new THREE.Group(); const h = 22 + Math.random() * 16; g.add(mesh(new THREE.ConeGeometry(14, h, 7), M('#5e7a64'), [0, h / 2 - 1, 0]));
  g.add(mesh(new THREE.ConeGeometry(4.6, h * 0.32, 7), MK.nieve, [0, h - 1 - h * 0.16, 0])); return g;
}
// ---------- Port Gellhorn (pueblo con playa) ----------
const PG = { pared: [M('#e9dcc4'), M('#c9dde0'), M('#f0c9a8'), M('#d8d0e8'), M('#f4e6a0')], techo: M('#6b5a52'), techoR: M('#a8473a'), porche: M('#e6e0d2'), oxido: M('#9a5a3a'), azul: M('#3a6ea5'), verde: M('#4f7a4a') };
function casitaPueblo() {
  const g = new THREE.Group(); const pared = PG.pared[Math.floor(Math.random() * PG.pared.length)];
  g.add(mesh(box(5, 2.6, 4), pared, [0, 1.3, 0])); g.add(mesh(new THREE.ConeGeometry(4.0, 1.6, 4), Math.random() < 0.5 ? PG.techo : PG.techoR, [0, 3.4, 0], [0, Math.PI / 4, 0], ));
  g.add(mesh(box(5.2, 0.15, 1.4), PG.porche, [0, 0.25, 2.6])); [-2.3, 2.3].forEach(x => g.add(mesh(box(0.12, 2.2, 0.12), PG.porche, [x, 1.3, 3.2]))); g.add(mesh(box(5.2, 0.12, 1.5), pared, [0, 2.4, 2.6]));
  g.add(mesh(box(0.9, 1.6, 0.05), M('#5a4636'), [0, 0.8, 2.02])); [-1.6, 1.6].forEach(x => g.add(mesh(box(0.9, 0.8, 0.05), MAT.vidrio, [x, 1.5, 2.02])));
  if (Math.random() < 0.5) { const pk = new THREE.Group(); pk.position.set(3.6, 0, 1.5); pk.add(mesh(box(1.6, 0.8, 3.6), Math.random() < 0.5 ? PG.oxido : PG.azul, [0, 0.7, 0])); pk.add(mesh(box(1.5, 0.6, 1.4), MAT.vidrio, [0, 1.35, 0.6])); g.add(pk); }
  return g;
}
function letreroPueblo(lineas, bg, fg) {
  const tex = textTex(lineas, { w: 512, h: 220, bg, fg, size: 66 }); const g = new THREE.Group();
  [-1.3, 1.3].forEach(x => g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.4, 6), MAT.gris, [x, 2.2, 0])));
  const b = new THREE.Mesh(box(3.2, 1.4, 0.14), [MAT.gris, MAT.gris, MAT.gris, MAT.gris, new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })]); b.position.set(0, 3.9, 0); g.add(b); return g;
}
function torreAgua(texto, col) {
  const g = new THREE.Group(); [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([x, z]) => g.add(mesh(box(0.2, 9, 0.2), MAT.gris, [x, 4.5, z], [z * 0.04, 0, -x * 0.04])));
  g.add(mesh(new THREE.CylinderGeometry(2.6, 2.6, 3.2, 12), M(col), [0, 10.4, 0])); g.add(mesh(new THREE.ConeGeometry(2.8, 1.2, 12), MAT.gris, [0, 12.6, 0]));
  const t = textTex(texto, { w: 512, h: 128, fg: '#2a2838', size: 84 }); g.add(mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshBasicMaterial({ map: t, transparent: true }), [0, 10.5, 2.62])); return g;
}
function muelle() {
  const g = new THREE.Group(); g.add(mesh(box(2.2, 0.18, 12), MAT.madera, [0, 0.6, 0]));
  for (let z = -5.5; z <= 5.5; z += 2.2) [-1, 1].forEach(x => g.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.8, 5), PG.oxido, [x, 0.1, z])));
  return g;
}
function gasolinera() {
  const g = new THREE.Group(); [[-2.4, -1.5], [2.4, -1.5], [-2.4, 1.5], [2.4, 1.5]].forEach(([x, z]) => g.add(mesh(box(0.25, 3.6, 0.25), MAT.blanco, [x, 1.8, z])));
  g.add(mesh(box(6, 0.5, 4), MAT.rojo, [0, 3.8, 0])); [-1.2, 1.2].forEach(x => g.add(mesh(box(0.6, 1.4, 0.5), MAT.blanco, [x, 0.7, 0])));
  const t = textTex('GAS', { w: 256, h: 96, bg: '#ff4d4d', fg: '#ffffff', size: 70 }); g.add(mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: t }), [0, 3.8, 2.02])); return g;
}
// ---------- Ambrosia (caña y refinería) ----------
const AM = { cana: M('#7fa63a'), canaO: M('#5f8a2a'), canaS: M('#c9b25a'), rojo: M('#b23a2e'), blanco: M('#f2ece0'), metal: M('#a7a9ac'), metalO: M('#6c6f74'), ladrillo: M('#a4553a') };
function canaveral() {
  const g = new THREE.Group(); const n = 9 + Math.floor(Math.random() * 6);
  for (let i = 0; i < n; i++) { const h = 2.2 + Math.random() * 1.6; const x = (Math.random() - 0.5) * 4, z = (Math.random() - 0.5) * 4;
    g.add(mesh(box(0.1, h, 0.1), AM.canaS, [x, h / 2, z], [(Math.random() - 0.5) * 0.2, 0, (Math.random() - 0.5) * 0.2])); g.add(mesh(box(0.9, 0.05, 0.16), i % 2 ? AM.cana : AM.canaO, [x, h - 0.2, z], [0, Math.random() * 3, 0.5])); g.add(mesh(box(0.8, 0.05, 0.14), AM.cana, [x, h - 0.7, z], [0, Math.random() * 3, -0.5])); }
  return g;
}
function silo() { const g = new THREE.Group(); const h = 7 + Math.random() * 4; g.add(mesh(new THREE.CylinderGeometry(1.6, 1.6, h, 10), AM.metal, [0, h / 2, 0])); g.add(mesh(new THREE.SphereGeometry(1.6, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), AM.metalO, [0, h, 0])); for (let y = 1.5; y < h; y += 1.5) g.add(mesh(new THREE.CylinderGeometry(1.63, 1.63, 0.08, 10), AM.metalO, [0, y, 0])); return g; }
function granero() {
  const g = new THREE.Group(); g.add(mesh(box(6, 4, 5), AM.rojo, [0, 2, 0])); const t1 = mesh(box(6.4, 0.2, 3.2), MAT.oscuro, [0, 4.7, 1.3], [0.55, 0, 0]), t2 = mesh(box(6.4, 0.2, 3.2), MAT.oscuro, [0, 4.7, -1.3], [-0.55, 0, 0]); g.add(t1, t2);
  g.add(mesh(box(2.4, 2.8, 0.06), AM.blanco, [0, 1.4, 2.53])); g.add(mesh(box(2.6, 0.12, 0.08), AM.rojo, [0, 1.4, 2.57], [0, 0, 0.85])); g.add(mesh(box(2.6, 0.12, 0.08), AM.rojo, [0, 1.4, 2.57], [0, 0, -0.85])); return g;
}
function refineria() {
  const g = new THREE.Group(); g.add(mesh(box(14, 7, 8), AM.ladrillo, [0, 3.5, 0])); g.add(mesh(box(14.2, 0.4, 8.2), AM.metalO, [0, 7.1, 0]));
  for (let x = -5.5; x <= 5.5; x += 2.2) g.add(mesh(box(1.2, 1.4, 0.06), MAT.ventanaF, [x, 4.5, 4.03]));
  [-4, 0.5, 4.5].forEach((x, i) => { const h = 9 + i * 2; g.add(mesh(new THREE.CylinderGeometry(0.55, 0.75, h, 8), AM.ladrillo, [x, 7 + h / 2, -2])); g.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 8), MAT.oscuro, [x, 7 + h, -2])); });
  const t = textTex('AZÚCAR AMBROSIA', { w: 1024, h: 128, bg: '#f2ece0', fg: '#b23a2e', size: 90 }); g.add(mesh(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshBasicMaterial({ map: t }), [0, 6.2, 4.04])); return g;
}
function molino() {
  const g = new THREE.Group(); g.add(mesh(box(0.25, 8, 0.25), AM.metalO, [0, 4, 0], [0, 0, 0.04])); g.add(mesh(box(0.25, 8, 0.25), AM.metalO, [0.5, 4, 0], [0, 0, -0.04]));
  const r = new THREE.Group(); r.position.set(0.25, 8, 0.3); for (let i = 0; i < 8; i++) r.add(mesh(box(0.25, 1.6, 0.04), AM.metal, [Math.cos(i / 8 * Math.PI * 2) * 0.8, Math.sin(i / 8 * Math.PI * 2) * 0.8, 0], [0, 0, i / 8 * Math.PI * 2 + Math.PI / 2])); g.add(r);
  g.add(mesh(box(0.2, 0.6, 1.2), AM.metal, [0.25, 8, -0.6])); return g;
}
function cercaGranja() { const g = new THREE.Group(); for (let z = -3; z <= 3; z += 1.5) g.add(mesh(box(0.14, 1.2, 0.14), MAT.madera, [0, 0.6, z])); [0.45, 0.9].forEach(y => g.add(mesh(box(0.08, 0.12, 6.2), MAT.madera, [0, y, 0]))); return g; }
const BOTE = () => { const g = new THREE.Group(); g.add(mesh(box(1.6, 0.5, 4), MAT.blanco, [0, 0.2, 0])); g.add(mesh(box(1.2, 0.8, 1.3), MAT.turq, [0, 0.8, -0.3])); g.add(mesh(box(1.0, 0.5, 0.05), MAT.vidrio, [0, 0.95, 0.36])); return g; };

// Devuelve [objeto, distancia lateral extra] para un lado y una zona
function _propZona(tipo, lado) {
  const r = Math.random();
  if (tipo === 'playa') {
    if (lado < 0) { if (r < 0.55) return [palmera(4.5 + Math.random() * 2.5), 1 + Math.random() * 2]; if (r < 0.8) return [sombrilla([MAT.rosa, MAT.turq, MAT.amar][Math.floor(Math.random() * 3)]), 1.5]; return [salvavidas(), 4]; }
    if (r < 0.45) return [palmera(4.5 + Math.random() * 2.5), 0.8]; if (r < 0.55) return [letreroNeon(['DATAZO', 'CROCO', 'LEONIDA'][Math.floor(Math.random() * 3)], '#ff3ea5'), 0.6];
    return [edificioDeco(5 + Math.random() * 8, [MAT.rosa, MAT.turq, MAT.amar, MAT.lila, MAT.blanco][Math.floor(Math.random() * 5)], Math.random() < 0.5 ? MAT.neonR : MAT.neonT), 6];
  }
  if (tipo === 'cayos') {
    if (r < 0.15) return [BOTE(), 6 + Math.random() * 8];
    if (r < 0.55) return [palmera(4 + Math.random() * 2.5), 1.6]; if (r < 0.62) return [poste(MAT.neonA), 0.2];
    return [casaCayo(), 6 + Math.random() * 6];
  }
  if (tipo === 'pantano') {
    if (r < 0.15) return [caimanAsomado(), 2 + Math.random() * 6]; if (r < 0.4) return [juncos(), 0.8 + Math.random() * 2];
    return [cipres(), 2 + Math.random() * 8];
  }
  if (tipo === 'kalaga') {
    if (r < 0.5) return [pino(5 + Math.random() * 4), 1 + Math.random() * 6]; if (r < 0.68) return [rocaGrande(), 1.5 + Math.random() * 4];
    if (r < 0.78) return [cabana(), 5 + Math.random() * 4]; if (r < 0.84) return [letreroParque(), 0.6]; if (r < 0.9) return [torreVigia(), 6];
    return [montana(), 22 + Math.random() * 20];
  }
  if (tipo === 'gellhorn') {
    if (lado < 0) { if (r < 0.35) return [palmera(4 + Math.random() * 2.5), 1 + Math.random() * 3]; if (r < 0.55) return [sombrilla([MAT.rosa, MAT.turq, MAT.amar][Math.floor(Math.random() * 3)]), 1.5 + Math.random() * 2];
      if (r < 0.7) return [muelle(), 9 + Math.random() * 6]; if (r < 0.82) return [salvavidas(), 4]; return [BOTE(), 10 + Math.random() * 10]; }
    if (r < 0.42) return [casitaPueblo(), 5 + Math.random() * 3]; if (r < 0.55) return [palmera(4.5 + Math.random() * 2), 0.8]; if (r < 0.62) return [poste(MAT.amar), 0.2];
    if (r < 0.72) return [letreroPueblo(...[[['MOTEL', 'GELLHORN'], '#3a6ea5', '#fff4e6'], [['CARNADA', 'Y HIELO'], '#f4e6a0', '#2a2838'], [['PORT GELLHORN', 'BIENVENIDOS'], '#4f7a4a', '#fff4e6']][Math.floor(Math.random() * 3)]), 0.8];
    if (r < 0.8) return [torreAgua('PORT GELLHORN', '#c9dde0'), 9]; return [gasolinera(), 5];
  }
  if (tipo === 'ambrosia') {
    if (r < 0.5) return [canaveral(), 1 + Math.random() * 7]; if (r < 0.6) return [cercaGranja(), 0.6]; if (r < 0.7) return [silo(), 6 + Math.random() * 6];
    if (r < 0.78) return [granero(), 7 + Math.random() * 5]; if (r < 0.85) return [molino(), 5 + Math.random() * 5]; if (r < 0.92) return [torreAgua('AMBROSIA', '#f2ece0'), 10];
    return [refineria(), 18 + Math.random() * 10];
  }
  // ciudad (Vice City de noche)
  if (r < 0.16) return [poste(Math.random() < 0.5 ? MAT.neonR : MAT.neonT), 0.2]; if (r < 0.26) return [palmera(5 + Math.random() * 2), 0.8];
  if (r < 0.34) return [letreroNeon(['DATAZO', 'CROCO CLUB', 'VICE CITY', 'LEONIDA', 'MOTEL CROCO'][Math.floor(Math.random() * 5)], ['#ff3ea5', '#1fd1c1', '#ffd166'][Math.floor(Math.random() * 3)]), 0.6];
  return [torre(10 + Math.random() * 22), 6];
}

// ---------- OBSTÁCULOS ----------
// h: altura (para saber si se brinca), alto: true = hay que agacharse, nob: no se puede brincar
function _obstaculo(tipo) {
  const g = new THREE.Group(); let info = { h: 1, largo: 1, nob: false, alto: false };
  if (tipo === 'cono') {
    [-0.55, 0.55].forEach(x => { g.add(mesh(new THREE.ConeGeometry(0.42, 1.1, 8), MAT.naranja, [x, 0.6, 0])); g.add(mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.14, 8), MAT.blanco, [x, 0.6, 0])); g.add(mesh(box(0.9, 0.08, 0.9), MAT.naranja, [x, 0.04, 0])); });
    info = { h: 1.15, largo: 1, nob: false };
  } else if (tipo === 'barrera') {
    const tex = textTex(['POLICÍA'], { w: 512, h: 96, bg: '#ffffff', fg: '#1a2a6b', size: 70 });
    [-0.9, 0.9].forEach(x => g.add(mesh(box(0.12, 1.1, 0.12), MAT.blanco, [x, 0.55, 0])));
    const b = new THREE.Mesh(box(2.1, 0.42, 0.14), [MAT.blanco, MAT.blanco, MAT.blanco, MAT.blanco, new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })]); b.position.set(0, 0.95, 0); g.add(b);
    for (let i = 0; i < 4; i++) g.add(mesh(box(0.25, 0.43, 0.15), MAT.rojo, [-0.95 + i * 0.63 + (i > 1 ? 0.04 : 0), 0.95, 0.001])).visible = i === 0 || i === 3;
    info = { h: 1.2, largo: 0.5, nob: false };
  } else if (tipo === 'flamenco') {
    const rosa = M('#ff6fae'); [-0.5, 0.5].forEach((x, i) => { const f = new THREE.Group(); f.position.x = x; f.rotation.y = i ? 0.6 : -0.4;
      f.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 4), MAT.oscuro, [0, 0.4, 0])); f.add(mesh(new THREE.SphereGeometry(0.32, 6, 5), rosa, [0, 0.95, 0], [0, 0, 0])); f.children[1].scale.set(1, 0.7, 1.5);
      f.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.6, 5), rosa, [0, 1.3, 0.3], [0.5, 0, 0])); f.add(mesh(new THREE.SphereGeometry(0.12, 5, 4), rosa, [0, 1.6, 0.42])); f.add(mesh(new THREE.ConeGeometry(0.05, 0.2, 4), MAT.oscuro, [0, 1.55, 0.58], [1.6, 0, 0])); g.add(f); });
    info = { h: 1.3, largo: 0.8, nob: false };
  } else if (tipo === 'patrulla') {
    const azul = M('#1d2b6b'), bl = MAT.blanco;
    g.add(mesh(box(2.0, 0.7, 4.2), bl, [0, 0.65, 0])); g.add(mesh(box(2.02, 0.32, 4.22), azul, [0, 0.55, 0]));
    g.add(mesh(box(1.7, 0.6, 2.1), bl, [0, 1.3, 0.1])); g.add(mesh(box(1.72, 0.45, 1.2), MAT.vidrio, [0, 1.3, -0.95 + 0.1], [0.0, 0, 0])); g.add(mesh(box(1.72, 0.45, 0.1), MAT.vidrio, [0, 1.3, 1.16]));
    const r = mesh(box(0.55, 0.18, 0.3), E('#ff3030', 2.5), [-0.32, 1.7, 0.1]); const a = mesh(box(0.55, 0.18, 0.3), E('#2f6bff', 2.5), [0.32, 1.7, 0.1]); r.name = 'luzR'; a.name = 'luzA'; g.add(r, a);
    [[-1, -1.3], [1, -1.3], [-1, 1.3], [1, 1.3]].forEach(([x, z]) => g.add(mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 10), MAT.oscuro, [x * 0.95, 0.38, z], [0, 0, Math.PI / 2])));
    g.add(mesh(box(0.4, 0.2, 0.05), E('#fff6c2', 1.5), [-0.65, 0.75, -2.11])); g.add(mesh(box(0.4, 0.2, 0.05), E('#fff6c2', 1.5), [0.65, 0.75, -2.11]));
    info = { h: 2.0, largo: 4.2, nob: true };
  } else if (tipo === 'valla') { // hay que agacharse
    const tex = textTex(['¡AGÁCHATE!'], { w: 512, h: 128, bg: '#ffd166', fg: '#2a0a4a', size: 84 });
    [-1.15, 1.15].forEach(x => g.add(mesh(box(0.16, 2.6, 0.16), MAT.gris, [x, 1.3, 0])));
    const b = new THREE.Mesh(box(2.5, 0.75, 0.16), [MAT.amar, MAT.amar, MAT.amar, MAT.amar, new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })]); b.position.set(0, 2.0, 0); g.add(b);
    info = { h: 2.4, largo: 0.4, nob: true, alto: true, bajo: 1.45 };
  } else if (tipo === 'caiman') {
    g.add(mesh(box(2.4, 0.42, 0.85), MAT.caiman, [0, 0.21, 0])); g.add(mesh(box(1.1, 0.3, 0.6), MAT.caiman, [1.6, 0.17, 0])); g.add(mesh(box(1.2, 0.2, 0.35), MAT.caiman, [-1.7, 0.12, 0]));
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.ConeGeometry(0.1, 0.22, 4), MAT.cipres, [-1 + i * 0.5, 0.5, 0]));
    [-0.22, 0.22].forEach(z => g.add(mesh(new THREE.SphereGeometry(0.12, 6, 4), MAT.ojo, [1.3, 0.46, z])));
    g.rotation.y = Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1) * 0.95; info = { h: 0.6, largo: 1, nob: false };
  }
  g.userData = { tipo, ...info }; return g;
}

// ---------- BILLETE Y TARJETA DATAZO ----------
let _billeteGeo = null, _billeteMat = null;
export function billete() {
  if (!_billeteGeo) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d');
    c.fillStyle = '#4fd17a'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#1f7a43'; c.lineWidth = 10; c.strokeRect(8, 8, 240, 112);
    c.fillStyle = '#1f7a43'; c.font = 'bold 92px Anton, Impact'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 128, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    _billeteGeo = new THREE.BoxGeometry(0.95, 0.5, 0.04); _billeteGeo.userData.compartida = true; _billeteMat = new THREE.MeshStandardMaterial({ map: t, emissive: '#1f7a43', emissiveIntensity: 0.35 });
  }
  const m = new THREE.Mesh(_billeteGeo, _billeteMat); const g = new THREE.Group(); g.add(m); g.userData = { tipo: 'billete' }; return g;
}
let _cardMat = null;
function _tarjetaDato() {
  if (!_cardMat) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; const c = cv.getContext('2d');
    const gr = c.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, '#ffd166'); gr.addColorStop(1, '#ff9a3c'); c.fillStyle = gr; c.fillRect(0, 0, 256, 340);
    c.strokeStyle = '#2a0a4a'; c.lineWidth = 14; c.strokeRect(10, 10, 236, 320);
    c.fillStyle = '#2a0a4a'; c.textAlign = 'center'; c.font = '150px Pricedown, Impact'; c.fillText('?', 128, 190);
    c.font = '44px Anton, Impact'; c.fillText('DATO', 128, 290);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    _cardMat = new THREE.MeshStandardMaterial({ map: t, emissive: '#ff9a3c', emissiveIntensity: 0.45, metalness: 0.2, roughness: 0.4 });
  }
  const g = new THREE.Group(); const card = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 0.08), _cardMat); g.add(card);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.15, 24), new THREE.MeshBasicMaterial({ color: '#fff4b0', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  g.add(halo); g.userData = { tipo: 'dato', halo }; return g;
}

// ---------- PUERTAS DE VERDADERO O FALSO ----------
function _puertasQuiz() {
  const g = new THREE.Group();
  const hacer = (x, w, col, txt) => {
    const p = new THREE.Group(); p.position.x = x; const m = M(col, { emissive: col, emissiveIntensity: 0.4 });
    [-w / 2, w / 2].forEach(px => p.add(mesh(box(0.35, 4.2, 0.35), m, [px, 2.1, 0])));
    const tex = textTex(txt, { w: 1024, h: 256, bg: col, fg: '#ffffff', size: 150, stroke: '#2a0a4a' });
    const tab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 1.2, 0.3), [m, m, m, m, new THREE.MeshBasicMaterial({ map: tex }), new THREE.MeshBasicMaterial({ map: tex })]); tab.position.y = 4.4; p.add(tab);
    const cortina = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, 3.8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); cortina.position.y = 1.95; p.add(cortina);
    g.add(p);
  };
  hacer(-2.45, 3.0, '#22c55e', 'VERDADERO'); hacer(2.45, 3.0, '#ef4444', 'FALSO');
  const pil = new THREE.Group(); const pm = M('#2a0a4a'); pil.add(mesh(box(1.1, 3.6, 1.1), pm, [0, 1.8, 0]));
  const t = textTex('?', { w: 256, h: 256, bg: '#ffd166', fg: '#2a0a4a', size: 200, font: 'Pricedown' });
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: t })); cara.position.set(0, 2.6, 0.56); pil.add(cara); g.add(pil);
  g.userData = { tipo: 'quiz' }; return g;
}

// ---------- CONFETI ----------
export function confeti(scene) {
  const n = 160; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); const vel = [];
  const cols = ['#ff3ea5', '#1fd1c1', '#ffd166', '#ff9a3c', '#ffffff'].map(c => new THREE.Color(c));
  for (let i = 0; i < n; i++) { const c = cols[i % cols.length]; col.set([c.r, c.g, c.b], i * 3); vel.push(new THREE.Vector3()); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, depthWrite: false })); pts.visible = false; pts.frustumCulled = false; scene.add(pts);
  let vida = 0;
  return {
    lanzar(at) { vida = 1.6; pts.visible = true; for (let i = 0; i < n; i++) { pos.set([at.x, at.y, at.z], i * 3); vel[i].set((Math.random() - 0.5) * 9, 4 + Math.random() * 7, (Math.random() - 0.5) * 6); } },
    update(dt) { if (vida <= 0) return; vida -= dt; for (let i = 0; i < n; i++) { vel[i].y -= 14 * dt; pos[i * 3] += vel[i].x * dt; pos[i * 3 + 1] += vel[i].y * dt; pos[i * 3 + 2] += vel[i].z * dt; } geo.attributes.position.needsUpdate = true; pts.material.opacity = Math.min(1, vida); if (vida <= 0) pts.visible = false; },
  };
}

// ---------- LENTES DE ORO (imán de billetes) ----------
function _lentesOro() {
  const g = new THREE.Group(); const oro = new THREE.MeshStandardMaterial({ color: '#ffd166', emissive: '#ff9a3c', emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.25 });
  const vid = new THREE.MeshStandardMaterial({ color: '#2a0a4a', emissive: '#ff3ea5', emissiveIntensity: 0.5, roughness: 0.1 });
  [-0.36, 0.36].forEach(x => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.38, 0.08), vid); l.position.x = x; g.add(l); const m = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.05), oro); m.position.set(x, 0, -0.03); g.add(m); });
  const puente = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.08), oro); puente.position.y = 0.1; g.add(puente);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.92, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); g.add(halo);
  g.scale.setScalar(1.2); g.userData = { tipo: 'lentes', halo }; return g;
}

// versiones optimizadas (piezas fijas juntas en pocas mallas)
export const propZona = (...a) => hornear(_propZona(...a));
export const obstaculo = (...a) => hornear(_obstaculo(...a));
export const tarjetaDato = (...a) => hornear(_tarjetaDato(...a));
export const puertasQuiz = (...a) => hornear(_puertasQuiz(...a));
export const lentesOro = (...a) => hornear(_lentesOro(...a));
