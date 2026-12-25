// JEFES (Daniel, 23 dic): cangrejo gigante, Bigfoot, alien en ovni y pulpo gigante (agua).
// Aquí van los modelos, los ataques y la parte de pantalla (barra de vida + tarjeta tutorial).
// La lógica de la pelea vive en juego.js (pasoJefe).
import * as THREE from 'three';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.75, ...o });
const E = (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, flatShading: true });
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cil = (r1, r2, h, n = 8) => new THREE.CylinderGeometry(r1, r2, h, n);
const esf = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);
const add = (g, geo, m, p = [0, 0, 0], r = [0, 0, 0], s) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); if (s) o.scale.set(...s); g.add(o); return o; };
const grupo = (padre, p = [0, 0, 0], r = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); padre.add(g); return g; };
const NEG = M('#151320'), BL = M('#fffaf0');
const ojo = (g, p, r = 0.22) => { add(g, esf(r * 1.25, 10, 8), BL, p); add(g, esf(r, 10, 8), NEG, [p[0], p[1], p[2] + r * 0.55]); }; // los jefes miran hacia +z (hacia Croco)

// ---------- CANGREJO GIGANTE (espécimen 36) ----------
export function cangrejoJefe() {
  const g = new THREE.Group(); const cuerpo = grupo(g, [0, 1.7, 0]);
  const rojo = M('#e2542b'), rojoO = M('#b33a1c'), crema = M('#f6d7b0');
  add(cuerpo, esf(2.1, 14, 9), rojo, [0, 0, 0], [0, 0, 0], [1.25, 0.55, 1]);
  add(cuerpo, esf(1.6, 12, 7), rojoO, [0, 0.35, -0.2], [0, 0, 0], [1.25, 0.45, 0.9]);
  add(cuerpo, esf(1.9, 12, 7), crema, [0, -0.35, 0.1], [0, 0, 0], [1.2, 0.35, 0.95]);
  for (let i = 0; i < 7; i++) add(cuerpo, new THREE.ConeGeometry(0.16, 0.45, 5), M('#ffb07a'), [-1.8 + i * 0.6, 0.85 - Math.abs(i - 3) * 0.08, -0.2], [-0.3, 0, 0]); // picos del caparazón
  const tag = add(cuerpo, B(1.3, 0.34, 0.06), M('#ffd166', { emissive: '#ff9a3c', emissiveIntensity: 0.4 }), [0, 0.15, 1.95], [-0.2, 0, 0]); // placa "36"
  add(cuerpo, B(0.22, 0.2, 0.07), NEG, [-0.22, 0.15, 1.99], [-0.2, 0, 0]); add(cuerpo, B(0.22, 0.2, 0.07), NEG, [0.22, 0.15, 1.99], [-0.2, 0, 0]); void tag;
  // ojos en palitos
  const ojos = [];
  [-0.7, 0.7].forEach(x => { const p = grupo(cuerpo, [x, 0.6, 1.2]); add(p, cil(0.1, 0.12, 0.9, 6), rojo, [0, 0.45, 0]); ojo(p, [0, 1.0, 0.05], 0.24); ojos.push(p); });
  add(cuerpo, B(0.9, 0.12, 0.1), NEG, [0, -0.1, 2.0]); // boca
  // patas (3 por lado)
  const patas = [];
  for (const lado of [-1, 1]) for (let i = 0; i < 3; i++) {
    const p = grupo(g, [lado * 2.1, 1.6, 0.6 - i * 0.75], [0, 0, 0]);
    add(p, B(1.5, 0.28, 0.28), rojo, [lado * 0.7, 0.25, 0], [0, 0, lado * 0.45]);
    add(p, B(0.26, 1.6, 0.26), rojoO, [lado * 1.45, -0.55, 0], [0, 0, -lado * 0.2]);
    patas.push(p);
  }
  // tenazas
  const tenaza = (lado) => {
    const brazo = grupo(g, [lado * 2.0, 1.9, 1.2], [0, 0, 0]);
    add(brazo, B(0.5, 0.5, 1.8), rojo, [0, 0, 0.8]);
    const pinza = grupo(brazo, [0, 0.1, 2.0]);
    add(pinza, esf(0.75, 10, 7), rojo, [0, 0, 0.3], [0, 0, 0], [1, 0.8, 1.2]);
    const arriba = grupo(pinza, [0, 0.25, 0.8]); add(arriba, B(0.55, 0.32, 1.3), rojoO, [0, 0, 0.6]); add(arriba, new THREE.ConeGeometry(0.2, 0.5, 5), M('#ffb07a'), [0, 0, 1.35], [Math.PI / 2, 0, 0]);
    const abajo = grupo(pinza, [0, -0.25, 0.8]); add(abajo, B(0.5, 0.28, 1.1), rojo, [0, 0, 0.5]);
    return { brazo, pinza, arriba, abajo };
  };
  const tL = tenaza(-1), tR = tenaza(1);
  // "aquí pégale": aro amarillo que brilla en el caparazón cuando se atora
  const blanco = add(g, new THREE.RingGeometry(0.9, 1.25, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 2.75, 0], [-Math.PI / 2, 0, 0]);
  blanco.visible = false;
  g.userData = { jefe: 'cangrejo', cuerpo, patas, tL, tR, ojos, blanco, top: 2.6 };
  return g;
}

// ---------- BIGFOOT ----------
export function bigfootJefe() {
  const g = new THREE.Group(); const pelo = M('#6b4528'), peloO = M('#4a2e1a'), cara = M('#b98a64');
  const pierna = (x) => { const p = grupo(g, [x, 1.7, 0]); add(p, B(0.8, 1.8, 0.85), pelo, [0, -0.85, 0]); add(p, B(0.95, 0.35, 1.3), peloO, [0, -1.6, 0.2]); return p; };
  const pL = pierna(-0.6), pR = pierna(0.6);
  const torso = grupo(g, [0, 1.7, 0]);
  add(torso, B(2.4, 2.4, 1.4), pelo, [0, 1.25, 0]); add(torso, B(1.7, 1.4, 0.2), M('#8a6040'), [0, 1.3, 0.72]); // pecho
  for (let i = 0; i < 8; i++) add(torso, new THREE.ConeGeometry(0.2, 0.55, 4), peloO, [-1.2 + (i % 4) * 0.8, 0.2 + Math.floor(i / 4) * 2.3, 0.55], [Math.PI, 0, 0]); // greñas
  const cabeza = grupo(torso, [0, 2.85, 0.1]);
  add(cabeza, B(1.3, 1.25, 1.2), pelo, [0, 0.4, 0]); add(cabeza, B(1.05, 0.85, 0.2), cara, [0, 0.3, 0.6]);
  add(cabeza, B(1.15, 0.22, 0.3), peloO, [0, 0.72, 0.62]); // ceja
  ojo(cabeza, [-0.27, 0.45, 0.72], 0.13); ojo(cabeza, [0.27, 0.45, 0.72], 0.13);
  add(cabeza, B(0.28, 0.22, 0.2), M('#7a4e34'), [0, 0.2, 0.78]); // nariz
  const boca = add(cabeza, B(0.55, 0.12, 0.08), NEG, [0, -0.02, 0.72]);
  const brazo = (x) => { const b = grupo(torso, [x, 2.2, 0]); add(b, B(0.7, 2.4, 0.7), pelo, [0, -1.1, 0]); add(b, B(0.8, 0.6, 0.8), cara, [0, -2.45, 0.05]); return b; };
  const bL = brazo(-1.55), bR = brazo(1.55);
  // tronco que lleva en la mano para aventar
  const troncoMano = grupo(bR, [0, -2.5, 0.4], [0, 0, Math.PI / 2]); add(troncoMano, cil(0.38, 0.38, 2.2, 8), M('#6b4424'), [0, 0, 0]);
  const blanco = add(g, new THREE.RingGeometry(0.9, 1.25, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 4.2, 0.9]);
  blanco.visible = false;
  g.userData = { jefe: 'bigfoot', torso, cabeza, boca, pL, pR, bL, bR, troncoMano, blanco };
  g.scale.setScalar(1.15);
  return g;
}

// ---------- ALIEN EN SU OVNI ----------
export function ovniJefe() {
  const g = new THREE.Group(); const metal = M('#c9cfd8', { metalness: 0.6, roughness: 0.3 });
  const plato = grupo(g, [0, 0, 0]);
  add(plato, cil(2.8, 3.1, 0.45, 18), metal, [0, 0, 0]); add(plato, cil(3.1, 1.9, 0.4, 18), M('#9aa3ad', { metalness: 0.6, roughness: 0.35 }), [0, -0.4, 0]);
  const luces = grupo(plato); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(luces, esf(0.18, 6, 4), i % 2 ? E('#ffd166', 2.6) : E('#7df9c4', 2.4), [Math.cos(a) * 3.0, 0, Math.sin(a) * 3.0]); }
  // el alien adentro del domo (verde, cabezón, ojos negros grandes)
  const alien = grupo(g, [0, 0.55, 0]); const verde = M('#7ad66a');
  add(alien, B(0.6, 0.7, 0.45), verde, [0, 0.2, 0]); const cab = grupo(alien, [0, 0.95, 0]);
  add(cab, esf(0.55, 12, 9), verde, [0, 0, 0], [0, 0, 0], [1, 1.15, 0.95]);
  [-0.22, 0.22].forEach(x => add(cab, esf(0.2, 10, 8), NEG, [x, 0.05, 0.42], [0, 0, x > 0 ? -0.5 : 0.5], [1.25, 0.8, 0.6]));
  add(cab, B(0.22, 0.05, 0.05), NEG, [0, -0.3, 0.5]);
  [-0.16, 0.16].forEach(x => { add(cab, cil(0.03, 0.03, 0.45, 5), verde, [x, 0.65, 0]); add(cab, esf(0.08, 6, 5), E('#ff3ea5', 1.5), [x, 0.88, 0]); });
  add(g, esf(1.35, 14, 9), new THREE.MeshStandardMaterial({ color: '#9dffe0', transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false }), [0, 0.5, 0], [0, 0, 0], [1, 0.85, 1]);
  const rayo = add(g, new THREE.ConeGeometry(2.2, 9, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#9dffd6', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), [0, -4.9, 0]);
  const blanco = add(g, new THREE.RingGeometry(1.1, 1.5, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 1.45, 0], [-Math.PI / 2, 0, 0]);
  blanco.visible = false;
  g.userData = { jefe: 'ovni', plato, luces, alien, cab, rayo, blanco, top: 1.3 };
  return g;
}

// ---------- PULPO GIGANTE (agua) ----------
export function pulpoJefe() {
  const g = new THREE.Group(); const mor = M('#b0479a'), morC = M('#e07ac4'), ventosa = M('#ffd0ea');
  const cabeza = grupo(g, [0, 3.4, 0]);
  add(cabeza, esf(1.9, 14, 10), mor, [0, 0.6, -0.2], [0, 0, 0], [1, 1.25, 1]);
  for (let i = 0; i < 6; i++) add(cabeza, esf(0.28, 8, 6), morC, [Math.cos(i * 1.1) * 1.3, 1.6 + Math.sin(i * 2.3) * 0.5, -0.9 + Math.sin(i) * 0.6]); // manchas
  ojo(cabeza, [-0.75, 0.05, 1.45], 0.36); ojo(cabeza, [0.75, 0.05, 1.45], 0.36);
  add(cabeza, B(0.7, 0.14, 0.1), NEG, [0, -0.6, 1.62], [0.3, 0, 0]); // boca enojada
  const cejas = [-0.75, 0.75].map(x => add(cabeza, B(0.75, 0.14, 0.12), NEG, [x, 0.6, 1.62], [0, 0, x < 0 ? -0.35 : 0.35]));
  void cejas;
  const tent = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2; const raiz = grupo(g, [Math.cos(a) * 1.3, 2.2, Math.sin(a) * 1.0]); raiz.rotation.y = -a + Math.PI / 2;
    let padre = raiz; const segs = [];
    for (let k = 0; k < 5; k++) { const s = grupo(padre, k ? [0, -0.75, 0] : [0, 0, 0]); add(s, cil(0.34 - k * 0.055, 0.28 - k * 0.05, 0.8, 7), k % 2 ? morC : mor, [0, -0.38, 0]); if (k > 0) add(s, esf(0.09, 5, 4), ventosa, [0, -0.38, 0.24 - k * 0.03]); segs.push(s); padre = s; }
    tent.push({ raiz, segs, fase: i * 0.8 });
  }
  // tentáculo grandote del tentazo: se alza y cae sobre el carril de Croco (escondido hasta que lo usa)
  const latigo = grupo(g, [1.3, 1.5, 1.3]); latigo.visible = false; const lsegs = [];
  { let padre = latigo; for (let k = 0; k < 9; k++) { const sg = grupo(padre, k ? [0, 0, 2.2] : [0, 0, 0]); const r0 = 0.62 - k * 0.05, r1 = 0.62 - (k + 1) * 0.05;
      add(sg, cil(r1, r0, 2.3, 9), k % 2 ? morC : mor, [0, 0, 1.1], [Math.PI / 2, 0, 0]);
      for (let v = 0; v < 2; v++) add(sg, esf(0.16 - k * 0.01, 6, 4), ventosa, [0, -r0 * 0.8, 0.5 + v * 1.1]);
      lsegs.push(sg); padre = sg; } }
  const blanco = add(g, new THREE.RingGeometry(1.0, 1.4, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 6.6, 0], [-Math.PI / 2, 0, 0]);
  blanco.visible = false;
  g.userData = { jefe: 'pulpo', cabeza, tent, blanco, latigo, lsegs };
  g.scale.setScalar(0.9);
  return g;
}

// ---------- ATAQUES Y COSAS PARA PEGARLE ----------
export function ataque(tipo) {
  const g = new THREE.Group(); let info;
  switch (tipo) {
    case 'onda': { // onda del tenazazo del cangrejo: se brinca
      const m = new THREE.MeshStandardMaterial({ color: '#9ff3ff', emissive: '#36d6c8', emissiveIntensity: 0.9, transparent: true, opacity: 0.8, flatShading: true });
      add(g, cil(0.45, 0.45, 2.2, 10), m, [0, 0.4, 0], [0, 0, Math.PI / 2], [1, 1, 0.55]); add(g, B(2.2, 0.14, 0.9), E('#e9ffff', 1.2), [0, 0.06, 0]);
      info = { tipo: 'onda', h: 0.95, largo: 0.8 }; break;
    }
    case 'burbuja': { // burbujas altas del cangrejo: agáchate
      const m = new THREE.MeshStandardMaterial({ color: '#d8f7ff', emissive: '#7fd8ff', emissiveIntensity: 0.5, transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false });
      [[-0.55, 2.4, 0.9], [0.5, 2.3, 0.8], [0, 3.1, 0.6]].forEach(([x, y, r]) => add(g, esf(r, 12, 9), m, [x, y, 0]));
      info = { tipo: 'burbujaJ', h: 1.75, largo: 0.9, nob: true, alto: true }; break;
    }
    case 'gelatina': { // baba verde del alien: se brinca
      const m = new THREE.MeshStandardMaterial({ color: '#7df96a', emissive: '#3fdc4a', emissiveIntensity: 0.7, transparent: true, opacity: 0.85, roughness: 0.2, flatShading: true });
      add(g, esf(0.85, 10, 6), m, [0, 0.15, 0], [0, 0, 0], [1.25, 0.6, 0.8]); add(g, esf(0.3, 8, 6), m, [0.5, 0.55, 0.1]);
      info = { tipo: 'gelatina', h: 0.85, largo: 1.0, bob: false }; break;
    }
    case 'rayo': { // rayo verde del ovni: cámbiate de carril
      const m = new THREE.MeshBasicMaterial({ color: '#9dffd6', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
      add(g, cil(1.0, 1.25, 12, 16, 1), m, [0, 6, 0]); add(g, cil(0.45, 0.45, 12, 10), new THREE.MeshBasicMaterial({ color: '#f0fff8', transparent: true, opacity: 0.7, depthWrite: false }), [0, 6, 0]);
      add(g, new THREE.RingGeometry(0.6, 1.4, 20), new THREE.MeshBasicMaterial({ color: '#7df9c4', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }), [0, 0.07, 0], [-Math.PI / 2, 0, 0]);
      info = { tipo: 'rayoJ', h: 12, largo: 1.6, nob: true }; break;
    }
    case 'tentaculo': { // tentazo del pulpo: cámbiate de carril
      const mor = M('#b0479a'), morC = M('#e07ac4');
      for (let k = 0; k < 6; k++) { add(g, cil(0.5 - k * 0.05, 0.5 - k * 0.05, 1.05, 8), k % 2 ? morC : mor, [0, 0.45, -2.6 + k * 1.0], [Math.PI / 2, 0, 0]); add(g, esf(0.12, 5, 4), M('#ffd0ea'), [0.4, 0.5, -2.6 + k * 1.0]); }
      info = { tipo: 'tentaculo', h: 1.0, largo: 6, nob: true }; break;
    }
    case 'erizo': { // erizo de mar flotando: se brinca
      add(g, esf(0.5, 8, 6), M('#3a1f5c'), [0, 0.55, 0]);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, b = (i % 5) * 0.6 - 1.2; const v = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); const c = add(g, new THREE.ConeGeometry(0.07, 0.55, 4), M('#5a3a8c'), [v.x * 0.6, 0.55 + v.y * 0.6, v.z * 0.6]); c.lookAt(v.multiplyScalar(5).add(new THREE.Vector3(0, 0.55, 0))); c.rotateX(Math.PI / 2); }
      info = { tipo: 'erizo', h: 0.8, largo: 0.9 }; break;
    }
    case 'panal': { // panal de abejas: agárralo y se lo avientas a Bigfoot
      const m = E('#ffc23d', 0.55); for (let k = 0; k < 4; k++) add(g, cil(0.55 - Math.abs(k - 1.5) * 0.14, 0.55 - Math.abs(k - 1.5) * 0.14, 0.3, 8), k % 2 ? m : M('#e09a1a'), [0, 1.0 + k * 0.28, 0]);
      add(g, B(0.22, 0.18, 0.1), NEG, [0, 1.3, 0.5]);
      const halo = add(g, new THREE.RingGeometry(0.95, 1.12, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }), [0, 1.4, 0]);
      info = { tipo: 'panal', halo }; break;
    }
    case 'rampa': { // rampa para brincarle al ovni
      const m = M('#ff9a3c'), m2 = M('#ffd166');
      const r = add(g, B(1.9, 0.18, 3.4), m, [0, 0.62, 0], [0.36, 0, 0]); void r;
      add(g, B(1.9, 1.2, 0.2), M('#7a4e34'), [0, 0.6, -1.55]); for (let k = 0; k < 3; k++) add(g, B(1.7, 0.05, 0.3), m2, [0, 0.74 + k * 0.38, 1.0 - k * 1.05], [0.36, 0, 0]);
      add(g, new THREE.ConeGeometry(0.35, 0.6, 4), E('#ffd166', 1.4), [0, 2.0, -1.4], [0, Math.PI / 4, 0]);
      info = { tipo: 'rampaJ' }; break;
    }
    case 'respiradero': { // burbujas que te suben hasta la cabeza del pulpo
      add(g, cil(0.9, 1.1, 0.5, 10), M('#5d6b7a'), [0, 0.25, 0]); add(g, cil(0.6, 0.6, 0.52, 10), M('#1a2530'), [0, 0.27, 0]);
      const m = new THREE.MeshStandardMaterial({ color: '#e8fbff', emissive: '#9fe6ff', emissiveIntensity: 0.6, transparent: true, opacity: 0.6, depthWrite: false });
      const burb = []; for (let k = 0; k < 9; k++) burb.push(add(g, esf(0.16 + (k % 3) * 0.08, 8, 6), m, [Math.sin(k * 2) * 0.4, 0.6 + k * 0.7, Math.cos(k * 3) * 0.3]));
      const halo = add(g, new THREE.RingGeometry(1.0, 1.25, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }), [0, 0.6, 0], [-Math.PI / 2, 0, 0]);
      info = { tipo: 'respiradero', burb, halo }; break;
    }
  }
  g.userData = info; return g;
}

// ---------- PANTALLA ----------
export const JEFES = {
  cangrejo: { nombre: 'CANGREJO GIGANTE', sub: 'ESPÉCIMEN 36', col: '#ff6b3d', pasos: ['ESQUIVA', 'BRÍNCALE ENCIMA', '3 GOLPES'] },
  bigfoot: { nombre: 'BIGFOOT', sub: 'EL DEL MONTE', col: '#c98b5e', pasos: ['ESQUIVA', 'AGARRA EL PANAL', '3 GOLPES'] },
  ovni: { nombre: 'EL ALIEN', sub: 'Y SU OVNI', col: '#7df96a', pasos: ['ESQUIVA', 'RAMPA Y ¡AGÁCHATE!', '3 GOLPES'] },
  pulpo: { nombre: 'PULPO GIGANTE', sub: 'DEL FONDO DEL MAR', col: '#e07ac4', pasos: ['ESQUIVA', 'MÉTETE A LAS BURBUJAS', '3 GOLPES'] },
};
const css = `
#jBar{position:fixed;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 58px);transform:translate(-50%,-20px);opacity:0;transition:transform .3s,opacity .3s;z-index:6;pointer-events:none;
  display:flex;align-items:center;gap:10px;background:rgba(42,10,74,.88);border:3px solid var(--jc,#ffd166);border-radius:14px;padding:5px 12px}
#jBar.ve{transform:translate(-50%,0);opacity:1}
#jBar b{font:20px Anton,Impact;letter-spacing:.04em;color:var(--jc,#ffd166);white-space:nowrap}
#jBar .pips{display:flex;gap:5px}#jBar .pips i{width:22px;height:14px;border-radius:5px;background:var(--jc,#ffd166);box-shadow:0 0 8px var(--jc)}
#jBar .pips i.no{background:#3a1660;box-shadow:none;border:2px solid rgba(255,255,255,.25)}
#jBar.duele{animation:jDuele .4s}@keyframes jDuele{0%,100%{transform:translate(-50%,0)}25%{transform:translate(calc(-50% - 8px),0)}75%{transform:translate(calc(-50% + 8px),0)}}
#jTuto{position:fixed;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 104px);width:min(94vw,520px);transform:translate(-50%,-30px);opacity:0;pointer-events:none;z-index:6;text-align:center;
  background:var(--mor);border:3px solid var(--jc,#ffd166);border-radius:18px;padding:10px 10px 12px;box-shadow:0 7px 0 var(--nar);transition:transform .35s cubic-bezier(.2,1.5,.4,1),opacity .25s}
#jTuto.ve{transform:translate(-50%,0);opacity:1}
#jTuto .t1{font:28px Pricedown,Impact;color:var(--jc,#ffd166);line-height:1}
#jTuto .t2{font:13px Anton,Impact;letter-spacing:.12em;color:var(--cre);opacity:.8;margin-bottom:8px}
#jTuto .fotos{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
#jTuto figure{margin:0;position:relative}
#jTuto img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:10px;border:2px solid rgba(255,255,255,.25);display:block;background:#1a0630}
#jTuto figure span{position:absolute;left:5px;top:4px;width:22px;height:22px;border-radius:50%;background:var(--jc,#ffd166);color:var(--mor);font:15px Anton,Impact;display:grid;place-items:center}
#jTuto figcaption{font:12.5px Anton,Impact;letter-spacing:.03em;color:#fff;margin-top:4px;line-height:1.05}
#jDanger{position:fixed;left:0;right:0;top:38%;transform:translateY(-50%) scaleY(0);pointer-events:none;z-index:7;text-align:center;padding:10px 0;
  background:repeating-linear-gradient(-45deg,#ffd166 0 22px,#22202c 22px 44px);transition:transform .2s}
#jDanger.on{transform:translateY(-50%) scaleY(1);animation:jParp .35s steps(2) infinite}
#jDanger b{display:inline-block;font:54px Pricedown,Impact;letter-spacing:.06em;color:#ff2d55;background:#22202c;padding:0 22px;border-radius:12px;text-shadow:0 0 14px rgba(255,45,85,.8)}
#jDanger small{display:block;width:max-content;margin:4px auto 0;font:16px Anton,Impact;letter-spacing:.14em;color:#fff;background:#22202c;padding:2px 12px;border-radius:8px}
@keyframes jParp{50%{filter:brightness(1.5)}}
#jTinta{position:fixed;inset:0;pointer-events:none;z-index:5;overflow:hidden}
#jTinta .gota{position:absolute;transform-origin:50% 50%;animation:gPop .32s cubic-bezier(.2,1.6,.4,1) both;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
#jTinta .gota.va{animation:gVa .7s ease-in forwards}
#jTinta .gota .esc{transform-box:fill-box;transform-origin:50% 0;animation:gEsc 2.6s ease-in both}
@keyframes gPop{0%{transform:scale(.15) rotate(var(--r));opacity:.2}100%{transform:scale(1) rotate(var(--r));opacity:1}}
@keyframes gEsc{0%{transform:scaleY(.05)}100%{transform:scaleY(1)}}
@keyframes gVa{0%{opacity:1;transform:scale(1) rotate(var(--r)) translateY(0)}100%{opacity:0;transform:scale(1.04) rotate(var(--r)) translateY(40px)}}
`;
let ui = null;
function armar() {
  if (ui) return ui; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', `<div id="jTinta"></div><div id="jDanger"><b>¡DANGER!</b><small id="jDsub"></small></div><div id="jBar"><b id="jNom"></b><div class="pips" id="jPips"></div></div>
<div id="jTuto"><div class="t1" id="jT1"></div><div class="t2" id="jT2"></div><div class="fotos" id="jFotos"></div></div>`);
  const $ = id => document.getElementById(id);
  ui = { bar: $('jBar'), nom: $('jNom'), pips: $('jPips'), tuto: $('jTuto'), t1: $('jT1'), t2: $('jT2'), fotos: $('jFotos'), tinta: $('jTinta'), danger: $('jDanger'), dsub: $('jDsub') };
  return ui;
}
export function precargarFotos() { Object.keys(JEFES).forEach(k => [1, 2, 3].forEach(i => { const im = new Image(); im.src = `assets/jefes/${k}_${i}.jpg`; })); }
export function mostrarJefe(id, vida) {
  const u = armar(); const J = JEFES[id];
  [u.bar, u.tuto].forEach(e => e.style.setProperty('--jc', J.col));
  u.nom.textContent = J.nombre; pintarVida(vida);
  u.t1.textContent = J.nombre; u.t2.textContent = J.sub;
  u.fotos.innerHTML = J.pasos.map((p, i) => `<figure><img src="assets/jefes/${id}_${i + 1}.jpg" alt=""><span>${i + 1}</span><figcaption>${p}</figcaption></figure>`).join('');
  u.bar.classList.add('ve'); u.tuto.classList.add('ve');
}
export function peligro(id, on) { const u = armar(); if (id) u.dsub.textContent = 'SE ACERCA: ' + JEFES[id].nombre; u.danger.classList.toggle('on', on); }
export function quitarTuto() { if (ui) ui.tuto.classList.remove('ve'); }
export function pintarVida(vida, duele) {
  const u = armar(); u.pips.innerHTML = [0, 1, 2].map(i => `<i class="${i < vida ? '' : 'no'}"></i>`).join('');
  if (duele) { u.bar.classList.remove('duele'); void u.bar.offsetWidth; u.bar.classList.add('duele'); }
}
export function quitarJefeUI() { if (!ui) return; ui.bar.classList.remove('ve'); ui.tuto.classList.remove('ve'); ui.tinta.innerHTML = ''; ui.danger.classList.remove('on'); }
// tinta del pulpo: manchas de tinta embarradas en la pantalla que escurren y se van solas (estilo calamar de los juegos de carreras)
function manchaSVG(rnd) {
  const n = 14, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 70 + rnd() * 26 + (i % 3 === 0 ? 14 : 0); pts.push([100 + Math.cos(a) * r, 100 + Math.sin(a) * r * 0.92]); }
  let d = `M${((pts[0][0] + pts[n - 1][0]) / 2).toFixed(1)},${((pts[0][1] + pts[n - 1][1]) / 2).toFixed(1)}`;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; d += ` Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)},${((p[1] + q[1]) / 2).toFixed(1)}`; }
  let gotas = '', esc = '';
  for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, r = 108 + rnd() * 30, rr = 5 + rnd() * 11; gotas += `<circle cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r).toFixed(1)}" r="${rr.toFixed(1)}"/>`; }
  for (let i = 0; i < 4; i++) { const x = 45 + rnd() * 110, w = 9 + rnd() * 9, h = 50 + rnd() * 110; esc += `<rect class="esc" x="${(x - w / 2).toFixed(1)}" y="150" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(w / 2).toFixed(1)}" style="animation-delay:${(0.15 + rnd() * 0.3).toFixed(2)}s"/>`; }
  return `<svg viewBox="-40 -40 280 400" width="100%" height="100%"><defs><radialGradient id="tg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#3a1550"/><stop offset=".55" stop-color="#160822"/><stop offset="1" stop-color="#07020c"/></radialGradient></defs>
<g fill="url(#tg)"><path d="${d} Z"/>${gotas}${esc}</g>
<ellipse cx="72" cy="62" rx="26" ry="13" fill="#fff" opacity=".22" transform="rotate(-25 72 62)"/><ellipse cx="58" cy="82" rx="6" ry="4" fill="#fff" opacity=".18"/></svg>`;
}
let _tintaT = 0;
export function tinta(on) {
  const el = armar().tinta; clearTimeout(_tintaT);
  if (!on) { el.querySelectorAll('.gota').forEach(g => g.classList.add('va')); _tintaT = setTimeout(() => { el.innerHTML = ''; }, 750); return; }
  el.innerHTML = ''; let seed = Math.random() * 1000; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const W = innerWidth, H = innerHeight, sitios = [[0.5, 0.42, 1.05], [0.2, 0.25, 0.62], [0.82, 0.6, 0.7], [0.3, 0.72, 0.5], [0.78, 0.18, 0.45]];
  sitios.forEach(([x, y, k], i) => { const tam = Math.min(W, H) * 0.95 * k, g = document.createElement('div'); g.className = 'gota';
    g.style.cssText = `left:${x * W - tam / 2}px;top:${y * H - tam * 0.55}px;width:${tam}px;height:${tam * 1.43}px;--r:${(rnd() * 40 - 20).toFixed(0)}deg;animation-delay:${i * 0.07}s`;
    g.innerHTML = manchaSVG(rnd); el.appendChild(g); });
  _tintaT = setTimeout(() => tinta(false), 2600); // se va sola
}
