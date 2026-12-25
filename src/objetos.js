// Objetos nuevos de la v2: obstáculos con tema por nivel, plataformas de segundo piso, power-ups,
// vida de fondo (aviones, persecuciones, motociclistas), el puente que se abre y el perro en moto acuática.
import * as THREE from 'three';
import { hornear } from './hornear.js';
import { textTex } from './mundo.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, ...o });
const E = (c, i = 1.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, flatShading: true });
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const add = (g, geo, m, p = [0, 0, 0], r = [0, 0, 0], s) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); if (s) o.scale.set(...s); g.add(o); return o; };
const cil = (r1, r2, h, n = 8) => new THREE.CylinderGeometry(r1, r2, h, n);
const esf = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b);
const _cvCache = {};
const pick = (a) => a[Math.floor(Math.random() * a.length)];

const MT = {
  bl: M('#fff8ee'), neg: M('#22202c'), gris: M('#8a8f9a'), grisO: M('#4b4f5a'), rojo: M('#ff4d4d'), amar: M('#ffd166'), naranja: M('#ff9a3c'), rosa: M('#ff6fae'), turq: M('#36d6c8'),
  lila: M('#b892ff'), azul: M('#2f6bff'), azulO: M('#1d2b6b'), madera: M('#a06a3c'), maderaO: M('#6b4424'), verde: M('#3f8f4a'), musgo: M('#8fae6e'), cuero: M('#2a2228'), piel: M('#c98b5e'),
  pielB: M('#f0c8a0'), vidrio: M('#9fe6ff', { roughness: 0.2, metalness: 0.3 }), cromo: M('#d7dde8', { metalness: 0.7, roughness: 0.25 }), oxido: M('#9a5a3a'), arena: M('#e6d3a0'),
  luzB: E('#fff6c2', 1.6), luzR: E('#ff3030', 2.5), luzA: E('#2f6bff', 2.5), fuego: E('#ff9a3c', 2.4), fuegoA: E('#ffd166', 3),
};
const halo = (col = '#fff4b0', r = 0.95) => new THREE.Mesh(new THREE.RingGeometry(r, r + 0.18, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));

// ---------- persona low-poly (patinador, motociclista, perro aparte) ----------
function persona({ camisa = MT.rosa, pantalon = MT.azulO, piel = MT.piel, casco = null, pelo = MT.neg } = {}) {
  const g = new THREE.Group();
  const pierna = (x) => { const p = new THREE.Group(); p.position.set(x, 0.95, 0); add(p, B(0.24, 0.9, 0.26), pantalon, [0, -0.45, 0]); add(p, B(0.28, 0.16, 0.42), MT.neg, [0, -0.9, 0.06]); g.add(p); return p; };
  const brazo = (x) => { const p = new THREE.Group(); p.position.set(x, 1.65, 0); add(p, B(0.2, 0.7, 0.2), camisa, [0, -0.3, 0]); add(p, B(0.18, 0.18, 0.18), piel, [0, -0.72, 0]); g.add(p); return p; };
  const pi = pierna(-0.16), pd = pierna(0.16);
  add(g, B(0.62, 0.78, 0.36), camisa, [0, 1.35, 0]);
  const bi = brazo(-0.42), bd = brazo(0.42);
  add(g, B(0.38, 0.4, 0.36), piel, [0, 2.0, 0]);
  if (casco) { add(g, esf(0.27, 8, 6), casco, [0, 2.06, 0], [0, 0, 0], [1, 0.95, 1.05]); add(g, B(0.42, 0.12, 0.05), MT.neg, [0, 2.02, 0.24]); }
  else add(g, B(0.42, 0.14, 0.4), pelo, [0, 2.24, -0.02]);
  g.userData.miembros = { pi, pd, bi, bd };
  return g;
}

// carro sencillo a lo largo de z (taxi, limusina, carros de la ciudad)
function carroSimple(g, col, { largo = 4.2, techo = false, letrero = null, cromo = false } = {}) {
  const m = M(col); add(g, B(1.9, 0.7, largo), m, [0, 0.62, 0]); add(g, B(1.66, 0.6, Math.min(2.2, largo * 0.5)), m, [0, 1.25, -0.1]);
  add(g, B(1.68, 0.44, Math.min(2.0, largo * 0.46)), MT.vidrio, [0, 1.25, -0.1]); add(g, B(1.92, 0.12, largo + 0.02), cromo ? MT.cromo : MT.neg, [0, 0.42, 0]);
  [[-0.95, 1], [0.95, 1], [-0.95, -1], [0.95, -1]].forEach(([x, k]) => add(g, cil(0.36, 0.36, 0.28, 10), MT.neg, [x, 0.36, k * (largo / 2 - 0.85)], [0, 0, Math.PI / 2]));
  if (largo > 5) [[-0.95, 0]].forEach(() => { add(g, cil(0.36, 0.36, 0.28, 10), MT.neg, [-0.95, 0.36, 0], [0, 0, Math.PI / 2]); add(g, cil(0.36, 0.36, 0.28, 10), MT.neg, [0.95, 0.36, 0], [0, 0, Math.PI / 2]); });
  add(g, B(0.4, 0.18, 0.05), MT.luzB, [-0.6, 0.72, largo / 2 + 0.01]); add(g, B(0.4, 0.18, 0.05), MT.luzB, [0.6, 0.72, largo / 2 + 0.01]);
  add(g, B(0.4, 0.16, 0.05), MT.luzR, [-0.6, 0.72, -largo / 2 - 0.01]); add(g, B(0.4, 0.16, 0.05), MT.luzR, [0.6, 0.72, -largo / 2 - 0.01]);
  if (techo) { add(g, B(0.8, 0.26, 0.4), MT.bl, [0, 1.68, -0.1]); if (letrero) { const t = textTex(letrero, { w: 256, h: 96, bg: '#ffffff', fg: '#22202c', size: 70 }); [0.21, -0.21].forEach(z => add(g, new THREE.PlaneGeometry(0.76, 0.24), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), [0, 1.68, -0.1 + z])); } }
  if (col === '#ffc928') for (let i = 0; i < 6; i++) add(g, B(0.02, 0.14, 0.3), i % 2 ? MT.neg : MT.bl, [0.96, 0.75, -0.75 + i * 0.3]);
  return g;
}

// ---------- OBSTÁCULOS NUEVOS ----------
// userData: tipo, h (altura para brincar), largo, nob (no se brinca), alto (agacharse), vx/vz (se mueve)
function _obstaculo2(tipo) {
  const g = new THREE.Group(); let info = { h: 1, largo: 1, nob: false, alto: false };
  switch (tipo) {
    case 'carrito': { // carrito de hot dogs de la playa
      add(g, B(2.0, 1.0, 1.2), MT.bl, [0, 0.9, 0]); add(g, B(2.02, 0.25, 1.22), MT.rojo, [0, 0.55, 0]);
      [-0.7, 0.7].forEach(x => add(g, cil(0.28, 0.28, 0.14, 10), MT.neg, [x, 0.3, 0.62], [Math.PI / 2, 0, 0]));
      add(g, cil(0.04, 0.04, 1.4, 5), MT.gris, [0, 2.1, 0]); add(g, new THREE.ConeGeometry(1.3, 0.5, 8), MT.amar, [0, 2.85, 0]);
      const t = textTex('HOT DOGS', { w: 512, h: 128, bg: '#ffd166', fg: '#c81d25', size: 92 });
      add(g, new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: t }), [0, 1.0, 0.611]);
      info = { h: 2.4, largo: 1.2, nob: true }; break;
    }
    case 'hielera': { // hielera con toalla: se brinca
      add(g, B(1.6, 0.6, 0.9), MT.turq, [0, 0.32, 0]); add(g, B(1.66, 0.14, 0.96), MT.bl, [0, 0.68, 0]); add(g, B(0.7, 0.08, 0.12), MT.bl, [0, 0.82, 0]);
      add(g, B(2.2, 0.03, 1.4), MT.rosa, [0.2, 0.02, 0.4], [0, 0.2, 0]); info = { h: 0.85, largo: 0.9 }; break;
    }
    case 'voley': { // red de voleibol: agáchate
      [-1.2, 1.2].forEach(x => add(g, cil(0.07, 0.07, 2.7, 6), MT.bl, [x, 1.35, 0]));
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); c.strokeStyle = '#fff'; c.lineWidth = 3;
      for (let x = 0; x <= 256; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 64); c.stroke(); } for (let y = 0; y <= 64; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
      c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 8);
      const tx = (_cvCache.voley ||= new THREE.CanvasTexture(cv)); add(g, new THREE.PlaneGeometry(2.4, 0.7), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide }), [0, 2.1, 0]);
      add(g, esf(0.25, 8, 6), MT.amar, [0.7, 2.75, 0]); info = { h: 2.5, largo: 0.3, nob: true, alto: true }; break;
    }
    case 'patinador': { // patinador que cruza los carriles
      const p = persona({ camisa: pick([MT.rosa, MT.turq, MT.amar]), pantalon: MT.bl, pelo: pick([MT.neg, MT.amar, MT.oxido]) }); p.rotation.y = Math.PI / 2; g.add(p);
      add(p, B(0.3, 0.1, 0.9), MT.naranja, [-0.16, 0.06, 0.1]); add(p, B(0.3, 0.1, 0.9), MT.naranja, [0.16, 0.06, 0.1]);
      g.userData.persona = p; info = { h: 2.2, largo: 0.6, nob: true, vx: (Math.random() < 0.5 ? 1 : -1) * 2.4 }; break;
    }
    case 'langostera': { // jaula de langostas apiladas
      const red = M('#e8d9a8', { transparent: true, opacity: 0.85 });
      [[-0.5, 0], [0.5, 0], [0, 0.75]].forEach(([x, y]) => { add(g, B(0.95, 0.7, 0.8), MT.madera, [x, y + 0.36, 0]); add(g, B(0.8, 0.55, 0.82), red, [x, y + 0.36, 0]); });
      add(g, esf(0.16, 6, 4), MT.rojo, [0.2, 1.55, 0.3]); info = { h: 1.4, largo: 0.8 }; break;
    }
    case 'pelicano': { // pelícano parado sobre un poste
      add(g, cil(0.18, 0.2, 0.9, 6), MT.madera, [0, 0.45, 0]);
      add(g, esf(0.42, 7, 5), MT.bl, [0, 1.25, 0], [0, 0, 0], [0.9, 0.8, 1.3]); add(g, cil(0.08, 0.1, 0.5, 5), MT.bl, [0, 1.7, 0.25], [0.4, 0, 0]);
      add(g, esf(0.16, 6, 4), MT.bl, [0, 1.95, 0.32]); add(g, B(0.14, 0.12, 0.7), MT.naranja, [0, 1.88, 0.7]); add(g, B(0.12, 0.16, 0.5), M('#ffb36b'), [0, 1.75, 0.62]);
      g.scale.setScalar(1.3); info = { h: 1.9, largo: 0.8 }; break;
    }
    case 'peaje': { // pluma de la caseta de cobro de Key Lento: agáchate
      add(g, B(0.7, 1.4, 0.7), MT.amar, [-1.45, 0.7, 0]);
      const pluma = new THREE.Group(); pluma.position.set(-1.45, 1.55, 0);
      for (let i = 0; i < 6; i++) add(pluma, B(0.5, 0.18, 0.14), i % 2 ? MT.rojo : MT.bl, [0.3 + i * 0.5, 0, 0]);
      g.add(pluma); info = { h: 1.8, largo: 0.3, nob: true, alto: true }; break;
    }
    case 'contenedor': { // contenedor de carga
      const col = pick(['#c8553d', '#2a9d8f', '#e9c46a', '#3a6ea5', '#8e5ea2']); const cm = M(col);
      add(g, B(2.3, 2.5, 6), cm, [0, 1.25, 0]); for (let z = -2.6; z <= 2.6; z += 0.52) add(g, B(2.36, 2.3, 0.08), M(new THREE.Color(col).multiplyScalar(0.8)), [0, 1.25, z]);
      const t = textTex(pick(['LEONIDA', 'DATAZO', 'PORT GELLHORN', 'CROCO']), { w: 512, h: 128, fg: '#fff', size: 80 });
      add(g, new THREE.PlaneGeometry(2.0, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true }), [0, 1.9, 3.01]);
      info = { h: 2.6, largo: 6, nob: true }; break;
    }
    case 'tronco': {
      add(g, cil(0.42, 0.42, 2.4, 9), MT.maderaO, [0, 0.42, 0], [0, 0, Math.PI / 2]); [-1.2, 1.2].forEach(x => add(g, cil(0.36, 0.36, 0.04, 9), M('#d9b07a'), [x, 0.42, 0], [0, 0, Math.PI / 2]));
      add(g, B(0.3, 0.25, 0.3), MT.musgo, [0.4, 0.85, 0.1]); info = { h: 0.9, largo: 0.9 }; break;
    }
    case 'moto': { // motociclista matón que viene de frente
      const m = new THREE.Group(); g.add(m);
      add(m, B(0.45, 0.5, 1.8), MT.neg, [0, 0.75, 0]); add(m, B(0.5, 0.3, 0.8), MT.cromo, [0, 0.55, 0.2]); add(m, B(0.4, 0.25, 0.7), M('#7a1d1d'), [0, 1.05, -0.2]);
      [0.85, -0.85].forEach(z => add(m, cil(0.42, 0.42, 0.22, 12), MT.neg, [0, 0.42, z], [0, 0, Math.PI / 2]));
      add(m, B(1.2, 0.06, 0.06), MT.cromo, [0, 1.35, 0.75]); add(m, B(0.24, 0.2, 0.06), MT.luzB, [0, 1.0, 0.95]);
      const p = persona({ camisa: MT.cuero, pantalon: M('#2f3a56'), casco: M('#1a1a1a') }); p.position.set(0, 0.35, -0.15); p.rotation.y = 0; p.scale.setScalar(0.95);
      p.userData.miembros.bi.rotation.x = -1.2; p.userData.miembros.bd.rotation.x = -1.2; p.userData.miembros.pi.rotation.x = -1.3; p.userData.miembros.pd.rotation.x = -1.3; m.add(p);
      const t = textTex('MATONES', { w: 512, h: 128, fg: '#ff3ea5', size: 80, stroke: '#000' });
      add(p, new THREE.PlaneGeometry(0.6, 0.15), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide }), [0, 1.45, -0.19], [0, Math.PI, 0]);
      m.rotation.y = 0; g.userData.moto = m; info = { h: 2.2, largo: 1.9, nob: true, vz: 9 }; break;
    }
    case 'camioneta': { // pickup de los motociclistas
      const col = M(pick(['#5a3e2b', '#3b4a3f', '#6b2f2f']));
      add(g, B(2.1, 0.8, 4.6), col, [0, 0.8, 0]); add(g, B(1.9, 0.75, 1.8), col, [0, 1.55, 0.6]); add(g, B(1.92, 0.5, 0.1), MT.vidrio, [0, 1.6, 1.51]);
      [[-1, -1.5], [1, -1.5], [-1, 1.5], [1, 1.5]].forEach(([x, z]) => add(g, cil(0.45, 0.45, 0.32, 10), MT.neg, [x, 0.45, z], [0, 0, Math.PI / 2]));
      add(g, B(0.4, 0.2, 0.05), MT.luzB, [-0.7, 0.9, 2.31]); add(g, B(0.4, 0.2, 0.05), MT.luzB, [0.7, 0.9, 2.31]);
      info = { h: 2.0, largo: 4.6, nob: true }; break;
    }
    case 'rama': { // rama con musgo que cuelga: agáchate
      [-1.3, 1.3].forEach(x => add(g, cil(0.22, 0.3, 3, 6), MT.maderaO, [x, 1.5, 0]));
      add(g, cil(0.16, 0.2, 2.9, 6), MT.maderaO, [0, 2.0, 0], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 9; i++) add(g, B(0.1, 0.4 + Math.random() * 0.35, 0.1), MT.musgo, [-1.2 + i * 0.3, 1.65, 0]);
      info = { h: 2.4, largo: 0.4, nob: true, alto: true }; break;
    }
    // ----- bajo el agua -----
    case 'medusa': {
      const m = M('#ff8fd8', { transparent: true, opacity: 0.75, emissive: '#ff3ea5', emissiveIntensity: 0.6 });
      add(g, new THREE.SphereGeometry(0.75, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, 1.6, 0]);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(g, B(0.06, 1.3, 0.06), m, [Math.cos(a) * 0.45, 0.95, Math.sin(a) * 0.45]); }
      info = { h: 2.4, largo: 1.2, nob: true, bob: true }; break;
    }
    case 'red': { // red de pesca: agáchate
      [-1.3, 1.3].forEach(x => add(g, cil(0.06, 0.06, 3.2, 5), MT.madera, [x, 1.6, 0]));
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d'); c.strokeStyle = '#efe6c8'; c.lineWidth = 3;
      for (let i = -128; i < 384; i += 20) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.stroke(); c.beginPath(); c.moveTo(i + 128, 0); c.lineTo(i, 128); c.stroke(); }
      const tx = (_cvCache.red ||= new THREE.CanvasTexture(cv)); add(g, new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide }), [0, 2.35, 0]);
      for (let i = 0; i < 5; i++) add(g, esf(0.12, 6, 4), MT.naranja, [-1.0 + i * 0.5, 3.1, 0]);
      info = { h: 3, largo: 0.3, nob: true, alto: true }; break;
    }
    case 'cochehundido': { // carro hundido con algas: se brinca nadando
      const col = M(pick(['#3a7d9e', '#9e5b3a', '#5f8a5a']), { roughness: 1 });
      add(g, B(2.0, 0.7, 3.8), col, [0, 0.5, 0]); add(g, B(1.7, 0.55, 1.9), col, [0, 1.12, -0.1]); add(g, B(1.72, 0.4, 1.4), M('#1d4d5e'), [0, 1.12, -0.1]);
      [[-1, -1.2], [1, -1.2], [-1, 1.2], [1, 1.2]].forEach(([x, z]) => add(g, cil(0.36, 0.36, 0.28, 8), MT.neg, [x, 0.3, z], [0, 0, Math.PI / 2]));
      for (let i = 0; i < 4; i++) add(g, B(0.1, 0.8, 0.1), M('#3fa36a'), [-0.6 + i * 0.4, 1.7, 0.3]);
      g.rotation.z = 0.08; info = { h: 1.55, largo: 3.8 }; break;
    }
    case 'mina': {
      add(g, cil(0.05, 0.05, 1.2, 4), MT.grisO, [0, 0.6, 0]); add(g, esf(0.65, 10, 8), MT.grisO, [0, 1.6, 0]);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, new THREE.ConeGeometry(0.1, 0.4, 5), MT.grisO, [Math.cos(a) * 0.75, 1.6, Math.sin(a) * 0.75], [Math.PI / 2, 0, -a + Math.PI / 2]); }
      add(g, esf(0.12, 6, 4), MT.luzR, [0, 2.3, 0]); info = { h: 2.4, largo: 1.4, nob: true, bob: true }; break;
    }
    case 'tiburon': { // tiburón que cruza
      const s = new THREE.Group(); g.add(s); const gr = M('#7f95a8'), bl = M('#e8eef2');
      add(s, esf(0.7, 10, 7), gr, [0, 1.4, 0], [0, 0, 0], [3.0, 0.75, 0.75]); add(s, esf(0.55, 8, 6), bl, [0, 1.2, 0], [0, 0, 0], [2.6, 0.5, 0.65]);
      add(s, new THREE.ConeGeometry(0.4, 0.9, 4), gr, [0, 2.1, 0], [0, 0, -0.3]); add(s, new THREE.ConeGeometry(0.4, 1.0, 4), gr, [-2.2, 1.5, 0], [0, 0, Math.PI / 2]);
      add(s, B(0.8, 0.08, 0.5), gr, [0.5, 1.1, 0.5], [0.4, 0, 0]); add(s, B(0.8, 0.08, 0.5), gr, [0.5, 1.1, -0.5], [-0.4, 0, 0]);
      [0.5, -0.5].forEach(z => add(s, esf(0.08, 5, 4), MT.neg, [1.6, 1.55, z * 0.8]));
      for (let i = 0; i < 5; i++) add(s, new THREE.ConeGeometry(0.05, 0.15, 3), MT.bl, [1.75 + i * 0.05, 1.22, -0.3 + i * 0.15], [Math.PI, 0, 0]);
      const vx = (Math.random() < 0.5 ? 1 : -1) * 3.2; s.rotation.y = vx > 0 ? 0 : Math.PI; g.userData.cuerpo = s; info = { h: 2.4, largo: 1.4, nob: true, vx }; break;
    }
    case 'ancla': {
      add(g, cil(0.1, 0.1, 2.6, 6), MT.grisO, [0, 1.3, 0]); add(g, new THREE.TorusGeometry(0.22, 0.06, 5, 10), MT.grisO, [0, 2.7, 0]);
      add(g, new THREE.TorusGeometry(0.9, 0.11, 5, 12, Math.PI), MT.grisO, [0, 0.9, 0], [0, 0, Math.PI]); add(g, B(1.6, 0.12, 0.12), MT.grisO, [0, 2.2, 0]);
      for (let i = 0; i < 6; i++) add(g, new THREE.TorusGeometry(0.13, 0.04, 4, 8), MT.oxido, [0, 3.0 + i * 0.22, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]);
      info = { h: 3, largo: 0.8, nob: true }; break;
    }
    // ===== VICE CITY DE NOCHE =====
    case 'taxi': { // taxi amarillo estacionado: no se brinca
      carroSimple(g, '#ffc928', { techo: true, letrero: 'TAXI' }); info = { h: 1.9, largo: 4.2, nob: true }; break;
    }
    case 'limusina': { // limusina larguísima
      carroSimple(g, '#16141c', { largo: 7.2, cromo: true }); info = { h: 1.7, largo: 7.2, nob: true }; break;
    }
    case 'cuerda': { // cuerda roja de antro con postes dorados: se brinca
      [-1.0, 0, 1.0].forEach(x => { add(g, cil(0.06, 0.06, 1.0, 6), MT.cromo, [x, 0.5, 0]); add(g, esf(0.1, 6, 4), MT.cromo, [x, 1.05, 0]); add(g, cil(0.22, 0.22, 0.06, 8), MT.cromo, [x, 0.03, 0]); });
      [-0.5, 0.5].forEach(x => add(g, B(1.0, 0.1, 0.1), M('#c8102e'), [x, 0.85, 0], [0, 0, 0]));
      info = { h: 1.05, largo: 0.5 }; break;
    }
    case 'vallaObra': { // valla de obra naranja y blanca: se brinca
      [-0.95, 0.95].forEach(x => add(g, B(0.14, 1.0, 0.5), MT.grisO, [x, 0.5, 0]));
      for (let i = 0; i < 5; i++) add(g, B(0.42, 0.34, 0.1), i % 2 ? MT.bl : MT.naranja, [-0.84 + i * 0.42, 0.85, 0]);
      add(g, esf(0.09, 6, 4), MT.fuegoA, [-0.95, 1.1, 0]); info = { h: 1.1, largo: 0.5 }; break;
    }
    case 'andamio': { // viga de andamio: agáchate
      [-1.2, 1.2].forEach(x => { add(g, B(0.12, 2.8, 0.12), MT.gris, [x, 1.4, 0]); add(g, B(0.12, 2.8, 0.12), MT.gris, [x, 1.4, -0.9]); });
      add(g, B(2.6, 0.5, 1.1), MT.naranja, [0, 2.0, -0.45]); for (let i = 0; i < 4; i++) add(g, B(0.3, 0.52, 1.12), MT.neg, [-0.95 + i * 0.63, 2.0, -0.45]);
      const t = textTex('¡AGÁCHATE!', { w: 512, h: 128, bg: '#ff9a3c', fg: '#22202c', size: 84 }); add(g, new THREE.PlaneGeometry(2.0, 0.42), new THREE.MeshBasicMaterial({ map: t }), [0, 2.0, 0.11]);
      info = { h: 2.4, largo: 1.2, nob: true, alto: true }; break;
    }
    case 'carroSale': { // carro que se sale del estacionamiento y cruza la calle
      const s2 = new THREE.Group(); g.add(s2); const c = new THREE.Group(); c.rotation.y = Math.PI / 2; s2.add(c); carroSimple(c, pick(['#ff3ea5', '#1fd1c1', '#b892ff', '#ffffff']), {});
      const vx = (Math.random() < 0.5 ? 1 : -1) * 2.4; s2.rotation.y = vx > 0 ? 0 : Math.PI; g.userData.cuerpo = s2; info = { h: 1.6, largo: 2.0, nob: true, vx }; break;
    }
    // ===== MONTE KALAGA =====
    case 'roca': { // roca grande: no se brinca
      add(g, new THREE.DodecahedronGeometry(1.05, 0), M('#8b8a86'), [0, 0.85, 0], [0.3, 0.7, 0.2], [1.1, 0.85, 0.9]); add(g, new THREE.DodecahedronGeometry(0.5, 0), M('#6e6d6a'), [0.7, 0.35, 0.3], [0.5, 0.2, 0]);
      add(g, B(0.5, 0.04, 0.4), MT.musgo, [-0.2, 1.62, 0.1], [0.1, 0.4, 0.1]); info = { h: 1.8, largo: 1.6, nob: true }; break;
    }
    case 'rocaChica': { // piedras: se brincan
      add(g, new THREE.DodecahedronGeometry(0.5, 0), M('#8b8a86'), [-0.45, 0.35, 0], [0.4, 0.2, 0.1]); add(g, new THREE.DodecahedronGeometry(0.42, 0), M('#9c9a94'), [0.45, 0.3, 0.1], [0.2, 0.9, 0]);
      info = { h: 0.85, largo: 0.9 }; break;
    }
    case 'fogata': { // fogata de campamento: se brinca
      for (let i = 0; i < 3; i++) add(g, cil(0.12, 0.12, 1.3, 6), MT.maderaO, [0, 0.14, 0], [Math.PI / 2, i * 1.05, 0]);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, new THREE.DodecahedronGeometry(0.16, 0), M('#7c7a76'), [Math.cos(a) * 0.7, 0.1, Math.sin(a) * 0.7]); }
      const llama = new THREE.Group(); llama.position.y = 0.2; g.add(llama); add(llama, new THREE.ConeGeometry(0.38, 0.9, 6), MT.fuego, [0, 0.42, 0]); add(llama, new THREE.ConeGeometry(0.22, 0.6, 5), MT.fuegoA, [0.05, 0.4, 0.05]);
      g.userData.llama = llama; info = { h: 0.9, largo: 1.2 }; break;
    }
    case 'oso': { // oso que cruza el camino
      const s2 = new THREE.Group(); g.add(s2); const pelo = M('#5a3a22'), hocico = M('#c9a27a');
      add(s2, B(1.8, 1.0, 1.0), pelo, [0, 1.05, 0]); add(s2, B(0.8, 0.75, 0.8), pelo, [1.15, 1.35, 0]); add(s2, B(0.4, 0.3, 0.45), hocico, [1.6, 1.25, 0]); add(s2, B(0.12, 0.1, 0.14), MT.neg, [1.82, 1.32, 0]);
      [-0.25, 0.25].forEach(z => { add(s2, B(0.18, 0.18, 0.12), pelo, [1.05, 1.82, z]); add(s2, esf(0.06, 5, 4), MT.neg, [1.5, 1.5, z * 0.8]); });
      const patas = []; [[0.6, 0.35], [0.6, -0.35], [-0.6, 0.35], [-0.6, -0.35]].forEach(([x, z]) => { const pt = new THREE.Group(); pt.position.set(x, 0.65, z); add(pt, B(0.34, 0.65, 0.34), pelo, [0, -0.33, 0]); s2.add(pt); patas.push(pt); });
      const vx = (Math.random() < 0.5 ? 1 : -1) * 1.7; s2.rotation.y = vx > 0 ? 0 : Math.PI; g.userData.cuerpo = s2; g.userData.patas = patas; info = { h: 2.0, largo: 1.2, nob: true, vx }; break;
    }
    // ===== PORT GELLHORN =====
    case 'sillaPlaya': { // silla de playa a rayas: se brinca
      add(g, B(1.0, 0.08, 1.1), MT.gris, [0, 0.45, 0.1]); for (let i = 0; i < 4; i++) add(g, B(1.0 / 4, 0.06, 1.1), i % 2 ? MT.bl : MT.turq, [-0.375 + i * 0.25, 0.5, 0.1]);
      const resp = new THREE.Group(); resp.position.set(0, 0.5, -0.45); resp.rotation.x = -0.5; g.add(resp); for (let i = 0; i < 4; i++) add(resp, B(0.25, 0.9, 0.06), i % 2 ? MT.bl : MT.turq, [-0.375 + i * 0.25, 0.45, 0]);
      [[-0.48, 0.55], [0.48, 0.55], [-0.48, -0.4], [0.48, -0.4]].forEach(([x, z]) => add(g, B(0.05, 0.45, 0.05), MT.gris, [x, 0.22, z]));
      add(g, cil(0.05, 0.05, 0.3, 5), MT.amar, [0.6, 0.15, 0.5]); info = { h: 0.95, largo: 1.0 }; break;
    }
    case 'sombrillaCaida': { // sombrilla volteada encima del camino: agáchate
      [-1.2, 1.2].forEach(x => add(g, cil(0.06, 0.06, 2.4, 5), MT.bl, [x, 1.2, 0]));
      const lona = new THREE.Group(); lona.position.set(0, 2.25, -0.2); lona.rotation.z = 0.12; g.add(lona); for (let i = 0; i < 6; i++) add(lona, B(0.48, 0.4, 1.4), i % 2 ? MT.bl : MT.rosa, [-1.2 + i * 0.48, 0, 0]);
      const t = textTex('¡AGÁCHATE!', { w: 512, h: 128, bg: '#ff6fae', fg: '#ffffff', size: 84 }); add(g, new THREE.PlaneGeometry(2.0, 0.42), new THREE.MeshBasicMaterial({ map: t }), [0, 2.25, 0.52]);
      info = { h: 2.4, largo: 1.4, nob: true, alto: true }; break;
    }
    case 'tablas': { // rack de tablas de surf: no se brinca
      add(g, B(2.2, 0.12, 0.6), MT.madera, [0, 0.3, 0]); [-1.0, 1.0].forEach(x => add(g, B(0.12, 2.0, 0.12), MT.madera, [x, 1.0, -0.2]));
      ['#ff6fae', '#36d6c8', '#ffd166', '#ff9a3c'].forEach((c, i) => add(g, B(0.42, 2.3, 0.08), M(c), [-0.72 + i * 0.48, 1.25, 0.05 - i * 0.04], [-0.12, 0, (i - 1.5) * 0.05]));
      info = { h: 2.4, largo: 0.8, nob: true }; break;
    }
    case 'carritoGolf': { // señor en carrito de golf que cruza
      const s2 = new THREE.Group(); g.add(s2); const c = new THREE.Group(); c.rotation.y = Math.PI / 2; s2.add(c);
      add(c, B(1.3, 0.45, 2.2), MT.bl, [0, 0.55, 0]); add(c, B(1.3, 0.08, 1.7), MT.bl, [0, 2.0, -0.1]); [[-0.6, 0.7], [0.6, 0.7], [-0.6, -0.8], [0.6, -0.8]].forEach(([x, z]) => add(c, B(0.06, 1.3, 0.06), MT.gris, [x, 1.35, z]));
      add(c, B(1.2, 0.6, 0.06), MT.vidrio, [0, 1.35, 0.75]); [[-0.62, 0.7], [0.62, 0.7], [-0.62, -0.7], [0.62, -0.7]].forEach(([x, z]) => add(c, cil(0.25, 0.25, 0.2, 8), MT.neg, [x, 0.25, z], [0, 0, Math.PI / 2]));
      const viejo = persona({ camisa: MT.rosa, pantalon: M('#e6e0d2'), piel: MT.pielB, pelo: MT.bl }); viejo.scale.setScalar(0.62); viejo.position.set(-0.3, 0.45, -0.15); c.add(viejo);
      const vx = (Math.random() < 0.5 ? 1 : -1) * 2.0; s2.rotation.y = vx > 0 ? 0 : Math.PI; g.userData.cuerpo = s2; info = { h: 2.1, largo: 1.6, nob: true, vx }; break;
    }
    case 'lanchaSuelta': { // lancha que se soltó del remolque y viene rodando
      add(g, B(2.0, 0.9, 4.6), MT.bl, [0, 1.0, 0]); add(g, B(2.02, 0.25, 4.62), MT.azul, [0, 0.7, 0]); add(g, new THREE.ConeGeometry(1.0, 1.4, 4), MT.bl, [0, 1.0, 2.9], [Math.PI / 2, 0, Math.PI / 4]);
      add(g, B(1.6, 0.5, 0.06), MT.vidrio, [0, 1.75, 0.9], [-0.4, 0, 0]); add(g, B(0.5, 0.9, 0.4), MT.grisO, [0, 1.2, -2.5]);
      [-1, 1].forEach(x => [-1.2, 1.2].forEach(z => add(g, cil(0.32, 0.32, 0.22, 10), MT.neg, [x * 0.95, 0.32, z], [0, 0, Math.PI / 2])));
      info = { h: 2.2, largo: 5.5, nob: true }; break;
    }
    // ===== AMBROSIA =====
    case 'paca': { // paca de paja: se brinca
      add(g, B(1.7, 0.85, 1.0), M('#e2c15a'), [0, 0.43, 0]); [-0.45, 0.45].forEach(x => add(g, B(0.06, 0.87, 1.02), M('#a8863a'), [x, 0.43, 0]));
      for (let i = 0; i < 5; i++) add(g, B(0.04, 0.2, 0.04), M('#f2d77a'), [-0.7 + i * 0.35, 0.9, 0.3], [0.4, 0, 0.3]); info = { h: 0.9, largo: 1.0 }; break;
    }
    case 'pacaTorre': { // torre de pacas: no se brinca
      [[0, 0.43, 0], [0, 1.29, 0], [0, 2.15, 0]].forEach(([x, y, z], i) => { add(g, B(1.7, 0.85, 1.0), M(i % 2 ? '#d9b54e' : '#e2c15a'), [x + (i - 1) * 0.08, y, z]); add(g, B(0.06, 0.87, 1.02), M('#a8863a'), [x - 0.45, y, z]); add(g, B(0.06, 0.87, 1.02), M('#a8863a'), [x + 0.45, y, z]); });
      info = { h: 2.6, largo: 1.0, nob: true }; break;
    }
    case 'espantapajaros': { // espantapájaros con sombrero: no se brinca
      add(g, B(0.12, 2.6, 0.12), MT.maderaO, [0, 1.3, 0]); add(g, B(1.8, 0.1, 0.1), MT.maderaO, [0, 2.0, 0]);
      add(g, B(0.7, 0.8, 0.4), M('#c8553d'), [0, 1.85, 0]); for (let i = 0; i < 4; i++) add(g, B(0.08, 0.08, 0.3), M('#e2c15a'), [-0.85 + i * 0.05, 1.95, 0], [0, 0, 0.8]);
      add(g, esf(0.3, 7, 5), M('#e8d8a8'), [0, 2.55, 0]); add(g, cil(0.6, 0.6, 0.06, 10), M('#c9a24a'), [0, 2.8, 0]); add(g, cil(0.25, 0.3, 0.35, 8), M('#c9a24a'), [0, 2.98, 0]);
      [-0.1, 0.1].forEach(x => add(g, B(0.06, 0.06, 0.04), MT.neg, [x, 2.6, 0.28])); add(g, B(0.2, 0.04, 0.04), MT.neg, [0, 2.45, 0.29]); info = { h: 3.0, largo: 0.6, nob: true }; break;
    }
    case 'cerca': { // cerca de rancho: se brinca
      [-1.0, 0, 1.0].forEach(x => add(g, B(0.14, 1.0, 0.14), MT.madera, [x, 0.5, 0])); [0.4, 0.8].forEach(y => add(g, B(2.2, 0.12, 0.08), MT.madera, [0, y, 0]));
      info = { h: 1.0, largo: 0.4 }; break;
    }
    case 'tractor': { // tractor verde: no se brinca
      const v = M('#3f8f4a'), am = MT.amar; add(g, B(1.4, 1.0, 2.6), v, [0, 1.2, 0.2]); add(g, B(1.3, 1.1, 1.1), v, [0, 2.2, -0.6]); add(g, B(1.25, 0.9, 1.0), MT.vidrio, [0, 2.25, -0.6]); add(g, B(1.5, 0.1, 1.3), v, [0, 2.8, -0.6]);
      add(g, cil(0.08, 0.08, 1.0, 5), MT.neg, [0.4, 2.1, 1.0]); [-0.95, 0.95].forEach(x => { add(g, cil(0.85, 0.85, 0.5, 12), MT.neg, [x, 0.85, -0.7], [0, 0, Math.PI / 2]); add(g, cil(0.4, 0.4, 0.52, 8), am, [x, 0.85, -0.7], [0, 0, Math.PI / 2]); add(g, cil(0.45, 0.45, 0.35, 10), MT.neg, [x * 0.85, 0.45, 1.2], [0, 0, Math.PI / 2]); });
      info = { h: 2.9, largo: 3.4, nob: true }; break;
    }
    case 'gallina': { // gallina que cruza: se brinca
      const s2 = new THREE.Group(); g.add(s2); const bl = MT.bl;
      add(s2, esf(0.35, 7, 5), bl, [0, 0.55, 0], [0, 0, 0], [1.2, 0.95, 0.9]); add(s2, esf(0.2, 6, 5), bl, [0.35, 0.9, 0]); add(s2, new THREE.ConeGeometry(0.07, 0.18, 4), MT.naranja, [0.56, 0.88, 0], [0, 0, -Math.PI / 2]);
      add(s2, B(0.08, 0.16, 0.06), MT.rojo, [0.36, 1.12, 0]); add(s2, B(0.1, 0.12, 0.05), MT.rojo, [0.5, 0.78, 0]); [-0.08, 0.08].forEach(z => add(s2, esf(0.035, 4, 3), MT.neg, [0.48, 0.95, z * 1.4]));
      add(s2, B(0.25, 0.3, 0.1), bl, [-0.42, 0.75, 0], [0, 0, 0.5]);
      const patas = []; [0.1, -0.1].forEach(z => { const pt = new THREE.Group(); pt.position.set(0, 0.3, z); add(pt, B(0.05, 0.3, 0.05), MT.naranja, [0, -0.15, 0]); s2.add(pt); patas.push(pt); });
      const vx = (Math.random() < 0.5 ? 1 : -1) * 2.6; s2.rotation.y = vx > 0 ? 0 : Math.PI; g.userData.cuerpo = s2; g.userData.patas = patas; info = { h: 0.75, largo: 0.7, vx }; break;
    }
    case 'vaca': { // la vaca que suelta el ovni
      const bl = MT.bl, ng = MT.neg; add(g, B(1.0, 0.9, 1.9), bl, [0, 1.15, 0]); for (let i = 0; i < 4; i++) add(g, B(0.42, 0.42, 0.5), ng, [i % 2 ? 0.3 : -0.3, 1.32 + (i > 1 ? -0.3 : 0), -0.6 + i * 0.4]);
      add(g, B(0.6, 0.6, 0.7), bl, [0, 1.45, 1.15]); add(g, B(0.5, 0.3, 0.2), M('#ffb3c8'), [0, 1.25, 1.55]); [-0.32, 0.32].forEach(x => add(g, B(0.08, 0.25, 0.08), MT.amar, [x, 1.85, 1.1]));
      [[-0.35, -0.7], [0.35, -0.7], [-0.35, 0.7], [0.35, 0.7]].forEach(([x, z]) => add(g, B(0.2, 0.7, 0.2), bl, [x, 0.35, z]));
      info = { h: 1.9, largo: 1.9, nob: true }; break;
    }
  }
  g.userData = { tipo, ...info, ...g.userData }; return g;
}

// ---------- PLATAFORMAS (segundo piso) ----------
// Origen en el frente (z=0). La rampa va de z=+R (suelo) a z=0 (arriba). El techo va de z=0 a z=-L.
function _plataforma(estilo, nTramos = 2, conRampa = true) {
  const g = new THREE.Group(); const top = estilo === 'contenedor' ? 2.6 : estilo === 'troncos' ? 2.3 : 3.0; const tramo = estilo === 'contenedor' ? 6.4 : 9; const L = tramo * nTramos; const R = 6;
  for (let i = 0; i < nTramos; i++) {
    const z0 = -i * tramo - tramo / 2;
    if (estilo === 'trailer') {
      const col = pick(['#ffffff', '#ffd166', '#36d6c8', '#ff9a3c']);
      add(g, B(2.3, top - 0.9, tramo - 0.3), M(col), [0, 0.9 + (top - 0.9) / 2, z0]); add(g, B(2.34, 0.12, tramo - 0.2), MT.gris, [0, top, z0]);
      const t = textTex(pick(['CROCO MUDANZAS', 'DATAZO', 'VICE CITY HELADOS', 'LEONIDA FRESH', 'COCO JUGOS']), { w: 1024, h: 160, fg: '#2a0a4a', size: 100 });
      [-1.16, 1.16].forEach(x => add(g, new THREE.PlaneGeometry(tramo * 0.8, 0.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide }), [x, 0.9 + (top - 0.9) / 2, z0], [0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]));
      [[-1.05, 1], [1.05, 1], [-1.05, -1], [1.05, -1]].forEach(([x, k]) => add(g, cil(0.45, 0.45, 0.3, 10), MT.neg, [x, 0.45, z0 + k * (tramo / 2 - 1.2)], [0, 0, Math.PI / 2]));
      add(g, B(2.0, 0.3, tramo - 0.6), MT.grisO, [0, 0.75, z0]);
    } else if (estilo === 'contenedor') {
      const col = pick(['#c8553d', '#2a9d8f', '#e9c46a', '#3a6ea5', '#8e5ea2']);
      add(g, B(2.35, top, tramo - 0.1), M(col), [0, top / 2, z0]); for (let z = -tramo / 2 + 0.3; z < tramo / 2; z += 0.55) add(g, B(2.4, top - 0.2, 0.07), M(new THREE.Color(col).multiplyScalar(0.8)), [0, top / 2, z0 + z]);
    } else if (estilo === 'autobus') { // autobús de la ciudad
      const col = pick(['#ff3ea5', '#1fd1c1', '#ffd166']); add(g, B(2.35, top - 0.5, tramo - 0.3), M(col), [0, 0.5 + (top - 0.5) / 2, z0]); add(g, B(2.38, 0.12, tramo - 0.2), MT.bl, [0, top, z0]);
      [-1.18, 1.18].forEach(x => { for (let k = -tramo / 2 + 1.2; k < tramo / 2 - 0.8; k += 1.5) add(g, B(0.04, 0.8, 1.1), MT.vidrio, [x, top - 0.75, z0 + k]); });
      const t = textTex(pick(['VICE CITY METRO', 'DATAZO TOURS', 'LEONIDA EXPRESS']), { w: 1024, h: 160, fg: '#2a0a4a', size: 100 });
      [-1.19, 1.19].forEach(x => add(g, new THREE.PlaneGeometry(tramo * 0.7, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide }), [x, 1.15, z0], [0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]));
      [[-1.05, 1], [1.05, 1], [-1.05, -1], [1.05, -1]].forEach(([x, k]) => add(g, cil(0.45, 0.45, 0.3, 10), MT.neg, [x, 0.45, z0 + k * (tramo / 2 - 1.3)], [0, 0, Math.PI / 2]));
    } else if (estilo === 'caravana') { // casa rodante del Monte Kalaga
      add(g, B(2.3, top - 0.8, tramo - 0.4), MT.bl, [0, 0.8 + (top - 0.8) / 2, z0]); add(g, B(2.34, 0.4, tramo - 0.38), M('#c8553d'), [0, 1.35, z0]); add(g, B(2.34, 0.12, tramo - 0.3), MT.gris, [0, top, z0]);
      [-1.16, 1.16].forEach(x => { add(g, B(0.05, 0.6, 1.4), MT.vidrio, [x, top - 0.6, z0 - 1.5]); add(g, B(0.05, 0.6, 1.4), MT.vidrio, [x, top - 0.6, z0 + 1.5]); });
      [[-1.05, 1], [1.05, 1], [-1.05, -1], [1.05, -1]].forEach(([x, k]) => add(g, cil(0.42, 0.42, 0.3, 10), MT.neg, [x, 0.42, z0 + k * (tramo / 2 - 1.4)], [0, 0, Math.PI / 2]));
    } else if (estilo === 'remolque') { // remolque con lancha (Port Gellhorn)
      add(g, B(2.2, 0.25, tramo - 0.3), MT.grisO, [0, 0.85, z0]); [[-1.05, 1], [1.05, 1], [-1.05, -1], [1.05, -1]].forEach(([x, k]) => add(g, cil(0.42, 0.42, 0.3, 10), MT.neg, [x, 0.42, z0 + k * (tramo / 2 - 1.4)], [0, 0, Math.PI / 2]));
      const col = pick(['#ffffff', '#36d6c8', '#ff6fae']); add(g, B(2.3, top - 1.0, tramo - 0.6), M(col), [0, 1.0 + (top - 1.0) / 2, z0]); add(g, B(2.32, 0.3, tramo - 0.58), MT.azul, [0, 1.4, z0]);
      add(g, B(2.34, 0.12, tramo - 0.5), MT.madera, [0, top, z0]); add(g, B(1.2, 0.5, 1.2), MT.grisO, [0, 1.6, z0 + tramo / 2 - 0.2]);
    } else if (estilo === 'vagon') { // vagón del tren cañero (Ambrosia)
      add(g, B(2.3, 0.3, tramo - 0.3), MT.grisO, [0, 0.8, z0]); [[-1.05, 1], [1.05, 1], [-1.05, -1], [1.05, -1]].forEach(([x, k]) => add(g, cil(0.4, 0.4, 0.3, 10), MT.neg, [x, 0.4, z0 + k * (tramo / 2 - 1.3)], [0, 0, Math.PI / 2]));
      add(g, B(2.35, top - 1.6, tramo - 0.4), M('#9a5a3a'), [0, 0.95 + (top - 1.6) / 2, z0]); for (let k = -tramo / 2 + 0.6; k < tramo / 2; k += 1.2) [-1.18, 1.18].forEach(x => add(g, B(0.06, top - 1.6, 0.12), MT.maderaO, [x, 0.95 + (top - 1.6) / 2, z0 + k]));
      add(g, B(2.3, 0.65, tramo - 0.5), M('#c9b25a'), [0, top - 0.3, z0]); for (let i = 0; i < 6; i++) add(g, B(0.08, 0.08, tramo - 0.8), M('#7fa63a'), [-0.9 + i * 0.36, top + 0.04, z0]);
    } else { // tráiler de troncos (pantano)
      add(g, B(2.3, 0.3, tramo - 0.3), MT.grisO, [0, 1.0, z0]); [[-1.05, 1], [1.05, 1], [-1.05, -1], [1.05, -1]].forEach(([x, k]) => add(g, cil(0.45, 0.45, 0.3, 10), MT.neg, [x, 0.45, z0 + k * (tramo / 2 - 1.2)], [0, 0, Math.PI / 2]));
      for (let k = 0; k < 3; k++) add(g, cil(0.38, 0.38, tramo - 0.4, 8), MT.maderaO, [-0.75 + k * 0.75, 1.55, z0], [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 2; k++) add(g, cil(0.38, 0.38, tramo - 0.4, 8), MT.madera, [-0.37 + k * 0.75, 2.0, z0], [Math.PI / 2, 0, 0]);
      add(g, B(2.3, 0.08, tramo - 0.3), M('#6b4424', { transparent: true, opacity: 0 }), [0, top, z0]);
    }
  }
  if (conRampa) { // rampa de metal amarilla con flechas
    const len = Math.hypot(R, top); const ang = Math.atan2(top, R);
    const r = add(g, B(2.2, 0.16, len), MT.amar, [0, top / 2, R / 2], [ang, 0, 0]);
    for (let i = 0; i < 4; i++) add(r, B(1.4, 0.02, 0.22), MT.neg, [0, 0.09, -len / 2 + 0.6 + i * (len - 1) / 3]);
    add(g, B(2.2, top, 0.12), MT.grisO, [0, top / 2, 0.1]).scale.set(1, 1, 1);
  }
  g.userData = { tipo: 'plat', top, L, R: conRampa ? R : 0 }; return g;
}

// ---------- POWER-UPS ----------
export const POWERS = {
  iman: { nombre: 'IMÁN', aviso: 'LENTES DE ORO', col: '#ffd166', dur: 10 },
  tenis: { nombre: 'SÚPER SALTO', aviso: 'SÚPER SALTO', col: '#1fd1c1', dur: 10 },
  cohete: { nombre: 'COHETE', aviso: 'MOCHILA COHETE', col: '#ff9a3c', dur: 6.5 },
  x2: { nombre: 'x2 BILLETES', aviso: 'BILLETES x2', col: '#4fd17a', dur: 12 },
  chaleco: { nombre: 'CHALECO', aviso: 'CHALECO', col: '#6aa8ff', dur: 20 },
  cebolla: { nombre: 'VIDA', aviso: '+1 VIDA', col: '#f6f2e6', dur: 0 },
};
function _powerUp(tipo) {
  const g = new THREE.Group(); const brillo = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.35, flatShading: true });
  if (tipo === 'tenis') {
    [-0.3, 0.3].forEach(x => { add(g, B(0.42, 0.3, 0.8), brillo('#1fd1c1'), [x, 0, 0]); add(g, B(0.46, 0.12, 0.86), MT.bl, [x, -0.18, 0.02]); add(g, B(0.3, 0.06, 0.4), brillo('#ff3ea5'), [x, 0.17, 0.1]); });
    add(g, B(0.08, 0.5, 0.08), brillo('#ffd166'), [0.55, 0.2, -0.3], [0, 0, -0.6]); add(g, B(0.08, 0.5, 0.08), brillo('#ffd166'), [-0.55, 0.2, -0.3], [0, 0, 0.6]);
  } else if (tipo === 'cohete') {
    [-0.28, 0.28].forEach(x => { add(g, cil(0.22, 0.22, 0.9, 10), brillo('#d7dde8'), [x, 0, 0]); add(g, new THREE.ConeGeometry(0.22, 0.35, 10), brillo('#ff3ea5'), [x, 0.62, 0]); add(g, new THREE.ConeGeometry(0.16, 0.4, 8), MT.fuegoA, [x, -0.65, 0], [Math.PI, 0, 0]); });
    add(g, B(0.4, 0.6, 0.3), brillo('#ff9a3c'), [0, 0.05, -0.1]);
  } else if (tipo === 'x2') {
    add(g, B(1.1, 0.75, 0.3), brillo('#6b4424'), [0, 0, 0]); add(g, B(0.4, 0.12, 0.1), MT.neg, [0, 0.45, 0]);
    const t = textTex('x2', { w: 256, h: 128, fg: '#4fd17a', size: 110, stroke: '#1f3a1f' }); add(g, new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: t, transparent: true }), [0, 0, 0.16]);
  } else if (tipo === 'chaleco') {
    add(g, B(0.9, 1.0, 0.35), brillo('#3a5fa8'), [0, 0, 0]); add(g, B(0.25, 0.3, 0.36), brillo('#3a5fa8'), [-0.32, 0.6, 0]); add(g, B(0.25, 0.3, 0.36), brillo('#3a5fa8'), [0.32, 0.6, 0]);
    const t = textTex('ANTIBALAS', { w: 512, h: 96, fg: '#fff', size: 64 }); add(g, new THREE.PlaneGeometry(0.8, 0.16), new THREE.MeshBasicMaterial({ map: t, transparent: true }), [0, 0.05, 0.18]);
  } else if (tipo === 'cebolla') {
    // cebolla cambray como la que avienta Croco en los videos: bulbo blanco, 3 rabos verdes y raicitas
    add(g, esf(0.42, 12, 9), M('#F6F2E6', { emissive: '#ffffff', emissiveIntensity: 0.15, flatShading: true }), [0, 0, 0], [0, 0, 0], [1, 0.9, 1]);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.12; add(g, cil(0.07, 0.11, 1.6, 6), M(i === 1 ? '#4FB83A' : '#3E9A2E', { flatShading: true }), [x * 0.6, 1.1, (i - 1) * 0.05], [0, 0, -x * 1.6]); }
    for (let i = -1; i <= 1; i++) add(g, cil(0.012, 0.012, 0.15, 3), M('#E9D8B0'), [i * 0.06, -0.42, 0], [0, 0, i * 0.4]);
    g.children.forEach(c => { c.position.multiplyScalar(0.75); c.position.y -= 0.25; c.scale.multiplyScalar(0.75); });
  }
  const h = halo(POWERS[tipo]?.col || '#fff4b0', 0.8); g.add(h); g.scale.setScalar(1.15); g.userData = { tipo: 'power', power: tipo, halo: h }; return g;
}
// mochila cohete que se pone Croco (se pega a su espalda)
function _mochilaCohete() {
  const g = new THREE.Group(); const met = M('#d7dde8', { metalness: 0.6, roughness: 0.3 });
  add(g, B(0.95, 1.0, 0.35), MT.naranja, [0, 0.05, -0.12]); add(g, B(0.7, 0.3, 0.37), MT.neg, [0, 0.25, -0.12]); add(g, B(0.5, 0.12, 0.38), E('#1fd1c1', 1.8), [0, 0.25, -0.12]);
  [-0.42, 0.42].forEach(x => { add(g, cil(0.25, 0.25, 1.15, 12), met, [x, 0, 0]); add(g, new THREE.ConeGeometry(0.25, 0.42, 12), MT.rosa, [x, 0.78, 0]); add(g, cil(0.27, 0.2, 0.2, 12), MT.grisO, [x, -0.66, 0]);
    add(g, B(0.06, 0.45, 0.35), MT.rosa, [x + Math.sign(x) * 0.28, -0.4, 0], [0, 0, Math.sign(x) * 0.3]); add(g, cil(0.26, 0.26, 0.06, 12), E('#ff3ea5', 1.5), [x, 0.3, 0]); });
  [-0.3, 0.3].forEach(x => add(g, B(0.1, 1.1, 0.08), MT.neg, [x, 0.1, -0.32]));
  const llamas = []; [-0.42, 0.42].forEach(x => { const f = add(g, new THREE.ConeGeometry(0.24, 1.3, 8), MT.fuego, [x, -1.4, 0], [Math.PI, 0, 0]); const f2 = add(g, new THREE.ConeGeometry(0.13, 0.8, 8), MT.fuegoA, [x, -1.15, 0], [Math.PI, 0, 0]); llamas.push(f, f2); });
  g.userData.llamas = llamas; return g;
}
export function escudo() { // burbuja azul del chaleco
  const m = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 12), new THREE.MeshBasicMaterial({ color: '#6aa8ff', transparent: true, opacity: 0.18, depthWrite: false }));
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.04, 6, 32), new THREE.MeshBasicMaterial({ color: '#bfe0ff', transparent: true, opacity: 0.7 })); r.rotation.x = Math.PI / 2; m.add(r); return m;
}

// ---------- MARCADOR DE PELIGRO EN EL CARRIL ----------
export function marcaPeligro() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#ff2d55', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
  const s = new THREE.Shape(); s.moveTo(0, 1.2); s.lineTo(0.9, -0.2); s.lineTo(0.35, -0.2); s.lineTo(0.35, -1.2); s.lineTo(-0.35, -1.2); s.lineTo(-0.35, -0.2); s.lineTo(-0.9, -0.2); s.lineTo(0, 1.2);
  const f = new THREE.Mesh(new THREE.ShapeGeometry(s), m); f.rotation.x = -Math.PI / 2; f.rotation.z = Math.PI; f.position.y = 0.06; g.add(f); g.userData = { tipo: 'marca' }; return g;
}
export function sombraCaida() {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.2, 1.5, 24), new THREE.MeshBasicMaterial({ color: '#ff2d55', transparent: true, opacity: 0.6, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.06; return m;
}

// ---------- VIDA DE FONDO ----------
function _avioneta(texto = 'CROCO CORRE • DATAZO') {
  const g = new THREE.Group(); const av = new THREE.Group(); g.add(av);
  add(av, B(3.2, 0.7, 0.7), MT.bl, [0, 0, 0]); add(av, B(0.5, 0.06, 5), MT.rojo, [0.3, 0.3, 0]); add(av, B(0.4, 0.8, 0.06), MT.rojo, [-1.5, 0.4, 0]); add(av, B(0.4, 0.06, 1.6), MT.rojo, [-1.5, 0.05, 0]);
  const helice = add(av, B(0.06, 1.4, 0.12), MT.neg, [1.65, 0, 0]); g.userData.helice = helice;
  const t = textTex(texto, { w: 1024, h: 128, bg: '#fff4e6', fg: '#ff3ea5', size: 90 });
  add(g, new THREE.PlaneGeometry(11, 1.4), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), [-8.5, -0.3, 0]); add(g, B(1.4, 0.02, 0.02), MT.neg, [-2.4, 0, 0]);
  return g;
}
function _helicoptero(policia = true) {
  const g = new THREE.Group(); const c = policia ? MT.azulO : MT.rosa;
  add(g, esf(1.1, 10, 8), c, [0, 0, 0], [0, 0, 0], [1, 0.85, 1.4]); add(g, esf(0.8, 8, 6), MT.vidrio, [0, 0.1, 0.8], [0, 0, 0], [1, 0.8, 0.9]);
  add(g, B(0.3, 0.3, 3.2), c, [0, 0.2, -2.4]); add(g, B(0.06, 0.8, 0.5), c, [0.15, 0.5, -3.9]);
  [-0.7, 0.7].forEach(x => add(g, B(0.08, 0.08, 2.2), MT.neg, [x, -1.0, 0]));
  const rotor = new THREE.Group(); rotor.position.y = 1.0; add(rotor, B(7, 0.05, 0.3), MT.neg); add(rotor, B(0.3, 0.05, 7), MT.neg); g.add(rotor); g.userData.rotor = rotor;
  if (policia) { const l = add(g, new THREE.ConeGeometry(2.5, 9, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff7c2', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), [0, -5.2, 0.5]); g.userData.luz = l; }
  return g;
}
function _patrullaLateral() { // patrulla en persecución por la orilla
  const g = new THREE.Group(); const bl = MT.bl;
  add(g, B(2.0, 0.7, 4.2), bl, [0, 0.65, 0]); add(g, B(2.02, 0.32, 4.22), MT.azulO, [0, 0.55, 0]); add(g, B(1.7, 0.6, 2.1), bl, [0, 1.3, 0.1]); add(g, B(1.72, 0.45, 2.0), MT.vidrio, [0, 1.3, 0.1]);
  const r = add(g, B(0.55, 0.18, 0.3), E('#ff3030', 2.5), [-0.32, 1.7, 0.1]); const a = add(g, B(0.55, 0.18, 0.3), E('#2f6bff', 2.5), [0.32, 1.7, 0.1]);
  [[-1, -1.3], [1, -1.3], [-1, 1.3], [1, 1.3]].forEach(([x, z]) => add(g, cil(0.38, 0.38, 0.3, 10), MT.neg, [x * 0.95, 0.38, z], [0, 0, Math.PI / 2]));
  g.userData = { luzR: r, luzA: a }; return g;
}
function _carroDeportivo() { // el que huye de la policía
  const g = new THREE.Group(); const c = M(pick(['#ff3ea5', '#ffd166', '#1fd1c1', '#ff4d4d']), { metalness: 0.3, roughness: 0.4 });
  add(g, B(2.0, 0.55, 4.4), c, [0, 0.55, 0]); add(g, B(1.6, 0.45, 1.8), MT.vidrio, [0, 1.0, -0.2]); add(g, B(1.9, 0.08, 0.5), c, [0, 1.0, -2.0]);
  [[-1, -1.4], [1, -1.4], [-1, 1.4], [1, 1.4]].forEach(([x, z]) => add(g, cil(0.36, 0.36, 0.3, 10), MT.neg, [x * 0.95, 0.36, z], [0, 0, Math.PI / 2])); return g;
}
function _motoFondo() { const o = obstaculo2('moto'); o.userData = {}; return o; }
function _lancha() {
  const g = new THREE.Group(); add(g, B(1.8, 0.6, 5), MT.bl, [0, 0.3, 0]); add(g, new THREE.ConeGeometry(0.9, 1.6, 4), MT.bl, [0, 0.3, 3.2], [Math.PI / 2, Math.PI / 4, 0], [1, 1, 0.45]);
  add(g, B(1.4, 0.6, 1.2), MT.turq, [0, 0.9, 0.3]); add(g, B(1.5, 0.12, 5), MT.rosa, [0, 0.5, 0]);
  const est = add(g, B(1.6, 0.1, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }), [0, 0.02, -5]); g.userData.estela = est; return g;
}
export function ave(col = '#ffffff') { // gaviota o pelícano volando
  const g = new THREE.Group(); const m = M(col); add(g, B(0.3, 0.25, 0.9), m);
  const ai = new THREE.Group(), ad = new THREE.Group(); add(ai, B(1.4, 0.05, 0.45), m, [-0.7, 0, 0]); add(ad, B(1.4, 0.05, 0.45), m, [0.7, 0, 0]); g.add(ai, ad); g.userData.alas = [ai, ad]; return g;
}
export function explosion() {
  const g = new THREE.Group(); const bola = add(g, esf(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.95 }));
  const humo = add(g, esf(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#3a3240', transparent: true, opacity: 0.0 }));
  g.userData = { bola, humo }; return g; // sin luz propia: una luz nueva en la escena hace que se recompilen los materiales (micro lagazo)
}
export function peces(n = 9) {
  const g = new THREE.Group(); const cols = ['#ffd166', '#ff9a3c', '#1fd1c1', '#ff6fae']; const c = pick(cols);
  for (let i = 0; i < n; i++) { const f = new THREE.Group(); add(f, esf(0.25, 6, 4), M(c), [0, 0, 0], [0, 0, 0], [1.6, 1, 0.6]); add(f, new THREE.ConeGeometry(0.2, 0.3, 3), M(c), [-0.45, 0, 0], [0, 0, Math.PI / 2]); f.position.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 3); g.add(f); }
  return g;
}
function _tortuga() {
  const g = new THREE.Group(); add(g, esf(0.9, 8, 6), M('#5b8a3a'), [0, 0, 0], [0, 0, 0], [1.2, 0.45, 1]); add(g, esf(0.3, 6, 5), M('#9bc27a'), [1.2, 0, 0]);
  const al = []; [[0.5, 0.8], [0.5, -0.8], [-0.6, 0.7], [-0.6, -0.7]].forEach(([x, z]) => al.push(add(g, B(0.7, 0.08, 0.3), M('#9bc27a'), [x, 0, z]))); g.userData.aletas = al; return g;
}

// ---------- utilería de fondo nueva ----------
function _grua() { // grúa de puerto que se mueve
  const g = new THREE.Group(); const am = MT.amar;
  [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([x, z]) => add(g, B(0.4, 12, 0.4), am, [x, 6, z]));
  for (let y = 2; y < 12; y += 2.5) add(g, B(3.4, 0.25, 0.25), am, [0, y, 1.5]);
  add(g, B(3.6, 1.2, 3.6), am, [0, 12.4, 0]); add(g, B(1.6, 1.4, 1.6), MT.bl, [0, 13.6, 0]);
  const brazo = new THREE.Group(); brazo.position.y = 13.2; add(brazo, B(1, 0.8, 16), am, [0, 0, 6]); add(brazo, B(0.5, 0.5, 5), MT.grisO, [0, 0, -4]); g.add(brazo);
  const cable = add(brazo, B(0.06, 6, 0.06), MT.neg, [0, -3, 11]); const caja = add(brazo, B(2.2, 2.2, 5), M(pick(['#c8553d', '#2a9d8f', '#3a6ea5'])), [0, -7, 11]);
  g.userData = { brazo, caja }; return g;
}
function _barBikers() {
  const g = new THREE.Group(); add(g, B(7, 3.2, 5), M('#5a4632'), [0, 1.6, 0]); add(g, B(7.6, 0.4, 5.6), MT.neg, [0, 3.4, 0]);
  const t = textTex('LOS MATONES', { w: 1024, h: 192, fg: '#ff3ea5', size: 130, font: 'Pricedown', stroke: '#2a0a4a' });
  add(g, new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false }), [0, 4.3, 2.6]);
  for (let i = 0; i < 3; i++) { const m = obstaculo2('moto'); m.scale.setScalar(0.9); m.position.set(-2.4 + i * 2.2, 0, 3.6); m.rotation.y = 0.4; g.add(m); }
  return g;
}
function _coral() {
  const g = new THREE.Group(); const cols = ['#ff6fae', '#ff9a3c', '#b892ff', '#ffd166', '#1fd1c1'];
  for (let i = 0; i < 5; i++) { const c = M(pick(cols)); const h = 0.8 + Math.random() * 2; add(g, cil(0.12, 0.22, h, 5), c, [(Math.random() - 0.5) * 2, h / 2, (Math.random() - 0.5) * 2], [(Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5]); add(g, esf(0.3, 6, 4), c, [(Math.random() - 0.5) * 2, 0.3, (Math.random() - 0.5) * 2]); }
  return g;
}
function _algas() {
  const g = new THREE.Group(); const m = M('#2f9e5a'); const tiras = [];
  for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set((Math.random() - 0.5) * 2, 0, (Math.random() - 0.5) * 2); for (let k = 0; k < 6; k++) add(t, B(0.18, 0.7, 0.06), m, [0, 0.35 + k * 0.65, 0]); g.add(t); tiras.push(t); }
  g.userData.tiras = tiras; return g;
}
function _barcoHundido() {
  const g = new THREE.Group(); const md = M('#5a3e2b', { roughness: 1 });
  add(g, B(4, 3, 16), md, [0, 1.2, 0], [0, 0, 0.25]); add(g, cil(0.2, 0.25, 9, 6), md, [0.3, 6, 1], [0.1, 0, 0.35]); add(g, B(3.2, 2.2, 0.1), M('#efe6c8', { transparent: true, opacity: 0.6 }), [1.2, 6.5, 1], [0, 0.2, 0.35]);
  return g;
}
function _cofre() { const g = new THREE.Group(); add(g, B(1.2, 0.7, 0.8), MT.madera, [0, 0.35, 0]); add(g, B(1.22, 0.35, 0.82), MT.madera, [0, 0.85, -0.2], [-0.6, 0, 0]); add(g, B(1.0, 0.25, 0.6), E('#ffd166', 1.2), [0, 0.75, 0]); return g; }

// ---------- EL PUENTE QUE SE ABRE ----------
export const HUECO = 12;
function _puenteLevadizo() {
  const g = new THREE.Group(); const conc = M('#b8b2a6'), acero = M('#d94f3d');
  // agua del río que se ve en el hueco
  add(g, new THREE.PlaneGeometry(9.2, HUECO), new THREE.MeshStandardMaterial({ color: '#1d6f8a', roughness: 0.3, metalness: 0.1 }), [0, 0.03, -HUECO / 2], [-Math.PI / 2, 0, 0]);
  // las dos hojas del puente
  const hoja = (z, dir) => { const p = new THREE.Group(); p.position.set(0, 0.05, z); const tablero = add(p, B(8.6, 0.35, HUECO / 2), M('#4a4752'), [0, 0, dir * HUECO / 4]);
    for (let i = 0; i < 6; i++) add(tablero, B(0.4, 0.02, 0.9), MT.amar, [-2.9 + (i % 2) * 5.8, 0.19, -HUECO / 4 + 0.6 + Math.floor(i / 2) * 2]); [-4.2, 4.2].forEach(x => add(p, B(0.2, 1.0, HUECO / 2), acero, [x, 0.6, dir * HUECO / 4])); g.add(p); return p; };
  const h1 = hoja(0, -1), h2 = hoja(-HUECO, 1);
  // torres a los lados con letrero
  [-1, 1].forEach(s => { [0.6, -HUECO - 0.6].forEach(z => { add(g, B(1.4, 11, 1.4), conc, [s * 5.6, 5.5, z]); add(g, B(1.6, 1.4, 1.6), acero, [s * 5.6, 11.4, z]); add(g, esf(0.3, 6, 4), MT.luzR, [s * 5.6, 12.4, z]); }); });
  const t = textTex('¡PUENTE LEVADIZO!', { w: 1024, h: 160, bg: '#2a0a4a', fg: '#ffd166', size: 110, font: 'Pricedown' });
  add(g, new THREE.PlaneGeometry(10, 1.5), new THREE.MeshBasicMaterial({ map: t }), [0, 12, -HUECO - 0.6]); add(g, B(12.6, 0.5, 0.5), acero, [0, 11, -HUECO - 0.6]);
  // barreras de "alto" que bajan
  g.userData = { tipo: 'puente', h1, h2, abre: 0 }; return g;
}

// ---------- EL PERRO EN MOTO ACUÁTICA ----------
function _perroMoto() {
  const g = new THREE.Group(); const casco = M('#ff3ea5', { roughness: 0.4 }), casco2 = M('#1fd1c1');
  add(g, B(1.5, 0.6, 3.4), casco, [0, 0.3, 0]); add(g, new THREE.ConeGeometry(0.75, 1.3, 4), casco, [0, 0.3, 2.3], [Math.PI / 2, Math.PI / 4, 0], [1, 1, 0.45]); add(g, B(1.52, 0.18, 3.4), casco2, [0, 0.05, 0]);
  add(g, B(0.7, 0.35, 1.9), MT.neg, [0, 0.75, -0.3]); add(g, B(0.4, 0.7, 0.3), casco2, [0, 0.9, 0.9], [-0.4, 0, 0]); add(g, B(1.2, 0.08, 0.08), MT.cromo, [0, 1.25, 0.95]);
  // perro café con orejas caídas
  const p = new THREE.Group(); p.position.set(0, 0.95, 0.2); g.add(p); const cafe = M('#a8743f'), cafeO = M('#6b4424');
  add(p, B(0.7, 0.75, 0.9), cafe, [0, 0.4, 0]); add(p, B(0.5, 0.25, 0.55), M('#f0d6b0'), [0, 0.25, 0.22]);
  const cab = new THREE.Group(); cab.position.set(0, 1.0, 0.25); p.add(cab); add(cab, B(0.55, 0.5, 0.55), cafe); add(cab, B(0.32, 0.26, 0.4), M('#f0d6b0'), [0, -0.08, 0.38]); add(cab, B(0.12, 0.1, 0.08), MT.neg, [0, 0, 0.6]);
  [-0.15, 0.15].forEach(x => add(cab, esf(0.06, 5, 4), MT.neg, [x, 0.1, 0.28])); const or = []; [-0.32, 0.32].forEach(x => or.push(add(cab, B(0.12, 0.45, 0.22), cafeO, [x, -0.05, 0], [0, 0, x > 0 ? -0.2 : 0.2])));
  add(cab, B(0.6, 0.12, 0.12), MT.rojo, [0, 0.27, -0.05]); // paliacate
  [-0.38, 0.38].forEach(x => add(p, B(0.16, 0.5, 0.16), cafe, [x, 0.55, 0.45], [-1.2, 0, 0]));
  const cola = add(p, B(0.1, 0.1, 0.5), cafe, [0, 0.6, -0.55], [0.6, 0, 0]);
  const est = add(g, B(1.4, 0.06, 5), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.65 }), [0, 0.02, -4.2]);
  g.userData = { cab, or, cola, estela: est }; return g;
}

// ---------- AGUA: rayos de luz, burbujas, superficie ----------
export function efectosAgua(scene) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const sup = add(g, new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#7fe6ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, fog: false }), [0, 11, -100], [Math.PI / 2, 0, 0]);
  const rayos = []; const rm = new THREE.MeshBasicMaterial({ color: '#cffaff', transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let i = 0; i < 10; i++) { const r = add(g, new THREE.PlaneGeometry(2 + Math.random() * 3, 26), rm, [(Math.random() - 0.5) * 40, 5, -10 - Math.random() * 90], [0, 0, 0.35]); rayos.push(r); }
  const n = 140; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 30; pos[i * 3 + 1] = Math.random() * 10; pos[i * 3 + 2] = -Math.random() * 90 + 10; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const burb = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#e6fbff', size: 0.16, transparent: true, opacity: 0.8, depthWrite: false })); burb.frustumCulled = false; g.add(burb);
  return {
    g, update(dt, avance, t) {
      for (let i = 0; i < n; i++) { pos[i * 3 + 1] += dt * (0.8 + (i % 5) * 0.2); pos[i * 3 + 2] += avance; if (pos[i * 3 + 1] > 10.5) pos[i * 3 + 1] = 0; if (pos[i * 3 + 2] > 12) pos[i * 3 + 2] -= 100; }
      geo.attributes.position.needsUpdate = true; rayos.forEach((r, i) => { r.position.z += avance * 0.5; if (r.position.z > 10) r.position.z -= 100; r.material.opacity = 0.07 + Math.sin(t * 0.8 + i) * 0.03; });
      sup.material.opacity = 0.3 + Math.sin(t) * 0.05;
    },
  };
}

// polvo/chispas al deslizarse panza al suelo
export function polvo(scene) {
  const n = 60; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3).fill(-999); const vel = new Float32Array(n * 3); const vida = new Float32Array(n);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff4e6', size: 0.2, transparent: true, opacity: 0.8, depthWrite: false })); pts.frustumCulled = false; scene.add(pts); let k = 0;
  return {
    pts, emitir(x, y, z, col) { if (col) pts.material.color.set(col); for (let j = 0; j < 3; j++) { const i = k++ % n; pos.set([x + (Math.random() - 0.5) * 0.8, y + 0.1, z + 0.6], i * 3); vel.set([(Math.random() - 0.5) * 3, 1 + Math.random() * 2, 3 + Math.random() * 4], i * 3); vida[i] = 0.5; } },
    update(dt) { for (let i = 0; i < n; i++) { if (vida[i] <= 0) continue; vida[i] -= dt; vel[i * 3 + 1] -= 6 * dt; for (let a = 0; a < 3; a++) pos[i * 3 + a] += vel[i * 3 + a] * dt; if (vida[i] <= 0) pos[i * 3 + 1] = -999; } geo.attributes.position.needsUpdate = true; },
  };
}

// versiones optimizadas (piezas fijas juntas en pocas mallas)
export const obstaculo2 = (...a) => hornear(_obstaculo2(...a));
export const plataforma = (...a) => hornear(_plataforma(...a));
export const powerUp = (...a) => hornear(_powerUp(...a));
export const mochilaCohete = (...a) => hornear(_mochilaCohete(...a));
export const avioneta = (...a) => hornear(_avioneta(...a));
export const helicoptero = (...a) => hornear(_helicoptero(...a));
export const patrullaLateral = (...a) => hornear(_patrullaLateral(...a));
export const carroDeportivo = (...a) => hornear(_carroDeportivo(...a));
export const motoFondo = (...a) => hornear(_motoFondo(...a));
export const lancha = (...a) => hornear(_lancha(...a));
export const tortuga = (...a) => hornear(_tortuga(...a));
export const grua = (...a) => hornear(_grua(...a));
export const barBikers = (...a) => hornear(_barBikers(...a));
export const coral = (...a) => hornear(_coral(...a));
export const algas = (...a) => hornear(_algas(...a));
export const barcoHundido = (...a) => hornear(_barcoHundido(...a));
export const cofre = (...a) => hornear(_cofre(...a));
export const puenteLevadizo = (...a) => hornear(_puenteLevadizo(...a));
export const perroMoto = (...a) => hornear(_perroMoto(...a));

// ---------- OVNI del Monte Kalaga ----------
function _ovni() {
  const g = new THREE.Group(); const metal = M('#c9cfd8', { metalness: 0.6, roughness: 0.3 });
  add(g, cil(3.2, 3.6, 0.5, 18), metal, [0, 0, 0]); add(g, cil(3.6, 2.2, 0.45, 18), M('#9aa3ad', { metalness: 0.6, roughness: 0.35 }), [0, -0.45, 0]);
  add(g, esf(1.5, 14, 8), M('#7df9c4', { emissive: '#3fdc9a', emissiveIntensity: 0.6, roughness: 0.2 }), [0, 0.45, 0], [0, 0, 0], [1, 0.7, 1]);
  const luces = new THREE.Group(); g.add(luces); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(luces, esf(0.2, 6, 4), i % 2 ? MT.fuegoA : E('#7df9c4', 2.4), [Math.cos(a) * 3.4, 0, Math.sin(a) * 3.4]); }
  const rayo = add(g, new THREE.ConeGeometry(2.4, 12, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#9dffd6', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, fog: false }), [0, -6.5, 0]);
  g.userData.luces = luces; g.userData.rayo = rayo; return g;
}
export const ovni = (...a) => hornear(_ovni(...a));
