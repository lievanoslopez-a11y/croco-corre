// hornear.js — optimización: junta las piezas fijas de cada objeto en pocas mallas.
// Cada objeto del juego está hecho de muchas cajitas (un edificio puede tener 30). Cada cajita
// es una llamada de dibujo para la tarjeta de video, y eso es lo que da tirones en el celular.
// Aquí las piezas que nunca se mueven por sí solas se juntan en una sola malla por tipo de
// material, con el color de cada pieza guardado en sus vértices. Se ve igual, pero se dibuja
// con muchas menos llamadas.
// Lo que sí se anima (lo que el juego guarda en userData o busca por nombre) se deja intacto.
import * as THREE from 'three';

const _mats = new Map(); // un material compartido por cada "firma" de material
const _inv = new THREE.Matrix4(), _m = new THREE.Matrix4(), _nm = new THREE.Matrix3();

function firma(m) {
  const h = (c) => (c ? c.getHexString() : '-');
  return [m.type, m.roughness, m.metalness, m.flatShading ? 1 : 0, h(m.emissive), m.emissiveIntensity, m.map ? m.map.uuid : '-',
    m.side, m.fog ? 1 : 0, m.toneMapped ? 1 : 0, m.depthWrite ? 1 : 0, m.alphaTest, m.wireframe ? 1 : 0].join('|');
}
function materialHorneado(m) {
  const k = firma(m);
  let r = _mats.get(k);
  if (!r) { r = m.clone(); r.vertexColors = true; r.color.set('#ffffff'); r.userData = { horneado: true }; _mats.set(k, r); }
  return r;
}
// referencias que el juego usa para animar: cualquier Object3D dentro de userData (también anidado)
function juntarProtegidos(raiz) {
  const set = new Set();
  const ver = (v, d) => {
    if (!v || d > 4) return;
    if (v.isObject3D) { set.add(v); return; }
    if (Array.isArray(v)) { v.forEach(x => ver(x, d + 1)); return; }
    if (typeof v === 'object' && v.constructor === Object) for (const k in v) ver(v[k], d + 1);
  };
  raiz.traverse(o => { if (o.name) set.add(o); for (const k in o.userData) ver(o.userData[k], 0); });
  set.add(raiz);
  return set;
}
function sePuede(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible) return false;
  const m = o.material; if (!m || Array.isArray(m)) return false;
  if (m.transparent || m.vertexColors || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshBasicMaterial || m.isMeshPhongMaterial)) return false;
  const g = o.geometry; if (!g || !g.attributes.position || g.userData.compartida || g.morphAttributes.position) return false;
  if (o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return false;
  return true;
}

// Junta las piezas fijas. Devuelve el mismo objeto (ya optimizado).
export function hornear(raiz) {
  if (Array.isArray(raiz)) { if (raiz[0] && raiz[0].isObject3D) hornear(raiz[0]); return raiz; }
  if (!raiz || !raiz.isObject3D) return raiz;
  const prot = juntarProtegidos(raiz);
  raiz.updateMatrixWorld(true);
  // ancla = el antepasado protegido más cercano (o la raíz); las piezas se juntan dentro de él
  const grupos = new Map(); // ancla -> firma -> [mallas]
  raiz.traverse(o => {
    if (o === raiz || prot.has(o) || !sePuede(o)) return;
    let a = o.parent, oculto = false;
    while (a && !prot.has(a)) { if (!a.visible) oculto = true; a = a.parent; }
    if (!a || oculto) return;
    for (let p = o.parent; p !== a; p = p.parent) if (!p.visible) return;
    _m.copy(o.matrixWorld); if (_m.determinant() < 0) return; // espejos: se quedan como están
    let porFirma = grupos.get(a); if (!porFirma) grupos.set(a, porFirma = new Map());
    const k = firma(o.material); let l = porFirma.get(k); if (!l) porFirma.set(k, l = []); l.push(o);
  });
  for (const [ancla, porFirma] of grupos) {
    _inv.copy(ancla.matrixWorld).invert();
    for (const lista of porFirma.values()) {
      if (lista.length < 2) continue;
      const geo = juntar(lista, _inv); if (!geo) continue;
      const malla = new THREE.Mesh(geo, materialHorneado(lista[0].material));
      malla.renderOrder = lista[0].renderOrder; malla.frustumCulled = lista.every(x => x.frustumCulled);
      ancla.add(malla);
      lista.forEach(x => { x.parent.remove(x); x.geometry.dispose(); });
    }
  }
  // quita grupos que se quedaron vacíos (y que nadie usa)
  const vacios = []; raiz.traverse(o => { if (o !== raiz && !prot.has(o) && !o.isMesh && o.type === 'Group' && o.children.length === 0) vacios.push(o); });
  vacios.forEach(o => o.parent && o.parent.remove(o));
  return raiz;
}

function juntar(lista, inv) {
  let nv = 0, ni = 0; const conUV = lista.some(o => o.geometry.attributes.uv);
  for (const o of lista) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  if (nv === 0) return null;
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = conUV ? new Float32Array(nv * 2) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0; const v = new THREE.Vector3();
  for (const o of lista) {
    const g = o.geometry; if (!g.attributes.normal) g.computeVertexNormals();
    _m.multiplyMatrices(inv, o.matrixWorld); _nm.getNormalMatrix(_m);
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n = P.count;
    const c = o.material.color || { r: 1, g: 1, b: 1 };
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(_m); pos[(ov + i) * 3] = v.x; pos[(ov + i) * 3 + 1] = v.y; pos[(ov + i) * 3 + 2] = v.z;
      v.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize(); nor[(ov + i) * 3] = v.x; nor[(ov + i) * 3 + 1] = v.y; nor[(ov + i) * 3 + 2] = v.z;
      col[(ov + i) * 3] = c.r; col[(ov + i) * 3 + 1] = c.g; col[(ov + i) * 3 + 2] = c.b;
      if (uv && U) { uv[(ov + i) * 2] = U.getX(i); uv[(ov + i) * 2 + 1] = U.getY(i); }
    }
    if (g.index) { const I = g.index.array; for (let j = 0; j < I.length; j++) idx[oi + j] = I[j] + ov; oi += I.length; }
    else { for (let j = 0; j < n; j++) idx[oi + j] = ov + j; oi += n; }
    ov += n;
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  r.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (uv) r.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  r.setIndex(new THREE.BufferAttribute(idx, 1)); r.computeBoundingSphere(); r.computeBoundingBox();
  return r;
}
