// JEFES (Daniel, 23 dic): cangrejo gigante, Skunk Ape (el "Bigfoot"; en el código sigue como 'bigfoot'), alien en ovni y pulpo gigante (agua).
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
// Daniel (28 dic, 2a vuelta): "más fiel al del juego": el espécimen 36 del laboratorio de Pelican Valley es un cangrejo
// enorme de caparazón ancho y grumoso (gris/café con verde, como piedra con percebes), tenazas gigantes guinda con dientes,
// ojos naranjas en palitos cortos y una boca con mandíbulas. Caparazón con vértices movidos y colores por vértice (se ve rugoso).
function rugosa(geo, fuerza, cols, seed = 1) {
  const p = geo.attributes.position, v = new THREE.Vector3(), c = new THREE.Color(), arr = [];
  const h = (x, y, z) => { const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453; return n - Math.floor(n); };
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = h(+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2));
    v.multiplyScalar(1 + (n - 0.5) * fuerza); p.setXYZ(i, v.x, v.y, v.z); c.set(cols[Math.floor(n * cols.length) % cols.length]); arr.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3)); geo.computeVertexNormals(); return geo;
}
export function cangrejoJefe() {
  const g = new THREE.Group(); const cuerpo = grupo(g, [0, 1.7, 0]);
  const VC = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, ...o });
  const piedra = ['#6d6650', '#5a5540', '#8a8670', '#4a4636', '#6b4a40', '#857d66', '#5e3e36'], guinda = ['#8a2f3a', '#6e2430', '#9c4048', '#5a1c26', '#7d3a3a'];
  const rojo = VC(), rojoO = M('#5a1c26'), uña = M('#e6d2b6'), crema = M('#c9a98c'), naranja = E('#ff7a12', 1.1);
  // caparazón ancho y rugoso
  const cap = add(cuerpo, rugosa(new THREE.SphereGeometry(2.2, 22, 12), 0.16, piedra, 3), VC(), [0, 0, 0], [0, 0, 0], [1.35, 0.5, 1]);
  add(cuerpo, rugosa(new THREE.SphereGeometry(1.7, 16, 9), 0.22, piedra, 7), VC(), [0, 0.42, -0.25], [0, 0, 0], [1.3, 0.42, 0.88]); void cap;
  add(cuerpo, esf(2.0, 14, 7), crema, [0, -0.38, 0.1], [0, 0, 0], [1.3, 0.3, 0.95]);
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 0.35 + Math.sqrt(i / 26) * 1.75; const x = Math.cos(a) * r * 1.35, zz = Math.sin(a) * r * 0.92 - 0.1;
    const y = 0.25 + Math.sqrt(Math.max(0, 1 - (r / 2.2) ** 2)) * 0.95; add(cuerpo, rugosa(new THREE.SphereGeometry(0.2 + (i % 4) * 0.06, 6, 4), 0.3, piedra, i), VC(), [x, y, zz], [0, 0, 0], [1, 0.55, 1]); } // grumos
  for (let i = 0; i < 12; i++) { const a = i * 1.7 + 0.4, r = 0.6 + (i % 4) * 0.38; add(cuerpo, cil(0.06, 0.12, 0.18, 6), M('#cfcab4'), [Math.cos(a) * r * 1.3, 0.62 + (1.9 - r) * 0.18, Math.sin(a) * r * 0.8 - 0.2]); } // percebes
  for (let i = 0; i < 11; i++) { const a = Math.PI * (0.1 + i * 0.08); add(cuerpo, new THREE.ConeGeometry(0.15, 0.45, 5), M('#4a4636'), [Math.cos(a) * 2.85, 0.15, Math.sin(a) * 2.0 * 0.95], [Math.PI / 2 - 0.3, 0, -Math.cos(a) * 0.9]); } // borde con picos al frente
  // ojos naranjas en palitos cortos y cejas de caparazón
  const ojos = [];
  [-0.62, 0.62].forEach(x => { const p = grupo(cuerpo, [x, 0.5, 1.55]); add(p, cil(0.13, 0.16, 0.55, 6), rojoO, [0, 0.27, 0]); add(p, esf(0.3, 12, 9), naranja, [0, 0.62, 0.05]); add(p, esf(0.13, 8, 6), NEG, [0, 0.64, 0.31], [0, 0, 0], [1, 1.4, 0.6]); ojos.push(p);
    add(cuerpo, new THREE.ConeGeometry(0.22, 0.6, 5), M('#4a4636'), [x * 1.5, 0.65, 1.55], [0.9, 0, -x * 0.9]); });
  // boca: mandíbulas con dientitos
  const boca = grupo(cuerpo, [0, -0.15, 1.95]); add(boca, B(1.2, 0.5, 0.3), M('#2a1418')); [-1, 1].forEach(l => { add(boca, B(0.5, 0.42, 0.2), M('#7a3a3c'), [l * 0.32, 0.02, 0.18], [0, l * 0.25, 0]); for (let k = 0; k < 4; k++) add(boca, new THREE.ConeGeometry(0.06, 0.2, 4), uña, [l * (0.12 + k * 0.11), -0.18, 0.3], [Math.PI, 0, 0]); });
  // patas (4 por lado), guinda con picos
  const patas = [];
  for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) {
    const p = grupo(g, [lado * 2.3, 1.55, 0.7 - i * 0.62], [0, lado * (i - 1.5) * 0.18, 0]);
    add(p, rugosa(new THREE.BoxGeometry(1.7, 0.32, 0.32, 3, 1, 1), 0.12, guinda, i + lado * 9), rojo, [lado * 0.8, 0.3, 0], [0, 0, lado * 0.5]);
    add(p, rugosa(new THREE.BoxGeometry(0.28, 1.8, 0.28, 1, 3, 1), 0.12, guinda, i * 3 + lado), rojo, [lado * 1.65, -0.6, 0], [0, 0, -lado * 0.22]);
    for (let k = 0; k < 3; k++) add(p, new THREE.ConeGeometry(0.06, 0.2, 4), uña, [lado * (1.5 + k * 0.05), -0.2 - k * 0.45, 0.14], [0.6, 0, 0]);
    add(p, new THREE.ConeGeometry(0.12, 0.45, 4), uña, [lado * 1.85, -1.6, 0], [Math.PI, 0, -lado * 0.22]);
    patas.push(p);
  }
  // tenazas gigantes, rugosas, con dientes en las dos pinzas
  const tenaza = (lado) => {
    const brazo = grupo(g, [lado * 2.1, 1.95, 1.3], [0, -lado * 0.15, 0]);
    add(brazo, rugosa(new THREE.BoxGeometry(0.6, 0.6, 1.9, 1, 1, 3), 0.15, guinda, lado * 5), rojo, [0, 0, 0.85]);
    const pinza = grupo(brazo, [0, 0.1, 2.1]);
    add(pinza, rugosa(new THREE.SphereGeometry(0.95, 12, 9), 0.18, guinda, lado * 11), rojo, [0, 0, 0.3], [0, 0, 0], [1, 0.85, 1.25]);
    for (let k = 0; k < 6; k++) add(pinza, esf(0.13, 5, 4), M('#b25a5a'), [Math.cos(k * 1.9) * 0.6, 0.55 + Math.sin(k) * 0.12, -0.1 + k * 0.18]); // verrugas
    const arriba = grupo(pinza, [0, 0.3, 1.0]); add(arriba, rugosa(new THREE.BoxGeometry(0.62, 0.38, 1.6, 1, 1, 3), 0.12, guinda, lado * 13), rojo, [0, 0, 0.75]); add(arriba, new THREE.ConeGeometry(0.22, 0.55, 5), uña, [0, 0, 1.75], [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 5; k++) add(arriba, new THREE.ConeGeometry(0.075, 0.24, 4), uña, [0, -0.25, 0.15 + k * 0.3], [Math.PI, 0, 0]);
    const abajo = grupo(pinza, [0, -0.3, 1.0]); add(abajo, rugosa(new THREE.BoxGeometry(0.56, 0.32, 1.35, 1, 1, 3), 0.12, guinda, lado * 17), rojo, [0, 0, 0.62]); add(abajo, new THREE.ConeGeometry(0.2, 0.5, 5), uña, [0, 0, 1.5], [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 4; k++) add(abajo, new THREE.ConeGeometry(0.07, 0.22, 4), uña, [0, 0.22, 0.15 + k * 0.3]);
    return { brazo, pinza, arriba, abajo };
  };
  const tL = tenaza(-1), tR = tenaza(1);
  const tag = add(cuerpo, B(0.9, 0.26, 0.05), M('#d7d2c4', { metalness: 0.5, roughness: 0.4 }), [1.2, 0.55, 1.45], [-0.5, 0.4, 0.1]); void tag; // plaquita del laboratorio
  const blanco = add(g, new THREE.RingGeometry(0.9, 1.25, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 2.85, 0], [-Math.PI / 2, 0, 0]);
  blanco.visible = false;
  const estrellas = grupo(g, [0, 3.0, 0]); estrellas.visible = false; const amarillo = E('#ffe14d', 1.2);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.13 : 0.3, a = i / 10 * Math.PI * 2; i ? st.lineTo(Math.sin(a) * r, Math.cos(a) * r) : st.moveTo(Math.sin(a) * r, Math.cos(a) * r); }
  const sg = new THREE.ExtrudeGeometry(st, { depth: 0.08, bevelEnabled: false }); for (let i = 0; i < 5; i++) { const e = add(estrellas, sg, amarillo); const a = i / 5 * Math.PI * 2; e.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3); }
  g.userData = { jefe: 'cangrejo', cuerpo, patas, tL, tR, ojos, blanco, estrellas, top: 2.7 };
  return g;
}

// ---------- SKUNK APE (el "Bigfoot" de Leonida, el simio zorrillo de los pantanos) ----------
// Daniel (24 dic): en GTA 6 no se llama Bigfoot; diseño nuevo: greñudo, jorobado, brazos largos y una peste verde encima.
export function bigfootJefe() {
  const g = new THREE.Group(); const pelo = M('#5b4a2c'), peloO = M('#3d3019'), peloC = M('#7a6440'), cara = M('#a98a66'), unas = M('#2a2218');
  const pierna = (x) => { const p = grupo(g, [x, 1.5, -0.1]); add(p, esf(0.62, 8, 6), pelo, [0, -0.45, 0], [0, 0, 0], [1, 1.3, 1]); add(p, B(0.7, 0.9, 0.7), peloO, [0, -1.0, 0]);
    add(p, B(1.0, 0.32, 1.45), cara, [0, -1.36, 0.25]); for (let k = -1; k <= 1; k++) add(p, B(0.22, 0.2, 0.28), unas, [k * 0.3, -1.36, 1.0]); return p; };
  const pL = pierna(-0.75), pR = pierna(0.75);
  const torso = grupo(g, [0, 1.7, 0]);
  const cuerpo = grupo(torso, [0, 1.3, 0], [0.32, 0, 0]); // jorobado hacia adelante
  add(cuerpo, esf(1.5, 12, 9), pelo, [0, 0, 0], [0, 0, 0], [1.15, 1.2, 0.95]);
  add(cuerpo, esf(1.0, 10, 8), peloC, [0, -0.15, 0.85], [0, 0, 0], [1.05, 1.05, 0.45]); // panza
  // greñas: mechones que cuelgan por todo el cuerpo (se ve peludo de lejos)
  for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 * 3.1, y = 0.9 - (i / 34) * 2.0, r = 1.55 * Math.sqrt(Math.max(0.15, 1 - y * y / 2.2));
    const c = add(cuerpo, new THREE.ConeGeometry(0.2, 0.7, 4), i % 3 ? peloO : pelo, [Math.cos(a) * r, y, Math.sin(a) * r * 0.85], [Math.PI, 0, 0]); c.rotation.z = Math.cos(a) * 0.3; }
  const cabeza = grupo(torso, [0, 2.75, 0.75]);
  add(cabeza, esf(0.8, 10, 8), pelo, [0, 0.3, 0], [0, 0, 0], [1, 1.05, 0.95]); add(cabeza, new THREE.ConeGeometry(0.55, 0.8, 6), peloO, [0, 1.05, -0.1], [-0.25, 0, 0]); // copete
  add(cabeza, esf(0.6, 10, 8), cara, [0, 0.15, 0.45], [0, 0, 0], [1, 0.9, 0.6]);
  add(cabeza, B(1.25, 0.28, 0.4), peloO, [0, 0.55, 0.62], [0.2, 0, 0]); // ceja enojada
  ojo(cabeza, [-0.27, 0.36, 0.78], 0.13); ojo(cabeza, [0.27, 0.36, 0.78], 0.13);
  add(cabeza, B(0.42, 0.26, 0.25), M('#6e4e36'), [0, 0.12, 0.88]); // narizota
  const boca = grupo(cabeza, [0, -0.15, 0.82]); add(boca, B(0.62, 0.16, 0.1), NEG, [0, 0, 0]);
  for (let k = 0; k < 4; k++) add(boca, B(0.1, 0.1, 0.06), BL, [-0.21 + k * 0.14, 0.07, 0.05]); // dientes
  [-0.75, 0.75].forEach(x => add(cabeza, esf(0.2, 6, 5), cara, [x, 0.3, 0.1])); // orejas
  const brazo = (x) => { const b = grupo(torso, [x, 2.05, 0.3]); add(b, esf(0.5, 8, 6), pelo, [0, 0, 0]);
    add(b, B(0.6, 1.5, 0.6), pelo, [0, -0.8, 0]); add(b, B(0.55, 1.4, 0.55), peloO, [0, -2.1, 0.1]);
    for (let k = 0; k < 3; k++) add(b, new THREE.ConeGeometry(0.14, 0.5, 4), peloO, [x > 0 ? 0.32 : -0.32, -0.6 - k * 0.6, 0], [0, 0, x > 0 ? 2.6 : -2.6]);
    const mano = grupo(b, [0, -2.95, 0.15]); add(mano, B(0.75, 0.55, 0.65), cara, [0, 0, 0]); for (let k = -1; k <= 1; k++) add(mano, B(0.18, 0.45, 0.2), cara, [k * 0.24, -0.4, 0.2]);
    return b; };
  const bL = brazo(-1.75), bR = brazo(1.75);
  // tronco que lleva en la mano para aventar
  const troncoMano = grupo(bR, [0, -3.1, 0.5], [0, Math.PI / 2, 0]); troncoMano.add(troncoModelo(0.42, 2.0));
  // la peste: nubecitas verdes que le salen y suben
  const pmat = new THREE.MeshBasicMaterial({ color: '#9bdc3c', transparent: true, opacity: 0.28, depthWrite: false });
  const peste = []; for (let i = 0; i < 7; i++) peste.push(add(g, esf(0.45, 7, 5), pmat, [Math.cos(i * 2.2) * 1.8, 3 + i * 0.4, Math.sin(i * 2.2) * 1.2]));
  const blanco = add(g, new THREE.RingGeometry(0.9, 1.25, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 5.3, 1.0]);
  blanco.visible = false;
  g.userData = { jefe: 'bigfoot', torso, cabeza, boca, pL, pR, bL, bR, troncoMano, blanco, peste };
  g.scale.setScalar(1.55);
  return g;
}
// tronco con corteza, anillos en las puntas y una ramita (lo usa el Skunk Ape)
const MAD = { corteza: M('#7b4a22'), cortezaO: M('#4f2d12'), anillo: M('#f2d29a'), anilloO: M('#c48f4f'), centro: M('#8a5a2b'), hoja: M('#5f9e3a') };
export function troncoModelo(r = 0.55, largo = 2.3) {
  const t = new THREE.Group();
  add(t, cil(r, r, largo, 10), MAD.corteza, [0, 0, 0], [0, 0, Math.PI / 2]);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; add(t, B(largo * 0.96, 0.07, r * 0.32), MAD.cortezaO, [0, Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98], [a, 0, 0]); }
  for (const x of [-1, 1]) { add(t, cil(r * 0.92, r * 0.92, 0.05, 10), MAD.anillo, [x * largo / 2, 0, 0], [0, 0, Math.PI / 2]); add(t, cil(r * 0.6, r * 0.6, 0.06, 10), MAD.anilloO, [x * largo / 2, 0, 0], [0, 0, Math.PI / 2]); add(t, cil(r * 0.2, r * 0.2, 0.07, 8), MAD.centro, [x * largo / 2, 0, 0], [0, 0, Math.PI / 2]); }
  const rama = add(t, cil(0.08, 0.12, 0.7, 5), MAD.corteza, [largo * 0.18, r + 0.25, 0], [0, 0, -0.5]); add(t, esf(0.22, 6, 4), MAD.hoja, [largo * 0.18 + 0.22, r + 0.58, 0]); void rama;
  return t;
}

// ---------- ALIEN EN SU OVNI ----------
export function ovniJefe() {
  const g = new THREE.Group(); const metal = M('#c9cfd8', { metalness: 0.6, roughness: 0.3 });
  const plato = grupo(g, [0, 0, 0]);
  add(plato, cil(2.8, 3.1, 0.45, 18), metal, [0, 0, 0]); add(plato, cil(3.1, 1.9, 0.4, 18), M('#9aa3ad', { metalness: 0.6, roughness: 0.35 }), [0, -0.4, 0]);
  // Daniel (28 dic): como en el juego: plato que brilla blanco con luz fría azulada por abajo y alien gris de ojos negros
  add(plato, cil(2.0, 2.0, 0.08, 24), E('#eaf6ff', 2.4), [0, -0.62, 0]); add(plato, new THREE.TorusGeometry(2.55, 0.12, 6, 28), E('#cfe8ff', 2.2), [0, -0.25, 0], [Math.PI / 2, 0, 0]);
  const luces = grupo(plato); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(luces, esf(0.17, 6, 4), i % 2 ? E('#ffffff', 2.6) : E('#9fd4ff', 2.6), [Math.cos(a) * 3.0, 0, Math.sin(a) * 3.0]); }
  const alien = grupo(g, [0, 0.55, 0]); const verde = M('#b9bec4');
  add(alien, B(0.6, 0.7, 0.45), verde, [0, 0.2, 0]); const cab = grupo(alien, [0, 0.95, 0]);
  add(cab, esf(0.55, 12, 9), verde, [0, 0, 0], [0, 0, 0], [1, 1.15, 0.95]);
  [-0.24, 0.24].forEach(x => add(cab, esf(0.22, 10, 8), M('#07070c', { roughness: 0.15, metalness: 0.3 }), [x, 0.02, 0.42], [0, 0, x > 0 ? -0.6 : 0.6], [1.35, 0.75, 0.6]));
  add(cab, B(0.14, 0.03, 0.04), M('#6d7278'), [0, -0.36, 0.5]);
  add(g, esf(1.35, 14, 9), new THREE.MeshStandardMaterial({ color: '#d6ecff', transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false }), [0, 0.5, 0], [0, 0, 0], [1, 0.85, 1]);
  const rayo = add(g, new THREE.ConeGeometry(2.2, 9, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), [0, -4.9, 0]);
  const blanco = add(g, new THREE.RingGeometry(1.1, 1.5, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 1.45, 0], [-Math.PI / 2, 0, 0]);
  blanco.visible = false;
  g.userData = { jefe: 'ovni', plato, luces, alien, cab, rayo, blanco, top: 1.3 };
  g.scale.setScalar(1.3);
  return g;
}

// ---------- PULPO GIGANTE (agua) ----------
export function pulpoJefe() {
  // Daniel (28 dic): como el kraken del juego (Catalan Bay): oscuro, color piedra con musgo y percebes, tentáculos largos que se enroscan
  const g = new THREE.Group(); const mor = M('#34433f'), morC = M('#4a5c54'), ventosa = M('#a8b59a');
  const cabeza = grupo(g, [0, 3.4, 0]);
  add(cabeza, esf(1.9, 14, 10), mor, [0, 0.6, -0.2], [0, 0, 0], [1, 1.25, 1]);
  for (let i = 0; i < 10; i++) add(cabeza, esf(0.22 + (i % 3) * 0.08, 8, 6), i % 2 ? M('#5f7d45') : M('#7d8a76'), [Math.cos(i * 1.1) * 1.4, 1.4 + Math.sin(i * 2.3) * 0.7, -0.7 + Math.sin(i) * 0.8], [0, 0, 0], [1, 0.5, 1]); // musgo y percebes
  [-0.75, 0.75].forEach(x => { add(cabeza, esf(0.42, 10, 8), E('#ffd23d', 0.9), [x, 0.05, 1.42]); add(cabeza, B(0.1, 0.5, 0.1), NEG, [x, 0.05, 1.82]); }); // ojos de monstruo marino
  add(cabeza, B(0.7, 0.14, 0.1), NEG, [0, -0.6, 1.62], [0.3, 0, 0]); // boca enojada
  const cejas = [-0.75, 0.75].map(x => add(cabeza, B(0.75, 0.14, 0.12), NEG, [x, 0.6, 1.62], [0, 0, x < 0 ? -0.35 : 0.35]));
  void cejas;
  const tent = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2; const raiz = grupo(g, [Math.cos(a) * 1.3, 2.2, Math.sin(a) * 1.0]); raiz.rotation.y = -a + Math.PI / 2;
    let padre = raiz; const segs = [];
    for (let k = 0; k < 5; k++) { const s = grupo(padre, k ? [0, -0.75, 0] : [0, 0, 0]); add(s, cil(0.27 - k * 0.045, 0.22 - k * 0.04, 0.8, 7), k % 2 ? morC : mor, [0, -0.38, 0]); if (k > 0) add(s, esf(0.09, 5, 4), ventosa, [0, -0.38, 0.24 - k * 0.03]); segs.push(s); padre = s; }
    tent.push({ raiz, segs, fase: i * 0.8 });
  }
  // tentáculo grandote del tentazo: se alza y cae sobre el carril de Croco (escondido hasta que lo usa)
  const latigo = grupo(g, [1.3, 1.5, 1.3]); latigo.visible = false; const lsegs = [];
  { let padre = latigo; for (let k = 0; k < 9; k++) { const sg = grupo(padre, k ? [0, 0, 2.2] : [0, 0, 0]); const r0 = 0.62 - k * 0.05, r1 = 0.62 - (k + 1) * 0.05;
      add(sg, cil(r1, r0, 2.3, 9), k % 2 ? morC : mor, [0, 0, 1.1], [Math.PI / 2, 0, 0]);
      for (let v = 0; v < 2; v++) add(sg, esf(0.16 - k * 0.01, 6, 4), ventosa, [0, -r0 * 0.8, 0.5 + v * 1.1]);
      lsegs.push(sg); padre = sg; } }
  // el barco hundido que trae abrazado, como en el juego
  const barco = grupo(g, [-2.6, 0.9, -2.2], [0.15, 0.7, -0.35]); const mad = M('#4a3a2a'), madO = M('#33281d');
  add(barco, B(1.6, 1.3, 5.2), mad); add(barco, new THREE.ConeGeometry(0.95, 1.6, 4), mad, [0, 0, 3.3], [Math.PI / 2, Math.PI / 4, 0], [1, 1, 0.8]);
  add(barco, B(1.7, 0.12, 5.4), madO, [0, 0.66, 0]); add(barco, cil(0.1, 0.12, 4.2, 6), madO, [0, 2.6, 0.5], [0.25, 0, 0.2]);
  for (let k = 0; k < 3; k++) add(barco, new THREE.TorusGeometry(1.05, 0.2, 6, 12, Math.PI * 1.3), mor, [0, 0.1, -1.6 + k * 1.5], [0, Math.PI / 2, 0.6]); // tentáculos enroscados en el casco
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
    case 'onda': { // ola del tenazazo del cangrejo: se brinca
      const agua = new THREE.MeshStandardMaterial({ color: '#4fd8ff', emissive: '#1aa6d6', emissiveIntensity: 0.8, transparent: true, opacity: 0.88, flatShading: true });
      const ola = new THREE.CylinderGeometry(0.62, 0.62, 2.4, 12, 1, false, 0, Math.PI); // media luna de agua
      add(g, ola, agua, [0, 0.05, 0], [0, 0, Math.PI / 2]);
      const esp = E('#ffffff', 0.9); for (let k = 0; k < 7; k++) add(g, esf(0.16 + (k % 2) * 0.06, 6, 4), esp, [-1.05 + k * 0.35, 0.62 + (k % 2) * 0.06, 0.08]); // espuma
      add(g, B(2.5, 0.06, 1.3), new THREE.MeshBasicMaterial({ color: '#bff4ff', transparent: true, opacity: 0.45, depthWrite: false }), [0, 0.04, 0.2]);
      info = { tipo: 'onda', h: 0.95, largo: 0.8, anim: (o, dt, t) => { o.children[0].scale.y = 1 + Math.sin(t * 14) * 0.06; } }; break;
    }
    case 'burbuja': { // burbujotas del cangrejo: agáchate (Daniel: que se noten más)
      const m = new THREE.MeshStandardMaterial({ color: '#4fd6ff', emissive: '#1aa8ff', emissiveIntensity: 1.0, transparent: true, opacity: 0.5, roughness: 0.05, depthWrite: false });
      const bordo = new THREE.MeshBasicMaterial({ color: '#0f7fd0', transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false });
      const brillo = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false });
      const bs = [];
      [[-0.6, 2.25, 0.85], [0.55, 2.1, 0.75], [0, 3.05, 0.6], [1.05, 2.9, 0.35], [-1.1, 3.0, 0.3]].forEach(([x, y, r]) => { const b = grupo(g, [x, y, 0]);
        add(b, esf(r, 14, 10), m); add(b, esf(r * 1.06, 14, 10), bordo); add(b, esf(r * 0.22, 8, 6), brillo, [-r * 0.4, r * 0.42, r * 0.6], [0, 0, 0], [1.3, 0.8, 0.6]); bs.push(b); });
      add(g, new THREE.RingGeometry(0.5, 0.9, 20), new THREE.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), [0, 0.05, 0], [-Math.PI / 2, 0, 0]); // sombrita en el piso
      info = { tipo: 'burbujaJ', h: 1.75, largo: 0.9, nob: true, alto: true, anim: (o, dt, t) => bs.forEach((b, i) => { const k = 1 + Math.sin(t * 7 + i * 1.7) * 0.07; b.scale.set(k, 2 - k, k); b.position.y += Math.sin(t * 3 + i) * dt * 0.3; }) }; break;
    }
    case 'troncoJ': { // tronco que avienta el Skunk Ape rodando: se brinca
      const rueda = grupo(g, [0, 0.55, 0]); rueda.add(troncoModelo(0.55, 2.3));
      add(g, new THREE.CircleGeometry(1, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }), [0, 0.03, 0], [-Math.PI / 2, 0, 0], [1.4, 0.6, 1]);
      info = { tipo: 'troncoJ', h: 1.05, largo: 1.1, rueda }; break;
    }
    case 'gelatina': { // baba verde del alien: se brinca
      const m = new THREE.MeshStandardMaterial({ color: '#7df96a', emissive: '#3fdc4a', emissiveIntensity: 0.7, transparent: true, opacity: 0.85, roughness: 0.2, flatShading: true });
      add(g, esf(0.85, 10, 6), m, [0, 0.15, 0], [0, 0, 0], [1.25, 0.6, 0.8]); add(g, esf(0.3, 8, 6), m, [0.5, 0.55, 0.1]); add(g, esf(0.22, 8, 6), m, [-0.45, 0.45, -0.1]);
      add(g, esf(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: '#eaffd9' }), [-0.25, 0.6, 0.45]);
      info = { tipo: 'gelatina', h: 0.85, largo: 1.0, bob: false, anim: (o, dt, t) => { const k = 1 + Math.sin(t * 9 + o.id) * 0.08; o.scale.set(k, 2 - k, k); } }; break;
    }
    case 'rayo': { // rayo láser que el ovni dispara al piso y va quemando el carril hacia Croco: cámbiate de carril
      const glow = new THREE.MeshBasicMaterial({ color: '#7dffb0', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
      const nucleo = new THREE.MeshBasicMaterial({ color: '#f4fff8', transparent: true, opacity: 0.95, depthWrite: false });
      const haz = grupo(g); add(haz, cil(0.28, 0.28, 1, 8, 1), glow, [0, 0.5, 0]); add(haz, cil(0.1, 0.1, 1, 6, 1), nucleo, [0, 0.5, 0]);
      add(g, new THREE.RingGeometry(0.3, 1.3, 20), new THREE.MeshBasicMaterial({ color: '#bfe2ff', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0.07, 0], [-Math.PI / 2, 0, 0]);
      const chispas = []; for (let k = 0; k < 6; k++) chispas.push(add(g, B(0.12, 0.12, 0.12), E('#d9ffe8', 2), [0, 0.3, 0]));
      add(g, cil(0.5, 0.75, 1.6, 10, 1), new THREE.MeshBasicMaterial({ color: '#e4f3ff', transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0.8, 0]);
      const v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
      info = { tipo: 'rayoJ', h: 12, largo: 1.6, nob: true, anim: (o, dt, t, J) => {
        if (J && J.id === 'ovni') { const ufo = J.g.position; v.set(ufo.x - o.position.x, ufo.y - 0.6 - o.position.y, ufo.z - o.position.z); const L = v.length(); haz.visible = true; haz.scale.set(1, L, 1); haz.quaternion.setFromUnitVectors(up, v.normalize()); }
        else haz.visible = false;
        chispas.forEach((c, i) => { const a = t * 9 + i * 1.05, u = (t * 3 + i * 0.37) % 1; c.position.set(Math.cos(a) * u * 1.3, 0.2 + u * 1.4 - u * u * 1.2, Math.sin(a) * u * 1.3); });
      } }; break;
    }
    case 'choque': { // onda de choque del disparo del alien al piso: cubre los 3 carriles, se brinca
      const m = new THREE.MeshBasicMaterial({ color: '#8dffbf', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const anillo = add(g, new THREE.TorusGeometry(1, 0.06, 6, 48), m, [0, 0.35, 0], [Math.PI / 2, 0, 0]);
      const pared = add(g, new THREE.CylinderGeometry(1, 1, 0.7, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#5dffa0', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), [0, 0.35, 0]);
      const piso = add(g, new THREE.RingGeometry(0.85, 1, 48), new THREE.MeshBasicMaterial({ color: '#d8ffe8', transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }), [0, 0.05, 0], [-Math.PI / 2, 0, 0]);
      info = { tipo: 'choqueVis', anillo, pared, piso }; break;
    }
    case 'avisoChoque': { // aviso en el piso antes de la onda de choque del alien: franja verde con flechas hacia arriba = ¡BRINCA!
      const m = new THREE.MeshBasicMaterial({ color: '#00ff66', transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide });
      const fr = new THREE.MeshBasicMaterial({ color: '#00a844', transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide });
      add(g, new THREE.PlaneGeometry(8.6, 2.8), fr, [0, 0.05, 0], [-Math.PI / 2, 0, 0]);
      const sh = new THREE.Shape(); sh.moveTo(0, 0.55); sh.lineTo(0.7, -0.15); sh.lineTo(0.42, -0.15); sh.lineTo(0, 0.27); sh.lineTo(-0.42, -0.15); sh.lineTo(-0.7, -0.15); sh.lineTo(0, 0.55);
      const geo = new THREE.ShapeGeometry(sh); const fl = [];
      [-2.9, 0, 2.9].forEach(x => [0.45, -0.25].forEach(z => { const f = add(g, geo, m, [x, 0.07, z * 1.5], [-Math.PI / 2, 0, 0], [1.5, 1.5, 1]); fl.push(f); }));
      info = { tipo: 'avisoChoque', anim: (o, dt, t) => { m.opacity = 0.6 + 0.4 * Math.abs(Math.sin(t * 9)); fr.opacity = 0.25 + 0.3 * Math.abs(Math.sin(t * 9)); } }; break;
    }
    case 'choqueCol': { info = { tipo: 'choqueJ', h: 0.8, largo: 0.7 }; break; } // parte invisible que pega (una por carril)
    case 'bolaJ': { // bola de energía que dispara el alien al piso
      add(g, esf(0.55, 10, 8), E('#b6ffd2', 2.2)); add(g, esf(0.95, 10, 8), new THREE.MeshBasicMaterial({ color: '#5dffa0', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
      info = { tipo: 'bolaJ' }; break;
    }
    case 'tentaculo': { // tentazo del pulpo: cámbiate de carril
      const mor = M('#34433f'), morC = M('#4a5c54');
      for (let k = 0; k < 6; k++) { add(g, cil(0.5 - k * 0.05, 0.5 - k * 0.05, 1.05, 8), k % 2 ? morC : mor, [0, 0.45, -2.6 + k * 1.0], [Math.PI / 2, 0, 0]); add(g, esf(0.12, 5, 4), M('#a8b59a'), [0.4, 0.5, -2.6 + k * 1.0]); }
      info = { tipo: 'tentaculo', h: 1.0, largo: 6, nob: true }; break;
    }
    case 'erizo': { // erizo de mar flotando: se brinca
      add(g, esf(0.5, 8, 6), M('#3a1f5c'), [0, 0.55, 0]);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, b = (i % 5) * 0.6 - 1.2; const v = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); const c = add(g, new THREE.ConeGeometry(0.07, 0.55, 4), M('#5a3a8c'), [v.x * 0.6, 0.55 + v.y * 0.6, v.z * 0.6]); c.lookAt(v.multiplyScalar(5).add(new THREE.Vector3(0, 0.55, 0))); c.rotateX(Math.PI / 2); }
      info = { tipo: 'erizo', h: 0.8, largo: 0.9 }; break;
    }
    case 'panal': { // colmena de abejas: agárrala y se la avientas al Skunk Ape
      const oro = E('#ffb81c', 0.45), oroO = M('#d98a10'), miel = E('#ffd23f', 0.9);
      const col = grupo(g, [0, 1.25, 0]);
      for (let k = 0; k < 5; k++) { const r = 0.62 - Math.abs(k - 1.6) * 0.13; add(col, esf(r, 12, 6), k % 2 ? oro : oroO, [0, -0.55 + k * 0.3, 0], [0, 0, 0], [1, 0.42, 1]); }
      add(col, esf(0.17, 8, 6), NEG, [0, -0.15, 0.56], [0, 0, 0], [1.2, 0.8, 0.5]); // entrada
      for (let k = 0; k < 3; k++) add(col, new THREE.ConeGeometry(0.07, 0.3, 5), miel, [-0.3 + k * 0.3, -0.85 - (k % 2) * 0.08, 0.3], [Math.PI, 0, 0]); // gotas de miel
      const abejas = []; const am = E('#ffd000', 0.6); for (let k = 0; k < 4; k++) { const a = grupo(g); add(a, esf(0.11, 6, 5), am, [0, 0, 0], [0, 0, 0], [1.3, 1, 1]); add(a, B(0.05, 0.2, 0.24), NEG, [0, 0, 0]); add(a, B(0.24, 0.02, 0.12), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.7 }), [0, 0.1, 0]); abejas.push(a); }
      const halo = add(g, new THREE.RingGeometry(1.0, 1.2, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }), [0, 1.3, 0]);
      info = { tipo: 'panal', halo, anim: (o, dt, t) => abejas.forEach((a, i) => { const w = t * (4 + i) + i * 1.6; a.position.set(Math.cos(w) * (0.9 + i * 0.1), 1.3 + Math.sin(w * 1.7) * 0.4, Math.sin(w) * (0.9 + i * 0.1)); a.rotation.y = -w; }) }; break;
    }
    case 'cebollaJ': { // cebolla cambray brillando: agárrala y Croco se la avienta al ovni (Daniel: la rampa se sentía forzada)
      const bl = M('#f6f2e6'), ve = M('#5fbf3a'), ra = M('#d9cfae');
      const c = grupo(g, [0, 1.15, 0]); add(c, esf(0.5, 12, 9), bl, [0, 0, 0], [0, 0, 0], [1, 0.9, 1]); add(c, new THREE.ConeGeometry(0.16, 0.35, 8), bl, [0, 0.55, 0]);
      [-0.12, 0, 0.12].forEach((x, i) => add(c, cil(0.05, 0.07, 1.1, 5), ve, [x, 1.15, 0], [0, 0, (i - 1) * 0.25]));
      for (let k = 0; k < 5; k++) add(c, cil(0.012, 0.012, 0.25, 3), ra, [Math.cos(k) * 0.15, -0.5, Math.sin(k) * 0.15], [0.4 * Math.cos(k), 0, 0.4 * Math.sin(k)]);
      const halo = add(g, new THREE.RingGeometry(1.0, 1.2, 24), new THREE.MeshBasicMaterial({ color: '#7df9c4', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }), [0, 1.3, 0]);
      info = { tipo: 'panal', halo, cebolla: true }; break;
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
  cangrejo: { nombre: 'ESPÉCIMEN 36', sub: 'EL CANGREJO DE PELICAN VALLEY', col: '#ff8a1e', pasos: ['ESQUIVA', 'BRÍNCALE ENCIMA', '3 GOLPES'] },
  bigfoot: { nombre: 'SKUNK APE', sub: 'EL SIMIO ZORRILLO', col: '#9bdc3c', pasos: ['ESQUIVA', 'AGARRA EL PANAL', '3 GOLPES'] },
  ovni: { nombre: 'EL OVNI', sub: 'DE KELLY COUNTY', col: '#bfe2ff', pasos: ['ESQUIVA', 'AGARRA LA CEBOLLA', '3 GOLPES'] },
  pulpo: { nombre: 'EL KRAKEN', sub: 'DE CATALAN BAY', col: '#6fd6c2', pasos: ['ESQUIVA', 'MÉTETE A LAS BURBUJAS', '3 GOLPES'] },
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
  const W = innerWidth, H = innerHeight, sitios = [[0.5, 0.45, 1.3], [0.15, 0.18, 0.95], [0.85, 0.2, 0.92], [0.14, 0.6, 0.9], [0.87, 0.64, 0.9], [0.5, 0.07, 0.75], [0.5, 0.86, 0.85], [0.12, 0.93, 0.62], [0.9, 0.94, 0.62]]; // Daniel: que se alcance a ver tantito entre las gotas
  sitios.forEach(([x, y, k], i) => { const tam = Math.min(W, H) * 0.95 * k, g = document.createElement('div'); g.className = 'gota';
    g.style.cssText = `left:${x * W - tam / 2}px;top:${y * H - tam * 0.55}px;width:${tam}px;height:${tam * 1.43}px;--r:${(rnd() * 40 - 20).toFixed(0)}deg;animation-delay:${i * 0.07}s`;
    g.innerHTML = manchaSVG(rnd); el.appendChild(g); });
  _tintaT = setTimeout(() => tinta(false), 2900); // se va sola
}
