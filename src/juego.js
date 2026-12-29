// CROCO CORRE LEONIDA v2: runner 3D de DATAZO. Croco corre por 4 niveles con tema propio, se sube a tráileres,
// agarra power-ups, cae del puente al mar y el perro en moto acuática lo lleva a la siguiente vuelta.
import * as THREE from 'three';
import { buildCroco, armDir } from './croco.js';
import { DATOS, QUIZ, pantalla } from './datos.js';
import { ZONAS, mezclaZona, crearCielo, crearSuelo, pintarSuelo, propZona, obstaculo, billete, tarjetaDato, puertasQuiz, confeti, lentesOro, ANCHO_CAMINO } from './mundo.js';
import { obstaculo2, plataforma, POWERS, powerUp, mochilaCohete, escudo, marcaPeligro, sombraCaida, avioneta, helicoptero, patrullaLateral, carroDeportivo, motoFondo, lancha, ave, explosion, peces, tortuga,
  grua, barBikers, coral, algas, barcoHundido, cofre, puenteLevadizo, perroMoto, efectosAgua, polvo, ovni } from './objetos.js';
import { SKINS } from './skins.js';
import { hornear } from './hornear.js';
import * as TOP from './top.js';
import { cangrejoJefe, bigfootJefe, ovniJefe, pulpoJefe, ataque, mostrarJefe, quitarTuto, pintarVida, quitarJefeUI, tinta, peligro, precargarFotos } from './jefes.js';

const $ = (id) => document.getElementById(id);
const CARRIL = 2.45, CARRILES = [-CARRIL, 0, CARRIL];
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------------- niveles ----------------
// obst: obstáculos del tema. mov: el que se mueve. plat: estilo de segundo piso. imp: imprevistos. vida: lo que pasa en el fondo.
const NIV = [
  { ...ZONAS[0], obst: ['cono', 'hielera', 'flamenco', 'voley', 'carrito', 'carrito', 'barrera', 'hielera'], mov: 'patinador', plat: 'trailer', imp: ['persecucion', 'patinadores'], vida: ['avioneta', 'gaviotas', 'lancha', 'persecucionFondo', 'gaviotas'] },
  { ...ZONAS[1], obst: ['langostera', 'pelicano', 'peaje', 'contenedor', 'barrera', 'cono', 'patrulla', 'langostera'], mov: null, plat: 'contenedor', imp: ['contenedorCae', 'contenedorCae', 'persecucion'], vida: ['pelicanos', 'lancha', 'helicoptero', 'lancha'] },
  { ...ZONAS[2], obst: ['caiman', 'tronco', 'rama', 'camioneta', 'caiman', 'barrera', 'tronco'], mov: 'moto', plat: 'troncos', imp: ['motosCortan', 'motosCortan', 'explosion'], vida: ['bikersFondo', 'helicoptero', 'bikersFondo', 'explosionFondo'] },
  { ...ZONAS[3], obst: ['medusa', 'red', 'cochehundido', 'mina', 'ancla', 'medusa', 'cochehundido'], mov: 'tiburon', plat: null, imp: ['tiburon', 'minaCae'], vida: ['peces', 'tortuga', 'peces'] },
  { ...ZONAS[4], obst: ['hielera', 'sillaPlaya', 'carrito', 'sombrillaCaida', 'tablas', 'voley', 'sillaPlaya', 'hielera', 'cono'], mov: 'carritoGolf', plat: 'remolque', imp: ['lanchaSuelta', 'patinadores', 'lanchaSuelta'], vida: ['gaviotas', 'lancha', 'avioneta', 'gaviotas', 'lancha'] },
  { ...ZONAS[5], obst: ['taxi', 'cuerda', 'vallaObra', 'andamio', 'cono', 'taxi', 'limusina', 'patrulla', 'cuerda', 'vallaObra'], mov: 'carroSale', plat: 'autobus', imp: ['helicoptero', 'carrosSalen', 'persecucion'], vida: ['helicoptero', 'persecucionFondo', 'avioneta', 'helicoptero'] },
  { ...ZONAS[6], obst: ['paca', 'pacaTorre', 'espantapajaros', 'cerca', 'tractor', 'paca', 'cerca', 'pacaTorre'], mov: 'gallina', plat: 'vagon', imp: ['fumigadora', 'gallinas', 'tractorEntra'], vida: ['aguilas', 'helicoptero', 'aguilas', 'avioneta'] },
  { ...ZONAS[7], obst: ['roca', 'rocaChica', 'tronco', 'fogata', 'rama', 'rocaChica', 'roca', 'fogata'], mov: 'oso', plat: 'caravana', imp: ['derrumbe', 'ovniRoba', 'derrumbe', 'ovniRoba'], vida: ['ovniFondo', 'aguilas', 'helicoptero', 'aguilas'] },
];
const PANTANO = 2, MAR = 3, PG = 4, VC = 5, AMB = 6, KALAGA = 7, ANG_PUENTE = 0.62, HOJA = 6;
const conSiguiente = (n) => n !== PANTANO && n !== KALAGA && n !== MAR; // niveles que pasan al siguiente sin evento (pantano acaba en el puente, Kalaga en el ovni)
// RUTA: cada partida empieza en un lugar al azar y recorre los 7 escenarios en orden revuelto; al acabar, otra ruta revuelta
const TIERRA = [0, 1, 2, 4, 5, 6, 7];
function nuevaRuta(evita) { let r; do { r = shuffle(TIERRA.slice()); } while (r[0] === evita); return r; }
const sigNivel = () => S.ri + 1 < S.ruta.length ? S.ruta[S.ri + 1] : S.rutaSig[0];
function avanzarRuta() { // pasa al siguiente lugar de la ruta; devuelve true si empezó una ruta nueva
  if (S.ri + 1 < S.ruta.length) { S.ri++; S.nivel = S.ruta[S.ri]; return false; }
  S.ruta = S.rutaSig; S.rutaSig = nuevaRuta(S.ruta[S.ruta.length - 1]); S.ri = 0; S.nivel = S.ruta[0]; S.rutas = (S.rutas || 1) + 1; return true;
}
function empezarRuta() { S.ruta = nuevaRuta(-1); S.rutaSig = nuevaRuta(S.ruta[S.ruta.length - 1]); S.ri = 0; S.rutas = 1; S.nivel = S.ruta[0]; }

// ---------------- guardado (solo en este navegador) ----------------
const KEY = 'croco_corre_v1';
let save = { vistos: [], mejor: 0, partidas: 0, cartera: 0, skins: ['clasico'], skin: 'clasico' };
function cargar(d) {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && Array.isArray(s.vistos)) save = { ...save, ...s }; } catch (e) {}
  if (d && Array.isArray(d.vistos) && d.vistos.length >= save.vistos.length && (d.partidas ?? 0) >= save.partidas) save = { ...save, ...d };
  if (!Array.isArray(save.skins)) save.skins = ['clasico']; if (!save.skins.includes('clasico')) save.skins.unshift('clasico');
  { // skins que ya no están en la tienda: se te devuelve lo que pagaste
    const VIEJAS = { turista: 250, basket: 450, uni: 700, pantano: 900, pixel: 1200, neon: 1500 }; let dev = 0;
    save.skins = save.skins.filter(id => { if (SKINS.some(s => s.id === id)) return true; dev += VIEJAS[id] || 0; return false; });
    if (dev) save.cartera = (save.cartera || 0) + dev; if (!SKINS.some(s => s.id === save.skin)) save.skin = 'clasico'; }
  if (typeof save.cartera !== 'number') save.cartera = 0;
}
function guardar() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

// ---------------- audio ----------------
// mezcla: música base / mientras habla Croco (antes 0.32 -> 0.1, la música casi desaparecía)
const MV = { base: 0.4, duck: 0.28, vozLUFS: -17.5 };
const AU = { ctx: null, bufs: {}, music: null, mGain: null, mFiltro: null, vGain: null, sGain: null, an: null, voz: null, vozFin: 0, mute: false, ruido: null };
// iPhone/Safari: al volver a la pestaña el audio se queda 'interrupted' o mudo aunque diga 'running'.
// En el siguiente toque se reanuda, se toca un sonido mudo (desbloquea la salida) y la música se vuelve a arrancar.
const ES_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function revivirAudio() {
  const c = AU.ctx; if (!c || (S.modo === 'juego' && S.pausa) || document.hidden) return;
  const parado = c.state !== 'running'; if (parado) c.resume().catch(() => {});
  try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {}
  if (!AU.revivir || !(parado || ES_IOS)) { if (!parado) AU.revivir = false; return; }
  AU.revivir = false;
  if (ES_IOS) { renacerAudio(); return; }
  const m = AU.music; if (!m || !m.buffer) return;
  try { m.stop(); } catch (e) {}
  const n = fuenteMusica(m.buffer, m.jefe); n.start(0, n.loopStart); AU.music = n;
}
// iPhone (Daniel, 24 dic: al salir de Safari y volver se quedaba todo mudo): el audio viejo de iOS a veces ya no saca
// sonido aunque diga que sí. Se cierra y se arma uno nuevo (dentro del toque), con los sonidos ya descargados.
function renacerAudio() {
  const viejo = AU.ctx; const jefe = !!(AU.music && AU.music.jefe);
  try { AU.music && AU.music.stop(); } catch (e) {} try { AU.voz && AU.voz.stop(); } catch (e) {}
  if (AU.intro) { try { AU.intro.s.stop(); AU.intro.m && AU.intro.m.stop(); } catch (e) {} AU.intro = null; }
  AU.music = null; AU.voz = null; AU.vozFin = 0; AU.ctx = null;
  try { viejo && viejo.close && viejo.close().catch(() => {}); } catch (e) {}
  audioInit(); const c = AU.ctx; if (!c) return;
  try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {}
  if (c.state !== 'running') c.resume().catch(() => {});
  if (AU.mute) { AU.mGain.gain.value = 0; AU.vGain.gain.value = 0; AU.sGain.gain.value = 0; }
  if (agua()) musicaAgua(true);
  if (jefe && S.jefe) musicaJefe(true);
}
function audioInit() {
  if (AU.ctx) { revivirAudio(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  const c = AU.ctx = new Ctx();
  AU.mFiltro = c.createBiquadFilter(); AU.mFiltro.type = 'lowpass'; AU.mFiltro.frequency.value = 18000;
  // limitador final: nada se satura aunque suenen voz + música + efectos juntos
  AU.master = c.createDynamicsCompressor(); AU.master.threshold.value = -6; AU.master.knee.value = 4; AU.master.ratio.value = 12; AU.master.attack.value = 0.003; AU.master.release.value = 0.15; AU.master.connect(c.destination);
  AU.mEq = c.createBiquadFilter(); AU.mEq.type = 'peaking'; AU.mEq.frequency.value = 2400; AU.mEq.Q.value = 0.8; AU.mEq.gain.value = 0; // hueco para la voz en la música
  AU.mGain = c.createGain(); AU.mGain.gain.value = MV.base; AU.mFiltro.connect(AU.mEq); AU.mEq.connect(AU.mGain); AU.mGain.connect(AU.master);
  AU.an = c.createAnalyser(); AU.an.fftSize = 256; AU.vGain = c.createGain(); AU.vGain.gain.value = 1.0; const vHp = c.createBiquadFilter(); vHp.type = 'highpass'; vHp.frequency.value = 110; const vPr = c.createBiquadFilter(); vPr.type = 'peaking'; vPr.frequency.value = 3200; vPr.Q.value = 0.9; vPr.gain.value = 2.5; AU.vGain.connect(vHp); vHp.connect(vPr); vPr.connect(AU.an); AU.an.connect(AU.master);
  AU.sGain = c.createGain(); AU.sGain.gain.value = 0.55; AU.sGain.connect(AU.master);
  const n = c.sampleRate * 2; const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; AU.ruido = b;
  cargarBuf('musica', 'audio/musica_persecucion.mp3').then(b => { if (!b || AU.music || (S.evento && S.evento.tipo === 'intro')) return; const s = fuenteMusica(b); s.start(0, s.loopStart); AU.music = s; });
  cargarBuf('intro', 'audio/musica_intro.mp3'); setTimeout(() => cargarBuf('musicaJefe', 'audio/musica_jefe.mp3'), 4000);
  ['ding', 'pop', 'swish', 'boing', 'impact', 'whoosh', 'shimmer', 'stamp', 'sirena', 'riser', 'doblar1', 'doblar2', 'doblar3', 'doblar4'].forEach(n => cargarBuf('sfx_' + n, `audio/sfx/${n}.mp3`)); ['iman', 'tenis', 'cohete', 'x2', 'chaleco', 'cebolla'].forEach(n => cargarBuf('e_pw_' + n, `audio/de_pw_${n}.mp3`)); cargarBuf('e_ahh', 'audio/de_ahh.mp3'); ['cangrejo', 'bigfoot', 'ovni', 'pulpo'].forEach(j => ['ruge', 'duele'].forEach(k => cargarBuf(`sfx_${j}_${k}`, `audio/sfx/jefes/${j}_${k}.mp3`))); ['j_danger', 'j_cangrejo', 'j_bigfoot', 'j_ovni', 'j_pulpo', 'j_gana', 'j_pega1', 'j_pega2', 'j_pega3', 'j_pega4'].forEach(n => cargarBuf('e_' + n, `audio/de_${n}.mp3`)); cargarBuf('e_grito', 'audio/de_grito.mp3');
  ['e_puente', 'e_cae', 'e_agua', 'e_perro', 'e_vuelta'].forEach(n => cargarBuf(n, `audio/d${n}.mp3`));
  ['inicio', 'quiz', 'bien1', 'bien2', 'bien3', 'mal1', 'mal2', 'mal3', 'choque1', 'choque2', 'choque3', 'record', 'todos'].forEach(n => cargarBuf('v_' + n, `audio/d${n}.mp3`));
}
// canción de persecución (ElevenLabs, 124 BPM, sale de la intro): suena una vez desde el principio y luego repite 16 compases
const MUS = { HIT_A: 5.494, LOOP: [5.814, 36.782], JEFE: 30.843 }; // HIT_A: golpe de la intro (ahí entra la canción, en el "uno")
// Daniel (24 dic): las canciones eran WAV (9 MB). Ahora son MP3 (1.5 MB). Algunos celulares meten un pedacito de silencio
// al principio de un MP3; se mide dónde empieza a sonar y se recorre todo (loop y golpe de la intro) para que no se descuadre.
const MUS_T0 = { musica: 0, intro: 0.1699, musicaJefe: 0 }; // segundo en que la señal pasa de 0.1 en el archivo original
function desfase(b, t0) { const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.6)); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > 0.1) { const x = i / b.sampleRate - t0; return Math.abs(x) < 0.25 ? Math.max(0, x) : 0; } return 0; }
const des = b => (b && b.__d) || 0;
// la música se acelera con la velocidad (1.0 → 1.10); vuelve a 1 en el menú y al perder
function ritmoMusica(r) {
  if (!AU.ctx || !AU.music) return;
  if (r === undefined) r = 1 + 0.1 * Math.min(1, Math.max(0, (S.vel - 18.5) / (VEL_MAX - 18.5)));
  if (Math.abs(r - (AU.mRate || 1)) < 0.003) return; AU.mRate = r;
  try { AU.music.playbackRate.setTargetAtTime(r, AU.ctx.currentTime, r === 1 ? 0.4 : 1.2); } catch (e) {}
}
function fuenteMusica(b, jefe = false) {
  AU.mRate = 1; const s = AU.ctx.createBufferSource(); s.buffer = b; s.loop = true;
  const d = des(b); s.loopStart = (jefe ? 0 : MUS.LOOP[0]) + d; s.loopEnd = Math.min(b.duration, (jefe ? MUS.JEFE : MUS.LOOP[1]) + d);
  const g = AU.ctx.createGain(); s.connect(g); g.connect(AU.mFiltro); s.g = g; s.jefe = jefe; return s;
}
// canción de los jefes (ElevenLabs, mismo estilo que la de persecución: 124 BPM, synthwave + percusión latina; loop de 16 compases)
function musicaJefe(on) {
  if (!AU.ctx || !!(AU.music && AU.music.jefe) === on) return;
  cargarBuf(on ? 'musicaJefe' : 'musica', on ? 'audio/musica_jefe.mp3' : 'audio/musica_persecucion.mp3').then(b => {
    if (!b || !AU.ctx || !!(AU.music && AU.music.jefe) === on) return; if (on && !S.jefe) return;
    const t = AU.ctx.currentTime, viejo = AU.music;
    if (viejo) { try { if (viejo.g) { viejo.g.gain.setValueAtTime(1, t); viejo.g.gain.linearRampToValueAtTime(0, t + 0.6); } viejo.stop(t + 0.65); } catch (e) {} }
    const s = fuenteMusica(b, on); s.g.gain.setValueAtTime(0.0001, t); s.g.gain.linearRampToValueAtTime(1, t + 0.5); s.start(t, s.loopStart); AU.music = s;
  });
}
// la música y la voz del menú se empiezan a descargar desde que abre la página, para que suenen al primer toque
const PRE = {}; const prebajar = url => PRE[url] || (PRE[url] = fetch(url).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
['audio/musica_persecucion.mp3', 'audio/dinicio.mp3', 'audio/musica_intro.mp3'].forEach(prebajar);
const CARGANDO = {};
async function cargarBuf(k, url) {
  if (AU.bufs[k]) return AU.bufs[k]; if (CARGANDO[k]) return CARGANDO[k];
  return (CARGANDO[k] = (async () => { try { const a = await prebajar(url); delete PRE[url]; if (!a) return null; const b = await AU.ctx.decodeAudioData(a); if (MUS_T0[k] !== undefined) b.__d = desfase(b, MUS_T0[k]); AU.bufs[k] = b; return b; } catch (e) { return null; } finally { delete CARGANDO[k]; } })());
}
function sfx(n, vol = 1, rate = 1) {
  if (!AU.ctx || AU.mute) return; const b = AU.bufs['sfx_' + n]; if (!b) return;
  const s = AU.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const g = AU.ctx.createGain(); g.gain.value = vol; s.connect(g); g.connect(AU.sGain); s.start();
}
// sonidos sintetizados (sin gastar créditos): chapuzón, motor, explosión, campanas, cohete
function ruidoFiltrado({ dur = 0.6, tipo = 'bandpass', f0 = 1200, f1 = 300, q = 1, vol = 0.8, at = 0.01 } = {}) {
  if (!AU.ctx || AU.mute || !AU.ruido) return; const c = AU.ctx, t = c.currentTime;
  const s = c.createBufferSource(); s.buffer = AU.ruido; s.loop = true; const f = c.createBiquadFilter(); f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.sGain); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function tono({ f0 = 440, f1 = 440, dur = 0.2, tipo = 'sine', vol = 0.3, at = 0.005 } = {}) {
  if (!AU.ctx || AU.mute) return; const c = AU.ctx, t = c.currentTime; const o = c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(AU.sGain); o.start(t); o.stop(t + dur + 0.05);
}
const SND = {
  alarma() { [0, 0.42, 0.84].forEach(d => setTimeout(() => { tono({ f0: 880, f1: 880, dur: 0.18, tipo: 'square', vol: 0.12 }); setTimeout(() => tono({ f0: 660, f1: 660, dur: 0.18, tipo: 'square', vol: 0.12 }), 200); }, d * 1000)); },
  jefeGolpe() { tono({ f0: 220, f1: 60, dur: 0.5, tipo: 'sawtooth', vol: 0.25 }); ruidoFiltrado({ dur: 0.5, tipo: 'lowpass', f0: 1500, f1: 120, vol: 0.7 }); },
  victoria() { [0, 120, 240, 420].forEach((d, i) => setTimeout(() => tono({ f0: [523, 659, 784, 1046][i], f1: [523, 659, 784, 1046][i] * 1.01, dur: i === 3 ? 0.5 : 0.14, tipo: 'triangle', vol: 0.22 }), d)); },
  chapuzon() { ruidoFiltrado({ dur: 0.9, f0: 2500, f1: 200, q: 0.7, vol: 1 }); tono({ f0: 120, f1: 40, dur: 0.4, vol: 0.5 }); },
  explosion() { ruidoFiltrado({ dur: 1.4, tipo: 'lowpass', f0: 900, f1: 80, q: 0.5, vol: 1 }); tono({ f0: 90, f1: 30, dur: 0.8, vol: 0.7 }); },
  campanas() { [0, 0.35, 0.7, 1.05].forEach(d => setTimeout(() => { tono({ f0: 1320, f1: 1300, dur: 0.3, tipo: 'triangle', vol: 0.25 }); tono({ f0: 990, f1: 980, dur: 0.3, tipo: 'triangle', vol: 0.15 }); }, d * 1000)); },
  motor(dur = 1.6, f = 70) { if (!AU.ctx || AU.mute) return; const c = AU.ctx, t = c.currentTime; const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.9, t + dur * 0.4); o.frequency.linearRampToValueAtTime(f * 1.3, t + dur);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(AU.sGain); o.start(t); o.stop(t + dur + 0.05); },
  cohete(dur) { ruidoFiltrado({ dur, tipo: 'lowpass', f0: 1800, f1: 700, q: 0.4, vol: 0.35, at: 0.2 }); },
  burbujas() { for (let i = 0; i < 4; i++) setTimeout(() => tono({ f0: 400 + Math.random() * 500, f1: 1200 + Math.random() * 600, dur: 0.08, vol: 0.12 }), i * 70); },
  caja() { tono({ f0: 880, f1: 1760, dur: 0.12, tipo: 'square', vol: 0.12 }); setTimeout(() => tono({ f0: 1320, f1: 2640, dur: 0.25, tipo: 'square', vol: 0.12 }), 110); },
  power() { [0, 80, 160].forEach((d, i) => setTimeout(() => tono({ f0: 660 * (1 + i * 0.25), f1: 660 * (1 + i * 0.25) * 1.5, dur: 0.12, tipo: 'triangle', vol: 0.2 }), d)); },
  golpe() { ruidoFiltrado({ dur: 0.18, tipo: 'lowpass', f0: 2600, f1: 300, q: 0.8, vol: 0.9, at: 0.003 }); tono({ f0: 170, f1: 55, dur: 0.16, tipo: 'triangle', vol: 0.55, at: 0.002 }); },
  ladrido() { tono({ f0: 520, f1: 260, dur: 0.12, tipo: 'sawtooth', vol: 0.18 }); setTimeout(() => tono({ f0: 560, f1: 280, dur: 0.14, tipo: 'sawtooth', vol: 0.18 }), 170); },
};
// Croco habla: baja la música mientras tanto. Devuelve la duración.
// Un DATO no se corta por OTRO dato (el nuevo espera su turno). Chocar, el quiz y los eventos grandes sí lo interrumpen.
// todas las frases al mismo volumen (las cortitas como las de power-up venían ~5 dB más bajas)
function ganVoz(b) {
  if (b._g) return b._g; const d = b.getChannelData(0), sr = b.sampleRate, w = Math.floor(sr * 0.4), h = Math.floor(sr * 0.1); let sum = 0, n = 0;
  for (let i = 0; i + w <= d.length || i === 0; i += h) { let e = 0; const f = Math.min(d.length, i + w); for (let j = i; j < f; j += 4) e += d[j] * d[j]; e /= Math.max(1, (f - i) / 4); if (e > 3.2e-5) { sum += e; n++; } if (f >= d.length) break; }
  const L = n ? 10 * Math.log10(sum / n) : MV.vozLUFS; b._g = Math.min(2, Math.max(0.7, Math.pow(10, (MV.vozLUFS - L) / 20))); return b._g;
}
async function hablar(clave, url, { interrumpe = true, dato = false, forzar = false, fin = false } = {}) {
  if (!AU.ctx || (S.modo === 'fin' && !fin)) return 0;
  const b = await cargarBuf(clave, url); if (!b || (S.modo === 'fin' && !fin)) return 0; if (dato && S.jefe) return 0; // en pelea de jefe no entra ningún dato (ni uno que venía cargando)
  if (habla() && AU.vozDato && !forzar) return -1;
  if (AU.voz) { if (!interrumpe) return 0; try { AU.voz.stop(); } catch (e) {} }
  const s = AU.ctx.createBufferSource(); s.buffer = b; const ng = AU.ctx.createGain(); ng.gain.value = ganVoz(b); s.connect(ng); ng.connect(AU.vGain); s.start(); AU.voz = s; AU.vozDato = dato; AU.vozClave = clave;
  AU.vozFin = AU.ctx.currentTime + b.duration;
  const t = AU.ctx.currentTime; if (!(S.evento && S.evento.tipo === 'intro')) { AU.mGain.gain.cancelScheduledValues(t); AU.mGain.gain.setTargetAtTime(AU.mute ? 0 : MV.duck, t, 0.12); AU.mGain.gain.setTargetAtTime(AU.mute ? 0 : MV.base, t + b.duration, 0.35); }
  const E = AU.mEq.gain; E.cancelScheduledValues(t); E.setTargetAtTime(-6, t, 0.06); E.setTargetAtTime(0, t + b.duration, 0.3); // la música se aparta de la voz sin desaparecer
  s.onended = () => { if (AU.voz === s) AU.voz = null; };
  return b.duration;
}
const habla = () => AU.voz && AU.ctx && AU.ctx.currentTime < AU.vozFin;
// frases de eventos: las grandes interrumpen (también un dato), las chicas solo si Croco está callado
// Si Croco está contando un dato, la frase espera a que termine (y se descarta si ya pasó mucho).
const datoSonando = () => habla() && AU.vozDato;
const vozIntro = () => habla() && (['v_inicio', 'v_choque3'].includes(AU.vozClave) || /^e_(mama|poli|oso)/.test(AU.vozClave || '')); // lo que dice al arrancar: el dato espera
const diceLuego = (id, extra = 150, espera = 6) => { const w = habla() ? (AU.vozFin - AU.ctx.currentTime) * 1000 + extra : extra; if (w > espera * 1000) return; setTimeout(() => dice(id, true), w); };
// el cartel de arriba solo sale si Croco de verdad lo dice
const dice = (id, fuerte = false, av = null) => { if (S.modo !== 'juego' || (!fuerte && habla())) return false; if (av) aviso(av[0], av[1]); hablar('e_' + id, `audio/de_${id}.mp3`, { forzar: fuerte }); return true; };
const vozRandom = (pref, nums = [1, 2, 3]) => { const n = pick(nums); return hablar('v_' + pref + n, `audio/d${pref}${n}.mp3`, { forzar: true }); };
function nivelVoz() { if (!habla()) return 0; const a = new Uint8Array(AU.an.frequencyBinCount); AU.an.getByteTimeDomainData(a); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 50); }
function musicaAgua(on) { if (AU.mFiltro && AU.ctx) AU.mFiltro.frequency.setTargetAtTime(on ? 650 : 18000, AU.ctx.currentTime, 0.25); }

// ---------------- escena ----------------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#ffd9b8', 30, 150);
const camera = new THREE.PerspectiveCamera(64, 1, 0.1, 600);
const hemi = new THREE.HemisphereLight('#cfeeff', '#f3c58f', 1.1); scene.add(hemi);
const sol = new THREE.DirectionalLight('#fff2d6', 2.2); sol.position.set(6, 12, 4); scene.add(sol);
const relleno = new THREE.PointLight('#ff3ea5', 6, 9, 1.6); scene.add(relleno); // luz de color cerca de Croco (estilo DATAZO)
const cieloU = crearCielo(scene);
const suelo = crearSuelo(scene);
const conf = confeti(scene);
const aguaFX = efectosAgua(scene);
const polvos = polvo(scene);

// Croco (se reconstruye al cambiar de skin)
const crocoG = new THREE.Group(); scene.add(crocoG);
let croco = null; let mochila = null; const P = {}; const ACC = { tenis: [] }; let headBase = { x: 0, z: 0 };
function ponerSkin(id) {
  const sk = SKINS.find(s => s.id === id) || SKINS[0];
  if (croco) { crocoG.remove(croco); croco.traverse(o => o.geometry && o.geometry.dispose()); }
  croco = hornear(buildCroco(THREE, { pose: 'normal', gorraAtras: true, ...sk.o })); croco.scale.setScalar(0.47); crocoG.add(croco); if (mochila) croco.add(mochila);
  ['cabeza', 'mandibula', 'maxilar', 'brazoIzq', 'brazoDer', 'codoIzq', 'codoDer', 'piernaIzq', 'piernaDer', 'ojosShock', 'bolasOjos', 'lentes'].forEach(n => P[n] = croco.getObjectByName(n));
  if (P.ojosShock) P.ojosShock.visible = false;
  // power-ups que Croco trae puestos, capa y mini ovni de las skins
  ACC.iman = croco.getObjectByName('acc_iman'); ACC.imanH = croco.getObjectByName('acc_imanH'); ACC.x2 = croco.getObjectByName('acc_x2'); ACC.chaleco = croco.getObjectByName('acc_chaleco');
  ACC.tenis = []; croco.traverse(o => { if (o.name.startsWith('acc_tenis')) ACC.tenis.push(o); }); ACC.capa = croco.getObjectByName('capa'); ACC.espalda = croco.getObjectByName('espalda'); ACC.pecho = []; croco.traverse(o => { if (o.name === 'pecho') ACC.pecho.push(o); }); ACC.ovni = croco.getObjectByName('miniOvni');
  headBase = P.cabeza ? { x: P.cabeza.rotation.x, z: P.cabeza.rotation.z } : { x: 0, z: 0 };
}
// la mochila va pegada a la ESPALDA de Croco (dentro del modelo, para que se incline con él y no lo atraviese)
mochila = mochilaCohete(); mochila.position.set(0, 1.9, -1.62); mochila.rotation.set(0.22, Math.PI, 0); mochila.scale.setScalar(1.5); mochila.visible = false; (croco || crocoG).add(mochila);
const burbuja = escudo(); burbuja.position.y = 1.0; burbuja.visible = false; crocoG.add(burbuja);
const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }));
sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.05; scene.add(sombra);

function resize() {
  const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 70 : 56; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// ---------------- estado ----------------
const S = {
  modo: 'menu', t: 0, dist: 0, vel: 15, billetes: 0, vidas: 3, carril: 1, x: 0, y: 0, vy: 0, salto: false, agacha: 0, invul: 0, golpe: 0, golpeCam: 0,
  pow: {}, escudo: false, objs: [], props: [], actores: [], sigFila: 30, sigProp: 0, sigDato: 140, datosPartida: 0, nuevosPartida: 0, aciertos: 0, quiz: null, quizCada: 3, contDatos: 0,
  nivel: 0, dNivel: 0, vuelta: 1, evento: null, puente: null, nivelVisto: -1, cola: [], quizCola: [], fact: null, factHasta: 0, datoPend: [], cam: { k: 0 }, ruta: TIERRA.slice(), rutaSig: TIERRA.slice(), ri: 0, llegada: null, pausa: false, sigImp: 8, sigVida: 2, avionHecha: false, z: 0,
  mundo: 'normal', scroll: 0, platCool: 0, verSkin: null,
};
function colaDatos() { const nuevos = DATOS.filter(d => !save.vistos.includes(d.id)).map(d => d.id); const viejos = DATOS.filter(d => save.vistos.includes(d.id)).map(d => d.id); return [...shuffle(nuevos), ...shuffle(viejos)]; }
const agua = () => S.mundo === 'agua';
// distancia "efectiva" para la dificultad: en la vuelta 1 es la real; desde la vuelta 2 arranca un
// poco más abajo de como acabó la 1 y sube más despacio (más difícil, pero no imposible)
const dEf = () => S.vuelta === 1 || S.dist0 === undefined ? S.dist : S.ef0 + (S.dist - S.dist0) * 0.3;
// Daniel (23 dic): la dificultad crece EXPONENCIAL, pero nunca imposible.
// presion(): suave al principio y cada vez sube más rápido. 1 ≈ 4 km (lo más difícil que había antes);
// después sigue subiendo la velocidad hasta un tope (VEL_MAX) y el espacio entre filas se mide en TIEMPO
// (nunca menos de 0.45 s entre filas), así siempre da tiempo de cambiar de carril.
// Al llegar a otro lugar (perro / ovni) hay un respiro de ~400 m.
const VEL_MAX = 34;
const presion = () => {
  const x = S.dist; const f = d => 0.7 * d / 3200 + 0.3 * (Math.exp(d / 1600) - 1) / (Math.E * Math.E - 1); // Daniel: los primeros 2 km un poco más de reto
  // Daniel (24 dic): los primeros 2 km quedan igual; después sube más despacio (antes a los 4 km ya era muy difícil)
  let R = x <= 2000 ? f(x) : f(2000) + (x - 2000) * 0.000193 * (1 + (x - 2000) / 8000);
  if (S.vuelta > 1 && S.dist0 !== undefined) R *= Math.min(1, 0.8 + (S.dist - S.dist0) / 2000);
  return R;
};
const dificultad = () => Math.min(1, 0.2 + 0.8 * presion());
const velObjetivo = () => { const R = presion(); return R <= 1 ? 18.5 + 11.5 * R : Math.min(VEL_MAX, 30 + 4 * (R - 1) / 3); };

// ¿A qué nivel pertenece lo que está "ahead" metros adelante? null = zona de evento (puente / salida del mar)
function nivelAdelante(ahead) {
  const N = NIV[S.nivel]; const pos = S.dNivel + ahead;
  const margen = S.nivel === PANTANO || S.nivel === KALAGA ? 60 : S.nivel === MAR ? 35 : 0;
  if (pos < N.largo - margen) return S.nivel;
  if (conSiguiente(S.nivel) && pos - N.largo < NIV[sigNivel()].largo) return sigNivel();
  return null;
}

// ---------------- liberar memoria de la GPU ----------------
function liberar(o) { scene.remove(o); o.traverse(m => { if (m.geometry && !m.geometry.userData.compartida) m.geometry.dispose(); }); }

// ---------------- props de los lados ----------------
function propNivel(nv, lado) {
  const tipo = NIV[nv].props; const r = Math.random();
  if (tipo === 'mar') { if (r < 0.06) return [barcoHundido(), 8 + Math.random() * 6]; if (r < 0.12) return [cofre(), 1 + Math.random() * 3]; if (r < 0.55) return [coral(), 0.6 + Math.random() * 4]; return [algas(), 0.5 + Math.random() * 6]; }
  if (tipo === 'cayos' && r < 0.08) return [grua(), 7];
  if (tipo === 'pantano' && r < 0.05) return [barBikers(), 7];
  return propZona(tipo, lado);
}
function ponerProps(zMin) {
  if (S.mundo === 'superficie') { S.sigProp = Math.min(S.sigProp, zMin); return; }
  while (S.sigProp > zMin) {
    const z = S.sigProp; const nv = nivelAdelante(-z) ?? S.nivel;
    [-1, 1].forEach(lado => {
      if (Math.random() < 0.28) return;
      const [o, extra] = propNivel(nv, lado);
      o.position.set(lado * (ANCHO_CAMINO / 2 + 1.2 + extra + Math.random() * 1.5), 0, z + (Math.random() - 0.5) * 3);
      o.rotation.y = lado < 0 ? Math.PI / 2 : -Math.PI / 2; if (NIV[nv].props === 'playa' && lado < 0) o.rotation.y = Math.random() * 6;
      if (o.userData.brazo) o.userData.fase = Math.random() * 6;
      scene.add(o); S.props.push(o);
    });
    S.sigProp -= 7 + Math.random() * 4;
  }
}
function limpiarProps(all = false) { S.props = S.props.filter(o => { if (all || o.position.z > 30) { liberar(o); return false; } return true; }); }

// ---------------- obstáculos y filas ----------------
const VIEJOS = new Set(['cono', 'barrera', 'flamenco', 'patrulla', 'valla', 'caiman']);
const crearObst = (t) => VIEJOS.has(t) ? obstaculo(t) : obstaculo2(t);
const NO_OBST = new Set(['billete', 'dato', 'power', 'lentes', 'quiz', 'marca', 'puente', 'sombraCae', 'panal', 'rampaJ', 'respiradero', 'choqueVis', 'bolaJ']);
const esObst = (o) => { const t = o.userData.tipo; return !!t && !NO_OBST.has(t); };
function plats() { return S.objs.filter(o => o.userData.tipo === 'plat'); }
function carrilEnPlat(c, z) { return plats().some(p => Math.abs(p.position.x - CARRILES[c]) < 0.5 && z < p.position.z + p.userData.R + 3 && z > p.position.z - p.userData.L - 3); }
// carriles sin obstáculos entre z0 (lejos) y z1 (cerca)
function carrilesLibres(z0, z1) { return [0, 1, 2].filter(c => !S.objs.some(o => esObst(o) && Math.abs(o.position.x - CARRILES[c]) < 1.2 && o.position.z > z0 - 3 && o.position.z < z1)); }
// ---- regla de oro: nunca se cierra toda la calle ----
// Para cada cosa que viene, calcula cuándo llega a Croco y en qué carril va a estar (también las
// que se mueven: motos de frente, patinadores, el carro de la persecución). Si en algún momento los
// 3 carriles quedan bloqueados sin poder brincar ni agacharse, quita obstáculos de un carril.
function predX(x, vx, t) { const lim = CARRIL + 0.2; let p = x + vx * t; for (let k = 0; k < 6 && Math.abs(p) > lim; k++) p = Math.sign(p) * 2 * lim - p; return p; }
function bloqueos() {
  const v = Math.max(8, S.vel); const out = [];
  for (const o of S.objs) {
    const u = o.userData; if (!esObst(o) || u.tipo === 'quiz') continue;
    const vz = u.vz || 0; const vel = v + vz; const z = o.position.z;
    if (u.tipo === 'plat') { const t0 = (-z - (u.R || 0)) / v, t1 = (-z + u.L) / v; if (t1 < 0) continue; out.push({ o, t0, t1, carriles: [carrilDe(o.position.x)], duro: true, plat: true }); continue; }
    const L = (u.largo || 1) / 2 + 0.35; const t = -z / vel; if (t + L / vel < 0) continue;
    let xs;
    if (u.vx) { const x = predX(o.position.x, u.vx, Math.max(0, t)); xs = [0, 1, 2].filter(c => Math.abs(CARRILES[c] - x) < 1.6); }
    else if (u.corta !== undefined) xs = [carrilDe(u.corta)];
    else xs = [0, 1, 2].filter(c => Math.abs(CARRILES[c] - o.position.x) < 1.2);
    if (!xs.length) continue;
    out.push({ o, t0: t - L / vel, t1: t + L / vel, carriles: xs, duro: !!u.nob && !u.alto });
  }
  return out;
}
function carrilDe(x) { let b = 0; for (let c = 1; c < 3; c++) if (Math.abs(CARRILES[c] - x) < Math.abs(CARRILES[b] - x)) b = c; return b; }
function asegurarSalida() {
  const M = 0.22; // segundos de margen para cambiarte de carril
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const B = bloqueos(); let arreglo = null;
    for (const a of B) {
      const ini = a.t0 - M, fin = a.t1 + M; const juntos = B.filter(b => b.t1 > ini && b.t0 < fin);
      const cerrado = [0, 1, 2].every(c => juntos.some(b => b.duro && b.carriles.includes(c)));
      if (cerrado) { arreglo = juntos; break; }
    }
    if (!arreglo) return;
    // el carril más fácil de despejar: sin tráileres, con obstáculos lejanos que no sean del imprevisto
    let mejor = -1, costo = 1e9;
    for (const c of [1, 0, 2]) {
      const del = arreglo.filter(b => b.carriles.includes(c));
      if (del.some(b => b.plat || b.o.position.z > -24)) continue;
      const k = del.reduce((s2, b) => s2 + (b.o.userData.imp ? 5 : 1), 0) + Math.abs(c - (S.libreAnt ?? 1)) * 0.3;
      if (k < costo) { costo = k; mejor = c; }
    }
    if (mejor < 0) return;
    const quitar = new Set(arreglo.filter(b => b.carriles.includes(mejor)).map(b => b.o));
    S.objs = S.objs.filter(o => { if (quitar.has(o)) { liberar(o); return false; } return true; });
  }
}
function ponerBilletes(c, z, n = 5, y = 1.0, arco = false) {
  for (let i = 0; i < n; i++) { const b = billete(); b.position.set(CARRILES[c], y + (arco ? Math.sin((i / (n - 1)) * Math.PI) * 2.2 : 0), z + 6 - i * 2.4); scene.add(b); S.objs.push(b); }
}
function ponerPower(c, z, y) {
  const tipos = ['iman', 'iman', 'tenis', 'tenis', 'x2', 'x2', 'chaleco', 'cohete', 'cohete']; if (S.vidas < 3) tipos.push('cebolla', 'cebolla');
  if (agua() || nivelAdelante(-z + S.vel * POWERS.cohete.dur + 60) === null) tipos.splice(tipos.indexOf('cohete'), 2);
  const t = pick(tipos); const o = t === 'iman' ? lentesOro() : powerUp(t); if (t === 'iman') o.userData.power = 'iman';
  o.position.set(CARRILES[c], y ?? (1.4 + (agua() ? 0.9 : 0)), z); scene.add(o); S.objs.push(o); return o;
}
const absFila = z => S.dist - z; // posición "absoluta" de una fila (no cambia mientras avanzas)
function ponerFila(z) {
  const nv = nivelAdelante(-z); if (nv === null) return;
  if (!S.ultAbs || S.ultAbs.some(a => a > absFila(z) + 1)) S.ultAbs = [absFila(z), absFila(z), absFila(z)]; // partida nueva
  const N = NIV[nv]; const dif = dificultad(); const base = N.agua ? 0.9 : 0;
  S.platCool = (S.platCool || 0) - 1;
  // 1) segundo piso: tráiler / contenedores / troncos con rampa
  if (N.plat && S.platCool <= 0 && Math.random() < 0.14 + dif * 0.08) {
    const c = Math.floor(Math.random() * 3); const n = 1 + Math.floor(Math.random() * (dif > 0.4 ? 3 : 2));
    const p = plataforma(N.plat, n, true); p.position.set(CARRILES[c], 0, z); scene.add(p); S.objs.push(p); S.ultAbs[c] = absFila(z);
    S.objs = S.objs.filter(o => { if (o.userData.vx && o.position.z < z + 30 && o.position.z > z - p.userData.L - 30) { liberar(o); return false; } return true; }); // nadie camina a través del tráiler
    const L = p.userData.L; for (let d = 2; d < L - 1; d += 2.4) { const b = billete(); b.position.set(CARRILES[c], p.userData.top + 1.0, z - d); scene.add(b); S.objs.push(b); }
    // a veces otra plataforma pegada en el carril de al lado, para brincar de techo en techo
    if (dif > 0.25 && Math.random() < 0.45) { const c2 = c === 1 ? pick([0, 2]) : 1; const p2 = plataforma(N.plat, 2, false); p2.position.set(CARRILES[c2], 0, z - L + 4); scene.add(p2); S.objs.push(p2); }
    if (Math.random() < 0.18) ponerPower(c, z - L + 3, p.userData.top + 1.4);
    S.platCool = 3; S.sigFila -= L * 0.5; return;
  }
  const libresPlat = [0, 1, 2].filter(c => !carrilEnPlat(c, z));
  // 2) obstáculo que se mueve (patinador, tiburón) o motociclista que viene de frente
  if (N.mov && Math.random() < (N.agua ? 0.06 + dif * 0.05 : 0.12 + dif * 0.12) + Math.min(0.12, Math.max(0, presion() - 1) * 0.04)) { // y más motos / carros / animales
    if (N.mov === 'moto') { const ok = carrilesLibres(z, z + 80).filter(c => libresPlat.includes(c)); if (ok.length) { const c = pick(ok); const o = crearObst('moto'); o.position.set(CARRILES[c], base, z); scene.add(o); S.objs.push(o); S.ultAbs[c] = absFila(z); const otra = libresPlat.filter(k => k !== c); if (otra.length) ponerBilletes(pick(otra), z, 5, 1.0 + base); return; } }
    else { const lib = [0, 1, 2].filter(c => !carrilEnPlat(c, z)); if (lib.length === 3) { if (N.mov === 'gallina' && !S.gallinaVista) { S.gallinaVista = true; setTimeout(() => { dice('gallina', false, ['¡GALLINA, QUÍTATE!', '#ffd166']); }, 1500); } if (N.mov === 'oso' && !S.osoVisto) { S.osoVisto = true; setTimeout(() => { dice('oso', false, ['¡UN OSO! TRANQUILO, QUE NO TRAIGO MIEL', '#ffd166']); }, 1800); } const cm = pick(lib); const o = crearObst(N.mov); o.position.set(CARRILES[cm], N.mov === 'tiburon' ? base * 0.5 : base, z); scene.add(o); S.objs.push(o); S.ultAbs[cm] = absFila(z); return; } }
  }
  // 3) fila normal: 1, 2 o 3 carriles con algo (siempre queda una salida)
  let n = Math.random() < (N.agua ? 0.2 + dif * 0.12 : 0.42 + dif * 0.35) ? 2 : 1; if (!N.agua && dif > 0.2 && Math.random() < 0.1 + dif * 0.18) n = 3;
  // junto a un tráiler siempre queda un carril de piso libre
  if (libresPlat.length <= 1) n = 0; else if (libresPlat.length === 2) n = Math.min(n, 1);
  if (n === 0) { if (libresPlat.length) ponerBilletes(pick(libresPlat), z, 5, 1.0 + base); return; }
  // Daniel: "que en ningún momento te puedas quedar nomás quieto". Ningún carril pasa más de ~2.3 s
  // (1.8 s en el agua, donde antes podías quedarte quieto) sin algo que esquivar; los carriles "hambrientos" llevan obstáculo en esta fila.
  const hambre = [0, 1, 2].filter(c => libresPlat.includes(c) && absFila(z) - S.ultAbs[c] > S.vel * (N.agua ? 1.8 : 2.3));
  n = Math.max(n, Math.min(hambre.length, libresPlat.length - 1));
  // el carril libre queda cerca del anterior, para que siempre te dé tiempo de llegar
  const prev = S.libreAnt ?? 1; const carr = shuffle(libresPlat.slice()).sort((a, b) => (hambre.includes(b) - hambre.includes(a)) || (Math.abs(b - prev) - Math.abs(a - prev))); n = Math.min(n, carr.length);
  const bloq = carr.slice(0, n); const libre = carr[n]; if (libre !== undefined) S.libreAnt = libre;
  const pasable = libre === undefined && libresPlat.length === 3 ? bloq[Math.floor(Math.random() * n)] : -1; // si se llenan los 3, uno se brinca o se pasa agachado
  let ultimo = null;
  // si hay una tarjeta de dato poco antes en ese carril, ahí no se pone nada (la tarjeta lo taparía)
  const tapa = (c) => S.objs.some(o => o.userData.tipo === 'dato' && Math.abs(o.position.x - CARRILES[c]) < 1.2 && o.position.z > z - 6 && o.position.z - z < 20);
  bloq.forEach(c => {
    if (tapa(c)) return;
    let o = crearObst(pick(N.obst)); let tries = 0;
    while (c === pasable && o.userData.nob && !o.userData.alto && tries++ < 15) { liberar(o); o = crearObst(pick(N.obst)); }
    if (c === pasable && o.userData.nob && !o.userData.alto) { liberar(o); o = crearObst(N.agua ? 'red' : 'barrera'); }
    o.position.set(CARRILES[c], base, z); if (o.userData.bob) o.userData.y0 = base; scene.add(o); S.objs.push(o); ultimo = o; S.ultAbs[c] = absFila(z);
  });
  // billetes en el carril libre o en arco sobre algo que se brinca
  if (libre !== undefined && Math.random() < 0.05) { ponerPower(libre, z + 2); return; }
  if (ultimo && !ultimo.userData.nob && Math.random() < 0.35) ponerBilletes(bloq[bloq.length - 1], z, 5, 1.0 + base, true); else if (libre !== undefined) ponerBilletes(libre, z, 5, 1.0 + base);
}
function ponerDato(z) {
  const t = tarjetaDato(); const c = Math.floor(Math.random() * 3); t.position.set(CARRILES[c], 1.4 + (agua() ? 0.9 : 0), z); t.userData.base = t.position.y; scene.add(t); S.objs.push(t);
  S.objs = S.objs.filter(o => { if (o !== t && esObst(o) && o.userData.tipo !== 'plat' && o.position.z < z + 6 && o.position.z > z - 20 && Math.abs(o.position.x - t.position.x) < 1.2) { liberar(o); return false; } return true; }); // nada escondido detrás de la tarjeta
  if (carrilEnPlat(c, z)) t.position.y += 3.2;
}
function limpiarObjs() { S.objs.forEach(liberar); S.objs = []; S.actores.forEach(a => { liberar(a.o); if (a.extra) liberar(a.extra); }); S.actores = []; }

// ---------------- imprevistos (afectan el juego) ----------------
// el ovni se roba algo del camino (o suelta una vaca si no hay nada que robar)
function ovniRoba() {
  const presa = S.objs.find(o => esObst(o) && o.userData.tipo !== 'plat' && !o.userData.vx && !o.userData.vz && o.position.z < -60 && o.position.z > -120);
  const u0 = ovni(); u0.scale.setScalar(0.85); const x0 = pick([-1, 1]) * 30; u0.position.set(x0, 18, -140); scene.add(u0);
  const st = { t: 0, presa, fase: 0, vaca: null };
  if (presa) { dice('ovniroba', false, ['¡EL OVNI SE ESTÁ ROBANDO LAS COSAS!', '#7df9c4']); }
  else { const lib = carrilesLibres(-130, -60).filter(c => !carrilEnPlat(c, -90)); if (!lib.length) { liberar(u0); return; } const c = pick(lib); const v = crearObst('vaca'); v.position.set(CARRILES[c], 12, -92); v.userData.cae = true; v.userData.activo = false; st.vaca = v;
    dice('ovniroba', false, ['¡EL OVNI SOLTÓ UNA VACA!', '#7df9c4']); }
  const act = { o: u0, extra: null, upd(dt, av) {
    st.t += dt; u0.userData.luces.rotation.y += dt * 5;
    const blanco = st.presa ? st.presa.position : st.vaca ? st.vaca.position : null;
    if (st.fase === 0) { // vuela hacia su presa
      const tx = blanco ? blanco.x : 0, tz = blanco ? blanco.z : -90; u0.position.x = lerp(u0.position.x, tx, 1 - Math.exp(-dt * 2.2)); u0.position.z = lerp(u0.position.z + av, tz, 1 - Math.exp(-dt * 2.2)); u0.position.y = lerp(u0.position.y, 7.5, 1 - Math.exp(-dt * 2));
      if (st.presa) st.presa.position.z += 0; // se mueve con el mundo
      if (st.t > 1.3) { st.fase = 1; st.t1 = st.t;
        if (st.presa) { if (st.presa.position.z > -22 || !S.objs.includes(st.presa)) st.presa = null; else { S.objs = S.objs.filter(o => o !== st.presa); act.extra = st.presa; } }
        if (st.vaca) { scene.add(st.vaca); S.objs.push(st.vaca); asegurarSalida(); } }
    } else if (st.fase === 1) { // rayo
      u0.position.z += av; const k = Math.min(1, (st.t - st.t1) / 1.1); u0.userData.rayo.material.opacity = 0.35 * Math.sin(k * Math.PI);
      if (st.presa) { st.presa.position.z += av; st.presa.position.y = lerp(st.presa.position.y, 6.5, 1 - Math.exp(-dt * 3)); st.presa.rotation.y += dt * 6; st.presa.scale.setScalar(Math.max(0.05, 1 - k * 0.9)); }
      if (k >= 1) { st.fase = 2; if (st.presa) { liberar(st.presa); st.presa = null; act.extra = null; } }
    } else { u0.position.z += av; u0.position.y += dt * 14; u0.position.x += dt * 20 * Math.sign(x0); }
    return u0.position.y < 60 && u0.position.z < 30;
  } };
  S.actores.push(act);
}
// nube verde de la fumigadora: puro gag visual, no estorba
const NUBE_M = new THREE.MeshBasicMaterial({ color: '#9be884', transparent: true, opacity: 0.55, depthWrite: false, fog: false });
const NUBE_G = new THREE.SphereGeometry(1, 9, 6); NUBE_G.userData.compartida = true;
function nubeVerde(x, z) {
  const n = new THREE.Mesh(NUBE_G, NUBE_M.clone()); n.position.set(x, 5.5, z); n.scale.setScalar(0.8); scene.add(n); let t = 0;
  S.actores.push({ o: n, upd(dt, av) { t += dt; n.position.z += av; n.position.y = Math.max(1.2, n.position.y - dt * 2.2); n.scale.setScalar(0.8 + t * 1.6); n.material.opacity = Math.max(0, 0.5 - t * 0.17); return t < 3; } });
}
function marcas(c, zs) { zs.forEach(z => { const m = marcaPeligro(); m.position.set(CARRILES[c], 0, z); scene.add(m); S.objs.push(m); }); }
function imprevisto(forzado) {
  const N = NIV[S.nivel]; const tipo = forzado || pick(N.imp); const z0 = -150;
  const libres = carrilesLibres(z0, -8).filter(c => !carrilEnPlat(c, -60) && !carrilEnPlat(c, -100));
  if (tipo === 'persecucion' && libres.length) {
    const c = pick(libres); const car = carroDeportivo(); car.position.set(CARRILES[c], 0, z0); car.userData = { tipo: 'carro', h: 1.3, largo: 4.4, nob: true, vz: 22 }; scene.add(car); S.objs.push(car);
    const pol = patrullaLateral(); pol.position.set(CARRILES[c], 0, z0 - 9); Object.assign(pol.userData, { tipo: 'patrullaChase', h: 2, largo: 4.2, nob: true, vz: 22 }); scene.add(pol); S.objs.push(pol);
    marcas(c, [-38, -50, -62]); dice('poli', false, ['¡LA POLICÍA! YO NO FUI', '#ff6b6b']); sfx('sirena', 0.6); SND.motor(2.2, 90);
  } else if (tipo === 'patinadores') {
    for (let i = 0; i < 2; i++) { const z = -110 - i * 18; if ([0, 1, 2].some(c => carrilEnPlat(c, z))) continue; const o = crearObst('patinador'); o.position.set(pick(CARRILES), 0, z); scene.add(o); S.objs.push(o); }
    dice('patin', false, ['¡PATINADORES! ESTO NO ES PISTA', '#1fd1c1']);
  } else if (tipo === 'contenedorCae' && libres.length) {
    const c = pick(libres); const o = crearObst('contenedor'); o.position.set(CARRILES[c], 14, -95); o.userData.cae = true; o.userData.activo = false; scene.add(o); S.objs.push(o);
    const sh = sombraCaida(); sh.position.set(CARRILES[c], 0.06, -95); sh.userData = { tipo: 'sombraCae', due: o }; scene.add(sh); S.objs.push(sh);
    dice('arriba', false, ['¡OJO ARRIBA!', '#ffd166']); sfx('riser', 0.4, 1.4);
  } else if (tipo === 'motosCortan') {
    const cs = shuffle(libres.slice()).slice(0, 2);
    cs.forEach((c, i) => { const o = crearObst('moto'); const lado = c === 0 ? -1 : c === 2 ? 1 : (i ? 1 : -1); o.position.set(lado * 7.5, 0, -95 - i * 14); o.userData.corta = CARRILES[c]; o.userData.vz = 11; scene.add(o); S.objs.push(o); marcas(c, [-34 - i * 14]); });
    if (cs.length) { dice('matones', false, ['¡AY NO, LOS MATONES!', '#ff3ea5']); SND.motor(2.5, 60); }
  } else if (tipo === 'explosion') {
    explotar(pick([-1, 1]) * rnd(6.5, 9), -40, true);
  } else if (tipo === 'tiburon') {
    const o = crearObst('tiburon'); o.position.set(o.userData.vx > 0 ? -6 : 6, 0.5, -70); o.userData.vx *= 1.4; scene.add(o); S.objs.push(o); dice('tiburon', false, ['¡UN TIBURÓN! ¡QUIERO A MI MAMÁ!', '#ff6b6b']);
  } else if (tipo === 'helicoptero' && libres.length) { // helicóptero con reflector y una patrulla que viene de frente
    const c = pick(libres); const pol = patrullaLateral(); pol.position.set(CARRILES[c], 0, z0); Object.assign(pol.userData, { tipo: 'patrullaChase', h: 2, largo: 4.2, nob: true, vz: 18 }); scene.add(pol); S.objs.push(pol);
    const h = helicoptero(true); h.position.set(CARRILES[c], 13, z0 - 6); scene.add(h); marcas(c, [-40, -52, -64]);
    S.actores.push({ o: h, upd(dt, av) { h.position.z = pol.parent ? pol.position.z - 6 : h.position.z + av - 8 * dt; h.position.x = lerp(h.position.x, pol.parent ? pol.position.x : h.position.x, 0.1); h.userData.rotor.rotation.y += dt * 25; h.rotation.z = Math.sin(S.t) * 0.06; if (h.userData.luz) h.userData.luz.material.opacity = 0.16 + Math.sin(S.t * 8) * 0.04; return h.position.z < 40 && h.position.z > -260; } });
    dice('heli', false, ['¡EL HELICÓPTERO! APAGA ESA LUZ', '#fff7c2']); sfx('sirena', 0.5); SND.motor(2.6, 45);
  } else if (tipo === 'carrosSalen') { // carros que se salen del estacionamiento
    for (let i = 0; i < 2; i++) { const z = -100 - i * 24; if ([0, 1, 2].some(c => carrilEnPlat(c, z))) continue; const o = crearObst('carroSale'); const lado = i ? 1 : -1; o.userData.vx = -lado * Math.abs(o.userData.vx); o.userData.cuerpo.rotation.y = o.userData.vx > 0 ? 0 : Math.PI; o.position.set(lado * (CARRIL + 0.2), 0, z); scene.add(o); S.objs.push(o); }
    dice('carros', false, ['¡OJO, ESE CARRO SE ESTÁ SALIENDO!', '#ffd166']); sfx('swish', 0.6, 0.6);
  } else if (tipo === 'derrumbe' && libres.length) { // derrumbe: caen rocas del monte
    shuffle(libres.slice()).slice(0, libres.length > 2 ? 2 : 1).forEach((c, i) => { const z = -95 - i * 16; const o = crearObst('roca'); o.position.set(CARRILES[c], 14 + i * 3, z); o.userData.cae = true; o.userData.activo = false; scene.add(o); S.objs.push(o);
      const sh = sombraCaida(); sh.position.set(CARRILES[c], 0.06, z); sh.userData = { tipo: 'sombraCae', due: o }; scene.add(sh); S.objs.push(sh); });
    dice('arriba', false, ['¡DERRUMBE! ¡OJO ARRIBA!', '#ffd166']); sfx('riser', 0.4, 0.9);
  } else if (tipo === 'lanchaSuelta' && libres.length) { // se soltó la lancha del remolque y viene rodando de frente
    const c = pick(libres); const o = crearObst('lanchaSuelta'); o.position.set(CARRILES[c], 0, z0); o.rotation.y = Math.PI; o.userData.vz = 13; scene.add(o); S.objs.push(o); marcas(c, [-40, -52, -64]);
    dice('lancha', false, ['¡SE SOLTÓ LA LANCHA! ¡ESTO NO ES UN RÍO!', '#ffd166']); sfx('swish', 0.6, 0.6);
  } else if (tipo === 'gallinas') { // estampida de gallinas (se brincan)
    for (let i = 0; i < 3; i++) { const z = -95 - i * 9; if ([0, 1, 2].some(c => carrilEnPlat(c, z))) continue; const o = crearObst('gallina'); o.position.set(rnd(-CARRIL, CARRIL), 0, z); scene.add(o); S.objs.push(o); }
    dice('gallina', false, ['¡GALLINAS! ¡QUÍTENSE, QUE NO LAS VOY A COMER!', '#ffd166']); sfx('boing', 0.5, 1.4);
  } else if (tipo === 'tractorEntra' && libres.length) { // un tractor se mete al camino desde el cañaveral
    const c = pick(libres); const o = crearObst('tractor'); const lado = c === 0 ? -1 : c === 2 ? 1 : pick([-1, 1]); o.position.set(lado * 7.5, 0, -100); o.rotation.y = -lado * 0.6; o.userData.corta = CARRILES[c]; scene.add(o); S.objs.push(o); marcas(c, [-36, -48]);
    SND.motor(2.0, 35);
  } else if (tipo === 'fumigadora') { // la avioneta fumigadora pasa bajito y deja una nube verde
    const a = avioneta('FUMIGACIÓN AMBROSIA'); const lado = 1; a.position.set(-lado * 60, 7, -70); a.rotation.y = lado > 0 ? 0 : Math.PI; scene.add(a); SND.motor(2.6, 60);
    dice('fumiga', false, ['¡ME ESTÁN FUMIGANDO COMO SI FUERA PLAGA!', '#9dffb0']);
    S.actores.push({ o: a, sig: 0, upd(dt, av) { a.position.x += lado * dt * 26; a.position.z += av * 0.85; a.userData.helice.rotation.x += dt * 40;
      this.sig -= dt; if (this.sig <= 0 && Math.abs(a.position.x) < 14) { this.sig = 0.08; nubeVerde(a.position.x, a.position.z); } return Math.abs(a.position.x) < 70; } });
  } else if (tipo === 'ovniRoba') {
    ovniRoba();
  } else if (tipo === 'minaCae' && libres.length) {
    const c = pick(libres); const o = crearObst('mina'); o.position.set(CARRILES[c], 9, -90); o.userData.cae = true; o.userData.activo = false; o.userData.y0 = 0.9; o.userData.bob = false; scene.add(o); S.objs.push(o);
    const sh = sombraCaida(); sh.position.set(CARRILES[c], 0.06, -90); sh.userData = { tipo: 'sombraCae', due: o }; scene.add(sh); S.objs.push(sh); dice('arriba', false, ['¡OJO ARRIBA, UNA MINA!', '#ffd166']);
  }
}
function explotar(x, z, fuerte) {
  const car = carroDeportivo(); car.position.set(x, 0, z); scene.add(car);
  const ex = explosion(); ex.position.set(x, 1, z); ex.visible = false; scene.add(ex);
  let t = 0;
  S.actores.push({ o: car, extra: ex, upd(dt, av) {
    t += dt; car.position.z += av; ex.position.z = car.position.z;
    if (t > 0.6 && !ex.visible) { ex.visible = true; SND.explosion(); if (fuerte) { S.golpeCam = 1; flash('rgba(255,154,60,.4)'); } car.rotation.z = 0.5; car.position.y = 1.2; }
    if (ex.visible) { const k = t - 0.6; const u = ex.userData; u.bola.scale.setScalar(1 + k * 7); u.bola.material.opacity = Math.max(0, 0.95 - k * 1.3); u.humo.scale.setScalar(1 + k * 5); u.humo.material.opacity = Math.min(0.55, k) * Math.max(0, 1 - k / 2.5); u.humo.position.y = k * 2; luzBum.on(ex.position.x, ex.position.z, Math.max(0, 30 - k * 40)); car.position.y = Math.max(0, 1.2 - k * 3); }
    if (car.position.z > 25 || t > 5) { luzBum.off(); return false; } return true; } });
}

// ---------------- vida de fondo ----------------
function vidaFondo() {
  const N = NIV[S.nivel]; const tipo = pick(N.vida);
  if (tipo === 'avioneta' && !S.avionHecha) {
    S.avionHecha = true; const a = avioneta(); a.position.set(-70, 22, -90); scene.add(a);
    S.actores.push({ o: a, upd(dt) { a.position.x += dt * 9; a.userData.helice.rotation.x += dt * 40; return a.position.x < 80; } });
  } else if (tipo === 'ovniFondo') {
    const u0 = ovni(); u0.scale.setScalar(0.7); const lado = pick([-1, 1]); u0.position.set(lado * 90, rnd(24, 32), -130); scene.add(u0);
    S.actores.push({ o: u0, upd(dt, av) { u0.position.z += av * 0.4; u0.position.x -= lado * dt * 22; u0.position.y += Math.sin(S.t * 3) * dt * 2; u0.userData.luces.rotation.y += dt * 5; return Math.abs(u0.position.x) < 100 && u0.position.z < 40; } });
  } else if (tipo === 'gaviotas' || tipo === 'pelicanos' || tipo === 'aguilas') {
    const n = tipo === 'gaviotas' ? 4 : tipo === 'aguilas' ? 2 : 3; for (let i = 0; i < n; i++) { const b = ave(tipo === 'gaviotas' ? '#ffffff' : tipo === 'aguilas' ? '#5a3a22' : '#f2e6d0'); if (tipo !== 'gaviotas') b.scale.setScalar(tipo === 'aguilas' ? 1.9 : 1.6); const lado = pick([-1, 1]);
      b.position.set(lado * rnd(6, 16), rnd(8, 14), -90 - i * 4); const vx = -lado * rnd(1, 3), ph = Math.random() * 6; scene.add(b);
      S.actores.push({ o: b, upd(dt, av) { b.position.z += av + dt * 3; b.position.x += vx * dt; const a = Math.sin(S.t * 9 + ph) * 0.6; b.userData.alas[0].rotation.z = a; b.userData.alas[1].rotation.z = -a; return b.position.z < 20; } }); }
  } else if (tipo === 'lancha') {
    const l = lancha(); const lado = pick([-1, 1]); l.position.set(lado * rnd(12, 24), 0.05, 20); const vz = -rnd(18, 30); scene.add(l); l.rotation.y = Math.PI;
    S.actores.push({ o: l, upd(dt, av) { l.position.z += av + vz * dt; l.position.y = 0.05 + Math.sin(S.t * 6) * 0.08; l.rotation.z = Math.sin(S.t * 3) * 0.05; return l.position.z > -220; } });
  } else if (tipo === 'persecucionFondo') {
    const x = 7.6; const car = carroDeportivo(), pol = patrullaLateral(); car.position.set(x, 0, 25); pol.position.set(x, 0, 34); car.rotation.y = pol.rotation.y = Math.PI; scene.add(car, pol); sfx('sirena', 0.35);
    S.actores.push({ o: car, upd(dt, av) { car.position.z += av - 34 * dt; return car.position.z > -200; } });
    S.actores.push({ o: pol, upd(dt, av) { pol.position.z += av - 33 * dt; const on = Math.floor(S.t * 6) % 2; pol.userData.luzR.material.emissiveIntensity = on ? 3 : 0.3; pol.userData.luzA.material.emissiveIntensity = on ? 0.3 : 3; return pol.position.z > -200; } });
  } else if (tipo === 'helicoptero') {
    const h = helicoptero(true); h.position.set(rnd(-8, 8), 16, -160); scene.add(h); sfx('sirena', 0.2, 0.8);
    S.actores.push({ o: h, upd(dt, av) { h.position.z += av * 0.6 + 6 * dt; h.userData.rotor.rotation.y += dt * 25; h.position.x += Math.sin(S.t * 0.7) * dt * 2; h.rotation.z = Math.sin(S.t) * 0.06; return h.position.z < 40; } });
  } else if (tipo === 'bikersFondo') {
    const lado = pick([-1, 1]); for (let i = 0; i < 3; i++) { const m = motoFondo(); m.rotation.y = Math.PI; m.position.set(lado * (7.2 + (i % 2) * 1.4), 0, 22 + i * 6); scene.add(m);
      S.actores.push({ o: m, upd(dt, av) { m.position.z += av - (S.vel + 9) * dt; m.rotation.z = Math.sin(S.t * 3 + i) * 0.06; return m.position.z > -200; } }); }
    SND.motor(2.2, 55);
  } else if (tipo === 'explosionFondo') {
    explotar(pick([-1, 1]) * rnd(10, 18), -90, false);
  } else if (tipo === 'peces' || tipo === 'tortuga') {
    const o = tipo === 'peces' ? peces() : tortuga(); const lado = pick([-1, 1]); o.position.set(lado * rnd(4, 12), rnd(2, 7), -100); const vx = -lado * rnd(1, 2.5); scene.add(o); o.rotation.y = vx > 0 ? 0 : Math.PI;
    S.actores.push({ o, upd(dt, av) { o.position.z += av * 0.8; o.position.x += vx * dt; o.position.y += Math.sin(S.t * 2) * dt * 0.4; if (o.userData.aletas) o.userData.aletas.forEach((a, i) => a.rotation.y = Math.sin(S.t * 4 + i) * 0.5); else o.children.forEach((f, i) => f.rotation.y = Math.sin(S.t * 10 + i) * 0.3); return o.position.z < 25; } });
  }
}

// ---------------- UI ----------------
const ui = {
  menu: $('menu'), hud: $('hud'), over: $('over'), album: $('album'), pausa: $('pausaM'), tienda: $('tienda'), fundido: $('fundido'),
  dist: $('hDist'), bill: $('hBill'), vidas: $('hVidas'), datos: $('hDatos'), pows: $('hPows'), card: $('card'), cardTxt: $('cardTxt'), cardCat: $('cardCat'), cardLugar: $('cardLugar'), sub: $('sub'),
  rec: $('rec'), recT: $('recT'), quiz: $('quiz'), quizTxt: $('quizTxt'), quizRes: $('quizRes'), zona: $('zona'), zonaN: $('zonaN'), zonaS: $('zonaS'), aviso: $('aviso'), flash: $('flash'),
};
const CAT_COL = { 'RÉCORD': '#ffd166', 'CIFRA': '#ffd166', 'TRUCO': '#1fd1c1', 'OVNI': '#9be15d', 'CRIATURA': '#ff9a3c', 'SECRETO': '#ff3ea5', 'REFERENCIA': '#b892ff', 'ENCUENTRO': '#ff6b6b' };
const fmt = (n) => '$' + n.toLocaleString('es-MX');
function pintarHud() {
  ui.dist.textContent = Math.floor(S.dist) + ' m'; ui.bill.textContent = S.billetes;
  const nueva = S.vidasHud !== undefined && S.vidas > S.vidasHud; ui.vidas.innerHTML = [0, 1, 2].map(i => `<span class="ceb ${i < S.vidas ? '' : 'off'} ${nueva && i === S.vidas - 1 ? 'pop' : ''}"></span>`).join(''); S.vidasHud = S.vidas;
  if (ui.datos) ui.datos.textContent = `${save.vistos.length}/${DATOS.length}`;
}
let _powTxt = '';
function pintarPows() {
  const html = Object.entries(S.pow).filter(([, t]) => t > 0).map(([k, t]) => `<span class="chip pw" style="--c:${POWERS[k].col}">${POWERS[k].nombre} ${Math.ceil(t)}s</span>`).join('') + (S.escudo ? `<span class="chip pw" style="--c:${POWERS.chaleco.col}">CHALECO</span>` : '');
  if (html !== _powTxt) { ui.pows.innerHTML = html; _powTxt = html; }
}
function mostrarDato(d, dur) {
  ui.cardTxt.textContent = pantalla(d.v); ui.cardCat.textContent = d.c; ui.cardCat.style.background = CAT_COL[d.c] || '#ffd166';
  ui.cardLugar.textContent = d.l ? d.l : ''; ui.cardLugar.style.display = d.l ? '' : 'none';
  ui.card.classList.remove('sale'); ui.card.classList.add('ve'); S.factHasta = S.t + Math.max(5, dur + 1.2);
}
function ocultarDato() { ui.card.classList.remove('ve'); ui.card.classList.add('sale'); S.fact = null; quitarSub(); }
// ---- subtítulos del dato: abajo, en pedacitos cortos al ritmo de la voz (se pueden apagar con CC) ----
function trozos(txt) {
  const w = txt.split(/\s+/), out = []; let cur = '';
  for (const p of w) { const t = cur ? cur + ' ' + p : p; if (t.length > 44 && cur) { out.push(cur); cur = p; } else { cur = t; if (/[.!?…]$/.test(p) && cur.length > 22) { out.push(cur); cur = ''; } } }
  if (cur) out.push(cur); return out;
}
function quitarSub() { S.sub = null; ui.sub.classList.remove('ve'); }
function ponerSub(d) {
  quitarSub(); if (save.subs === false) return;
  const ch = trozos(pantalla(d.v)); const tot = ch.reduce((a, c) => a + c.length + 6, 0); let acc = 0;
  S.sub = { d, ch, cum: ch.map(c => (acc += c.length + 6) / tot), t0: S.t, dur: Math.max(4, tot / 15), reloj: 's', i: -1 };
}
function pasoSub() {
  const u = S.sub; if (!u) return;
  const e = (u.reloj === 'a' ? AU.ctx.currentTime : S.t) - u.t0;
  if (u.reloj === 'a' && e > 0.4 && !datoSonando()) return quitarSub(); // si un choque lo interrumpió, se quita
  if (e > u.dur + 0.5) return quitarSub();
  const f = Math.max(0, e) / u.dur; let i = u.cum.findIndex(c => f < c); if (i < 0) i = u.ch.length - 1;
  if (i !== u.i) { u.i = i; ui.sub.textContent = u.ch[i]; ui.sub.classList.add('ve'); }
}
function aviso(txt, col = '#fff') {
  // arriba, sin tapar el camino; si hay tarjeta de dato o pregunta, justo debajo de ella
  const tapa = [ui.quiz].find(e => e.classList.contains('ve'));
  ui.aviso.style.top = tapa ? (tapa.getBoundingClientRect().bottom + 8) + 'px' : '';
  ui.aviso.textContent = txt; ui.aviso.style.color = col; ui.aviso.classList.remove('pop'); void ui.aviso.offsetWidth; ui.aviso.classList.add('pop'); }
function flash(col) { ui.flash.style.background = col; ui.flash.classList.remove('on'); void ui.flash.offsetWidth; ui.flash.classList.add('on'); }
function fundido(col, on) { ui.fundido.style.background = col; ui.fundido.classList.toggle('on', on); }
function bannerZona(n, s) { ui.zonaN.textContent = n; ui.zonaS.textContent = s; ui.zona.classList.remove('on'); void ui.zona.offsetWidth; ui.zona.classList.add('on'); }
function skinBarata() { return SKINS.filter(s => !save.skins.includes(s.id)).sort((a, b) => a.precio - b.precio)[0]; }
function pintarMenu() {
  $('mDatos').innerHTML = `${save.vistos.length}/${DATOS.length}` + (save.vistos.length >= DATOS.length ? '<span class="completo">COMPLETO</span>' : ''); $('mMejor').textContent = save.mejor ? `${save.mejor} pts` : '—';
  $('mCartera').textContent = fmt(save.cartera); $('barra').style.width = (save.vistos.length / DATOS.length * 100) + '%';
  const b = skinBarata(); $('bTienda').classList.toggle('nuevo', !!b && save.cartera >= b.precio);
}
// ---- álbum: por tema o por lugar, con buscador ----
const TEMAS = [
  ['SECRETO', 'Secretos', 'Cosas escondidas que casi nadie encuentra'], ['TRUCO', 'Trucos', 'Tips para jugar mejor y ganar más'],
  ['REFERENCIA', 'Referencias', 'Guiños a otros juegos, pelis y series'], ['OVNI', 'Ovnis', 'Marcianos, luces raras y abducciones'],
  ['CRIATURA', 'Criaturas', 'Animales y bichos raros de Leonida'], ['ENCUENTRO', 'Encuentros', 'Gente loca que te topas en la calle'],
  ['RÉCORD', 'Récords y cifras', 'Los números locos de GTA 6', 'CIFRA'],
];
const ALB = { modo: 'tema', q: '' };
const sinAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = (t) => t.replace(/[<>&"]/g, '');
function itemAlbum(d, modo, nuevos, q) {
  let tx = esc(pantalla(d.v));
  if (q) { const n = sinAcento(tx), k = n.indexOf(q); if (k >= 0) tx = tx.slice(0, k) + '<mark>' + tx.slice(k, k + q.length) + '</mark>' + tx.slice(k + q.length); }
  const cat = `<span class="cat" style="background:${CAT_COL[d.c]}">${d.c}</span>`;
  return `<button class="it" data-id="${d.id}"><span>${modo === 'tema' && !q ? '' : cat}${nuevos.has(d.id) ? '<span class="nuevo">NUEVO</span>' : ''}</span>${d.l && (modo === 'lugar' && !q ? false : true) ? `<span class="lug">${esc(d.l)}</span>` : ''}<span class="tx">${tx}</span><span class="play">▶</span></button>`;
}
function pintarAlbum() {
  const lista = $('lista'); const v = new Set(save.vistos); const nuevos = new Set(save.vistos.slice(-Math.max(0, S.nuevosPartida || 0)).concat(save.vistos.slice(-3)));
  $('aCuenta').textContent = v.size >= DATOS.length ? `¡Colección completa! Te sabes los ${DATOS.length} datazos` : `${v.size} de ${DATOS.length} datos desbloqueados`;
  document.querySelectorAll('#album .tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === ALB.modo));
  const q = sinAcento(ALB.q.trim());
  if (!v.size) { $('aChips').innerHTML = ''; lista.innerHTML = `<div class="vacio">Todavía no tienes datos. Agarra las tarjetas doradas con <b>?</b> mientras corres y Croco te cuenta uno.</div>`; return; }
  if (q) { // búsqueda: lista plana de lo que ya tienes
    const r = DATOS.filter(d => v.has(d.id) && sinAcento(pantalla(d.v) + ' ' + (d.l || '') + ' ' + d.c).includes(q));
    const bloq = DATOS.filter(d => !v.has(d.id) && sinAcento((d.l || '') + ' ' + d.c).includes(q)).length;
    $('aChips').innerHTML = '';
    lista.innerHTML = `<section class="sec"><h3>Resultados <span class="cnt">${r.length}</span></h3><div class="items">${r.map(d => itemAlbum(d, ALB.modo, nuevos, q)).join('') || '<div class="bloq">No tienes datos con esa palabra todavía.</div>'}</div>${bloq ? `<div class="bloq">🔒 Hay ${bloq} dato${bloq > 1 ? 's' : ''} más de esto que aún no desbloqueas.</div>` : ''}</section>`;
    return;
  }
  let secs;
  if (ALB.modo === 'tema') secs = TEMAS.map(([c, n, desc, c2]) => ({ id: c, n, desc, col: CAT_COL[c], ds: DATOS.filter(d => d.c === c || d.c === c2) }));
  else { const m = new Map(); DATOS.forEach(d => { const k = d.l || 'Por todo Leonida'; if (!m.has(k)) m.set(k, []); m.get(k).push(d); });
    secs = [...m].map(([k, ds]) => ({ id: k, n: k, desc: '', col: '#1fd1c1', ds })).sort((a, b) => (a.n === 'Por todo Leonida') - (b.n === 'Por todo Leonida') || b.ds.filter(d => v.has(d.id)).length - a.ds.filter(d => v.has(d.id)).length || b.ds.length - a.ds.length || a.n.localeCompare(b.n)); }
  const conTengo = secs.map(x => ({ ...x, tengo: x.ds.filter(d => v.has(d.id)) }));
  $('aChips').innerHTML = conTengo.filter(x => x.tengo.length).map((x, i) => `<button data-sec="${i}"><i style="background:${x.col}"></i>${esc(x.n)} <small>${x.tengo.length}/${x.ds.length}</small></button>`).join('');
  const ocultos = ALB.modo === 'lugar' ? conTengo.filter(x => !x.tengo.length) : [];
  lista.innerHTML = conTengo.map((x, i) => !x.tengo.length && ALB.modo === 'lugar' ? '' : `<section class="sec" id="sec${i}"><h3><i style="background:${x.col}"></i>${esc(x.n)}<span class="cnt">${x.tengo.length}/${x.ds.length}</span></h3>${x.desc ? `<div class="desc">${x.desc}</div>` : ''}<div class="bar"><b style="width:${(x.tengo.length / x.ds.length * 100).toFixed(1)}%;background:${x.col}"></b></div>
    <div class="items">${x.tengo.map(d => itemAlbum(d, ALB.modo, nuevos, '')).join('')}</div>${x.tengo.length < x.ds.length ? `<div class="bloq">🔒 Te faltan ${x.ds.length - x.tengo.length} de aquí. ¡Sigue corriendo!</div>` : ''}</section>`).join('')
    + (ocultos.length ? `<section class="sec"><h3>Lugares por descubrir<span class="cnt">${ocultos.length}</span></h3><div class="bloq">🔒 ${ocultos.map(x => esc(x.n)).join(', ')}</div></section>` : '');
}
$('aChips').addEventListener('click', (e) => { const b = e.target.closest('button[data-sec]'); if (!b) return; const el = $('sec' + b.dataset.sec); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
document.querySelectorAll('#album .tabs button').forEach(b => b.onclick = () => { ALB.modo = b.dataset.m; pintarAlbum(); $('lista').scrollTop = 0; });
$('aBusca').addEventListener('input', (e) => { ALB.q = e.target.value; pintarAlbum(); });
$('aBusca').addEventListener('keydown', (e) => e.stopPropagation());
$('lista').addEventListener('click', (e) => { const b = e.target.closest('button.it'); if (!b) return; audioInit(); const id = b.dataset.id; hablar('d' + id, `audio/d${id}.mp3`, { forzar: true }); document.querySelectorAll('.it.sonando').forEach(x => x.classList.remove('sonando')); b.classList.add('sonando'); });

// ---------------- tienda de skins ----------------
let tIdx = 0;
function abrirTienda() { tIdx = Math.max(0, SKINS.findIndex(s => s.id === save.skin)); S.modo = 'tienda'; ui.menu.classList.add('oculto'); ui.tienda.classList.remove('oculto'); pintarTienda(); }
function cerrarTienda() { S.modo = 'menu'; ui.tienda.classList.add('oculto'); ui.menu.classList.remove('oculto'); if (S.verSkin !== save.skin) { ponerSkin(save.skin); S.verSkin = save.skin; } pintarMenu(); }
function pintarTienda() {
  const sk = SKINS[tIdx]; const tiene = save.skins.includes(sk.id); const usa = save.skin === sk.id;
  if (S.verSkin !== sk.id) { ponerSkin(sk.id); S.verSkin = sk.id; }
  $('tNombre').textContent = sk.nombre; $('tDesc').textContent = sk.desc; $('tCartera').textContent = fmt(save.cartera);
  $('tPuntos').innerHTML = SKINS.map((s, i) => `<i class="${i === tIdx ? 'on' : ''} ${save.skins.includes(s.id) ? 'tiene' : ''}"></i>`).join('');
  const b = $('tAccion'); b.disabled = false; b.className = 'btn';
  if (usa) { b.textContent = '✓ LO TRAES PUESTO'; b.classList.add('sec'); b.disabled = true; }
  else if (tiene) { b.textContent = 'PONÉRMELO'; b.classList.add('datos'); }
  else if (save.cartera >= sk.precio) { b.innerHTML = `COMPRAR <span class="precio">${fmt(sk.precio)}</span>`; b.classList.add('jugar'); }
  else { b.innerHTML = `TE FALTAN <span class="precio">${fmt(sk.precio - save.cartera)}</span>`; b.classList.add('sec'); b.disabled = true; }
  $('tEstado').textContent = tiene ? (usa ? 'Ya es tuyo' : 'Ya es tuyo, póntelo cuando quieras') : `Precio: ${fmt(sk.precio)}`;
}
$('tIzq').onclick = () => { tIdx = (tIdx + SKINS.length - 1) % SKINS.length; sfx('swish', 0.4); pintarTienda(); };
$('tDer').onclick = () => { tIdx = (tIdx + 1) % SKINS.length; sfx('swish', 0.4); pintarTienda(); };
$('tAccion').onclick = () => {
  audioInit(); const sk = SKINS[tIdx]; const tiene = save.skins.includes(sk.id);
  if (!tiene) { if (save.cartera < sk.precio) return; save.cartera -= sk.precio; save.skins.push(sk.id); SND.caja(); sfx('shimmer', 0.7); conf.lanzar(new THREE.Vector3(0, 2.2, 0.5)); vozRandom('bien'); }
  else sfx('pop', 0.6);
  save.skin = sk.id; guardar(); pintarTienda();
};
$('tCerrar').onclick = cerrarTienda;

// ---------------- partida ----------------
function nuevaPartida(otraVez = false) {
  if (TOP.necesitaNombre()) { TOP.pedirNombre(); return; } // primero tu nombre para el TOP
  TOP.empezar(); limpiarAtrapa();
  limpiarObjs(); limpiarProps(true); if (S.puente) { liberar(S.puente); S.puente = null; } if (jet) { liberar(jet); jet = null; } if (platillo) { liberar(platillo); platillo = null; }
  if (S.verSkin !== save.skin) { ponerSkin(save.skin); S.verSkin = save.skin; }
  Object.assign(S, { modo: 'juego', dev: false, dist: 0, vel: 15, billetes: 0, vidas: 3, carril: 1, x: 0, y: 0, vy: 0, salto: false, agacha: 0, invul: 0, golpe: 0, pow: {}, escudo: false, sigFila: -40, sigProp: 10, sigDato: -70,
    datosPartida: 0, nuevosPartida: 0, aciertos: 0, quiz: null, contDatos: 0, fact: null, factHasta: 0, pausa: false, nivel: 0, dNivel: 0, vuelta: 1, evento: null, nivelVisto: -1, sigImp: 4.5, sigVida: 1, avionHecha: false, platCool: 2, z: 0, golpeCam: 0, osoVisto: false, gallinaVista: false, celebrado: false, ef0: 0, dist0: undefined, datoPend: [] });
  empezarRuta(); S.llegada = null; S.camPiso = 0; limpiarJefe(); S.finJefe = 0; S.jefeIdx = 0; S.pulpoAqui = false;
  S.cola = colaDatos(); if (!S.quizCola.length) S.quizCola = shuffle(QUIZ.map((_, i) => i));
  modoMundo('normal'); fundido('#000', false); mochila.visible = false; burbuja.visible = false; crocoG.rotation.set(0, Math.PI, 0);
  ponerProps(-170); quitarSub(); ui.card.classList.remove('ve', 'sale'); ui.quiz.classList.remove('ve');
  ui.menu.classList.add('oculto'); ui.over.classList.add('oculto'); ui.album.classList.add('oculto'); ui.tienda.classList.add('oculto'); ui.hud.classList.remove('oculto');
  save.partidas++; guardar(); pintarHud(); pintarPows();
  // Croco SIEMPRE dice algo al arrancar una partida
  empezarIntro(otraVez); // cinemática: llega la poli y Croco sale corriendo
  sfx('whoosh', 0.7);
}
function finPartida() {
  S.modo = 'fin'; S.evento = null; callarse(); ritmoMusica(1); limpiarJefe(); empezarAtrapa(); const pts = puntos(); const record = !S.dev && pts > save.mejor; if (record) save.mejor = pts;
  if (!S.dev) save.cartera += S.billetes; // en modo developer no cuenta (ni récord, ni billetes, ni TOP) guardar(); mochila.visible = false; burbuja.visible = false; musicaAgua(false); quitarSub();
  $('oPts').textContent = pts; $('oDist').textContent = Math.floor(S.dist) + ' m'; $('oBill').textContent = S.billetes; $('oDatos').textContent = S.datosPartida; $('oNuevos').textContent = S.nuevosPartida; $('oAc').textContent = S.aciertos;
  $('oCartera').textContent = fmt(save.cartera);
  const b = skinBarata();
  $('oTip').textContent = b ? (save.cartera >= b.precio ? `¡Ya te alcanza para "${b.nombre}" en la tienda!` : `Te faltan ${fmt(b.precio - save.cartera)} para "${b.nombre}"`) : '¡Ya tienes todas las skins!';
  const oT = $('oTop'); oT.textContent = ''; oT.classList.add('oculto'); (S.dev ? Promise.resolve(null) : TOP.guardar(S.dist)).then(p => { if (p && S.modo === 'fin') { oT.textContent = `Vas en el puesto #${p.toLocaleString('es-MX')} del TOP`; oT.classList.remove('oculto'); } });
  $('oRec').style.display = record ? '' : 'none'; $('oTitulo').textContent = record ? '¡NUEVO RÉCORD!' : '¡TE ESTRELLASTE!';
  const A = S.atrapa; if (A) setTimeout(() => ui.hud.classList.add('oculto'), 400);
  setTimeout(() => { ui.hud.classList.add('oculto'); ui.over.classList.remove('oculto'); ui.card.classList.remove('ve'); ui.quiz.classList.remove('ve'); }, A ? 4300 : 2400);
  // lo que dice depende de quién lo agarró (mamá: "¡suelta esa chancla!", la poli, el oso)
  hablar('e_grito', 'audio/de_grito.mp3', { forzar: true, fin: true }); // ¡AAAAH!
  setTimeout(() => { if (S.modo !== 'fin') return; if (A) { const v = VOZ_ATRAPA[A.tipo]; hablar('e_' + v, `audio/de_${v}.mp3`, { forzar: true, fin: true }); } else if (record) hablar('v_record', 'audio/drecord.mp3', { fin: true }); else vozRandom('choque', [1, 2]); }, 2050);
}
const puntos = () => Math.floor(S.dist) + S.billetes * 5 + S.aciertos * 250 + S.datosPartida * 50 + (S.vuelta - 1) * 1000;

// ---------------- quiz ----------------
// ---------------- cinemática del arranque: algo persigue a Croco (al azar) y sale corriendo ----------------
// mamá con la chancla, la poli o un oso. La música de entrada va subiendo y en el golpe arranca el juego.
const INTRO = { HIT: 5.5, MUSICA: 1.15 }; // HIT: arranca el juego; MUSICA: segundos después arranca la música del juego
const lucesIntro = [new THREE.PointLight('#ff2a2a', 0, 14, 1.6), new THREE.PointLight('#2f6bff', 0, 14, 1.6)]; lucesIntro.forEach(l => scene.add(l));
// las explosiones usan una de esas luces (en juego están apagadas): una luz NUEVA en la escena hace que se recompilen
// los materiales y daba un micro lagazo en el pantano (Daniel, 24 dic)
const luzBum = { on(x, z, i) { const l = lucesIntro[0]; if (S.evento && S.evento.tipo === 'intro') return; l.color.set('#ff9a3c'); l.distance = 30; l.position.set(x, 3, z); l.intensity = i; }, off() { const l = lucesIntro[0]; l.intensity = 0; l.color.set('#ff2a2a'); l.distance = 14; } };
let perseg = null; // { tipo, o, partes... }
const MAMA_OPTS = { extra: 'mama', gorra: -1, lentes: -1, camisa: 0, short: 0, tenis: 4, pelo: 0, cadenas: false, accesorios: false, piel: '#5f9a6a', pielD: '#467a52', pielL: '#a8d8b4' };
let mamaModelo = null;
function crearPerseguidor(tipo) {
  if (tipo === 'mama') {
    if (!mamaModelo) { mamaModelo = hornear(buildCroco(THREE, { pose: 'normal', ...MAMA_OPTS })); mamaModelo.scale.setScalar(0.5); }
    const g = new THREE.Group(); g.add(mamaModelo); g.rotation.y = Math.PI; const ch = mamaModelo.getObjectByName('chancla'); if (ch) ch.visible = true;
    const vuela = ch ? ch.clone() : null; if (vuela) { vuela.visible = false; scene.add(vuela); }
    return { tipo, o: g, ch, vuela, bD: mamaModelo.getObjectByName('brazoDer'), bI: mamaModelo.getObjectByName('brazoIzq'), pI: mamaModelo.getObjectByName('piernaIzq'), pD: mamaModelo.getObjectByName('piernaDer'), z0: 34, voz: Math.random() < 0.5 ? 'mama1' : 'mama2', tVoz: 2.2, aviso: '¡MI MAMÁ CON LA CHANCLA!' };
  }
  if (tipo === 'oso') { const o = crearObst('oso'); const c = o.userData.cuerpo; if (c) c.rotation.y = Math.PI / 2; return { tipo, o, patas: o.userData.patas || [], z0: 34, voz: 'oso', tVoz: 2.2, aviso: '¡UN OSO! ¡YO NO TRAIGO MIEL!' }; }
  return { tipo: 'poli', o: crearObst('patrulla'), z0: 60, voz: 'poli', tVoz: 2.2, aviso: '¡LA POLICÍA! ¡YO NO FUI!' };
}
function quitarPerseguidor() {
  if (!perseg) return; if (perseg.tipo === 'mama') { scene.remove(perseg.o); if (perseg.vuela) scene.remove(perseg.vuela); } else liberar(perseg.o); perseg = null; lucesIntro.forEach(l => l.intensity = 0);
}
function empezarIntro(otraVez) {
  quitarPerseguidor(); const tipo = window.__introTipo || pick(['mama', 'mama', 'poli', 'oso']); S.perseguidor = tipo;
  if (AU.voz) { try { AU.voz.stop(); } catch (e) {} AU.voz = null; AU.vozFin = 0; }
  const E = S.evento = { tipo: 'intro', t: 0, otraVez }; ui.hud.classList.add('oculto'); crocoG.rotation.set(0, 0, 0);
  ui.rec.classList.add('ve'); ui.rec.classList.remove('cae'); celu.visible = false;
  camera.position.set(0.2, 1.78, 2.75); camera.lookAt(0, 1.5, 0);
  perseg = crearPerseguidor(tipo); perseg.o.position.set(tipo === 'poli' ? -1.7 : -1.0, 0, perseg.z0); scene.add(perseg.o);
  if (AU.ctx) { const t = AU.ctx.currentTime; AU.mGain.gain.cancelScheduledValues(t); AU.mGain.gain.setTargetAtTime(0, t, 0.08); cargarBuf('e_' + perseg.voz, `audio/de_${perseg.voz}.mp3`);
    if (AU.music) { const m = AU.music; AU.music = null; try { m.stop(t + 0.4); } catch (e) {} }
    if (AU.intro) { try { AU.intro.s.stop(); AU.intro.m && AU.intro.m.stop(); } catch (e) {} AU.intro = null; }
    // la intro va subiendo; en el golpe entra la canción de persecución en el "uno" (con el reloj del audio, sin desfase)
    cargarBuf('musica', 'audio/musica_persecucion.mp3');
    cargarBuf('intro', 'audio/musica_intro.mp3').then(b => { if (b && S.evento === E) tocarIntro(E, b, Math.min(E.t, 4)); }); }
}
// la música de la intro desde el segundo "desde" (0 = principio; al saltar lo del celular brinca hacia adelante)
function tocarIntro(E, b, desde) { const bm = AU.bufs.musica;
      const c = AU.ctx, t0 = c.currentTime + 0.03 - desde, hit = t0 + MUS.HIT_A;
      const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.value = AU.mute ? 0 : 0.85; s.connect(g); g.connect(AU.master); s.start(t0 + desde, des(b) + desde);
      g.gain.setTargetAtTime(0, hit + 0.3, 0.18); // la cola de la intro se va y se queda el bajo de la canción
      let m = null; if (bm) { m = fuenteMusica(bm); m.start(hit, des(bm)); AU.music = m;
        const G = AU.mGain.gain; G.cancelScheduledValues(c.currentTime); G.setTargetAtTime(0, c.currentTime, 0.08); G.setValueAtTime(AU.mute ? 0 : 1.0, hit); G.setTargetAtTime(AU.mute ? 0 : MV.base, hit + 1.4, 0.9); }
      AU.intro = { s, g, m, hit, b };
}
// Daniel (24 dic): al tocar solo se salta lo del celular que se cae; lo del perseguidor (quién es y cómo se queja) se queda
const FIN_CELU = 1.85;
function saltarCelular(E) {
  if (E.t >= FIN_CELU - 0.05 || E.saltoCel) return; E.saltoCel = true; E.t = FIN_CELU;
  const I = AU.intro; if (!AU.ctx || !I) return;
  try { I.s.stop(); } catch (e) {} try { I.m && I.m.stop(); } catch (e) {} if (AU.music === I.m) AU.music = null;
  tocarIntro(E, I.b, FIN_CELU);
}
async function musicaDesdeCero() { // la canción de persecución arranca desde el "uno"
  if (!AU.ctx) return; const run = S.partidaId; const b = await cargarBuf('musica', 'audio/musica_persecucion.mp3'); if (run !== S.partidaId || S.modo !== 'juego') return;
  if (AU.music) { try { AU.music.stop(); } catch (e) {} AU.music = null; }
  if (b) { const s = fuenteMusica(b); s.start(0, des(b)); AU.music = s; }
  const t = AU.ctx.currentTime; AU.mGain.gain.cancelScheduledValues(t); AU.mGain.gain.setValueAtTime(0, t); AU.mGain.gain.linearRampToValueAtTime(AU.mute ? 0 : (habla() ? MV.duck : MV.base), t + 0.25);
}
function terminarIntro(saltada) {
  const E = S.evento; if (!E || E.tipo !== 'intro') return; S.evento = null;
  const run = S.partidaId = (S.partidaId || 0) + 1; const I = AU.intro; AU.intro = null;
  if (AU.ctx) { const now = AU.ctx.currentTime;
    if (!I || (!I.m && !saltada)) musicaDesdeCero(); // la intro (o la canción) no alcanzó a cargar
    else if (saltada) { I.g.gain.cancelScheduledValues(now); I.g.gain.setTargetAtTime(0, now, 0.05); if (!I.m || now < I.hit - 0.05) { try { I.m && I.m.stop(); } catch (e) {} musicaDesdeCero(); } }
    else if (habla() && /^e_(mama|poli|oso)/.test(AU.vozClave || '')) { const G = AU.mGain.gain, h = Math.max(now, I.hit); G.cancelScheduledValues(h + 0.01); G.setTargetAtTime(AU.mute ? 0 : MV.duck, h + 0.5, 0.25); G.setTargetAtTime(AU.mute ? 0 : MV.base, AU.vozFin, 0.4); } }
  ui.rec.classList.remove('ve', 'cae'); // el celular se queda tirado en el piso y se va quedando atrás
  ui.hud.classList.remove('oculto'); crocoG.rotation.set(0, Math.PI, 0); if (P.ojosShock) P.ojosShock.visible = false; S.sustoIntro = false;
  quitarPerseguidor(); S.invul = Math.max(S.invul, 1);
  // ya no dice la introducción al arrancar (la explicación va en el menú); "otra vez" lo dice al salir corriendo
  if (saltada && E.otraVez && !E.otraDicha) hablar('v_choque3', 'audio/dchoque3.mp3', { forzar: true });
}
function pasoIntro(E, dt) {
  const T = E.t; let av = 0; const q = perseg;
  if (q) {
    const o = q.o; const k = ease(Math.min(1, Math.max(0, (T - 1.15) / (q.tipo === 'poli' ? 1.2 : 1.0))));
    if (T < 3.45) o.position.z = lerp(q.z0, q.tipo === 'poli' ? 5.2 : 4.0, k);
    const corre = (T > 1.15 && T < 2.15) || T > 3.45; const fase = S.t * 13;
    if (q.tipo === 'poli') {
      const on = Math.floor(S.t * 7) % 2; const lr = o.getObjectByName('luzR'), la = o.getObjectByName('luzA'); if (lr) lr.visible = !on; if (la) la.visible = !!on;
      lucesIntro[0].position.set(o.position.x - 0.4, 2.4, o.position.z); lucesIntro[1].position.set(o.position.x + 0.4, 2.4, o.position.z);
      lucesIntro[0].intensity = T > 0.8 ? (on ? 0 : 9) : 0; lucesIntro[1].intensity = T > 0.8 ? (on ? 9 : 0) : 0;
      if (T > 0.8 && !E.sirena) { E.sirena = true; sfx('sirena', 0.75); SND.motor(2.0, 70); }
    } else if (q.tipo === 'oso') {
      q.patas.forEach((pt, i) => pt.rotation.z = corre ? Math.sin(fase + (i % 2) * Math.PI) * 0.6 : 0); o.position.y = corre ? Math.abs(Math.sin(fase)) * 0.15 : 0;
      if (T > 2.0 && T < 3.4 && q.patas[0]) { o.userData.cuerpo.rotation.z = Math.sin(T * 10) * 0.08; }
      if (T > 0.9 && !E.pasos) { E.pasos = true; sfx('stamp', 0.6, 0.6); }
    } else { // mamá: corre con la chancla arriba y se la avienta
      const sw = corre ? Math.sin(fase) : 0; if (q.pI) q.pI.rotation.x = sw * 0.8; if (q.pD) q.pD.rotation.x = -sw * 0.8; o.position.y = corre ? Math.abs(Math.cos(fase)) * 0.08 : 0;
      const arriba = T < 2.9 ? [2.3 + Math.sin(S.t * 16) * 0.35, 0.4] : T < 3.15 ? [2.9, -0.4] : [0.9 - Math.max(0, sw) * 0.5, sw];
      if (q.bD) q.bD.quaternion.setFromUnitVectors(q.bD.userData.dir0, armDir(1, arriba[0], arriba[1]));
      if (q.bI) q.bI.quaternion.setFromUnitVectors(q.bI.userData.dir0, armDir(-1, corre ? -0.5 + Math.max(0, -sw) * 0.5 : 0.2, corre ? -sw : 0.6));
      if (T > 2.95 && !E.tiro && q.ch && q.vuela) { E.tiro = true; q.ch.visible = false; q.vuela.visible = true; q.ch.getWorldPosition(q.vuela.position); E.p0 = q.vuela.position.clone(); sfx('whoosh', 0.8, 1.2); }
      if (E.tiro && q.vuela) { const u = Math.min(1, (T - 2.95) / 0.42), v = q.vuela;
        if (u < 1) { v.position.set(lerp(E.p0.x, 0.05, u), lerp(E.p0.y, 1.75, u) + Math.sin(u * Math.PI) * 1.4, lerp(E.p0.z, 0.1, u)); v.rotation.set(u * 14, u * 3, 0); v.scale.setScalar(0.5 * 1.3); }
        else { if (!E.pum) { E.pum = true; sfx('boing', 0.9, 0.9); flash('rgba(255,255,255,.35)'); S.golpeCam = 0.8; E.t3 = T; } const w = T - E.t3; v.position.set(0.05 + w * 3, 1.75 + w * 2.5 - w * w * 14, 0.1 + w * 4 + av); v.rotation.x += dt * 12; if (v.position.y < -1) v.visible = false; }
      }
    }
    if (T > 3.45) o.position.z += 0; // (el mundo se mueve; el perseguidor se va quedando atrás abajo)
  }
  // Croco está a punto de grabarse (la cámara ES su celular)... y se le cae
  ui.recT.textContent = '00:0' + Math.min(9, Math.floor(T * 1.6));
  if (T > 1.3 && !E.ahh) { E.ahh = true; hablar('e_ahh', 'audio/de_ahh.mp3', { forzar: true }); } // siempre grita "¡ahh!" cuando se le cae el celular
  if (T > 1.45 && !E.cae) { E.cae = true; ui.rec.classList.add('cae'); sfx('whoosh', 0.6, 1.4); }
  if (T > 1.85 && !E.corte) { E.corte = true; ui.rec.classList.remove('ve', 'cae'); celu.visible = true; celu.position.set(0.55, 0.03, 1.45); celu.rotation.set(-Math.PI / 2, 0, 0.5); sfx('stamp', 0.45, 1.6); }
  if (q && T > q.tVoz && !E.grito && !E.otraVez) { E.grito = true; hablar('e_' + q.voz, `audio/de_${q.voz}.mp3`, { forzar: true }); }
  // al volver a jugar: "¡otra vez, otra vez, loco!" cuando sale corriendo (no es la primera vez que le toca correr)
  if (E.otraVez && T > 3.4 && !E.otraDicha) { E.otraDicha = true; hablar('v_choque3', 'audio/dchoque3.mp3', { forzar: true }); }
  if (T > 2.05 && !E.susto) { E.susto = true; if (!E.otraVez && q) aviso(q.aviso, '#ffd166'); sfx('boing', 0.6, 1.3); } // el cartel solo si Croco lo grita
  if (T > 3.1 && !E.vuelta) { E.vuelta = true; sfx('swish', 0.7, 0.8); }
  if (T > 3.45) { av = S.vel * dt * ease(Math.min(1, (T - 3.45) / 1.0)); S.dist += av; if (q) q.o.position.z += av * 0.4; }
  if (T >= INTRO.HIT) terminarIntro(false);
  return av;
}
// el celular de Croco (se le cae al piso en la intro)
const celu = (() => { const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 0.04), new THREE.MeshStandardMaterial({ color: '#15151c', roughness: 0.4 })); g.add(cuerpo);
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.43), new THREE.MeshBasicMaterial({ color: '#2a0a4a' })); pant.position.z = 0.021; g.add(pant);
  const pt = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); pt.position.set(-0.07, 0.17, 0.022); g.add(pt);
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.49, 0.012), new THREE.MeshStandardMaterial({ color: '#ff3ea5', roughness: 0.6 })); tapa.position.z = -0.024; g.add(tapa);
  g.scale.setScalar(1.25); g.visible = false; scene.add(g); return g; })();

// ---------------- te atraparon: animación según quién te perseguía ----------------
const jaula = (() => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#4a4a58', metalness: 0.55, roughness: 0.35 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 6), m); b.position.set(Math.cos(a) * 0.95, 1.25, Math.sin(a) * 0.95); g.add(b); }
  [0.05, 2.5].forEach(y => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 6, 24), m); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
  const top = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.45, 12), m); top.position.y = 2.72; g.add(top); g.visible = false; scene.add(g); return g; })();
// lo que dice cuando lo agarran (según quién)
const VOZ_ATRAPA = { mama: 'atrapa_mama', poli: 'atrapa_poli', oso: 'atrapa_oso' };
function callarse() { if (AU.voz) { try { AU.voz.stop(); } catch (e) {} AU.voz = null; AU.vozFin = 0; } S.datoPend = []; ocultarDato(); }
function limpiarAtrapa() { if (!S.atrapa) return; S.atrapa = null; jaula.visible = false; quitarPerseguidor(); if (P.ojosShock) P.ojosShock.visible = false; S.sustoIntro = false; }
function empezarAtrapa() {
  const tipo = S.perseguidor || 'poli'; quitarPerseguidor(); const q = perseg = crearPerseguidor(tipo);
  const cx = S.x, by = crocoG.position.y, lado = S.x > 0.5 ? -1 : 1;
  // quita lo que estorbe a la cámara (menos el piso donde está parado)
  S.objs = S.objs.filter(o => { const u = o.userData; if (o.position.z > -18 && o.position.z < 34 && !(u.tipo === 'plat' && Math.abs(o.position.x - S.x) < 1.3)) { liberar(o); return false; } return true; });
  const zT = tipo === 'poli' ? 2.7 : tipo === 'mama' ? 0.7 : 1.0, z0 = tipo === 'poli' ? 30 : 17;
  q.o.position.set(cx + lado * (tipo === 'poli' ? 2.2 : tipo === 'mama' ? 0.95 : 0.5), by, z0); scene.add(q.o); if (q.ch) q.ch.visible = true; if (tipo === 'mama') q.o.scale.x = -1; // espejo: la mano de la chancla queda del lado de la cámara
  S.atrapa = { tipo, t: 0, q, cx, by, lado, zT, z0, off: new THREE.Vector3(), golpes: 0, hop: 0 };
  if (tipo === 'poli') { sfx('sirena', 0.8); SND.motor(1.6, 80); } else sfx('stamp', 0.5, 0.7);
}
function pasoAtrapa(dt) {
  const A = S.atrapa; A.t += dt; const T = A.t, q = A.q, o = q.o; A.hop = Math.max(0, A.hop - dt * 4.5);
  const k = ease(Math.min(1, Math.max(0, (T - 0.2) / (A.tipo === 'poli' ? 1.0 : 0.95)))); const corre = T > 0.2 && k < 1; const fase = S.t * 13;
  if (!A.lleva) o.position.z = lerp(A.z0, A.zT, k);
  if (A.tipo === 'mama') { // chanclazos
    const sw = corre ? Math.sin(fase) : 0; if (q.pI) q.pI.rotation.x = sw * 0.8; if (q.pD) q.pD.rotation.x = -sw * 0.8; o.position.y = A.by + (corre ? Math.abs(Math.cos(fase)) * 0.08 : 0);
    o.rotation.y = lerp(Math.PI, A.lado > 0 ? Math.PI * 1.22 : Math.PI * 0.78, ease(Math.min(1, Math.max(0, (T - 0.95) / 0.25)))); // se voltea hacia Croco
    let br = [2.3 + Math.sin(S.t * 16) * 0.35, 0.4];
    if (T > 1.15 && T < 3.6) { const x = (T - 1.15) / 0.34, n = Math.floor(x), u = x - n; br = u < 0.6 ? [lerp(0.8, 2.9, u / 0.6), 0.5] : [lerp(2.9, 0.6, (u - 0.6) / 0.4), 1.0];
      if (n >= A.golpes && u > 0.92) { A.golpes = n + 1; sfx('boing', 0.75, 0.85 + Math.random() * 0.5); A.hop = 1; S.golpeCam = 0.3; }
      // la chancla va de su mano a la cabeza de Croco en cada chanclazo
      if (q.ch && q.vuela) { q.ch.visible = false; const v = q.vuela; v.visible = true; v.scale.setScalar(0.65);
        const up = [o.position.x - A.lado * 0.12, A.by + 2.15, 0.5], hit = [A.cx + A.lado * 0.22, A.by + 1.78 + A.hop * 0.3, 0.05];
        const w = u < 0.6 ? 1 - ease(u / 0.6) : Math.pow((u - 0.6) / 0.4, 2); v.position.set(lerp(up[0], hit[0], w), lerp(up[1], hit[1], w), lerp(up[2], hit[2], w)); v.rotation.set(-0.3 + w * 1.3, 0, A.lado * (0.4 + w * 0.6)); } }
    else if (T >= 3.6 && q.ch && q.vuela && q.vuela.visible) { q.vuela.visible = false; q.ch.visible = true; }
    if (q.bD) q.bD.quaternion.setFromUnitVectors(q.bD.userData.dir0, armDir(1, br[0], br[1]));
    if (q.bI) q.bI.quaternion.setFromUnitVectors(q.bI.userData.dir0, armDir(-1, -0.2, 0.9));
  } else if (A.tipo === 'poli') { // se para la patrulla, manos arriba y le cae una jaula
    const on = Math.floor(S.t * 7) % 2; const lr = o.getObjectByName('luzR'), la = o.getObjectByName('luzA'); if (lr) lr.visible = !on; if (la) la.visible = !!on;
    lucesIntro[0].position.set(o.position.x - 0.4, A.by + 2.4, o.position.z); lucesIntro[1].position.set(o.position.x + 0.4, A.by + 2.4, o.position.z); lucesIntro[0].intensity = on ? 0 : 9; lucesIntro[1].intensity = on ? 9 : 0;
    if (T > 1.6 && !A.tj) { A.tj = T; jaula.visible = true; sfx('whoosh', 0.7, 0.8); }
    if (A.tj) { const u = T - A.tj; const y = Math.max(0, 7 - 0.5 * 34 * u * u); jaula.position.set(A.cx, A.by + y, 0); if (y === 0 && !A.pum) { A.pum = true; sfx('stamp', 1); sfx('impact', 0.6); S.golpeCam = 0.9; flash('rgba(255,255,255,.3)'); } }
  } else { // el oso lo levanta y se lo lleva
    const anda = corre || A.lleva; q.patas.forEach((pt, i) => pt.rotation.z = anda ? Math.sin(fase * (A.lleva ? 0.7 : 1) + (i % 2) * Math.PI) * 0.6 : 0); o.position.y = A.by + (anda ? Math.abs(Math.sin(fase)) * 0.12 : 0);
    const c = o.userData.cuerpo;
    if (T > 1.1) { const u = ease(Math.min(1, (T - 1.1) / 0.45)); A.off.set((o.position.x - A.cx) * 0.75 * u, 1.25 * u, (o.position.z - 0.35 - A.off.z) * 0 + (A.lleva ? A.off.z : 0.35 * u)); }
    if (T > 1.9) { if (!A.lleva) { A.lleva = true; sfx('stamp', 0.5, 0.6); } const g = Math.min(1, (T - 1.9) / 0.5); if (c) c.rotation.y = lerp(Math.PI / 2, -Math.PI / 2, ease(g));
      const v = 2.4 * g * dt; o.position.z += v; A.off.z += v; }
  }
}
// se acaba el cohete (antes del V/F, del puente o del ovni, pa' que esas animaciones no queden raras)
function cortarCohete() {
  if (!(S.pow.cohete > 0)) return; S.pow.cohete = 0; mochila.visible = false; S.invul = Math.max(S.invul, 1.2); S.salto = true; S.vy = 0;
  pendientes.length = 0; S.objs = S.objs.filter(o => { if (o.userData.tipo === 'billete' && o.position.y > 6) { liberar(o); return false; } return true; }); pintarPows();
}
// Daniel: la mochila NO se quita apenas se ve el puente / ovni / V/F; se acaba sola unos metros antes
// de la animación (y los billetes del aire que quedarían después se quitan).
function limitarCohete(metros, margen = 25) {
  if (!(S.pow.cohete > 0)) return;
  const t = Math.max(0.05, (metros - margen) / Math.max(8, S.vel)); if (t >= S.pow.cohete) return;
  S.pow.cohete = t; const zc = -(metros - margen);
  const fuera = o => o.userData.tipo === 'billete' && o.position.y > 6 && o.position.z < zc;
  for (let i = pendientes.length - 1; i >= 0; i--) if (fuera(pendientes[i])) { liberar(pendientes[i]); pendientes.splice(i, 1); }
  S.objs = S.objs.filter(o => { if (fuera(o)) { liberar(o); return false; } return true; });
}
// metros hasta la siguiente zona de evento (puente / ovni / salida del mar); Infinity si no hay cerca
function distEvento(max = 700) { for (let a = 0; a <= max; a += 10) if (nivelAdelante(a) === null) return a + 60; return Infinity; }
function empezarQuiz() {
  limitarCohete(135, 30);
  const i = S.quizCola.shift(); if (i === undefined) { S.quizCola = shuffle(QUIZ.map((_, k) => k)); return; }
  const q = QUIZ[i]; const g = puertasQuiz(); g.position.set(0, agua() ? 0.3 : 0, -135); scene.add(g);
  // despeja TODO lo que viene para que pienses tranquilo (los billetes se quedan)
  S.objs = S.objs.filter(o => { if ((esObst(o) || o.userData.tipo === 'marca' || o.userData.tipo === 'sombraCae') && o.position.z < -16) { liberar(o); return false; } return true; });
  S.objs.push(g); S.sigFila = -150;
  S.quiz = { q, g, hecho: false }; ui.quizTxt.textContent = q.q; ui.quizRes.textContent = ''; ui.quizRes.className = ''; ui.quiz.classList.add('ve');
  hablar('v_quiz', 'audio/dquiz.mp3'); sfx('riser', 0.5);
}
function resolverQuiz() {
  const Q = S.quiz; Q.hecho = true; const x = S.x;
  const eligio = x < -0.9 ? true : x > 0.9 ? false : null;
  const bien = eligio === Q.q.a;
  if (bien) { S.aciertos++; ui.quizRes.textContent = `¡CORRECTO! +${S.pow.x2 > 0 ? 50 : 25}`; ganar(25); ui.quizRes.className = 'bien'; vozRandom('bien'); sfx('shimmer', 0.9); conf.lanzar(new THREE.Vector3(S.x, 2.5 + S.y, -2)); flash('rgba(34,197,94,.35)'); pintarHud(); }
  else { ui.quizRes.textContent = `¡FALLASTE! Era ${Q.q.a ? 'VERDADERO' : 'FALSO'}`; ui.quizRes.className = 'mal'; vozRandom('mal'); sfx('stamp', 0.9); perderVida(eligio === null, true); }
  setTimeout(() => ui.quiz.classList.remove('ve'), 2600);
}
let _billeteT = 0;
const sonBillete = () => { if (!AU.ctx) return; const t = AU.ctx.currentTime, seguido = t - _billeteT < 0.16; _billeteT = t; sfx('doblar' + (1 + Math.floor(Math.random() * 4)), (seguido ? 0.13 : 0.2) * (habla() ? 0.75 : 1), 0.95 + Math.random() * 0.12); }; // billete que se dobla (Daniel)
const ganar = (n) => { S.billetes += n * (S.pow.x2 > 0 ? 2 : 1); };

// ---------------- vidas, power-ups ----------------
function perderVida(choque = true, quiz = false) {
  if (window.__dios) return;
  if (S.dev && save.devInf) { if (S.invul > 0 && !quiz) return; S.invul = 1.6; S.golpe = 1; flash('rgba(255,62,165,.45)'); SND.golpe(); sfx('impact', 1); return; } // developer: te pega pero no pierdes vida
  if (S.invul > 0 && !quiz) return;
  if (S.escudo && !quiz) { S.escudo = false; burbuja.visible = false; S.invul = 1.3; dice('chaleco', true, ['¡EL CHALECO! NI ME TOCÓ', '#6aa8ff']); sfx('stamp', 0.8); flash('rgba(106,168,255,.4)'); pintarPows(); return; }
  S.vidas--; S.invul = 1.6; S.golpe = 1; try { navigator.vibrate && navigator.vibrate(120); } catch (e) {} flash('rgba(255,62,165,.45)'); SND.golpe(); sfx('impact', 1); sfx('boing', 0.6);
  if (S.vidas <= 0) { finPartida(); return; }
  if (choque) vozRandom('choque', [1, 2]); // chocar SÍ interrumpe lo que esté diciendo (pa' que la gente se cuide)
  pintarHud();
}
function activarPower(p) {
  // lo que agarras es lo que te toca (antes el cohete se cambiaba por lentes si venía un evento)
  const P2 = POWERS[p]; aviso(P2.aviso, P2.col); SND.power(); sfx('shimmer', 0.7, 0.9);
  dice('pw_' + p); // Croco dice algo del power-up (si está contando un dato, el dato manda y no dice nada)
  if (p === 'cebolla') { if (S.vidas < 3) S.vidas++; else ganar(30); pintarHud(); return; }
  if (p === 'chaleco') { S.escudo = true; pintarPows(); return; }
  S.pow[p] = P2.dur;
  if (p === 'cohete') { // camino de billetes en el aire
    const ev = Math.min(distEvento(), S.quiz && !S.quiz.hecho ? -S.quiz.g.position.z + 5 : Infinity); // si viene un evento, dura menos
    if (ev < Infinity) S.pow.cohete = Math.min(P2.dur, Math.max(1.5, (ev - 25) / Math.max(8, S.vel)));
    S.salto = true; S.vy = 0; S.agacha = 0; mochila.visible = true; SND.cohete(S.pow.cohete); let c = S.carril;
    const largo = S.vel * (S.pow.cohete - 0.6); // filas de billetes pegaditos; cada tanto la fila se pasa al carril de al lado (hay que moverse para agarrarlos todos)
    let tramo = 6 + Math.floor(Math.random() * 4); for (let d = 14; d < largo; d += 1.7) { if (--tramo < 0) { c = c === 1 ? pick([0, 2]) : 1; tramo = 6 + Math.floor(Math.random() * 4); d += 3.4; if (d >= largo) break; } const b = billete(); b.position.set(CARRILES[c], 8.2, -d); scene.add(b); pendientes.push(b); }
  }
  pintarPows();
}
function empezarDato(d) {
  S.fact = d; mostrarDato(d, 6); ponerSub(d); hablar('d' + d.id, `audio/d${d.id}.mp3`, { dato: true, forzar: true }).then(dur => { if (S.sub && S.sub.d === d && dur > 0 && AU.ctx) Object.assign(S.sub, { t0: AU.ctx.currentTime - 0.05, dur, reloj: 'a' }); if (S.fact === d && dur > 0) S.factHasta = S.t + Math.max(4.5, dur + 1.2); });
}
// ¡ya tiene los 130 datos!
function celebrarCompleto() {
  S.celebrado = true; const f = $('felic'); f.classList.add('ve'); sfx('riser', 0.8); SND.caja(); flash('rgba(255,209,102,.45)');
  for (let i = 0; i < 4; i++) setTimeout(() => conf.lanzar(new THREE.Vector3(S.x + (i % 2 ? 1.5 : -1.5), 2.5 + S.y, -2)), i * 350);
  const voz = () => { if (datoSonando()) return setTimeout(voz, 400); hablar('v_todos', 'audio/dtodos.mp3'); }; setTimeout(voz, 600);
  setTimeout(() => f.classList.remove('ve'), 4800);
}
function tocarDato(o) {
  liberar(o); sfx('shimmer', 0.8, 1.2); S.datosPartida++; S.contDatos++;
  const id = S.cola.shift(); if (id === undefined) return; const d = DATOS.find(x => x.id === id);
  if (!save.vistos.includes(id)) { save.vistos.push(id); S.nuevosPartida++; guardar(); aviso('¡DATAZO NUEVO!', '#ffd166'); if (save.vistos.length === DATOS.length) setTimeout(celebrarCompleto, 900); } else aviso('ESTE YA TE LO SABÍAS', '#ffd166');
  if (datoSonando() || S.fact || vozIntro() || S.evento) S.datoPend.push(d); else empezarDato(d);
  conf.lanzar(new THREE.Vector3(o.position.x, 2 + S.y, 0)); pintarHud();
  const sig = S.cola[0]; if (sig) cargarBuf('d' + sig, `audio/d${sig}.mp3`);
}

// ---------------- mundo: normal / agua / superficie ----------------
function modoMundo(m) {
  S.mundo = m; const enAgua = m === 'agua', sup = m === 'superficie';
  aguaFX.g.visible = enAgua; suelo.aguaC.visible = sup; suelo.camino.visible = !sup; suelo.lineas.visible = !sup && !enAgua; suelo.bordes.forEach(b => b.visible = m === 'normal');
  suelo.lados.forEach(l => { l.material.roughness = enAgua ? 1 : 0.35; l.material.metalness = enAgua ? 0 : 0.1; l.material.map = enAgua ? null : suelo.aguaTex; l.material.needsUpdate = true; });
  scene.fog.near = enAgua ? 6 : 30; scene.fog.far = enAgua ? 85 : 150; musicaAgua(enAgua);
}
function reiniciarSpawns(f = -45) { limpiarObjs(); limpiarProps(true); S.sigFila = f; S.sigProp = 10; S.sigDato = Math.min(S.sigDato, -90); S.platCool = 2; ponerProps(-170); }

// ---------------- eventos: el puente y el perro en moto acuática ----------------
function ponerPuente() {
  limitarCohete(NIV[PANTANO].largo - S.dNivel, 40); // ya en el piso antes de que se abra el puente
  const p = puenteLevadizo(); p.position.set(0, 0, -(NIV[PANTANO].largo - S.dNivel)); scene.add(p); S.puente = p;
  S.objs = S.objs.filter(o => { if ((esObst(o) || o.userData.tipo === 'dato') && o.position.z < p.position.z + 25) { liberar(o); return false; } return true; });
}
function empezarCaida() { cortarCohete(); S.pulpoAqui = false; S.evento = { tipo: 'caida', t: 0 }; S.agacha = 0; mochila.visible = false; ocultarDato(); ui.quiz.classList.remove('ve'); S.quiz = null; }
function entrarAgua() {
  if (S.puente) { liberar(S.puente); S.puente = null; }
  S.nivel = MAR; S.dNivel = 0; S.nivelVisto = MAR; modoMundo('agua'); reiniciarSpawns(-50);
  S.y = 3; S.vy = -2; S.salto = true; S.x = CARRILES[S.carril]; S.invul = 1.5; S.sigImp = 7;
  bannerZona('BAJO EL AGUA', 'Ahora soy pez. ¡Aguanta la respiración!'); SND.burbujas(); diceLuego('agua', 300);
}
function empezarSubida() { cortarCohete(); S.evento = { tipo: 'sube', t: 0 }; ocultarDato(); ui.quiz.classList.remove('ve'); S.quiz = null; S.agacha = 0; }
let jet = null;
function montarSuperficie() {
  if (S.puente) { liberar(S.puente); S.puente = null; }
  modoMundo('superficie'); reiniciarSpawns(-400); S.nivel = sigNivel(); S.dNivel = -60;
  S.x = 0; S.carril = 1; S.y = -0.9; S.vy = 0; S.salto = false;
  jet = perroMoto(); jet.position.set(-12, 0, -14); jet.rotation.y = 0.6; scene.add(jet); SND.motor(1.6, 80);
}
function terminarPaseo() {
  if (jet) { liberar(jet); jet = null; } if (platillo) { liberar(platillo); platillo = null; } if (S.puente) { liberar(S.puente); S.puente = null; }
  S.ef0 = Math.min(dEf(), 1400); S.dist0 = S.dist; S.vuelta++; const otra = avanzarRuta(); S.dNivel = 0; S.nivelVisto = -1; S.llegada = 'perro'; modoMundo('normal'); reiniciarSpawns(-50); S.avionHecha = false;
  S.y = 0; S.salto = false; S.z = 0; S.invul = 1.5; S.sigImp = 8; crocoG.rotation.set(0, Math.PI, 0); sfx('riser', 0.6); if (otra) aviso('¡OTRA VUELTA A LEONIDA, EN OTRO ORDEN!', '#ffd166');
}
// ---------------- evento: el ovni del Monte Kalaga abduce a Croco ----------------
let platillo = null;
function empezarOvni() {
  if (S.evento) return;
  cortarCohete(); S.evento = { tipo: 'abduce', t: 0 }; S.agacha = 0; mochila.visible = false; ocultarDato(); ui.quiz.classList.remove('ve'); S.quiz = null;
  S.objs = S.objs.filter(o => { if ((esObst(o) || o.userData.tipo === 'quiz') && o.position.z < 6) { liberar(o); return false; } return true; });
  platillo = ovni(); platillo.position.set(S.x + 14, 16, -70); scene.add(platillo); SND.motor(3.2, 40);
}
function terminarOvni() {
  if (platillo) { platillo.position.set(CARRILES[S.carril] - 16, 17, -60); platillo.userData.rayo.material.opacity = 0.3; }
  S.ef0 = Math.min(dEf(), 1400); S.dist0 = S.dist; S.vuelta++; const otra = avanzarRuta(); S.dNivel = 0; S.nivelVisto = -1; S.llegada = 'ovni'; modoMundo('normal'); reiniciarSpawns(-50); S.avionHecha = false;
  S.y = 6.5; S.vy = 0; S.salto = false; S.z = 0; S.invul = 1.5; S.sigImp = 8; crocoG.rotation.set(0, Math.PI, 0);
  sfx('riser', 0.6); if (otra) aviso('¡OTRA VUELTA A LEONIDA, EN OTRO ORDEN!', '#ffd166');
}
function evento(dt) {
  const E = S.evento; E.t += dt; let av = 0;
  if (E.tipo === 'intro') return pasoIntro(E, dt);
  if (E.tipo === 'caida') {
    const p = S.puente; const ca = Math.cos(ANG_PUENTE), ta = Math.tan(ANG_PUENTE);
    if (E.fase === undefined) E.fase = 0;
    if (E.fase === 0) { // sube corriendo por la hoja del puente como rampa
      av = S.vel * dt; const d = p ? p.position.z + av : 0; S.y = Math.max(0, d) * ta;
      if (d >= HOJA * ca - 0.2) { E.fase = 1; E.t1 = E.t; S.vy = 7.5; dice('cae', true, ['¡EL DIABLO! ¡ME FUI PA\'L AGUA!', '#ffd166']); sfx('whoosh', 0.7, 0.8); }
    } else if (E.fase === 1) { // vuela, se queda colgado como caricatura y cae al agua
      const tb = E.t - E.t1; av = S.vel * dt * Math.max(0, 1 - tb / 0.35) * 0.6;
      if (tb < 0.3 || tb > 0.7) { S.vy -= 26 * dt; S.y += S.vy * dt; } else { S.vy = 0; }
      if (S.y < 0.2 && !E.splash) { E.splash = true; E.t2 = E.t; SND.chapuzon(); for (let i = 0; i < 10; i++) polvos.emitir(S.x, 0.1, -0.5, '#bff4ff'); flash('rgba(255,255,255,.5)'); }
      if (E.splash && E.t - E.t2 > 0.15 && !E.f) { E.f = true; fundido('#1784a6', true); }
      if (E.splash && E.t - E.t2 > 0.55 && !E.dentro) { E.dentro = true; entrarAgua(); }
      if (E.dentro && E.t - E.t2 > 0.7) { fundido('#1784a6', false); S.evento = null; }
    }
  } else if (E.tipo === 'abduce') {
    const t = E.t; const o = platillo;
    if (o) { o.userData.luces.rotation.y += dt * 4; o.rotation.z = Math.sin(S.t * 2) * 0.05; }
    if (t < 1.6) { // el ovni llega y frena todo
      av = S.vel * dt * Math.max(0, 1 - t / 1.6); const k = ease(t / 1.6); if (o) o.position.set(lerp(S.x + 14, S.x, k), lerp(16, 10.5, k), lerp(-70, -3.5, k));
      if (t > 0.25 && !E.a1) { E.a1 = true; dice('ovni', true, ['¡UN OVNI! ¡SUÉLTAME, MARCIANO!', '#7df9c4']); }
    } else if (t < 3.3) { // rayo y Croco sube dando vueltas
      const k = (t - 1.6) / 1.7; if (o) { o.userData.rayo.material.opacity = Math.min(0.38, k * 1.2); o.position.y = 10.5 + Math.sin(S.t * 3) * 0.15; }
      if (!E.b) { E.b = true; SND.burbujas(); sfx('riser', 0.7, 1.2); }
      S.y = lerp(S.y, 6.5, 1 - Math.exp(-dt * 1.6)); E.giro = (E.giro || 0) + dt * (4 + k * 8); E.esc = 1 - k * 0.35;
      if (t > 2.9 && !E.f) { E.f = true; fundido('#9dffd6', true); }
    } else if (!E.fin) { E.fin = true; terminarOvni(); }
    else if (t > 3.55) { fundido('#9dffd6', false); S.evento = { tipo: 'entrega', t: 0, giro: E.giro || 0, esc: 0.65 }; }
  } else if (E.tipo === 'entrega') { // el ovni lo trae colgado en el rayo, lo baja en el lugar nuevo y se va
    const t = E.t, o = platillo, lx = CARRILES[S.carril];
    if (o) { o.userData.luces.rotation.y += dt * 4; o.rotation.z = Math.sin(S.t * 2) * 0.05; }
    if (t < 1.7) { const k = ease(t / 1.7); if (o) { o.position.set(lerp(lx - 16, lx, k), lerp(17, 10.5, k) + Math.sin(S.t * 3) * 0.12, lerp(-60, -3.5, k)); o.userData.rayo.material.opacity = 0.3; }
      if (o) { S.x = o.position.x; S.y = o.position.y - 4; S.z = o.position.z + 3.5; } E.giro += dt * 5; E.esc = 0.65;
      if (t > 0.3 && !E.a1) { E.a1 = true; SND.motor(2.2, 40); } }
    else if (t < 3.0) { const k = ease((t - 1.7) / 1.3); S.x = lx; S.z = 0; S.y = lerp(6.5, 0, k); E.giro += dt * 5 * (1 - k); E.esc = lerp(0.65, 1, k); if (o) o.userData.rayo.material.opacity = 0.38;
      if (!E.b) { E.b = true; sfx('riser', 0.5, 0.8); } }
    else { if (!E.pum) { E.pum = true; S.y = 0; E.giro = 0; E.esc = 1; sfx('boing', 0.8); S.golpeCam = 0.5; for (let i = 0; i < 8; i++) polvos.emitir(S.x, 0.1, 0.2, '#e8e2f0'); }
      if (o) { const k = Math.min(1, (t - 3.0) / 0.9); o.userData.rayo.material.opacity = Math.max(0, 0.38 - k * 0.9); o.position.y += dt * (6 + k * 40); o.position.z -= dt * k * 60; if (!E.c) { E.c = true; sfx('whoosh', 0.8, 0.7); } }
      if (t > 3.9) { if (platillo) { liberar(platillo); platillo = null; } S.invul = 1.5; S.evento = null; } }
  } else if (E.tipo === 'sube') {
    av = S.vel * dt * 0.7; S.y = lerp(S.y, 9, 1 - Math.exp(-dt * 2.5));
    if (E.t > 0.5 && !E.f) { E.f = true; fundido('#bff4ff', true); SND.burbujas(); }
    if (E.t > 0.95 && !E.listo) { E.listo = true; montarSuperficie(); fundido('#bff4ff', false); E.tipo = 'jet'; E.t = 0; }
  } else if (E.tipo === 'jet') {
    const t = E.t;
    if (t < 1.4) { // el perro llega
      const k = ease(t / 1.4); jet.position.set(lerp(-12, 0, k), Math.sin(S.t * 5) * 0.06, lerp(-14, 0.9, k)); jet.rotation.y = lerp(0.6, 0, k); S.y = -0.9 + Math.sin(S.t * 3) * 0.08;
      if (t > 0.25 && !E.a1) { E.a1 = true; aviso('¡ESE ES MI PERRO!', '#ffd166'); SND.ladrido(); dice('perro', true); }
    } else if (t < 1.9) { // Croco brinca a la moto
      if (!E.brinco) { E.brinco = true; sfx('boing', 0.6); }
      const k = (t - 1.4) / 0.5; S.y = lerp(-0.9, 1.0, ease(k)) + Math.sin(k * Math.PI) * 1.6; S.z = lerp(0, 0, k);
    } else if (t < 4.6) { // paseo
      av = 32 * dt; jet.position.y = Math.sin(S.t * 6) * 0.06; jet.rotation.z = Math.sin(S.t * 1.7) * 0.08; jet.userData.cola.rotation.y = Math.sin(S.t * 14) * 0.6;
      if (!E.b) { E.b = true; SND.motor(2.8, 85); for (let d = 18; d < 90; d += 3) { const b = billete(); b.position.set(0, 2.0, -d); scene.add(b); S.objs.push(b); } }
      for (const o of S.objs) if (o.userData.tipo === 'billete' && o.position.z > -0.5) { liberar(o); o.userData.tipo = 'x'; ganar(1); sonBillete(); pintarHud(); }
      if (t > 3.9 && !E.f) { E.f = true; fundido('#fff4e6', true); }
    } else if (!E.fin) { E.fin = true; terminarPaseo(); }
    else if (t > 4.75) { fundido('#fff4e6', false); S.evento = null; }
  }
  return av;
}


// ================= JEFES (Daniel, 23 dic) =================
// Cangrejo → Bigfoot → alien en orden por kilómetro (cuenta regresiva de JEFE_CADA m que se reinicia
// al acabar CUALQUIER jefe); el pulpo sale en el agua si ya pasó JEFE_AGUA m desde el último jefe.
// Antes de cada uno: ¡DANGER! (alarma), luego entra con la tarjeta tutorial rápida (como el V/F).
// Se vencen al 3er golpe; si fallas 3 oportunidades seguidas o se acerca un evento, se va sin premio.
const JEFE_CADA = 1500, JEFE_PRIMERO = 1500, JEFE_AGUA = 1500 /* Daniel (28 dic): 1er jefe a 1.5 km y 1.5 km después de acabar cada uno */, ZJ = -48, ORDEN_JEFES = ['cangrejo', 'bigfoot', 'ovni'];
const MODELO_JEFE = { cangrejo: cangrejoJefe, bigfoot: bigfootJefe, ovni: ovniJefe, pulpo: pulpoJefe };
function revisarJefe() {
  if (S.jefe || S.quiz || S.evento) return;
  const desde = S.dist - (S.finJefe ?? 0) + (S.finJefe ? 0 : JEFE_CADA - JEFE_PRIMERO); // el primero a los 1.5 km, luego 1.2 km después de cada jefe
  if (agua()) { if (S.nivel === MAR && !S.pulpoAqui && S.dNivel > 40 && desde > JEFE_AGUA && distEvento() > 300) empezarJefe('pulpo'); return; }
  if (desde >= JEFE_CADA && S.dNivel > 30 && distEvento() > 300) empezarJefe(ORDEN_JEFES[(S.jefeIdx || 0) % 3]);
}
function empezarJefe(id) {
  limitarCohete(80); for (const k in S.pow) if (k !== 'cohete' && S.pow[k] > 0) S.pow[k] = 0.01; if (S.escudo) { S.escudo = false; burbuja.visible = false; } pintarPows(); // Daniel: en el jefe no hay power-ups
  const g = MODELO_JEFE[id](); const base = agua() ? 0.9 : 0; g.position.set(0, base + (id === 'ovni' ? 5 : 0), -190); scene.add(g);
  S.jefe = { id, g, u: g.userData, fase: 'peligro', t: 0, vida: 3, cola: 0, sig: 0, opp: null, tx: 0, fallas: 0, base, anim: null, animT: 0 };
  if (id === 'pulpo') S.pulpoAqui = true; else S.jefeIdx = (S.jefeIdx || 0) + 1;
  // se despeja el camino
  S.objs = S.objs.filter(o => { if ((esObst(o) || ['dato', 'marca', 'power', 'lentes'].includes(o.userData.tipo)) && o.position.z < -14) { liberar(o); return false; } return true; });
  S.sigFila = -150; peligro(id, true); SND.alarma(); musicaJefe(true); dice('j_danger', true);
}
function rugido(J, k = 'ruge', vol = 0.85, rate) { sfx(J.id + '_' + k, vol, rate ?? (0.94 + Math.random() * 0.12)); J.rugT = S.t; } // Daniel: rugidos y quejidos de los jefes (ElevenLabs)
function soltarRestos(J) { if (J.aviso) { liberar(J.aviso); J.aviso = null; } if (J.carga) { J.carga.marcas.forEach(liberar); J.carga = null; } if (J.barrido) { if (J.barrido.aviso) liberar(J.barrido.aviso); J.barrido = null; } if (J.proy) liberar(J.proy); if (J.disparo && J.disparo.bola) liberar(J.disparo.bola); J.disparo = null; }
function terminarJefe(gano) {
  const J = S.jefe; if (!J) return; liberar(J.g); soltarRestos(J);
  quitarJefeUI(); tinta(false); S.jefe = null; S.finJefe = S.dist; musicaJefe(false); S.sigFila = -110; S.sigImp = rnd(4, 6);
  if (gano) { const premio = 150; ganar(premio); pintarHud(); }
}
function limpiarJefe() { if (SAL) SAL.forEach(g => g.visible = false); if (S.jefe) { liberar(S.jefe.g); soltarRestos(S.jefe); S.finJefe = S.dist; S.jefe = null; musicaJefe(false); } quitarJefeUI(); }
const marcaC = (J, c, dt = 0) => { if (J && J.ultC) J.ultC[c] = Math.max(J.ultC[c], S.t + dt); };
function ponJ(tipo, c, z, extra) { const o = ataque(tipo); const J = S.jefe; if (!['panal', 'respiradero', 'avisoChoque', 'choqueVis'].includes(o.userData.tipo)) marcaC(J, c); o.position.set(CARRILES[c], J.base, z); if (extra) Object.assign(o.userData, extra); scene.add(o); S.objs.push(o); return o; }
// Daniel (28 dic): nada de carril seguro: el primer carril SIEMPRE es donde está Croco
function carrilesAtaque(maxN) { const n = Math.random() < 0.4 + (3 - S.jefe.vida) * 0.1 ? Math.min(2, maxN) : 1; const c0 = S.carril ?? 1; return [c0, ...shuffle([0, 1, 2].filter(c => c !== c0))].slice(0, n); }
// Daniel (28 dic): "pasas por el carril donde no hay nada y ya". Ningún carril pasa más de ~1.2 s sin algo del jefe.
// Daniel (28 dic): "haz más visibles las salidas": flechas verdes en el piso del carril libre cuando algo viene hacia ti
let SAL = null;
function salidas(J) {
  if (!SAL) { SAL = [0, 1, 2].map(() => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#3dff7a', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, fog: false });
      const sh = new THREE.Shape(); sh.moveTo(-0.85, 0); sh.lineTo(0, 0.75); sh.lineTo(0.85, 0); sh.lineTo(0.85, 0.32); sh.lineTo(0, 1.07); sh.lineTo(-0.85, 0.32); sh.closePath();
      const geo = new THREE.ShapeGeometry(sh); for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(geo, m); f.rotation.x = -Math.PI / 2; f.position.z = -k * 1.25; g.add(f); }
      const banda = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 5.2), new THREE.MeshBasicMaterial({ color: '#3dff7a', transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false, fog: false })); banda.rotation.x = -Math.PI / 2; banda.position.z = -1.6; g.add(banda);
      g.userData.m = m; g.userData.b = banda.material; g.visible = false; scene.add(g); return g; }); }
  const ver = [false, false, false];
  if (J && (J.fase === 'pelea' || J.fase === 'regresa' || J.fase === 'opp') && !S.evento) {
    const peligro = [99, 99, 99]; const H = 1.3;
    for (const b of bloqueos()) if (b.duro && b.t1 > 0 && b.t0 < H) b.carriles.forEach(c => peligro[c] = Math.min(peligro[c], Math.max(0, b.t0)));
    (J.zaps || []).forEach(z => { if (z.t1 > S.t && z.t0 - S.t < H) peligro[z.c] = Math.min(peligro[z.c], Math.max(0, z.t0 + 1.0 - S.t)); });
    if (J.golpe && J.golpe.t < 1.3) peligro[J.golpe.c] = 0; if (J.carga && J.carga.t < 1.55) peligro[J.carga.c] = 0;
    const amenaza = peligro.some(p => p < H);
    if (amenaza) for (const c of [0, 1, 2]) ver[c] = peligro[c] >= H;
  }
  SAL.forEach((g, c) => { g.visible = ver[c]; if (ver[c]) { g.position.set(CARRILES[c], (J ? J.base : 0) + 0.06, -5.5); const k = 0.55 + Math.abs(Math.sin(S.t * 7)) * 0.45; g.userData.m.opacity = k; g.userData.b.opacity = 0.1 + k * 0.12; g.children.forEach((f, i) => { if (i < 3) f.position.z = -((i * 1.25 + S.t * 3) % 3.75); }); } });
}
function rellenoJefe(J) {
  if (!J.ultC) J.ultC = [S.t, S.t, S.t];
  const rabia = (3 - J.vida) * 0.6, hambre = 1.55 - rabia * 0.12, O = J.opp;
  if (J.fase === 'opp' && J.id === 'cangrejo') return; // está noqueado
  for (const c of [0, 1, 2]) {
    if (S.t - J.ultC[c] < hambre) continue;
    const lejos = (J.id === 'ovni' || J.id === 'pulpo') ? Math.min(-30, J.g.position.z + 3) : ZJ + 3;
    const tipo = { cangrejo: Math.random() < 0.6 ? 'onda' : 'burbuja', bigfoot: 'troncoJ', ovni: 'gelatina', pulpo: 'erizo' }[J.id];
    const vz = { onda: 8 + rabia * 2.5, burbuja: 5.5 + rabia * 1.4, troncoJ: 9 + rabia * 2.5, gelatina: 4.5 + rabia * 1.5, erizo: 3.5 + rabia * 1.5 }[tipo];
    if (O && O.c === c) { const tOpp = O.obj && O.obj.parent ? -O.obj.position.z / Math.max(8, S.vel) : 99; if (Math.abs(-lejos / (S.vel + vz) - tOpp) < 0.9) { J.ultC[c] = S.t - hambre + 0.3; continue; } }
    ponJ(tipo, c, lejos, { vz }); asegurarSalida();
  }
}
function lanzarAtaque() {
  const J = S.jefe; const z = ZJ + 3; const rabia = (3 - J.vida) * 0.6; // Daniel: la 3a fase estaba muy brava
  if (J.id === 'cangrejo') {
    const rc = Math.random();
    if (J.carga) { const otros = [0, 1, 2].filter(c => c !== J.carga.c); otros.forEach(c => ponJ(rc < 0.6 ? 'onda' : 'burbuja', c, z, { vz: 8 + rabia * 2.5 })); J.anim = 'tenazazo'; } // Daniel: que la embestida venga con otros ataques
    else if (!J.carga && (!J.embR && (J.cola <= 4 || rc > 0.5) || rc > 0.8)) { empezarEmbestida(J); J.embR = true; }
    else if (rc < 0.45) { const cs = carrilesAtaque(2); J.tx = CARRILES[cs[0]]; cs.forEach(c => ponJ('onda', c, z, { vz: 8.5 + rabia * 3 })); J.anim = 'tenazazo'; sfx('impact', 0.6, 0.6); S.golpeCam = 0.35; }
    else { const c = pick([0, 1, 2]); J.tx = CARRILES[c]; ponJ('burbuja', c, z, { vz: 5.5 + rabia * 1.4 }); J.anim = 'escupe'; SND.burbujas(); }
  } else if (J.id === 'bigfoot') {
    const cae = (c, zz) => { const o = crearObst('roca'); o.position.set(CARRILES[c], 14, zz); o.userData.cae = true; o.userData.activo = false; scene.add(o); S.objs.push(o); const sh = sombraCaida(); sh.position.set(CARRILES[c], 0.06, zz); sh.userData = { tipo: 'sombraCae', due: o }; scene.add(sh); S.objs.push(sh); marcaC(J, c, 0.4); };
    if (Math.random() < 0.55) { const cs = carrilesAtaque(2); J.tx = CARRILES[cs[0]]; cs.forEach(c => ponJ('troncoJ', c, z, { vz: 9.5 + rabia * 3 })); const resto = [0, 1, 2].filter(c => !cs.includes(c)); if (resto.length) cae(pick(resto), -72); J.anim = 'avienta'; sfx('whoosh', 0.6, 0.7); }
    else { const cs = carrilesAtaque(2); const resto = [0, 1, 2].filter(c => !cs.includes(c)); resto.forEach(c => ponJ('troncoJ', c, z, { vz: 9 + rabia * 2.5 })); cs.forEach((c, i) => { const zz = -62 - i * 10; marcaC(J, c, 0.4); const o = crearObst('roca'); o.position.set(CARRILES[c], 14, zz); o.userData.cae = true; o.userData.activo = false; scene.add(o); S.objs.push(o); const sh = sombraCaida(); sh.position.set(CARRILES[c], 0.06, zz); sh.userData = { tipo: 'sombraCae', due: o }; scene.add(sh); S.objs.push(sh); }); J.anim = 'grita'; sfx('impact', 0.5, 0.5); S.golpeCam = 0.5; }
  } else if (J.id === 'ovni') {
    const r = Math.random();
    if (r > 0.58 && !J.disparo && !(J.zaps || []).some(z => z.t1 > S.t)) { [0, 1, 2].forEach(c => marcaC(J, c, 1.4)); J.disparo = { t: 0 }; J.anim = 'carga'; tono({ f0: 200, f1: 1200, dur: 0.5, tipo: 'sine', vol: 0.12 }); } // Daniel: dispara al piso y la onda de choque te pega
    else if (r < 0.45) { const cs = carrilesAtaque(2); J.tx = CARRILES[cs[0]]; [0, 1, 2].filter(c => !cs.includes(c)).forEach(c => ponJ('gelatina', c, z, { vz: 5 + rabia })); cs.forEach((c, i) => rayoZap(J, c, i * 0.45)); J.anim = 'rayo'; tono({ f0: 1400, f1: 300, dur: 0.6, tipo: 'sawtooth', vol: 0.12 }); }
    else { const cs = carrilesAtaque(3); cs.forEach(c => ponJ('gelatina', c, z, { vz: 4 + rabia * 1.5 })); J.anim = 'escupe'; tono({ f0: 300, f1: 900, dur: 0.25, tipo: 'sine', vol: 0.2 }); }
  } else if (J.id === 'pulpo') {
    const r = Math.random();
    if (r < 0.4 && !J.golpe && !J.barrido) { empezarTentazo(J); }
    else if (r < 0.68 && !J.barrido && !J.golpe) { empezarBarrido(J); }
    else { const cs = carrilesAtaque(2); cs.forEach(c => ponJ('erizo', c, z, { vz: 3.5 + rabia * 1.5 })); J.anim = 'escupe'; SND.burbujas(); }
    if (S.t - (J.tintaT ?? -99) > 5.5 - rabia && Math.random() < 0.5) { J.tintaT = S.t; tirarTinta(J); }
  }
  J.animT = 0; asegurarSalida(); if (S.t - (J.rugT || 0) > 4.5 && Math.random() < 0.4) rugido(J, 'ruge', 0.6);
}
function despejar(c, zo, r) { S.objs = S.objs.filter(o => { if (esObst(o) && Math.abs(o.position.x - CARRILES[c]) < 1.2 && Math.abs(o.position.z - zo) < r) { liberar(o); return false; } return true; }); }
function abrirOportunidad() {
  const J = S.jefe; const c = pick([0, 1, 2]); J.opp = { c, t: 0, lanzado: false, toco: false }; J.fase = 'opp'; J.u.blanco.visible = true;
  // lo que esté en ese carril cerca de la oportunidad se quita
  const zo = { cangrejo: J.g.position.z, bigfoot: -62, ovni: -62, pulpo: -44 }[J.id]; despejar(c, zo, 7);
  if (J.id === 'cangrejo') { J.tx = CARRILES[c]; J.anim = 'atorado'; J.animT = 0; sfx('impact', 1, 0.45); sfx('stamp', 0.7, 0.5); S.golpeCam = 0.8; rugido(J, 'duele', 0.8, 0.85); setTimeout(() => { if (S.jefe === J && J.fase === 'opp') tono({ f0: 1600, f1: 1900, dur: 0.6, tipo: 'sine', vol: 0.05 }); }, 450); }
  else if (J.id === 'bigfoot') { J.opp.obj = ponJ('panal', c, -62); }
  else if (J.id === 'ovni') { J.opp.obj = ponJ('cebollaJ', c, -62); J.opp.z = -40; }
  else if (J.id === 'pulpo') { J.opp.obj = ponJ('respiradero', c, -44); J.opp.z = -44 - Math.max(9, S.vel * 0.45); J.tx = CARRILES[c]; }
}
// Daniel (25 dic): cuando sale el panal/rampa/burbujas el jefe ya no dejaba de atacar y era muy fácil.
// Ahora sigue aventando cosas: en los otros carriles cualquier ataque; en el carril de la oportunidad solo algo que se brinca
// y que llegue bien separado de la oportunidad (nunca te encierra: asegurarSalida revisa).
function ataqueOpp(J) {
  const O = J.opp, rabia = (3 - J.vida) * 0.6, z = (J.id === 'ovni' || J.id === 'pulpo') ? Math.min(-30, J.g.position.z + 3) : ZJ + 3;
  const tOpp = O.obj && O.obj.parent ? -O.obj.position.z / Math.max(8, S.vel) : 99;
  const otros = shuffle([0, 1, 2].filter(c => c !== O.c)); const cs = [otros[0]];
  if (Math.random() < 0.3 + rabia * 0.2) cs.push(otros[1]);
  const enOpp = (vz) => Math.abs(-z / (S.vel + vz) - tOpp) > 0.9 && Math.random() < 0.75;
  if (J.id === 'bigfoot') {
    if (Math.random() < 0.6) { const vz = 9.5 + rabia * 3; if (enOpp(vz)) cs.push(O.c); cs.forEach(c => ponJ('troncoJ', c, z, { vz })); J.anim = 'avienta'; sfx('whoosh', 0.6, 0.7); }
    else { otros.slice(0, cs.length).forEach((c, i) => { const zz = -58 - i * 9; const o = crearObst('roca'); o.position.set(CARRILES[c], 14, zz); o.userData.cae = true; o.userData.activo = false; scene.add(o); S.objs.push(o); const sh = sombraCaida(); sh.position.set(CARRILES[c], 0.06, zz); sh.userData = { tipo: 'sombraCae', due: o }; scene.add(sh); S.objs.push(sh); }); J.anim = 'grita'; sfx('impact', 0.5, 0.5); S.golpeCam = 0.4; }
  } else if (J.id === 'ovni') {
    if (Math.random() < 0.55) { otros.slice(0, cs.length).forEach((c, i) => rayoZap(J, c, i * 0.45)); J.anim = 'rayo'; tono({ f0: 1400, f1: 300, dur: 0.6, tipo: 'sawtooth', vol: 0.12 }); }
    else { if (enOpp(0)) cs.push(O.c); cs.forEach(c => ponJ('gelatina', c, z)); J.anim = 'escupe'; tono({ f0: 300, f1: 900, dur: 0.25, tipo: 'sine', vol: 0.2 }); }
  } else if (J.id === 'pulpo') {
    if (enOpp(0)) cs.push(O.c); cs.forEach(c => ponJ('erizo', c, z)); J.anim = 'escupe'; SND.burbujas();
  }
  J.animT = 0; asegurarSalida();
}
function golpeJefe() {
  const J = S.jefe; J.vida--; J.u.blanco.visible = false; pintarVida(J.vida, true); SND.jefeGolpe(); sfx('stamp', 0.8); rugido(J, 'duele', 1); flash('rgba(255,255,255,.4)'); S.golpeCam = 0.7;
  conf.lanzar(J.g.position.clone().add(new THREE.Vector3(0, 3, 0))); ganar(10); pintarHud();
  J.fase = 'dolor'; J.t = 0; J.opp = null;
  // Daniel (28 dic): cada golpe Croco dice algo (el jefe ya se queja con rugido 'duele'); el último lo cubre "¡Toma, toma!"
  if (J.vida > 0) { S.pegaN = ((S.pegaN ?? Math.floor(Math.random() * 4)) + 1) % 4; const n = S.pegaN + 1; setTimeout(() => { if (S.jefe === J) dice('j_pega' + n, true); }, 220); }
}
function fallaJefe() { const J = S.jefe; rugido(J, 'ruge', 0.7, 1.15); J.u.blanco.visible = false; J.opp = null; J.fallas++; J.fase = 'regresa'; J.t = 0; if (J.fallas >= 2) { J.fase = 'huye'; J.t = 0; } } // Daniel (26 dic): con 2 fallas, seguidas o no, se va
// DISPARO AL PISO del alien (Daniel, 24 dic): carga, avienta una bola de energía al piso y sale una onda de choque
// que cubre los 3 carriles y viaja hacia Croco: hay que brincarla.
function pasoDisparo(J, dt) {
  const D = J.disparo; const t = (D.t += dt); const g = J.g;
  if (J.fase !== 'pelea' && J.fase !== 'regresa') { if (D.bola) { liberar(D.bola); } if (!D.pum && J.aviso) { liberar(J.aviso); J.aviso = null; } J.disparo = null; return; }
  const CG = 1.1; // carga: el ovni parpadea, zumba y sale el aviso verde en el piso (Daniel: que avise)
  if (!D.aviso0) { D.aviso0 = true; if (J.aviso) liberar(J.aviso); J.aviso = ataque('avisoChoque'); J.aviso.position.set(0, J.base, -6.5); scene.add(J.aviso); tono({ f0: 180, f1: 1400, dur: CG, tipo: 'sawtooth', vol: 0.09 }); tono({ f0: 90, f1: 700, dur: CG, tipo: 'square', vol: 0.05 }); rugido(J, 'ruge', 0.7, 1.2); }
  if (J.aviso) J.aviso.userData.anim(J.aviso, dt, S.t);
  J.u.luces.children.forEach((l, i) => { if (l.material && l.material.emissiveIntensity !== undefined) l.material.emissiveIntensity = t < CG ? 2.4 + Math.sin(t * (20 + t * 40) + i) * 2 : 2.4; });
  if (t < CG) { g.position.y += Math.sin(t * 60) * 0.02; }
  if (t >= CG && !D.bola && !D.pum) { D.bola = ataque('bolaJ'); D.p0 = g.position.clone().add(new THREE.Vector3(0, -0.8, 0)); D.zImp = -22; D.xImp = g.position.x; D.bola.position.copy(D.p0); scene.add(D.bola); sfx('whoosh', 0.7, 1.6); }
  if (D.bola && t < CG + 0.32) { const k = (t - CG) / 0.32; D.bola.position.set(lerp(D.p0.x, D.xImp, k), lerp(D.p0.y, J.base + 0.3, k * k), lerp(D.p0.z, D.zImp, k)); D.bola.rotation.y += dt * 10; }
  if (t >= CG + 0.32 && !D.pum) { D.pum = true; liberar(D.bola); D.bola = null; sfx('impact', 1, 0.5); sfx('stamp', 0.6, 0.5); S.golpeCam = 0.8; flash('rgba(125,255,176,.25)');
    const vis = ataque('choque'); vis.position.set(D.xImp, J.base, D.zImp); scene.add(vis); S.objs.push(vis);
    const rabia = 3 - J.vida, cols = [0, 1, 2].map(c => ponJ('choqueCol', c, D.zImp + 0.6, { vz: 11 + rabia * 2.5 }));
    const u = vis.userData; u.anim = (o) => { const c = cols[1]; if (J.aviso && (!c.parent || c.position.z > -4.5)) { liberar(J.aviso); J.aviso = null; } if (!c.parent) { scene.remove(o); u.tipo = 'x'; return; } const R = Math.max(0.6, c.position.z - o.position.z);
      o.scale.set(R, 1, R); u.anillo.material.opacity = Math.max(0, 0.9 - R / 40); u.pared.material.opacity = Math.max(0, 0.4 - R / 70); u.piso.material.opacity = Math.max(0, 0.7 - R / 35); };
    asegurarSalida(); }
  if (t > CG + 0.5) J.disparo = null;
}
// RAYO del alien (Daniel, 28 dic): ya no es una columna que se queda en la calle. Sale del ovni hacia el carril donde
// estás, marca roja ~0.75 s, dispara 0.3 s y se apaga. Si sigues en ese carril cuando dispara, te pega.
function rayoZap(J, c, delay = 0) {
  // Daniel (28 dic): "te tira tres al mismo tiempo y está casi imposible": como mucho 2 carriles con rayo al mismo tiempo, nunca el mismo dos veces
  const a0 = S.t + delay, a1 = a0 + 1.3; J.zaps = (J.zaps || []).filter(z => z.t1 > S.t);
  const encima = J.zaps.filter(z => z.t0 < a1 && z.t1 > a0); const lanes = new Set(encima.map(z => z.c));
  if (lanes.has(c) || lanes.size >= 2 || (J.disparo && lanes.size >= 1)) { ponJ('gelatina', c, Math.min(-30, J.g.position.z + 3), { vz: 4.5 }); return; }
  J.zaps.push({ c, t0: a0, t1: a1 });
  marcaC(J, c, delay + 1.0);
  const x = CARRILES[c], marcas = [-2, -7].map(z => { const m = marcaPeligro(); m.position.set(x, J.base, z); m.scale.setScalar(1.35); m.visible = false; scene.add(m); return m; });
  const haz = ataque('rayo'); haz.position.set(x, J.base, -3.5); haz.visible = false; scene.add(haz);
  let t = -delay, pego = false, sono = false;
  S.actores.push({ o: haz, upd(dt) {
    t += dt; if (!S.jefe || S.jefe !== J || (J.fase !== 'pelea' && J.fase !== 'regresa' && J.fase !== 'opp')) { marcas.forEach(liberar); return false; }
    if (t < 0) return true;
    if (t < 1.0) { marcas.forEach(m => { m.visible = true; m.children[0].material.opacity = 0.5 + Math.abs(Math.sin(t * 16)) * 0.5; }); if (!sono) { sono = true; tono({ f0: 300, f1: 1500, dur: 1.0, tipo: 'sine', vol: 0.07 }); } J.tx = x; return true; }
    if (t < 1.12) { if (!haz.visible) { haz.visible = true; marcas.forEach(m => m.visible = false); tono({ f0: 1400, f1: 250, dur: 0.35, tipo: 'sawtooth', vol: 0.13 }); sfx('impact', 0.5, 1.3); S.golpeCam = 0.25; }
      haz.userData.anim(haz, dt, S.t, J); haz.scale.setScalar(1 + Math.sin(t * 60) * 0.06);
      if (!pego && Math.abs(S.x - x) < 1.05 && S.y < 4) { pego = true; perderVida(); } return true; }
    if (t < 1.3) { haz.userData.anim(haz, dt, S.t, J); const k = Math.max(0.02, 1 - (t - 1.12) * 5.5); haz.scale.set(k, 1, k); return true; } // Daniel: ya no se queda pegando en el carril
    marcas.forEach(liberar); return false; } });
}
// EMBESTIDA del cangrejo (Daniel: le faltaba un ataque): se agacha apuntándote, marcas rojas en tu carril y sale disparado
// de lado hacia ti con las tenazas abiertas. Te salvas cambiándote de carril.
function empezarEmbestida(J) {
  const marcas = [-4, -11, -18].map(z => { const m = marcaPeligro(); m.scale.setScalar(1.3); m.position.set(CARRILES[S.carril ?? 1], J.base, z); scene.add(m); return m; });
  marcaC(J, S.carril ?? 1, 1.2); J.carga = { c: S.carril ?? 1, t: 0, marcas, pego: false }; rugido(J, 'ruge', 0.8, 1.1); sfx('whoosh', 0.5, 0.5);
}
function pasoEmbestida(J, dt) {
  const C = J.carga, g = J.g; const t = (C.t += dt);
  if (J.fase !== 'pelea') { C.marcas.forEach(liberar); J.carga = null; g.rotation.y = 0; return; }
  if (t < 0.5 && S.carril !== undefined) C.c = S.carril; // te sigue mientras se agacha
  const x = CARRILES[C.c]; J.tx = x;
  const bl = 0.5 + Math.abs(Math.sin(t * 16)) * 0.5; C.marcas.forEach(m => { m.position.x = x; m.visible = t < 1.25; m.children[0].material.opacity = bl; });
  if (t < 1.0) { g.position.z = lerp(g.position.z, ZJ + 4, 1 - Math.exp(-dt * 5)); g.scale.y = lerp(g.scale.y, g.scale.x * 0.8, 1 - Math.exp(-dt * 8)); g.rotation.y = Math.sin(t * 30) * 0.08; } // se agacha y tiembla
  else if (t < 1.45) { if (!C.va) { C.va = true; sfx('whoosh', 0.9, 0.7); S.golpeCam = 0.4; } const k = (t - 1.0) / 0.45; g.position.z = lerp(ZJ + 4, 1.5, k * k); g.scale.y = g.scale.x; g.rotation.y = 0; J.anim = 'tenazazo'; J.animT = 0.1; }
  else if (t < 1.8) { g.position.z = 1.5; }
  else { g.position.z = lerp(g.position.z, ZJ, 1 - Math.exp(-dt * 3.5)); if (t > 2.65) { C.marcas.forEach(liberar); J.carga = null; return; } }
  const dz = g.position.z, dx = Math.abs(g.position.x - S.x);
  if (!C.pego && t > 1.0 && t < 1.8 && dz > -2.4 && dx < 1.7 && S.y < 2.2) { C.pego = true; perderVida(); sfx('stamp', 0.8, 0.8); }
}
// BARRIDO del pulpo (Daniel: le faltaba otro ataque): avisa con una franja morada, saca un tentáculo enorme de lado a lado
// que barre los 3 carriles pegado al piso: hay que brincarlo.
function empezarBarrido(J) {
  const av = ataque('avisoChoque'); av.traverse(m => { if (m.material) m.material = m.material.clone(); }); av.children.forEach((m, i) => m.material.color.set(i ? '#ff4fd8' : '#b0179a')); av.position.set(0, J.base, -6.5); scene.add(av);
  [0, 1, 2].forEach(c => marcaC(J, c, 1.4)); J.barrido = { t: 0, aviso: av }; J.anim = 'escupe'; J.animT = 0; rugido(J, 'ruge', 0.8, 1.15); tono({ f0: 120, f1: 600, dur: 0.8, tipo: 'sawtooth', vol: 0.07 });
}
function pasoBarrido(J, dt) {
  const B = J.barrido; const t = (B.t += dt);
  if (J.fase !== 'pelea' && J.fase !== 'regresa') { if (B.aviso) liberar(B.aviso); J.barrido = null; return; }
  if (B.aviso) { av_anim(B.aviso, dt); }
  if (t >= 0.8 && !B.cols) {
    const rabia = 3 - J.vida, z0 = Math.min(-30, J.g.position.z + 4);
    B.cols = [0, 1, 2].map(c => ponJ('choqueCol', c, z0, { vz: 7 + rabia * 2 }));
    const vis = new THREE.Group(); const mt = new THREE.MeshStandardMaterial({ color: '#3c4d47', roughness: 0.7, flatShading: true }), mv = new THREE.MeshStandardMaterial({ color: '#a8b59a', roughness: 0.6, flatShading: true });
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 9.5, 10), mt); tubo.rotation.z = Math.PI / 2; tubo.position.y = 0.5; vis.add(tubo);
    for (let k = 0; k < 9; k++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 8), mv); v.position.set(-4 + k, 0.08, 0.32); v.rotation.x = Math.PI / 2; vis.add(v); }
    vis.position.set(0, J.base, z0); vis.userData = { tipo: 'choqueVis', anim: (o, d2, tt) => { const c = B.cols && B.cols[1]; if (!c || !c.parent) { scene.remove(o); o.userData.tipo = 'x'; return; } o.position.z = c.position.z; o.position.y = J.base + Math.abs(Math.sin(tt * 10)) * 0.08; tubo.rotation.x = Math.sin(tt * 8) * 0.1; } };
    scene.add(vis); S.objs.push(vis); sfx('whoosh', 0.9, 0.45); SND.burbujas(); asegurarSalida();
  }
  if (B.cols && B.aviso && (!B.cols[1].parent || B.cols[1].position.z > -4.5)) { liberar(B.aviso); B.aviso = null; }
  if (B.cols && !B.aviso && t > 1.2) J.barrido = null;
}
function av_anim(o, dt) { o.userData.anim(o, dt, S.t); }
// TENTAZO del pulpo (Daniel, 24 dic): se acerca, alza el tentáculo bien alto y lo deja caer en un carril.
// Aviso: marcas rojas en el carril ~1 s antes. Te salvas cambiándote de carril (o brincando cuando ya está tirado).
// Daniel: que se vea que el pulpo AVIENTA la tinta: sale una bola de tinta de su boca, vuela hacia la cámara y ahí se embarra
// Daniel (28 dic): la tinta se puede esquivar (cae en el carril donde estabas, con aviso), pero si te cae casi no ves nada
function tirarTinta(J) {
  const b = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#1a0a26', roughness: 0.25, metalness: 0.1, flatShading: true });
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), m); b.add(bola);
  for (let k = 0; k < 5; k++) { const gt = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 5), m); gt.position.set(Math.cos(k * 1.3) * 0.9, Math.sin(k * 2.1) * 0.6, -0.6 - k * 0.35); b.add(gt); }
  const c = S.carril ?? 1, x = CARRILES[c]; const mk = marcaPeligro(); mk.scale.setScalar(1.5); mk.children[0].material = mk.children[0].material.clone(); mk.children[0].material.color.set('#c13bff'); mk.position.set(x, J.base, -1.5); scene.add(mk);
  const p0 = J.g.position.clone().add(new THREE.Vector3(0, 2.6, 1.5)); b.position.copy(p0); scene.add(b); sfx('pop', 0.9, 0.5); SND.burbujas(); J.anim = 'escupe'; J.animT = 0; marcaC(J, c, 0.6);
  let t = 0; const T = 1.05; S.actores.push({ o: b, upd(dt) { t += dt; const k = Math.min(1, t / T);
    mk.children[0].material.opacity = 0.45 + Math.abs(Math.sin(t * 14)) * 0.55;
    b.position.set(lerp(p0.x, x, k), lerp(p0.y, J.base + 1.4, k) + Math.sin(k * Math.PI) * 5, lerp(p0.z, -0.5, k)); b.rotation.x += dt * 8; b.scale.setScalar(1 + k * 0.4);
    if (S.jefe !== J) { liberar(mk); return false; }
    if (k >= 1) { liberar(mk);
      if (Math.abs(S.x - x) < 1.15 && S.y < 3.2) { tinta(true); sfx('stamp', 0.8, 0.45); S.golpeCam = 0.3; }
      else sfx('pop', 0.6, 0.35);
      return false; } return true; } });
}
function empezarTentazo(J) {
  const c = S.carril ?? 1; // Daniel: siempre donde está Croco (te sigue hasta que alza el tentáculo)
  const marcas = [-3, -9, -15].map(z => { const m = marcaPeligro(); m.scale.setScalar(1.3); J.g.add(m); return { m, z }; });
  marcaC(J, c, 1.2); J.golpe = { c, t: 0, marcas, pego: false }; J.tx = CARRILES[c]; J.u.latigo.visible = true; J.u.latigo.rotation.x = -0.2;
  sfx('whoosh', 0.6, 0.45); tono({ f0: 180, f1: 90, dur: 0.5, tipo: 'sawtooth', vol: 0.08 });
}
function pasoTentazo(J, dt) {
  const G = J.golpe, g = J.g, u = J.u, L = u.latigo, sc = g.scale.x;
  if (J.fase !== 'pelea') { G.marcas.forEach(({ m }) => g.remove(m)); L.visible = false; u.cabeza.rotation.x = 0; J.golpe = null; return; }
  const tr = (G.t += dt); const t = tr < 0.6 ? tr : Math.max(0.6, tr - 0.25); // Daniel: +0.25 s para reaccionar después de que fija el carril
  if (tr < 0.45 && S.carril !== undefined) G.c = S.carril;
  const zCerca = -18;
  // 1) se acerca (0-0.55)  2) alza el tentáculo y lo sacude (hasta 0.95)  3) ¡PUM! (0.95-1.07)  4) tirado (hasta 1.5)  5) lo levanta y regresa
  if (t < 0.55) g.position.z = lerp(g.position.z, zCerca, 1 - Math.exp(-dt * 9));
  else if (t > 1.55) g.position.z = lerp(g.position.z, ZJ, 1 - Math.exp(-dt * 4));
  else g.position.z = zCerca;
  g.position.x = lerp(g.position.x, CARRILES[G.c] - 1.3 * sc, 1 - Math.exp(-dt * 10)); // el tentáculo sale de su lado derecho y cae justo en el carril
  let th, curl;
  if (t < 0.6) { const k = ease(t / 0.6); th = lerp(-0.2, -1.05, k); curl = -0.15 * k; }
  else if (t < 0.95) { th = -1.05 + Math.sin(t * 40) * 0.04; curl = -0.15 + Math.sin(t * 25) * 0.035; }
  else if (t < 1.07) { const k = (t - 0.95) / 0.12; th = lerp(-1.05, 0.08, k * k); curl = lerp(-0.15, 0.06, Math.sin(k * Math.PI / 2)) * (1 - k * k) ; }
  else if (t < 1.5) { th = 0.08 + Math.max(0, 0.12 - (t - 1.07)) * Math.sin(t * 50) * 0.5; curl = 0; }
  else { const k = ease(Math.min(1, (t - 1.5) / 0.55)); th = lerp(0.08, -0.5, k); curl = -0.06 * k; }
  L.rotation.x = th; u.lsegs.forEach((sg, k) => { sg.rotation.x = k ? curl : 0; sg.rotation.y = t < 0.95 ? Math.sin(t * 7 - k * 0.9) * 0.16 * Math.min(1, t / 0.3) : t > 1.5 ? Math.sin(t * 6 - k * 0.9) * 0.08 : 0; });
  u.cabeza.rotation.x = t > 0.95 && t < 1.3 ? 0.25 : t < 0.95 ? -0.15 * Math.min(1, t / 0.6) : 0;
  // marcas rojas en el piso del carril (quietas en el mundo aunque el pulpo se mueva)
  const vis = t < 1.5, bl = 0.55 + Math.abs(Math.sin(t * 14)) * 0.45;
  G.marcas.forEach(({ m, z }) => { m.visible = vis; m.position.set(1.3, (J.base - g.position.y) / sc, (z - g.position.z) / sc); m.children[0].material.opacity = bl; });
  const enCarril = Math.abs(S.x - CARRILES[G.c]) < 1.25;
  if (t >= 1.07 && t - dt < 1.07) { sfx('impact', 1, 0.45); sfx('stamp', 0.7, 0.6); SND.burbujas(); S.golpeCam = 0.9; flash('rgba(176,71,154,.25)');
    if (enCarril && S.y < 3.2) { G.pego = true; perderVida(); } }
  else if (t > 1.07 && t < 1.5 && enCarril && S.y < 1.2 && !G.pego) { G.pego = true; perderVida(); }
  if (t > 2.15) { G.marcas.forEach(({ m }) => { g.remove(m); }); L.visible = false; u.cabeza.rotation.x = 0; J.golpe = null; }
}
function pasoJefe(dt, avance) {
  const J = S.jefe; if (!J) return; const g = J.g, u = J.u; J.t += dt; J.animT += dt; // salidas(J): Daniel (28 dic) no quiere flechas verdes, solo marcas donde te van a dañar
  if (S.evento) { limpiarJefe(); return; }
  if (J.golpe) pasoTentazo(J, dt);
  if (J.carga) pasoEmbestida(J, dt);
  if (J.barrido) pasoBarrido(J, dt);
  if (J.disparo) pasoDisparo(J, dt);
  if (J.fase !== 'huye' && J.fase !== 'derrota' && distEvento() < 130) { J.fase = 'huye'; J.t = 0; } // viene el puente / el ovni / la salida del mar
  const pelea = J.fase === 'pelea' || J.fase === 'regresa';
  if (J.fase === 'peligro') { if (J.t > 1.7) { peligro(null, false); mostrarJefe(J.id, 3); J.fase = 'entra'; J.t = 0; sfx('riser', 0.6); if (habla() && AU.vozClave === 'e_j_danger') diceLuego('j_' + J.id, 120, 4); else dice('j_' + J.id, true); } }
  else if (J.fase === 'entra') { g.position.z = lerp(-190, ZJ, ease(Math.min(1, J.t / 2.2))); if (J.t > 3.6) quitarTuto(); if (J.t > 2.2 && J.t - dt <= 2.2) { J.fase = 'pelea'; J.t = 0; J.cola = J.id === 'pulpo' ? 4 : 6; J.sig = J.id === 'pulpo' ? 3.0 : 2.6; rugido(J, 'ruge', 1); J.anim = 'grita'; J.animT = 0; } }
  else if (J.fase === 'pelea') {
    if (!J.golpe && !J.carga) g.position.z = lerp(g.position.z, ZJ, 1 - Math.exp(-dt * 3)); if (J.t > 1.4) quitarTuto();
    J.paseo = (J.paseo ?? 0.8) - dt; if (J.paseo <= 0 && !J.golpe && !J.carga && J.id !== 'pulpo') { J.paseo = rnd(0.7, 1.4); J.tx = CARRILES[pick([0, 1, 2])]; }
    if (!J.golpe || J.id === 'pulpo') J.sig -= dt * (J.carga ? 0.6 : 1); if (J.sig <= 0) { if (J.cola > 0) { lanzarAtaque(); J.cola--; J.sig = Math.max(0.6, 0.95 - (3 - J.vida) * 0.12) * (J.id === 'pulpo' ? 1.0 : J.id === 'ovni' ? 0.95 : 1); } else if (!J.carga) abrirOportunidad(); }
    rellenoJefe(J);
  } else if (J.fase === 'regresa') {
    g.position.z = lerp(g.position.z, ZJ, 1 - Math.exp(-dt * 3.5)); g.position.y = lerp(g.position.y, J.base + (J.id === 'ovni' ? 5 : 0), 1 - Math.exp(-dt * 4)); u.blanco.visible = false;
    if (J.t > 1.2) { J.fase = 'pelea'; J.t = 0; J.cola = (J.id === 'pulpo' ? 4 : 6) + Math.min(1, 3 - J.vida); J.sig = 0.5; J.anim = null; J.embR = false; }
    if (J.t > 0.5) rellenoJefe(J);
  } else if (J.fase === 'opp') {
    const O = J.opp; O.t += dt; if (!O.agarro && !O.lanzado) rellenoJefe(J);
    if (J.id !== 'cangrejo' && !O.agarro && !O.lanzado) { O.sig = (O.sig ?? 0.55) - dt; if (O.sig <= 0) { ataqueOpp(J); O.sig = Math.max(0.75, 1.05 - (3 - J.vida) * 0.12); } }
    if (J.id === 'cangrejo') { // se queda atorado y se te acerca: brinca y cáele encima
      g.position.z += avance; const dz = g.position.z, dx = Math.abs(g.position.x - S.x); const top = J.base + 1.55;
      if (dx < 1.2 && dz > -1.9 && dz < 1.9 && !O.toco) { if (S.y >= top - 0.6) { S.salto = true; S.vy = 13; golpeJefe(); return; } else if (S.invul <= 0) { O.toco = true; perderVida(); } }
      if (dz > 7) fallaJefe();
    }
    if (J.id === 'bigfoot' || J.id === 'ovni') {
      const pn = O.obj; if (pn.parent && !O.agarro) { if (O.salta === undefined) O.salta = Math.random() < 0.45 + (3 - J.vida) * 0.25;
        if (O.salta && !O.c2 && pn.position.z > -54) { const nc = O.c === 1 ? pick([0, 2]) : 1; O.c2 = true; O.x0 = pn.position.x; O.ct = 0; O.c = nc; despejar(nc, pn.position.z, 7); sfx('boing', 0.6, 1.3); J.tx = CARRILES[nc]; }
        if (O.c2 && O.ct < 1) { O.ct = Math.min(1, O.ct + dt * 2.6); pn.position.x = lerp(O.x0, CARRILES[O.c], ease(O.ct)); pn.position.y = J.base + Math.sin(O.ct * Math.PI) * 1.6; } }
    }
    if (J.id === 'bigfoot') {
      g.position.z = lerp(g.position.z, ZJ, 1 - Math.exp(-dt * 3));
      if (O.agarro) { const pr = J.proy; O.vt += dt; const k = Math.min(1, O.vt / 0.6); pr.position.set(lerp(O.px, g.position.x, k), lerp(1.5, g.position.y + 4.3, k) + Math.sin(k * Math.PI) * 4, lerp(0, g.position.z + 0.8, k)); pr.rotation.x += dt * 12; if (k >= 1) { liberar(pr); J.proy = null; golpeJefe(); return; } }
      else if (!O.obj.parent || O.obj.position.z > 3) fallaJefe();
    } else if (J.id === 'ovni') { // baja un poco y se acerca, sin dejar de disparar: agarra la cebolla y se la avientas
      g.position.z = lerp(g.position.z, -36, 1 - Math.exp(-dt * 2)); g.position.y = lerp(g.position.y, J.base + 3.6, 1 - Math.exp(-dt * 3));
      if (!O.salta) J.tx = Math.sin(O.t * 1.6) * 2.6; else J.tx = CARRILES[O.c] + Math.sin(O.t * 3) * 1.2; // se mueve de lado a lado
      if (O.agarro) { const pr = J.proy; O.vt += dt; const k = Math.min(1, O.vt / 0.55); pr.position.set(lerp(O.px, g.position.x, k), lerp(1.5, g.position.y + 1.2, k) + Math.sin(k * Math.PI) * 3, lerp(0, g.position.z, k)); pr.rotation.x += dt * 14; pr.rotation.z += dt * 9; if (k >= 1) { liberar(pr); J.proy = null; golpeJefe(); return; } }
      else if (!O.obj.parent || O.obj.position.z > 3) fallaJefe();
    } else if (J.id === 'pulpo') { // las burbujas te suben hasta su cabeza
      g.position.z = O.z; O.z += avance; g.position.y = lerp(g.position.y, J.base + 0.1, 1 - Math.exp(-dt * 5)); const r = O.obj;
      if (r.parent && !O.lanzado && Math.abs(r.position.x - S.x) < 1.15 && r.position.z > -1.4 && r.position.z < 1.4) { O.lanzado = true; S.salto = true; S.vy = 13.5; S.agacha = 0; SND.burbujas(); sfx('whoosh', 0.5, 1.4); }
      const dz = g.position.z, dx = Math.abs(g.position.x - S.x);
      if (dx < 1.5 && dz > -2.6 && dz < 2.6 && S.y > J.base + 2.4) { golpeJefe(); return; }
      if (dz > 7) fallaJefe();
    }
  } else if (J.fase === 'dolor') {
    g.position.z += avance * (J.t < 0.3 ? 1 : 0); g.rotation.z = Math.sin(J.t * 30) * 0.15 * (1 - J.t); g.position.y = lerp(g.position.y, J.base + (J.id === 'ovni' ? 5 : 0), 1 - Math.exp(-dt * 2));
    if (J.t > 1.0) { g.rotation.z = 0; if (J.vida <= 0) { J.fase = 'derrota'; J.t = 0; rugido(J, 'duele', 1, 0.8); SND.victoria(); dice('j_gana', true); conf.lanzar(new THREE.Vector3(S.x, 2.5 + S.y, -3)); flash('rgba(255,209,102,.45)'); } else { J.fase = 'regresa'; J.t = 0; } }
  } else if (J.fase === 'derrota') {
    g.position.z -= dt * 40 * J.t; g.position.y += dt * (J.id === 'ovni' ? 12 : 3) * J.t; g.rotation.y += dt * 8; g.rotation.x -= dt * 1.5;
    if (J.t > 2.2) { terminarJefe(true); return; }
  } else if (J.fase === 'huye') {
    quitarTuto(); u.blanco.visible = false; g.position.z -= dt * 70; g.position.y += dt * (J.id === 'ovni' ? 10 : 0);
    if (J.t > 1.6) { terminarJefe(false); return; }
  }
  g.position.x = lerp(g.position.x, J.tx, 1 - Math.exp(-dt * (J.fase === 'opp' ? 7 : 4)));
  void pelea; animJefe(J, dt);
}
// el panal: se lo avientas a Bigfoot
function agarrarPanal(o) { const J = S.jefe; if (!J || !J.opp || (J.id !== 'bigfoot' && J.id !== 'ovni')) return; J.opp.agarro = true; J.opp.vt = 0; J.opp.px = S.x; const pr = ataque(J.id === 'ovni' ? 'cebollaJ' : 'panal'); pr.userData.halo.visible = false; pr.scale.setScalar(0.8); scene.add(pr); J.proy = pr; sfx('whoosh', 0.7, 1.3); }
function animJefe(J, dt) {
  const u = J.u, t = S.t, a = J.anim, at = J.animT;
  if (J.id === 'cangrejo') {
    u.patas.forEach((p, i) => p.rotation.x = Math.sin(t * 12 + i * 1.3) * 0.35);
    const atorado = J.fase === 'opp';
    u.cuerpo.position.y = lerp(u.cuerpo.position.y, atorado ? 1.05 : 1.7 + Math.abs(Math.sin(t * 6)) * 0.12, 1 - Math.exp(-dt * 8)); u.cuerpo.rotation.x = lerp(u.cuerpo.rotation.x, atorado ? 0.18 : 0, 1 - Math.exp(-dt * 6));
    const abre = 0.25 + Math.sin(t * 5) * 0.2; [u.tL, u.tR].forEach((T, k) => { T.arriba.rotation.x = -abre; T.abajo.rotation.x = abre * 0.6; T.brazo.rotation.x = Math.sin(t * 3 + k) * 0.15; });
    if (a === 'tenazazo' && at < 0.6) { const k = Math.sin(Math.min(1, at / 0.6) * Math.PI); u.tR.brazo.rotation.x = -0.9 * k + 0.9 * (at > 0.3 ? k : 0); u.tL.brazo.rotation.x = -0.9 * k + 0.9 * (at > 0.3 ? k : 0); }
    if (atorado) { // Daniel: que se vea noqueado: clava las tenazas en el piso, se tambalea, estrellitas dando vueltas y patas flojas
      const k = Math.min(1, J.animT / 0.35); u.tR.brazo.rotation.x = 1.25 * k; u.tL.brazo.rotation.x = 1.25 * k; u.tL.arriba.rotation.x = 0; u.tR.arriba.rotation.x = 0;
      u.cuerpo.rotation.z = Math.sin(t * 2.4) * 0.16 * k; u.patas.forEach((p, i) => p.rotation.x = (i % 2 ? 0.5 : -0.5) * k + Math.sin(t * 2 + i) * 0.05);
      u.ojos.forEach((o, i) => o.rotation.z = Math.sin(t * 9 + i * 3) * 0.9);
      if (u.estrellas) { u.estrellas.visible = J.animT > 0.3; u.estrellas.rotation.y = t * 4; u.estrellas.children.forEach((e, i) => { e.rotation.y = -t * 4; e.rotation.z = t * 6 + i; }); }
    } else if (u.estrellas) u.estrellas.visible = false;
    u.ojos.forEach((o, k) => o.rotation.z = Math.sin(t * 4 + k * 2) * 0.25);
    J.g.scale.setScalar(lerp(J.g.scale.x, atorado ? 0.78 : 1.4, 1 - Math.exp(-dt * 6)));
  } else if (J.id === 'bigfoot') {
    const p = Math.sin(t * 9); u.pL.rotation.x = p * 0.6; u.pR.rotation.x = -p * 0.6; u.torso.position.y = 1.7 + Math.abs(p) * 0.15;
    u.bL.rotation.x = -p * 0.5; u.bR.rotation.x = p * 0.5;
    if (a === 'avienta' && at < 0.7) { const k = Math.sin(Math.min(1, at / 0.7) * Math.PI); u.bR.rotation.x = -2.6 * k; u.bL.rotation.x = -2.6 * k; }
    if (a === 'grita' && at < 0.9) { u.bL.rotation.z = -1.2 * Math.sin(Math.min(1, at / 0.9) * Math.PI); u.bR.rotation.z = 1.2 * Math.sin(Math.min(1, at / 0.9) * Math.PI); u.boca.scale.y = 4; } else { u.bL.rotation.z = 0; u.bR.rotation.z = 0; u.boca.scale.y = J.fase === 'dolor' ? 4 : 1; }
    u.troncoMano.visible = !(a === 'avienta' && at > 0.35 && at < 1.4);
    if (u.peste) u.peste.forEach((pf, i) => { const k = (t * 0.45 + i / u.peste.length) % 1; const sd = i % 2 ? 1 : -1; pf.position.set(sd * (2.3 + k * 1.2), 1.2 + k * 3.5, -0.6 + Math.sin(i * 2.2 + t) * 0.5); pf.scale.setScalar(0.5 + k * 1.3); }); // la peste del simio zorrillo
  } else if (J.id === 'ovni') {
    u.luces.rotation.y += dt * 3; u.plato.rotation.z = Math.sin(t * 2) * 0.06; if (J.fase !== 'opp') J.g.position.y += Math.sin(t * 2.4) * dt * 0.6;
    u.rayo.material.opacity = a === 'rayo' && at < 0.5 ? 0.45 * (1 - at / 0.5) : 0; u.cab.rotation.z = Math.sin(t * 3) * 0.12;
  } else if (J.id === 'pulpo') {
    u.tent.forEach((T, i) => T.segs.forEach((sg, k) => { sg.rotation.x = Math.sin(t * 3 + T.fase + k * 0.7) * 0.28; sg.rotation.z = Math.cos(t * 2.4 + T.fase + k) * 0.12; }));
    u.cabeza.position.y = 3.4 + Math.sin(t * 2) * 0.2; u.cabeza.rotation.z = Math.sin(t * 1.5) * 0.08;
    if (a === 'tentazo' && at < 0.6) u.tent[1].raiz.rotation.x = -1.4 * Math.sin(Math.min(1, at / 0.6) * Math.PI); else u.tent[1].raiz.rotation.x = 0;
  }
  if (u.blanco.visible) { u.blanco.material.opacity = 0.5 + Math.abs(Math.sin(t * 6)) * 0.45; u.blanco.scale.setScalar(1 + Math.sin(t * 6) * 0.08); }
}

// ---------------- controles ----------------
const activo = () => S.modo === 'juego' && !S.pausa && !S.evento;
function mover(dir) { if (!activo()) return; const n = Math.max(0, Math.min(2, S.carril + dir)); if (n !== S.carril) { S.carrilAnt = S.carril; S.carril = n; sfx('swish', 0.5, 1.1); } }
function brincar() {
  if (!activo() || S.pow.cohete > 0) return;
  if (agua()) { if (S.salto) return; S.salto = true; // en el agua también es un solo brinco hasta que vuelve a bajar (antes se podía nadar por arriba)
    S.vy = S.pow.tenis > 0 ? 11 : 8.2; S.agacha = 0; sfx('whoosh', 0.35, 0.8); SND.burbujas(); return; }
  if (!S.salto) { S.salto = true; S.vy = S.pow.tenis > 0 ? 15.5 : 11.5; S.agacha = 0; sfx('whoosh', 0.45, S.pow.tenis > 0 ? 1.6 : 1.3); }
}
function agachar() { if (!activo() || S.pow.cohete > 0) return; S.agacha = 0.85; if (S.salto) S.vy = -20; sfx('swish', 0.45, 0.7); }
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (S.evento && S.evento.tipo === 'intro') { saltarCelular(S.evento); return; }
  if (S.modo === 'tienda') { if (k === 'arrowleft' || k === 'a') $('tIzq').click(); else if (k === 'arrowright' || k === 'd') $('tDer').click(); else if (k === 'escape') cerrarTienda(); return; }
  if (k === 'arrowleft' || k === 'a') mover(-1); else if (k === 'arrowright' || k === 'd') mover(1);
  else if (k === 'arrowup' || k === 'w' || k === ' ') { e.preventDefault(); if (S.modo === 'menu') { audioInit(); nuevaPartida(); } else brincar(); }
  else if (k === 'arrowdown' || k === 's') agachar(); else if (k === 'p' || k === 'escape') togglePausa();
});
let tStart = null;
canvas.addEventListener('pointerdown', (e) => { tStart = { x: e.clientX, y: e.clientY, t: performance.now() }; audioInit(); if (S.evento && S.evento.tipo === 'intro') { saltarCelular(S.evento); tStart = null; } });
canvas.addEventListener('pointerup', (e) => {
  if (!tStart) return; const dx = e.clientX - tStart.x, dy = e.clientY - tStart.y; const d = Math.hypot(dx, dy);
  if (d < 24) { if (S.modo !== 'juego') return; const w = window.innerWidth; if (e.clientX < w * 0.33) mover(-1); else if (e.clientX > w * 0.67) mover(1); else brincar(); }
  else if (Math.abs(dx) > Math.abs(dy)) mover(dx > 0 ? 1 : -1); else if (dy < 0) brincar(); else agachar();
  tStart = null;
});
canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
function togglePausa() { if (S.modo !== 'juego') return; S.pausa = !S.pausa; ui.pausa.classList.toggle('oculto', !S.pausa); if (AU.ctx) { if (S.pausa) AU.ctx.suspend(); else revivirAudio(); } }
function enSegundoPlano(oculto) {
  if (oculto) { AU.revivir = true; if (S.modo === 'juego' && !S.pausa) togglePausa(); if (AU.ctx && AU.ctx.state === 'running') AU.ctx.suspend(); }
  else if (AU.ctx && !(S.modo === 'juego' && S.pausa)) AU.ctx.resume(); // en juego sigue en pausa hasta que toques
  if (!oculto && ES_IOS && AU.ctx && S.modo !== 'juego' && document.body.classList.contains('listo')) pedirToque(); // en el menú: un toque para regresar el sonido
}
document.addEventListener('visibilitychange', () => enSegundoPlano(document.hidden));
window.addEventListener('pagehide', () => enSegundoPlano(true));
window.addEventListener('pageshow', () => { if (!document.hidden) enSegundoPlano(false); });
// en el menú Croco explica de qué se trata (al primer toque y cada vez que regresas al menú)
let explicoMenu = false;
function explicarMenu(ms = 500) { setTimeout(() => { if (S.modo === 'menu' && AU.ctx && !habla()) { explicoMenu = true; hablar('v_inicio', 'audio/dinicio.mp3', { forzar: true }); } }, ms); }
['touchend', 'click'].forEach(n => document.addEventListener(n, () => { audioInit(); if (S.modo === 'menu') musicaMenu(); }, { capture: true, passive: true }));
document.addEventListener('pointerdown', ev => { if (explicoMenu || S.modo !== 'menu' || ev.target.closest('#bJugar')) return; audioInit(); explicarMenu(250); }, true);
function musicaMenu() {
  if (!AU.ctx) return; musicaAgua(false); if (!habla()) { const t = AU.ctx.currentTime; AU.mGain.gain.cancelScheduledValues(t); AU.mGain.gain.setTargetAtTime(AU.mute ? 0 : MV.base, t, 0.3); }
  if (!AU.music) cargarBuf('musica', 'audio/musica_persecucion.mp3').then(b => { if (!b || AU.music || S.modo !== 'menu') return; const s = fuenteMusica(b); s.start(0, s.loopStart); AU.music = s; });
}
function alMenu() {
  callarse(); limpiarJefe(); // al salir al menú Croco deja el dato que iba diciendo
  explicarMenu(700); musicaMenu(); ritmoMusica(1);
  limpiarAtrapa(); quitarPerseguidor(); ui.rec.classList.remove('ve', 'cae'); celu.visible = false;
  S.modo = 'menu'; S.evento = null; S.quiz = null; fundido('#000', false); if (jet) { liberar(jet); jet = null; } if (platillo) { liberar(platillo); platillo = null; } if (S.puente) { liberar(S.puente); S.puente = null; }
  modoMundo('normal'); S.nivel = 0; S.dNivel = 0; S.z = 0; S.y = 0; limpiarObjs(); limpiarProps(true); S.sigProp = 10; ponerProps(-170); mochila.visible = false; burbuja.visible = false; pintarMenu();
}
$('bJugar').onclick = () => { audioInit(); nuevaPartida(); };
$('bOtra').onclick = () => { audioInit(); nuevaPartida(true); };
$('bTienda').onclick = () => { audioInit(); abrirTienda(); };
$('bTienda2').onclick = () => { audioInit(); ui.over.classList.add('oculto'); alMenu(); abrirTienda(); };
$('bTop').onclick = $('bTop2').onclick = () => { audioInit(); quitarSub(); TOP.abrir(); };
$('bAlbum').onclick = $('bAlbum2').onclick = () => { quitarSub(); pintarAlbum(); ui.album.classList.remove('oculto'); };
$('bCerrar').onclick = () => { ui.album.classList.add('oculto'); if (AU.voz) try { AU.voz.stop(); } catch (e) {} };
$('bMenu').onclick = () => { ui.over.classList.add('oculto'); ui.menu.classList.remove('oculto'); alMenu(); };
$('bPausa').onclick = togglePausa; $('bSeguir').onclick = togglePausa;
$('bSalir').onclick = () => { togglePausa(); ui.hud.classList.add('oculto'); ui.menu.classList.remove('oculto'); ui.card.classList.remove('ve'); ui.quiz.classList.remove('ve'); alMenu(); };
const pintarCC = () => { $('bSubs').classList.toggle('off', save.subs === false); document.body.classList.toggle('sinSubs', save.subs === false); }; pintarCC();
$('bSubs').onclick = () => { save.subs = save.subs === false; guardar(); pintarCC(); quitarSub(); if (save.subs !== false && S.fact && datoSonando() && AU.voz) { ponerSub(S.fact); Object.assign(S.sub, { t0: AU.vozFin - AU.voz.buffer.duration, dur: AU.voz.buffer.duration, reloj: 'a' }); } aviso(save.subs === false ? 'SUBTÍTULOS APAGADOS' : 'SUBTÍTULOS PRENDIDOS', '#fff4e6'); };
$('bSonido').onclick = () => { AU.mute = !AU.mute; $('bSonido').classList.toggle('off', AU.mute); if (AU.mGain) { AU.mGain.gain.value = AU.mute ? 0 : MV.base; AU.vGain.gain.value = AU.mute ? 0 : 1; AU.sGain.gain.value = AU.mute ? 0 : 0.55; } };

// ---------------- animación de Croco ----------------
const V3 = new THREE.Vector3();
function poseBrazos(L, R) { if (P.brazoIzq) P.brazoIzq.quaternion.setFromUnitVectors(P.brazoIzq.userData.dir0, armDir(-1, L[0], L[1])); if (P.brazoDer) P.brazoDer.quaternion.setFromUnitVectors(P.brazoDer.userData.dir0, armDir(1, R[0], R[1])); }
const pendientes = []; // objetos creados mientras se recorre S.objs
let tumbado = 0; // 0 de pie, 1 panza al suelo
// cara de sorprendido de los videos: boca bien abierta y los lentes se le suben volando (nada de ojos saltones)
function caraSusto(dt) {
  S.caraK = lerp(S.caraK || 0, S.sustoIntro ? 1 : 0, 1 - Math.exp(-dt * 16)); const k = S.caraK;
  if (k > 0.01) { if (P.mandibula) P.mandibula.rotation.x = Math.max(P.mandibula.rotation.x, 0.48 * k); if (P.maxilar) P.maxilar.rotation.x = Math.min(P.maxilar.rotation.x, -0.12 * k); }
  [P.lentes, ACC.iman].forEach(L => { if (!L) return; const u = L.userData; if (u.sBy === undefined) { u.sBy = L.position.y; u.sBz = L.position.z; u.sBrx = L.rotation.x; }
    L.position.y = u.sBy + k * 0.6; L.position.z = u.sBz + k * 0.12; L.rotation.x = u.sBrx - k * 0.72; });
  if (P.bolasOjos) P.bolasOjos.visible = k < 0.5;
}
function animCroco(dt, t) {
  const voz = nivelVoz();
  const jaw = voz > 0.02 ? 0.25 + voz * 0.9 : 0.12; if (P.mandibula) P.mandibula.rotation.x = jaw * 0.3; if (P.maxilar) P.maxilar.rotation.x = -Math.min(jaw, 1) * 0.12;
  const head = P.cabeza; const E = S.evento;
  if (S.modo === 'juego' || S.modo === 'fin') {
    const ph = t * (S.vel / 14) * 11; const enAgua = agua();
    const enAire = S.salto && !enAgua, ag = S.agacha > 0, cohete = S.pow.cohete > 0;
    const enJet = E && E.tipo === 'jet' && E.t > 1.6, nadaSup = E && E.tipo === 'jet' && E.t <= 1.4, cae = E && E.tipo === 'caida';
    let L, R, legL, legR, objTumb = 0;
    const enRayo = E && ((E.tipo === 'abduce' && E.t > 1.6) || (E.tipo === 'entrega' && E.t < 3.0));
    if (enRayo) { const w = Math.sin(t * 9) * 0.45; L = [1.55 + w, 0.5]; R = [1.55 - w, 0.5]; legL = Math.sin(t * 7) * 0.5; legR = -legL; }
    else if (S.modo === 'fin' && S.atrapa) { const A = S.atrapa, w = Math.sin(t * 17);
      if (A.tipo === 'mama') { L = [1.9 + w * 0.5, 0.5]; R = [1.9 - w * 0.5, 0.5]; legL = Math.sin(t * 13) * 0.5; legR = -legL; }
      else if (A.tipo === 'poli') { L = A.t > 0.9 ? [2.95, 0.15] : [1.5, 0.6]; R = L; legL = legR = 0; }
      else { L = [1.7 + w * 0.6, 0.7]; R = [1.7 - w * 0.6, 0.7]; legL = A.t > 1.1 ? w * 0.9 : 0; legR = -legL; } }
    else if (S.modo === 'fin') { L = [1.5, 0.6]; R = [1.5, 0.6]; legL = legR = 0; }
    else if (enJet) { L = [0.1, 1.3]; R = [0.1, 1.3]; legL = legR = -1.45; }
    else if (nadaSup || (cae && E.fase === 1 && E.t - E.t1 > 0.25 && E.t - E.t1 < 0.75)) { const w = Math.sin(t * 14) * 0.4; L = [1.3 + w, 0.4]; R = [1.3 - w, 0.4]; legL = Math.sin(t * 9) * 0.6; legR = -legL; }
    else if (cae && E.fase === 1) { L = [1.6, 0.2]; R = [1.6, 0.2]; legL = legR = -0.3; }
    else if (cohete) { L = [-0.9, -0.3]; R = [-0.9, -0.3]; legL = 0.25; legR = -0.15; objTumb = 0.3; }
    else if (enAgua) { const s = Math.sin(t * 6); L = [0.2 + s * 0.6, 1.0 - Math.abs(s) * 0.6]; R = [0.2 + s * 0.6, 1.0 - Math.abs(s) * 0.6]; legL = Math.sin(t * 12) * 0.5; legR = -legL; objTumb = ag ? 1 : 0.6; }
    else if (ag) { L = [-1.25, -0.5 + Math.sin(t * 20) * 0.1]; R = [-1.25, -0.5 - Math.sin(t * 20) * 0.1]; legL = 0.25; legR = 0.15; objTumb = 1; } // pingüino
    else if (enAire) { L = [1.25, 0.2]; R = [1.25, 0.2]; legL = -0.9; legR = -0.3; }
    else { const s = Math.sin(ph); L = [-0.55 + Math.max(0, s) * 0.5, s * 1.1]; R = [-0.55 + Math.max(0, -s) * 0.5, -s * 1.1]; legL = s * 0.95; legR = -s * 0.95; }
    if (cae && E.fase === 0) { const s = Math.sin(t * 22); L = [-0.55 + Math.max(0, s) * 0.5, s * 1.1]; R = [-0.55 + Math.max(0, -s) * 0.5, -s * 1.1]; legL = s * 1.2; legR = -s * 1.2; }
    poseBrazos(L, R); if (P.piernaIzq) P.piernaIzq.rotation.x = legL; if (P.piernaDer) P.piernaDer.rotation.x = legR;
    tumbado = lerp(tumbado, objTumb, 1 - Math.exp(-dt * 16));
    // al acostarse gira desde los pies: se sube un poco y se recorre para que la panza quede en el piso
    croco.rotation.x = 0.12 + tumbado * 1.38; croco.position.y = tumbado * 0.62 + (enAire || ag || enAgua || cohete || enJet || S.evento ? 0 : Math.abs(Math.cos(ph)) * 0.12); croco.position.z = -tumbado * 0.95; croco.scale.setScalar(0.47);
    if (enJet) { croco.position.y = -0.1; croco.rotation.x = -0.05; }
    if (S.modo === 'fin' && S.atrapa) { tumbado = 0; croco.rotation.x = 0; croco.position.z = 0; croco.position.y = S.atrapa.hop * 0.4; S.sustoIntro = true; }
    const mira = (habla() || (cae && E.fase === 1) || nadaSup) ? 1 : 0; S.cam.k = lerp(S.cam.k, mira, 1 - Math.exp(-dt * 6));
    if (head) { head.rotation.y = S.cam.k * 1.15 * (S.x > 0 ? -1 : 1); head.rotation.x = headBase.x + Math.sin(t * 9) * 0.04 * mira - tumbado * 0.9; head.rotation.z = headBase.z; }
    crocoG.rotation.y = Math.PI + (S.golpe > 0 ? S.golpe * 6.3 : 0);
    if (E && (E.tipo === 'abduce' || E.tipo === 'entrega')) { crocoG.rotation.y = Math.PI + (E.giro || 0); croco.scale.setScalar(0.47 * (E.esc ?? 1)); }
    if (E && E.tipo === 'intro' && E.t < 3.45) { // baila tranquilo, ve a la poli, se espanta y se voltea pa' correr
      const T = E.t; tumbado = 0; croco.rotation.x = 0; croco.position.z = 0;
      if (T < 1.3) { // selfie: un brazo estirado con el celular y el otro saludando
        poseBrazos([2.25 + Math.sin(t * 9) * 0.25, 0.55], [1.25, 1.45]); if (P.piernaIzq) P.piernaIzq.rotation.x = 0; if (P.piernaDer) P.piernaDer.rotation.x = 0; croco.position.y = Math.abs(Math.sin(t * 4.5)) * 0.04; }
      else if (T < 2.05) { const k = Math.min(1, (T - 1.3) / 0.15); poseBrazos([lerp(2.2, 1.6, k), 0.8], [lerp(1.25, 1.6, k), lerp(1.45, 0.8, k)]); if (P.piernaIzq) P.piernaIzq.rotation.x = 0; if (P.piernaDer) P.piernaDer.rotation.x = 0; croco.position.y = 0; }
      else { const k = Math.min(1, (T - 2.05) / 0.3); poseBrazos([1.6, 0.8], [1.6, 0.8]); if (P.piernaIzq) P.piernaIzq.rotation.x = -0.3 * k; if (P.piernaDer) P.piernaDer.rotation.x = 0.3 * k; croco.position.y = Math.max(0, Math.sin(Math.min(1, (T - 2.05) / 0.45) * Math.PI)) * 0.9 + (T > 3.1 ? Math.sin(Math.min(1, (T - 3.1) / 0.35) * Math.PI) * 0.5 : 0); }
      crocoG.rotation.y = T < 3.1 ? 0 : lerp(0, Math.PI, ease(Math.min(1, (T - 3.1) / 0.35)));
      const susto = T > 1.3 && T < 3.3; S.sustoIntro = susto;
      if (head) { head.rotation.y = 0; head.rotation.z = headBase.z + (T < 1.3 ? 0.18 : 0); }
    }
    caraSusto(dt);
    if (ag && !S.salto && !enAgua && S.modo === 'juego' && !S.evento) polvos.emitir(crocoG.position.x, S.y, 0.5, S.nivel === 0 ? '#f2d9a4' : S.nivel === PANTANO ? '#b39a6a' : S.nivel === KALAGA ? '#a8916a' : S.nivel === VC ? '#b9b2cc' : S.nivel === AMB ? '#c9a86a' : S.nivel === PG ? '#e8dcc0' : '#e8e2f0');
    if (mochila.visible) mochila.userData.llamas.forEach(f => { f.scale.y = 0.7 + Math.random() * 0.6; });
  } else {
    // menú y tienda: baila salsa de frente (como al final de los videos)
    caraSusto(dt);
    tumbado = 0; croco.position.z = 0;
    const ph = (t / 0.75) * Math.PI * 2; const sw = Math.sin(ph), m = (1 + sw) / 2, alto = Math.abs(sw) * 1.1;
    const ab = [-0.05 + alto, -0.7], cr = [0.3 + alto * 0.6, 1.6];
    poseBrazos([lerp(ab[0], cr[0], m), lerp(ab[1], cr[1], m)], [lerp(cr[0], ab[0], m), lerp(cr[1], ab[1], m)]);
    if (P.piernaIzq) P.piernaIzq.rotation.x = -Math.max(0, sw) * 0.75; if (P.piernaDer) P.piernaDer.rotation.x = -Math.max(0, -sw) * 0.75;
    croco.position.y = Math.abs(Math.cos(ph)) * 0.07; croco.rotation.x = 0; croco.scale.setScalar(0.47);
    const vuelta = t % 4; crocoG.rotation.y = sw * 0.4 + (vuelta > 3.2 ? ease((vuelta - 3.2) / 0.8) * Math.PI * 2 : 0);
    crocoG.position.x = sw * 0.12;
    if (head) { head.rotation.y = 0; head.rotation.z = headBase.z + Math.sin(ph + 1.2) * 0.2; head.rotation.x = headBase.x; }
  }
}

// ---------------- física: piso, plataformas ----------------
function alturaPiso() {
  let g = agua() ? 0.9 : 0;
  for (const o of S.objs) {
    const u = o.userData; if (u.tipo !== 'plat' || Math.abs(o.position.x - S.x) > 1.25) continue;
    const loc = -o.position.z; // posición de Croco medida desde el frente del tráiler
    if (loc > u.R || loc < -u.L) continue;
    const h = loc > 0 ? u.top * (1 - loc / u.R) : u.top; if (h > g && S.y >= h - 0.7) g = h;
  }
  return g;
}
function choquePlataformas() {
  for (const o of S.objs) {
    if (S.invul > 0) break;
    const u = o.userData; if (u.tipo !== 'plat' || Math.abs(o.position.x - S.x) > 1.05) continue;
    const loc = -o.position.z; if (u.R > 0 || loc > 0.35 || loc < -0.6) continue; // solo la cara de enfrente sin rampa
    if (S.y < u.top - 0.6) { perderVida(); return; }
  }
  // de costado: si te metes al carril de un tráiler/contenedor sin ir arriba, rebotas
  if (S.rebote > 0) return;
  for (const o of S.objs) {
    const u = o.userData; if (u.tipo !== 'plat') continue;
    const dx = Math.abs(o.position.x - S.x); if (dx > 1.45 || dx < 0.35) continue; // solo mientras cambias de carril
    const loc = -o.position.z; if (loc > 0 || loc < -u.L + 0.3) continue;
    if (S.y < u.top - 0.5 && S.carrilAnt !== undefined && CARRILES[S.carril] === o.position.x) {
      S.carril = S.carrilAnt; S.rebote = 0.5; S.golpe = 0.6; SND.golpe(); sfx('boing', 0.5, 1.3); flash('rgba(255,62,165,.25)'); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
      vozRandom('choque', [1, 2]);
      S.costados = S.t - (S.tCostado || -99) < 6 ? (S.costados || 0) + 1 : 1; S.tCostado = S.t; if (S.costados >= 2) { S.costados = 0; perderVida(false); } // dos rozones = una vida
      return;
    }
  }
}

// la gente que camina de lado no atraviesa tráileres, contenedores ni troncos: rebota
function choqueLateral(o, nx) {
  const z = o.position.z;
  for (const p of S.objs) {
    const u = p.userData; if (u.tipo !== 'plat') continue;
    if (z > p.position.z + (u.R || 0) + 0.8 || z < p.position.z - u.L - 0.8) continue;
    const antes = Math.abs(o.position.x - p.position.x), despues = Math.abs(nx - p.position.x);
    if (despues < 1.75 && despues < antes) return true;
  }
  return false;
}
// ---------------- bucle ----------------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.pausa) { renderer.render(scene, camera); return; }
  paso(dt); renderer.render(scene, camera);
  calidad(now - (frame.antes || now)); frame.antes = now;
}
// resolución automática, ahora más fina (Daniel: "hazla súper limpia"):
// - hasta 2x en celulares (antes 1.75x) y NUNCA baja de 1.5x (antes podía caer hasta 0.8x y se veía borroso)
// - si el celular está en ahorro de batería (va fijo a 30 fps), bajar la resolución no ayuda: no se toca
// - solo baja si va lento 2 veces seguidas (un tirón suelto al cargar algo ya no la baja) y vuelve a subir sola
const DPR_MAX = Math.min(window.devicePixelRatio || 1, 2), DPR_MIN = Math.min(DPR_MAX, 1.5);
const Q = { dpr: DPR_MAX, techo: DPR_MAX, ms: [], malas: 0, desde: 0 };
function calidad(ms) {
  if (ms <= 0 || ms > 120) return; // pestaña en segundo plano o pausa larga
  Q.ms.push(ms); let suma = 0; for (const x of Q.ms) suma += x; if (suma < 2000) return;
  const n = Q.ms.length, fps = 1000 * n / suma, t = performance.now();
  const a30 = Q.ms.filter(x => x > 30 && x < 37).length / n; Q.ms = [];
  const tope30 = fps > 26 && fps < 34 && a30 > 0.7; // pantalla limitada a 30 Hz, no es falta de potencia
  let d = Q.dpr;
  if (fps < 50 && !tope30) { if (++Q.malas >= 2 && Q.dpr > DPR_MIN) { d = Math.max(DPR_MIN, Q.dpr - 0.25); Q.techo = d; Q.desde = t; Q.malas = 0; } } // no vuelve a subir al nivel que falló hasta 45 s después
  else { Q.malas = 0; if (t - Q.desde > 45000) Q.techo = DPR_MAX; if (fps > 57 && t - Q.desde > 6000 && Q.dpr < Q.techo) { d = Math.min(Q.techo, Q.dpr + 0.25); Q.desde = t; } }
  if (d !== Q.dpr) { Q.dpr = d; renderer.setPixelRatio(d); resize(); }
}
function paso(dt) {
  S.t += dt; cieloU.t.value = S.t;
  const jugando = S.modo === 'juego';
  let avance = 0;
  if (S.modo === 'fin' && S.atrapa) pasoAtrapa(dt);
  if (jugando && S.evento) avance = evento(dt);
  else if (jugando) { avance = S.vel * dt; S.dist += avance; S.vel = velObjetivo(); ritmoMusica(); }
  else if (S.modo === 'menu' || S.modo === 'tienda') avance = 4 * dt;
  if (jugando && S.evento && (S.evento.tipo === 'jet' || S.evento.tipo === 'caida')) S.dist += avance;
  if (celu.visible && jugando) { celu.position.z += avance; if (celu.position.z > 16) celu.visible = false; } // tirado en el piso, se queda atrás

  // nivel actual
  if (jugando && !S.evento) {
    if (!S.jefe || S.jefe.fase === 'huye' || S.jefe.fase === 'derrota') S.dNivel += avance; // durante la pelea el escenario no se acaba (ni el mar, ni el puente)
    const N = NIV[S.nivel];
    if (conSiguiente(S.nivel) && S.dNivel >= N.largo) { S.dNivel -= N.largo; if (avanzarRuta()) aviso('¡OTRA VUELTA A LEONIDA, EN OTRO ORDEN!', '#ffd166'); }
    if (S.nivel === KALAGA && S.dNivel >= N.largo - 200) limitarCohete(N.largo - 30 - S.dNivel);
    if (S.nivel === KALAGA && S.dNivel >= N.largo - 30) empezarOvni();
    if (S.nivel === PANTANO && !S.puente && N.largo - S.dNivel < 150) ponerPuente();
    if (S.nivel === MAR && S.dNivel >= N.largo) empezarSubida();
  } else if (jugando && S.evento && S.evento.tipo === 'jet') S.dNivel += avance;
  if (jugando && S.nivelVisto !== S.nivel && !S.evento) { S.nivelVisto = S.nivel; if (S.nivel !== MAR) {
    const N = NIV[S.nivel]; bannerZona(N.nombre, S.llegada === 'ovni' ? 'El ovni te soltó aquí. ' + N.sub : N.sub);
    const voz = { 1: 'puerto', [PANTANO]: 'pantano', [KALAGA]: 'kalaga', [VC]: 'vicecity', [AMB]: 'ambrosia', [PG]: 'gellhorn' }[S.nivel];
    if (S.llegada === 'ovni' && S.nivel === 0) diceLuego('regreso', 200); else if (voz && S.dist > 40) dice(voz, !!S.llegada); S.llegada = null; } }
  // colores del nivel y mezcla en la transición
  const za = NIV[S.nivel]; const suave = conSiguiente(S.nivel) && S.mundo === 'normal' && S.ruta; const zb = suave ? NIV[sigNivel()] : za;
  const k = suave ? ease((S.dNivel / za.largo - 0.88) / 0.12) : 0; const mz = mezclaZona(za, zb, k);
  cieloU.top.value.copy(mz.top); cieloU.bot.value.copy(mz.bot); cieloU.sunC.value.copy(mz.sun); cieloU.stars.value = mz.estrellas;
  cieloU.sunDir.value.set(mz.sol[0], mz.sol[1], -1).normalize();
  scene.fog.color.copy(mz.fog); hemi.color.copy(mz.hemiT); hemi.groundColor.copy(mz.hemiB); hemi.intensity = mz.hemiI; sol.color.copy(mz.sun); sol.intensity = mz.sunI;
  relleno.color.set(S.mundo === 'agua' ? '#1fd1c1' : mz.estrellas > 0.5 ? '#ff3ea5' : '#ff9a3c'); relleno.intensity = 3 + mz.estrellas * 6;
  S.scroll += avance; pintarSuelo(suelo, mz, za, zb, k, S.scroll);
  if (S.mundo === 'superficie') { suelo.lados.forEach(l => l.material.color.set('#22b0d2')); suelo.aguaC.material.map.offset.y = S.scroll / 6.5; }
  if (S.mundo === 'agua') aguaFX.update(dt, avance, S.t);

  // mover el mundo hacia la cámara
  for (const o of S.props) { o.position.z += avance; if (o.userData.brazo) o.userData.brazo.rotation.y = (o.position.x < 0 ? 1 : -1) * Math.PI / 2 + Math.sin(S.t * 0.4 + o.userData.fase) * 0.35; if (o.userData.tiras) o.userData.tiras.forEach((t2, i) => t2.rotation.z = Math.sin(S.t * 1.5 + i) * 0.15); }
  for (const o of S.objs) o.position.z += avance;
  if (S.puente) S.puente.position.z += avance;
  S.sigProp += avance; ponerProps(-170); limpiarProps();
  // OJO: un actor puede crear otros mientras se actualiza (la avioneta suelta nubes verdes). Antes esos se
  // perdían al reasignar el arreglo y se quedaban congelados en el cielo ("marcas de luces" de Daniel).
  { const viejos = S.actores; S.actores = []; const vivos = viejos.filter(a => { const ok = a.upd(dt, avance); if (!ok) { liberar(a.o); if (a.extra) liberar(a.extra); } return ok; }); S.actores = vivos.concat(S.actores); }
  if (jugando && !S.evento) {
    S.sigFila += avance; S.sigDato += avance;
    let hueco = Math.max(S.vel * 0.45, 18 - 5 * Math.min(1, presion())); if (agua()) hueco = Math.max(22, hueco * 1.5);
    revisarJefe(); if (S.jefe) pasoJefe(dt, avance);
    if (!S.quiz && !S.jefe) { let nuevo = false; while (S.sigFila > -150) { ponerFila(S.sigFila); S.sigFila -= hueco; nuevo = true; } if (nuevo) asegurarSalida(); }
    else S.sigFila = Math.min(S.sigFila, -150);
    if (S.sigDato > -150 && !S.quiz && !S.jefe && !S.fact && !datoSonando() && !S.datoPend.length && nivelAdelante(150) !== null) { ponerDato(S.sigDato); S.sigDato -= 120 + Math.random() * 60; }
    else if (S.sigDato > -150) S.sigDato = -150;
    S.sigImp -= dt; S.sigVida -= dt;
    if (S.sigImp <= 0) { if (!S.quiz && !S.jefe && nivelAdelante(150) !== null && S.dNivel > 40) { const antes = new Set(S.objs); imprevisto(); S.objs.forEach(o => { if (!antes.has(o)) o.userData.imp = true; }); asegurarSalida(); } S.sigImp = rnd(8, 13) / Math.min(2.8, 1 + 0.6 * presion()) + (agua() ? 5 : 0); } // Daniel: más imprevistos conforme sube la dificultad (8-13 s al inicio → ~3-5 s al tope)
    if (S.sigVida <= 0) { vidaFondo(); S.sigVida = rnd(3, 6); }
    // el puente: se abre cuando te acercas y caes al hueco
    if (S.puente) {
      const p = S.puente; const u = p.userData;
      if (p.position.z > -75 && u.abre === 0) { u.abre = 0.001; aviso('¡OYE, EL PUENTE SE ESTÁ ABRIENDO!', '#ff6b6b'); SND.campanas(); dice('puente', true); }
      if (u.abre > 0) { u.abre = Math.min(1, u.abre + dt / 1.6); const a = ease(u.abre) * ANG_PUENTE; u.h1.rotation.x = a; u.h2.rotation.x = -ease(u.abre) * 1.3; }
      if (p.position.z > -0.3) empezarCaida();
    }
  }

  // Croco: carril, salto, deslizarse, plataformas, cohete
  if (jugando && !S.evento) {
    S.x = lerp(S.x, CARRILES[S.carril], 1 - Math.exp(-dt * 14));
    const enAgua = agua();
    if (S.pow.cohete > 0) { S.y = lerp(S.y, 7.2, 1 - Math.exp(-dt * 4)); S.vy = 0; S.salto = true; }
    else {
      const piso = alturaPiso(); const G = enAgua ? 13 : 32;
      if (!S.salto && S.y > piso + 0.08) { S.salto = true; S.vy = 0; }
      if (S.salto) { S.vy -= G * dt; if (enAgua) S.vy = Math.max(S.vy, -7); S.y += S.vy * dt; if (S.vy <= 0 && S.y <= piso) { S.y = piso; S.salto = false; S.vy = 0; } }
      else S.y = piso;
      if (enAgua && S.agacha > 0) S.y = lerp(S.y, 0.15, 1 - Math.exp(-dt * 10));
      choquePlataformas();
    }
    if (S.rebote > 0) S.rebote -= dt; if (S.agacha > 0) S.agacha -= dt; if (S.invul > 0) S.invul -= dt; if (S.golpe > 0) S.golpe = Math.max(0, S.golpe - dt * 2);
    let cambio = false;
    for (const k2 of Object.keys(S.pow)) if (S.pow[k2] > 0) { S.pow[k2] -= dt; if (S.pow[k2] <= 0) { cambio = true; if (k2 === 'cohete') { mochila.visible = false; S.invul = Math.max(S.invul, 1.2); S.salto = true; S.vy = 0; } } }
    if (cambio || Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) pintarPows();
  }
  if (jugando && S.evento && S.evento.tipo === 'caida' && !S.evento.fase) S.x = lerp(S.x, CARRILES[S.carril], 1 - Math.exp(-dt * 14));
  if (S.agacha > 0 && S.evento) S.agacha = 0;
  crocoG.position.set(S.modo === 'menu' || S.modo === 'tienda' ? crocoG.position.x : S.x, S.modo === 'menu' || S.modo === 'tienda' ? 0 : S.y, jugando ? S.z : 0);
  if (S.modo === 'fin' && S.atrapa) crocoG.position.set(S.atrapa.cx, S.atrapa.by, 0).add(S.atrapa.off);
  if (jet && S.evento && S.evento.tipo === 'jet' && S.evento.t > 1.9) crocoG.position.set(jet.position.x, jet.position.y + 1.0, jet.position.z - 0.95);
  crocoG.visible = !(S.invul > 0 && Math.floor(S.t * 14) % 2 === 0 && jugando && !S.evento);
  sombra.position.set(crocoG.position.x, (S.mundo === 'agua' && jugando ? 0.05 : 0) + 0.05, crocoG.position.z);
  sombra.visible = S.mundo !== 'superficie' && !(S.evento && S.evento.tipo === 'caida');
  sombra.scale.setScalar(1 / (1 + Math.max(0, S.y) * 0.25)); relleno.position.set(crocoG.position.x + 1.2, 2.6 + Math.max(0, S.y), 1.4);
  animCroco(dt, S.t); polvos.update(dt);
  if (S.escudo) burbuja.rotation.y += dt * 2;
  { // lo que Croco trae puesto
    const ver = (o, v) => { if (o && o.visible !== v) o.visible = v; };
    ver(ACC.iman, S.pow.iman > 0); ver(ACC.imanH, S.pow.iman > 0); if (P.lentes) ver(P.lentes, !(S.pow.iman > 0)); ver(ACC.x2, S.pow.x2 > 0); ver(ACC.chaleco, !!S.escudo); ACC.tenis.forEach(o => ver(o, S.pow.tenis > 0));
    const avisa = (k) => S.pow[k] > 0 && S.pow[k] < 2.5 && Math.floor(S.t * 8) % 2 === 0; // parpadea cuando se va a acabar
    if (avisa('iman') && ACC.iman) { ACC.iman.visible = false; if (ACC.imanH) ACC.imanH.visible = false; } if (avisa('x2') && ACC.x2) ACC.x2.visible = false; if (avisa('tenis')) ACC.tenis.forEach(o => o.visible = false);
    // para que nada atraviese: la capa/guitarra/tanque se quitan con la mochila, y cadenas/cámara/banda/guitarra quedan bajo el chaleco
    if (ACC.capa) ver(ACC.capa, !mochila.visible); if (ACC.espalda) ver(ACC.espalda, !mochila.visible && !S.escudo); ACC.pecho.forEach(o => ver(o, !S.escudo));
    if (ACC.capa) { const corre = S.modo === 'juego' && !S.pausa; const k = corre ? 0.32 + Math.min(0.25, Math.abs(S.vy || 0) * 0.02) : 0.05; ACC.capa.rotation.x = lerp(ACC.capa.rotation.x, k + Math.sin(S.t * (corre ? 9 : 2)) * (corre ? 0.06 : 0.03), 1 - Math.exp(-dt * 6)); ACC.capa.rotation.z = Math.sin(S.t * 5.3) * (corre ? 0.04 : 0.015); const sc = S.escudo ? 1.14 : 1; ACC.capa.scale.setScalar(lerp(ACC.capa.scale.x, sc, 1 - Math.exp(-dt * 8))); }
    if (ACC.ovni) { ACC.ovni.rotation.y += dt * 3; ACC.ovni.position.y = 1.3 + Math.sin(S.t * 2.5) * 0.08; }
    if (mochila.visible && Math.random() < 0.6) polvos.emitir(S.x, S.y + 0.2, 0.5, '#ffe2b8');
  }

  // objetos: animación, movimiento y choques
    S.objs = S.objs.filter(o => {
    const u = o.userData; const z = o.position.z;
    if (u.tipo === 'x') return false;
    if (u.vz) o.position.z += u.vz * dt;
    if (u.vx) { const nx = o.position.x + u.vx * dt; if (choqueLateral(o, nx)) u.vx *= -1; else o.position.x = nx; if (Math.abs(o.position.x) > CARRIL + 0.2) { u.vx *= -1; o.position.x = Math.sign(o.position.x) * (CARRIL + 0.2); } if (u.cuerpo) u.cuerpo.rotation.y = u.vx > 0 ? 0 : Math.PI; if (u.persona) { const m = u.persona.userData.miembros; const s = Math.sin(S.t * 8); m.pi.rotation.x = s * 0.5; m.pd.rotation.x = -s * 0.5; u.persona.rotation.y = u.vx > 0 ? Math.PI / 2 : -Math.PI / 2; } }
    if (u.corta !== undefined && z > -60) { o.position.x = lerp(o.position.x, u.corta, 1 - Math.exp(-dt * 2.5)); o.rotation.y = (u.corta - o.position.x) * 0.15; }
    if (u.bob) o.position.y = (u.y0 ?? 0) + Math.sin(S.t * 2 + o.id) * 0.35;
    if (u.rueda) (u.rueda.isObject3D ? u.rueda : o).rotation.x += dt * 9; // tronco que avienta el Skunk Ape
    if (u.anim) u.anim(o, dt, S.t, S.jefe); // animación propia (ataques de jefes)
    if (u.patas) u.patas.forEach((pt, i) => pt.rotation.z = Math.sin(S.t * 7 + (i % 2 ? Math.PI : 0) + (i > 1 ? 1.2 : 0)) * 0.45);
    if (u.llama) { const f = 0.85 + Math.sin(S.t * 15 + o.id) * 0.12 + Math.sin(S.t * 23) * 0.06; u.llama.scale.set(1, f, 1); }
    if (u.cae && !u.activo && z > -32) { u.activo = true; sfx('whoosh', 0.6, 0.6); }
    if (u.cae && u.activo) { const y0 = u.y0 ?? 0; o.position.y = Math.max(y0, o.position.y - dt * 26); if (o.position.y <= y0 && !u.cayo) { u.cayo = true; sfx('impact', 0.7, 0.7); S.golpeCam = 0.5; } }
    if (u.tipo === 'sombraCae') { const due = u.due; o.scale.setScalar(0.6 + Math.sin(S.t * 12) * 0.15); if (due.userData.cayo || !due.parent) { liberar(o); return false; } }
    if (u.tipo === 'marca') o.children[0].material.opacity = 0.4 + (Math.floor(S.t * 6) % 2) * 0.5;
    if (u.tipo === 'billete') { o.rotation.y += dt * 4; if (S.pow.iman > 0 && jugando && z > -18 && z < 1) { const k3 = 1 - Math.exp(-dt * 9); o.position.x = lerp(o.position.x, S.x, k3); o.position.y = lerp(o.position.y, S.y + 1.1, k3); o.position.z = lerp(o.position.z, 0, k3 * 0.6); } }
    else if (u.tipo === 'lentes' || u.tipo === 'power') { o.rotation.y += dt * 3; u.halo.lookAt(camera.position); }
    else if (u.tipo === 'dato') { o.rotation.y += dt * 2; o.position.y = (u.base ?? 1.5) + Math.sin(S.t * 3) * 0.2; u.halo.rotation.z += dt; u.halo.lookAt(camera.position); }
    else if (u.tipo === 'patrulla' || u.tipo === 'patrullaChase') { const on = Math.floor(S.t * 6) % 2; const r = u.luzR || o.getObjectByName('luzR'), a = u.luzA || o.getObjectByName('luzA'); if (r) r.material.emissiveIntensity = on ? 3 : 0.3; if (a) a.material.emissiveIntensity = on ? 0.3 : 3; }
    else if (u.tipo === 'panal') { o.rotation.y += dt * 2.5; u.halo.lookAt(camera.position); }
    else if (u.tipo === 'respiradero') { u.burb.forEach((b, i) => { b.position.y = 0.6 + ((S.t * 3 + i * 0.7) % 6.3); }); u.halo.scale.setScalar(1 + Math.sin(S.t * 6) * 0.1); }
    else if (u.tipo === 'moto' && u.moto) u.moto.rotation.z = Math.sin(S.t * 4 + o.id) * 0.05;
    if (jugando && !S.evento) {
      const dx = Math.abs(o.position.x - S.x);
      if (u.tipo === 'billete') { if (dx < 0.95 && Math.abs(z) < 0.95 && Math.abs(o.position.y - (S.y + 1)) < 1.4) { liberar(o); ganar(1); sonBillete(); pintarHud(); return false; } }
      else if (u.tipo === 'lentes' || u.tipo === 'power') { if (dx < 1.15 && Math.abs(z) < 1.3 && Math.abs(o.position.y - (S.y + 1)) < 1.8) { liberar(o); activarPower(u.power || 'iman'); return false; } }
      else if (u.tipo === 'panal') { if (dx < 1.15 && Math.abs(z) < 1.3 && S.y < 2.2) { liberar(o); agarrarPanal(o); return false; } }
      else if (u.tipo === 'dato') { if (dx < 1.15 && Math.abs(z) < 1.3 && Math.abs(o.position.y - (S.y + 1)) < 1.8) { tocarDato(o); return false; } }
      else if (u.tipo === 'quiz') { if (S.quiz && !S.quiz.hecho && z > -0.2) resolverQuiz(); }
      else if (esObst(o) && u.tipo !== 'plat' && S.invul <= 0 && !(S.pow.cohete > 0)) {
        const L = (u.largo || 1) / 2 + 0.35; const yRel = S.y - o.position.y;
        if (dx < 1.05 && z > -L && z < L && !(u.cae && o.position.y > 2.5)) {
          let choca;
          if (u.alto) choca = S.agacha <= 0 && yRel < u.h; // red, pluma, rama: agáchate
          else choca = yRel < u.h - 0.15;
          if (choca) perderVida();
        }
      }
    }
    const fin = u.tipo === 'plat' ? z - u.L > 16 : z > 16;
    if (fin) { liberar(o); if (u.tipo === 'quiz') { S.quiz = null; S.contDatos = 0; S.sigFila = -120; } return false; }
    return true;
  });

  if (pendientes.length) { S.objs.push(...pendientes); pendientes.length = 0; }
  // datos y quiz
  if (jugando && !S.evento) {
    pasoSub();
    if (S.fact && S.t > S.factHasta && !habla()) { ocultarDato(); if (!S.datoPend.length && S.contDatos >= S.quizCada && !S.quiz && !S.jefe && nivelAdelante(150) !== null) empezarQuiz(); }
    else if (!S.fact && S.datoPend.length && !datoSonando() && !vozIntro() && !S.evento && !S.quiz) empezarDato(S.datoPend.shift());
    ui.dist.textContent = Math.floor(S.dist) + ' m';
  }
  conf.update(dt);

  // cámara
  if (S.modo === 'menu') {
    const a = S.t * 0.25; const ancho = camera.aspect > 1; camera.position.set(Math.sin(a) * 1.3 + (ancho ? -2.2 : 0), ancho ? 1.6 : 1.75, 5.7 + Math.cos(a) * 0.3); V3.set(ancho ? -2.2 : 0, ancho ? 1.0 : 0.25, 0); camera.lookAt(V3);
  } else if (S.modo === 'tienda') {
    const a = S.t * 0.35; const ancho = camera.aspect > 1; camera.position.set(Math.sin(a) * 1.6, ancho ? 1.5 : 1.3, 4.6 + Math.cos(a) * 0.3); V3.set(0, ancho ? 0.9 : -0.15, 0); camera.lookAt(V3);
  } else {
    const E = S.evento; const b0 = agua() ? 0.9 : 0;
    // piso de referencia: el que tiene abajo (si va brincando, el de donde va a caer) + un poquito del brinco
    const pisoAbajo = S.pow.cohete > 0 ? Math.max(0, S.y - b0) : Math.max(0, alturaPiso() - b0);
    S.camPiso = lerp(S.camPiso ?? 0, pisoAbajo, 1 - Math.exp(-dt * (pisoAbajo < (S.camPiso ?? 0) ? 5 : 3)));
    const yy = S.camPiso + Math.max(0, S.y - b0 - pisoAbajo) * 0.22; const cayendo = S.salto && S.vy < 0 && S.pow.cohete <= 0 ? 1 : 0;
    let tx = S.x * 0.55, ty = 4.9 + yy * 0.85, tz = 8.4, lx = S.x * 0.35, ly = 0.85 + yy * 0.8 - cayendo * 0.35, lz = -10, kz = 3;
    if (E && E.tipo === 'caida') { tx = S.x * 0.4 + 1.5; ty = 9.5 + S.y * 0.3; tz = 8.5; lx = S.x; ly = S.y * 0.4 - 0.5; lz = -5.5; kz = 2; }
    let pov = null;
    if (E && E.tipo === 'intro') { const T = E.t;
      if (T < 1.85) { // la cámara es el celular de Croco: selfie y luego se le cae
        const u = Math.max(0, Math.min(1, (T - 1.45) / 0.4)); const bam = u * u;
        pov = { x: lerp(0.2, 0.55, u) + Math.sin(S.t * 2.1) * 0.02, y: lerp(1.78, 0.12, bam) + Math.sin(S.t * 2.7) * 0.015, z: lerp(2.75, 1.6, u), lx: lerp(0, 0.1, u), ly: lerp(1.5, 1.3, u), lz: lerp(0, 0, u), roll: u * 1.9 };
        tx = pov.x; ty = pov.y; tz = pov.z; kz = 30; }
      else if (T < 3.45) { // por detrás del que lo persigue, como en las cinemáticas
        if (!E.camCorte) { E.camCorte = true; camera.position.set(1.25, 2.0, 8.2); } tx = 1.25; ty = 2.0; tz = 8.2; lx = -0.2; ly = 1.05; lz = 0.6; kz = 4; }
      else kz = 2.6; }
    if (E && E.tipo === 'entrega' && E.t < 3.3) { tx = 2.6; ty = 2.6 + S.y * 0.5; tz = 10.5; lx = S.x * 0.5; ly = 1.3 + S.y * 0.85; lz = -4; kz = 2.5; }
    if (E && E.tipo === 'jet') { tx = 3.2; ty = 2.6; tz = 6.5; lx = crocoG.position.x * 0.5; ly = 0.8; lz = -2; kz = 2; }
    if (S.modo === 'fin' && S.atrapa) { const A = S.atrapa, zc = A.off.z; tx = A.cx + (A.t < 0.7 ? 3.6 : 1.8); ty = A.by + 2.1 + zc * 0.15; tz = -5.4 + zc * 0.55; lx = A.cx - 0.1; ly = A.by + 1.15 + A.off.y * 0.6; lz = 1.0 + zc; kz = 2.4; }
    camera.position.x = lerp(camera.position.x, tx, 1 - Math.exp(-dt * 6)); camera.position.y = lerp(camera.position.y, ty, 1 - Math.exp(-dt * 5)); camera.position.z = lerp(camera.position.z, tz, 1 - Math.exp(-dt * kz));
    S.golpeCam = Math.max(0, (S.golpeCam || 0) - dt * 1.5);
    const sh = (S.golpe > 0 ? (Math.random() - 0.5) * 0.25 * S.golpe : 0) + (Math.random() - 0.5) * 0.35 * S.golpeCam;
    V3.set(lx + sh, ly + sh, lz); camera.lookAt(V3);
    if (pov) { camera.position.set(pov.x, pov.y, pov.z); V3.set(pov.lx, pov.ly, pov.lz); camera.lookAt(V3); camera.rotateZ(pov.roll); }
  }
}

// ---------------- calentar: prepara todos los shaders y texturas antes de jugar ----------------
// Sin esto, la primera vez que aparece cada cosa (un tiburón, la explosión, el agua) el celular
// se congela un instante mientras arma su shader: esos son los "lagazos" de la primera vez.
function calentar() {
  [ACC.iman, ACC.imanH, ACC.x2, ACC.chaleco, ...ACC.tenis].forEach(o => { if (o) o.visible = true; }); mochila.visible = true;
  const tmp = []; const pon = (o, i) => { if (!o) return; o.position.set(((i % 7) - 3) * 2.2, 0.5, -14 - Math.floor(i / 7) * 3); scene.add(o); tmp.push(o); };
  let i = 0;
  const tipos = new Set(); NIV.forEach(N => { N.obst.forEach(t => tipos.add(t)); if (N.mov) tipos.add(N.mov); }); tipos.add('moto');
  tipos.forEach(t => { try { pon(crearObst(t), i++); } catch (e) {} });
  NIV.forEach((N, nv) => { if (N.plat) try { pon(plataforma(N.plat, 1, true), i++); } catch (e) {} for (let k = 0; k < 4; k++) try { pon(propNivel(nv, k % 2 ? 1 : -1)[0], i++); } catch (e) {} });
  Object.keys(POWERS).forEach(k => { try { pon(powerUp(k), i++); } catch (e) {} });
  [billete, tarjetaDato, puertasQuiz, lentesOro, marcaPeligro, sombraCaida, avioneta, helicoptero, patrullaLateral, carroDeportivo, motoFondo, lancha, ave, explosion, peces, tortuga, perroMoto, puenteLevadizo]
    .forEach(f => { try { const o = f(); pon(o, i++); if (o.userData.bola) { o.userData.bola.visible = true; o.userData.humo.visible = true; } } catch (e) {} });
  const vis = []; scene.traverse(o => { if (!o.visible) { vis.push(o); o.visible = true; } }); // también lo que empieza escondido
  const viejo = S.mundo;
  try { ['normal', 'agua', 'superficie'].forEach(m => { modoMundo(m); renderer.compile(scene, camera); renderer.render(scene, camera); }); } catch (e) {}
  vis.forEach(o => o.visible = false); modoMundo(viejo || 'normal'); mochila.visible = false;
  [ACC.iman, ACC.imanH, ACC.x2, ACC.chaleco, ...ACC.tenis].forEach(o => { if (o) o.visible = false; });
  tmp.forEach(liberar);
}

// ---------------- arranque ----------------
function start(d) {
  try { arrancar(d); } catch (e) { console.error(e); if (!document.body.classList.contains('listo')) { window.__cargaMsg?.('Algo falló al cargar el juego.'); return; } }
}
function arrancar(d) {
  try { cargar(d); } catch (e) { console.error(e); } precargarFotos(); TOP.iniciar({ save: () => save, guardar, fmt, alPagar: pintarMenu, sonido: () => sfx('ding', 0.5) }); if (TOP.necesitaNombre()) TOP.pedirNombre(); ponerSkin(save.skin); S.verSkin = save.skin; modoMundo('normal'); pintarMenu();
  window.claude?.hot?.snapshot?.(() => ({ ...save }));
  try { calentar(); } catch (e) {}
  ponerProps(-170); requestAnimationFrame(frame);
  pantallaEntrar();
}
// Daniel (24 dic): que la música y Croco suenen desde que entras. El iPhone (y casi todos los navegadores) NO dejan
// sonar nada hasta que tocas la pantalla, así que al terminar de cargar sale "¡TOCA PA' ENTRAR!": ese toque prende
// el sonido y al quitarse la pantalla ya suena la música y Croco explica el juego. Si el navegador sí deja, entra directo.
function pedirToque() {
  const c = $('carga'), bt = $('bEntrar'); if (!c || c.classList.contains('entrar')) return;
  bt.textContent = '¡TOCA PA\' SEGUIR!'; document.body.classList.remove('listo'); c.classList.add('entrar');
  const ok = e => { e.stopPropagation(); bt.removeEventListener('click', ok); revivirAudio(); if (S.modo === 'menu') musicaMenu(); c.classList.remove('entrar'); document.body.classList.add('listo'); };
  bt.addEventListener('click', ok);
}
function pantallaEntrar() {
  const c = $('carga'); let ya = false;
  const entrar = () => { if (ya) return; ya = true; audioInit(); revivirAudio(); if (S.modo === 'menu') { musicaMenu(); if (!explicoMenu) explicarMenu(350); } c.classList.remove('entrar'); document.body.classList.add('listo'); };
  try { audioInit(); } catch (e) {}
  if (AU.ctx && AU.ctx.state === 'running') { entrar(); return; }
  c.classList.add('entrar'); $('bEntrar').addEventListener('click', e => { e.stopPropagation(); entrar(); });
}
// la letra se espera máximo 2.5 s (antes se esperaba para siempre y en red lenta se quedaba en DATAZO)
{ let ya = false; const go = () => { if (ya) return; ya = true; window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {}); };
  Promise.race([document.fonts?.load?.('80px Pricedown') ?? Promise.resolve(), new Promise(r => setTimeout(r, 2500))]).then(go, go); }
// ---------------- MODO DEVELOPER (Daniel, 24 dic) ----------------
// Se abre tocando 5 veces el logo del menú. Por ahora sirve para probar los jefes.
// Lo que juegas en modo developer no cuenta: ni récord, ni billetes, ni TOP.
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
#bDev{position:fixed;top:calc(env(safe-area-inset-top) + 10px);left:10px;z-index:30;font:16px Anton,Impact;letter-spacing:.06em;background:#111;color:#7df9c4;border:2px solid #7df9c4;border-radius:10px;padding:6px 12px}
#devP{position:fixed;inset:0;z-index:60;background:rgba(10,4,20,.82);display:grid;place-items:center;padding:20px}
#devP .caja{background:#1b0d2e;border:3px solid #7df9c4;border-radius:20px;padding:18px;width:min(360px,100%);display:grid;gap:10px;color:#fff;font-family:system-ui,sans-serif}
#devP h2{margin:0;font:30px Anton,Impact;color:#7df9c4;letter-spacing:.05em;text-align:center}
#devP p{margin:0;font-size:13px;opacity:.8;text-align:center}
#devP .jf{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#devP .jf button{font:20px Anton,Impact;letter-spacing:.03em;border-radius:14px;min-height:64px;color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.4)}
#devP label{display:flex;gap:10px;align-items:center;font-size:16px;justify-content:center}
#devP label input{width:22px;height:22px}
#devP .cerrar{display:block;width:100%;background:#fff;color:#2A0A4A;font:20px Anton,Impact;letter-spacing:.05em;border-radius:12px;min-height:50px}
#devP .apagar{background:none;color:#ff8ab8;font-size:13px;text-decoration:underline}
#devTag{position:fixed;bottom:calc(env(safe-area-inset-bottom) + 8px);left:10px;z-index:25;font:13px Anton,Impact;letter-spacing:.1em;color:#7df9c4;background:rgba(0,0,0,.55);padding:3px 10px;border-radius:8px;pointer-events:none}
</style>`);
  document.body.insertAdjacentHTML('beforeend', `<button id="bDev" class="oculto">DEV</button><div id="devTag" class="oculto">MODO DEVELOPER</div>
<div id="devP" class="oculto"><div class="caja"><h2>MODO DEVELOPER</h2><p>Prueba un jefe. Aquí no cuenta para el récord, los billetes ni el TOP.</p>
<div class="jf"><button data-j="cangrejo" style="background:#e4572e">ESPÉCIMEN 36</button><button data-j="bigfoot" style="background:#5b7a2a">SKUNK APE</button><button data-j="ovni" style="background:#2fb36b">OVNI</button><button data-j="pulpo" style="background:#b0479a">KRAKEN</button></div>
<label><input type="checkbox" id="devInf"> Vidas infinitas</label>
<button class="cerrar" id="devCerrar">CERRAR</button><button class="apagar" id="devApagar">Quitar el botón DEV</button></div></div>`);
  const bDev = $('bDev'), P = $('devP'), tag = $('devTag');
  const pinta = () => { bDev.classList.toggle('oculto', !(save.dev && S.modo === 'menu')); tag.classList.toggle('oculto', !(S.dev && S.modo === 'juego')); };
  setInterval(pinta, 400);
  let toques = [], logo = document.querySelector('#menu .logo');
  if (logo) logo.addEventListener('click', () => { const t = performance.now(); toques = toques.filter(x => t - x < 2500); toques.push(t); if (toques.length >= 5) { toques = []; save.dev = true; guardar(); pinta(); P.classList.remove('oculto'); sfx('shimmer', 0.8); } });
  bDev.onclick = () => { audioInit(); $('devInf').checked = !!save.devInf; P.classList.remove('oculto'); };
  $('devCerrar').onclick = () => P.classList.add('oculto');
  $('devApagar').onclick = () => { save.dev = false; guardar(); P.classList.add('oculto'); pinta(); };
  $('devInf').onchange = e => { save.devInf = e.target.checked; guardar(); };
  P.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
    const id = b.dataset.j; P.classList.add('oculto'); audioInit(); nuevaPartida(); if (S.modo !== 'juego') return;
    S.dev = true; const run = S.partidaId;
    setTimeout(() => { terminarIntro(true); const r = S.partidaId; S.finJefe = S.dist;
      if (id === 'pulpo') { entrarAgua(); setTimeout(() => { if (S.modo === 'juego' && S.partidaId === r && !S.jefe) empezarJefe('pulpo'); }, 2200); }
      else setTimeout(() => { if (S.modo === 'juego' && S.partidaId === r && !S.jefe) { S.jefeIdx = ORDEN_JEFES.indexOf(id); empezarJefe(id); } }, 1200);
      void run; }, 60);
  });
})();
window.__croco = { explotar: (x, z) => explotar(x, z, true), tentazo: () => S.jefe && empezarTentazo(S.jefe), tirarTinta: () => S.jefe && tirarTinta(S.jefe), tinta, AU, empezarJefe, scene_: () => scene, camera, modoMundo, reiniciarSpawns, activarPower, NIV, finPartida, terminarIntro, empezarOvni, mover, brincar, agachar, bloqueos, renderer, S, save: () => save, plataforma, crearObst, CARRILES, billete, powerUp, limpiarObjs, poner: (o, x, z, y = 0) => { o.position.set(x, y, z); scene.add(o); S.objs.push(o); return o; }, paso, render: () => renderer.render(scene, camera), empezarQuiz, activarPower, imprevisto, vidaFondo, ponerPuente, empezarSubida, abrirTienda, NIV, celebrarCompleto, scene, camera,
  ponerSkin: (id) => { ponerSkin(id); S.verSkin = id; }, tocarDato: () => { const o = tarjetaDato(); o.position.set(S.x, 1.4, 0); scene.add(o); tocarDato(o); } };
