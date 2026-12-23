// TOP de jugadores (Supabase). El juego funciona igual sin internet: lo que no se pudo mandar se manda después.
// Para conectar: pon aquí la Project URL y la clave "anon public" de Supabase (Settings → API).
export const TOP_URL = 'https://vodiryyrwdzrtajgzvpx.supabase.co';
export const TOP_KEY = 'sb_publishable_581o_0Ku2tpXLHx5ywxO3Q_Co0vDOLX';
export const COSTO_NOMBRE = 500; // billetes para cambiarte el nombre (una vez cada 24 h)

const listo = () => !!(TOP_URL && TOP_KEY);
let G = null; // { save: () => save, guardar, fmt, alPagar, sonido }

async function rpc(fn, args) {
  if (!listo()) throw new Error('sin_config');
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(`${TOP_URL.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, { method: 'POST', signal: ctl.signal,
      headers: { apikey: TOP_KEY, ...(TOP_KEY.startsWith('sb_') ? {} : { Authorization: `Bearer ${TOP_KEY}` }), 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error('http_' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
const secreto = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); };
function jug() { const s = G.save(); if (!s.jugador) { s.jugador = { id: uuid(), sec: secreto(), nombre: '', registrado: false, pend: 0, cambio: 0 }; G.guardar(); } return s.jugador; }

export function limpiarNombre(n) { return String(n || '').replace(/\s+/g, ' ').trim().slice(0, 12); }
const NOMBRE_OK = /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ ._-]{3,12}$/;
// groserías y obscenidades (español, dominicano e inglés). También cacha trucos: pvt4, puuuta, p.u.t.a, berga, kabron
const FEAS = /(puta|puto|putit|pendej|verga|vrga|vergu|mierda|culer|(^|[^i])culo|culio|culia|culiao|marica|maricon|joto|chinga|chingad|chingue|cabron|pinga|mamaguevo|mamahuevo|mamaguebo|huevon|guevon|pinche|pinchi|chingon|chingona|ojete|hdp|hijueputa|hijoeputa|hijodeputa|malparid|gonorea|prostitut|folar|cojer|cojid|chupala|chupamel|mamada|mamamela|tetas|tetona|vagina|semen|violar|violad|violacion|violador|singar|singao|singad|nalgona|panocha|conchetu|ctm|ptm|qlo|qliao|fuck|fuk|fck|shit|bitch|btch|biatch|cunt|dick|dik|pusy|ashole|bastard|slut|whore|niga|niger|fagot|porn|sexo|penis|rapist|retard|hentai|onlyfans|xvideo|pornhub|nazi|hitler|pene(?!lope)|nalga|pajer|dildo|cogid)/;
function variantes(n) {
  let b = n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ ._-]/g, '')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/9/g, 'g');
  const vs = [b, b.replace(/v/g, 'u'), b.replace(/k/g, 'c'), b.replace(/b/g, 'v'), b.replace(/q/g, 'c'), b.replace(/x/g, 'ch')];
  return vs.concat(vs.map(v => v.replace(/(.)\1+/g, '$1')));
}
function nombreValido(n) {
  if (!NOMBRE_OK.test(n)) return 'Usa de 3 a 12 letras o números';
  if (variantes(n).some(v => FEAS.test(v))) return 'Ese nombre no se puede, mi loco';
  return '';
}

// ---------- registro y récord ----------
async function asegurarRegistro() {
  const j = jug(); if (j.registrado || !j.nombre) return j.registrado;
  try { const r = await rpc('registrar', { p_id: j.id, p_secreto: j.sec, p_nombre: j.nombre });
    if (r === 'ok' || r === 'ya_existe') { j.registrado = true; G.guardar(); return true; }
    if (r === 'ocupado') { j.nombre = ''; G.guardar(); pedirNombre(); } // alguien lo agarró mientras jugabas sin internet
  } catch (e) {}
  return false;
}
export async function empezar() { const j = jug(); if (!listo() || !j.nombre) return; if (await asegurarRegistro()) rpc('empezar_partida', { p_id: j.id, p_secreto: j.sec }).catch(() => {}); }
// al perder: manda la distancia y regresa tu puesto (o null)
export async function guardar(metros) {
  const j = jug(); metros = Math.floor(metros); if (!listo() || !j.nombre || metros < 1) return null;
  if (!(await asegurarRegistro())) return null;
  try { const p = await rpc('guardar_record', { p_id: j.id, p_secreto: j.sec, p_metros: metros }); if (p) { j.puesto = p; G.guardar(); } return p; } catch (e) { return null; }
}

// ---------- pantallas ----------
const css = `
#nomBox{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(20,4,38,.82);backdrop-filter:blur(4px)}
#nomBox .c{width:min(380px,100%);background:var(--mor);border:3px solid var(--ama);border-radius:22px;padding:20px 18px;display:grid;gap:12px;text-align:center;box-shadow:0 10px 0 rgba(0,0,0,.35)}
#nomBox h3{margin:0;font:30px Pricedown,Impact;color:var(--ama);letter-spacing:.02em}
#nomBox p{margin:0;font:600 15px Montserrat,system-ui;color:var(--cre);opacity:.85}
#nomBox input{width:100%;height:56px;border-radius:14px;border:3px solid var(--tur);background:#1a0630;color:#fff;font:26px Anton,Impact;text-align:center;letter-spacing:.04em;outline:none}
#nomBox .err{min-height:18px;font:700 14px Montserrat,system-ui;color:#ff8fc4}
#nomBox .fila{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#top{position:fixed;inset:0;z-index:55;background:var(--mor);display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) 0 0}
#top header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 14px 8px}
#top h2{margin:0;font:40px Pricedown,Impact;color:var(--ama);line-height:1}
#top header small{display:block;font:600 13px Montserrat,system-ui;color:var(--cre);opacity:.8}
#tLista{flex:1;overflow-y:auto;padding:20px 12px 120px;display:grid;align-content:start;gap:6px;-webkit-overflow-scrolling:touch}
.tf{display:grid;grid-template-columns:52px 1fr auto;align-items:center;gap:10px;min-height:50px;padding:6px 12px 6px 6px;border-radius:12px;background:#3a1660;border:2px solid #4b2178;content-visibility:auto;contain-intrinsic-size:auto 50px}
.tf .n{height:38px;display:grid;place-items:center;border-radius:9px;background:rgba(0,0,0,.25);font:22px Anton,Impact;color:#cbb6e6}
.tf .nm{font:22px Anton,Impact;color:#fff;letter-spacing:.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tf .m{font:22px Anton,Impact;color:var(--tur)}
.tf.t10{border-color:var(--tur);background:#33206a}
.tf.t5{border-color:#c58bff;background:linear-gradient(90deg,#4a1f86,#3a1660);box-shadow:0 0 12px rgba(197,139,255,.35)}
.tf.t3 .n{background:#cd7f32;color:#fff}.tf.t3{border-color:#cd7f32;background:linear-gradient(90deg,#5a2f3a,#3a1660)}
.tf.t2 .n{background:#cfd8e3;color:var(--mor)}.tf.t2{border-color:#cfd8e3;background:linear-gradient(90deg,#4b4f78,#3a1660)}
.tf.t1{min-height:66px;border:3px solid var(--ama);background:linear-gradient(90deg,#8a5a00,#5b2a7a 60%,#3a1660);box-shadow:0 0 18px rgba(255,209,102,.5)}
.tf.t1 .n{background:var(--ama);color:var(--mor);height:50px;font-size:28px;position:relative}
.tf.t1 .n::before{content:"👑";position:absolute;top:-17px;font-size:20px}
.tf.t1 .nm,.tf.t1 .m{font-size:27px;color:var(--ama)}
.tf.yo{outline:3px solid var(--nar);outline-offset:1px}
.tSep{font:14px Anton,Impact;letter-spacing:.12em;color:var(--ama);opacity:.8;text-align:center;padding:6px 0 0}
#tYo{position:absolute;left:0;right:0;bottom:0;padding:10px 12px max(12px,env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(42,10,74,0),var(--mor) 30%);display:grid;gap:8px}
#tYo .tf{background:linear-gradient(90deg,#ff9a3c,#e8632a);border:3px solid #ffcf8a;min-height:58px}
#tYo .tf .n{background:#ffd166;color:var(--mor)}#tYo .tf .m{color:#fff}
#tYo .acc{display:flex;gap:8px;justify-content:center}
#tYo .acc button{font:15px Anton,Impact;letter-spacing:.04em;padding:8px 14px;border-radius:10px;background:#fff;color:var(--mor)}
#tMsg{font:600 15px Montserrat,system-ui;color:var(--cre);text-align:center;padding:30px 20px;opacity:.85}
`;
let armado = false;
function armar() {
  if (armado) return; armado = true;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', `
<section id="nomBox" class="oculto" role="dialog" aria-modal="true"><div class="c">
  <h3 id="nomT">¿CÓMO TE LLAMAS?</h3>
  <p id="nomP">Así vas a salir en el TOP de los que llegan más lejos.</p>
  <input id="nomIn" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Tu nombre">
  <div class="err" id="nomErr"></div>
  <button id="nomOk" class="btn jugar">¡LISTO!</button>
  <button id="nomNo" class="btn sec oculto">CANCELAR</button>
</div></section>
<section id="top" class="oculto">
  <header><div><h2>TOP</h2><small>Los que han llegado más lejos</small></div><button class="cerrar" id="topCerrar" aria-label="Cerrar">✕</button></header>
  <div id="tLista"></div>
  <div id="tYo"></div>
</section>`);
  const $ = id => document.getElementById(id);
  $('topCerrar').onclick = () => $('top').classList.add('oculto');
  $('nomNo').onclick = () => $('nomBox').classList.add('oculto');
  $('nomIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('nomOk').click(); });
  $('nomIn').addEventListener('input', () => { $('nomErr').textContent = ''; });
  $('nomOk').onclick = enviarNombre;
}
let modoNombre = 'nuevo';
export function pedirNombre(cambiar = false) {
  armar(); const $ = id => document.getElementById(id); const j = jug(); modoNombre = cambiar ? 'cambiar' : 'nuevo';
  const feo = !cambiar && nombreFeo();
  $('nomT').textContent = cambiar ? 'CAMBIAR NOMBRE' : feo ? 'PONTE OTRO NOMBRE' : '¿CÓMO TE LLAMAS?';
  $('nomP').textContent = cambiar ? `Cuesta ${G.fmt(COSTO_NOMBRE)} y lo puedes cambiar una vez cada 24 horas.` : feo ? 'Ese nombre no se puede usar en el TOP. Escoge otro, este cambio es gratis.' : 'Así vas a salir en el TOP de los que llegan más lejos.';
  $('nomNo').classList.toggle('oculto', !cambiar); $('nomIn').value = cambiar ? j.nombre : ''; $('nomErr').textContent = '';
  $('nomBox').classList.remove('oculto'); setTimeout(() => $('nomIn').focus(), 60);
}
// también si tu nombre quedó prohibido con el filtro nuevo (te deja poner otro gratis)
const nombreFeo = () => !!jug().nombre && !!nombreValido(jug().nombre);
export const necesitaNombre = () => !jug().nombre || nombreFeo();
async function enviarNombre() {
  const $ = id => document.getElementById(id); const j = jug(); const n = limpiarNombre($('nomIn').value); const malo = nombreValido(n);
  if (malo) { $('nomErr').textContent = malo; return; }
  const btn = $('nomOk'); btn.disabled = true; const antes = btn.textContent; btn.textContent = '...';
  try {
    if (modoNombre === 'nuevo' && j.registrado) { // ya registrado con un nombre que ahora está prohibido: cambio gratis
      let r; try { r = await rpc('cambiar_nombre', { p_id: j.id, p_secreto: j.sec, p_nombre: n }); } catch (e) { $('nomErr').textContent = 'Necesitas internet para cambiarlo'; return; }
      if (r === 'ok') { j.nombre = n; j.cambio = Date.now(); G.guardar(); cerrar(); }
      else if (String(r).startsWith('espera:')) { const s = +r.split(':')[1]; $('nomErr').textContent = `Podrás cambiarlo en ${Math.ceil(s / 3600)} h`; }
      else $('nomErr').textContent = r === 'ocupado' ? 'Ese nombre ya lo tiene alguien, prueba otro' : 'Ese nombre no se puede, mi loco';
    } else if (modoNombre === 'nuevo') {
      if (!listo()) { j.nombre = n; G.guardar(); cerrar(); return; } // todavía sin servidor: se registra después
      let r; try { r = await rpc('registrar', { p_id: j.id, p_secreto: j.sec, p_nombre: n }); } catch (e) { j.nombre = n; G.guardar(); cerrar(); return; } // sin internet: se registra luego
      if (r === 'ok' || r === 'ya_existe') { j.nombre = n; j.registrado = true; G.guardar(); cerrar(); }
      else $('nomErr').textContent = r === 'ocupado' ? 'Ese nombre ya lo tiene alguien, prueba otro' : 'Ese nombre no se puede, mi loco';
    } else {
      if (n === j.nombre) { cerrar(); return; }
      if (G.save().cartera < COSTO_NOMBRE) { $('nomErr').textContent = `Te faltan ${G.fmt(COSTO_NOMBRE - G.save().cartera)}`; return; }
      if (!(await asegurarRegistro())) { $('nomErr').textContent = 'Necesitas internet para cambiarlo'; return; }
      let r; try { r = await rpc('cambiar_nombre', { p_id: j.id, p_secreto: j.sec, p_nombre: n }); } catch (e) { $('nomErr').textContent = 'Necesitas internet para cambiarlo'; return; }
      if (r === 'ok') { G.save().cartera -= COSTO_NOMBRE; j.nombre = n; j.cambio = Date.now(); G.guardar(); G.alPagar && G.alPagar(); cerrar(); abrir(); }
      else if (String(r).startsWith('espera:')) { const s = +r.split(':')[1]; const h = Math.floor(s / 3600), m = Math.ceil((s % 3600) / 60); $('nomErr').textContent = `Podrás cambiarlo en ${h ? h + ' h ' : ''}${m} min`; }
      else $('nomErr').textContent = r === 'ocupado' ? 'Ese nombre ya lo tiene alguien, prueba otro' : 'Ese nombre no se puede, mi loco';
    }
  } finally { btn.disabled = false; btn.textContent = antes; }
  function cerrar() { $('nomBox').classList.add('oculto'); G.sonido && G.sonido(); }
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clase = p => p === 1 ? 't1' : p === 2 ? 't2' : p === 3 ? 't3' : p <= 5 ? 't5' : p <= 10 ? 't10' : '';
// nombres feos que se colaron antes del filtro: en la lista salen censurados
const mostrar = n => (n && nombreValido(String(n)) ? 'Censurado' : n);
const fila = (p, n, m, yo) => `<div class="tf ${clase(p)}${yo ? ' yo' : ''}"><span class="n">${p}</span><span class="nm">${esc(mostrar(n))}</span><span class="m">${Number(m).toLocaleString('es-MX')} m</span></div>`;
export async function abrir() {
  armar(); const $ = id => document.getElementById(id); const j = jug(); $('top').classList.remove('oculto');
  const L = $('tLista'), Y = $('tYo');
  const pie = (p, m) => `${fila(p ?? '—', nombreFeo() ? 'Tú' : (j.nombre || 'Tú'), m || 0, false)}<div class="acc"><button id="tNom">CAMBIAR NOMBRE · ${G.fmt(COSTO_NOMBRE)}</button></div>`;
  const ponerPie = (p, m) => { Y.innerHTML = pie(p, m); $('tNom').onclick = () => (j.nombre ? pedirNombre(true) : pedirNombre(false)); };
  ponerPie(j.puesto, null);
  if (!listo()) { L.innerHTML = '<div id="tMsg">El TOP se activa muy pronto. ¡Ve juntando metros!</div>'; return; }
  L.innerHTML = '<div id="tMsg">Cargando el TOP...</div>';
  try {
    await asegurarRegistro();
    const [lista, mio] = await Promise.all([rpc('top', { p_limite: 1000 }), rpc('mi_puesto', { p_id: j.id }).catch(() => [])]);
    const yo = Array.isArray(mio) && mio[0]; if (yo && yo.puesto) { j.puesto = yo.puesto; G.guardar(); }
    ponerPie(yo ? yo.puesto : null, yo ? yo.metros : 0);
    if (!lista.length) { L.innerHTML = '<div id="tMsg">Nadie ha corrido todavía. ¡Sé el primero!</div>'; return; }
    let h = ''; for (const r of lista) { if (r.puesto === 11) h += '<div class="tSep">— DEL 11 AL 1,000 —</div>'; h += fila(r.puesto, r.nombre, r.metros, yo && r.puesto === yo.puesto); }
    L.innerHTML = h;
  } catch (e) { L.innerHTML = '<div id="tMsg">No se pudo cargar el TOP. Revisa tu internet.</div>'; }
}
export function iniciar(g) { G = g; armar(); }
