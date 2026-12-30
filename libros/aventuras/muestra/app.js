/* Aventuras Científicas MIELSY® · Libro digital interactivo · Editorial MIELSY */
{
const L = window.LIBRO, X = window.EXTRAS, G = window.GUIA, CFG = window.AVENTURAS_CFG || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PUBLICAS = [1, 2, 3, 4, 16, 19, 33];
const img = (n, m) => { const b = 'img/' + (n === 1 ? 'portada' : n === 33 ? 'contraportada' : 'il' + String(n).padStart(2, '0'));
  return CFG.protegido && !PUBLICAS.includes(n) ? b + '_m.webp" data-full="' + n + '" data-m="' + (m ? 1 : 0) : b + (m ? '_m' : '') + '.webp'; };
const app = $('#app');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hoy = () => new Date().toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
const bloqueada = n => !!CFG.muestra && n > 1;

/* ---------- iconos ---------- */
const P = {
  corazon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M5 12h3l2-3 2 5 2-2h5"/>',
  aire: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
  hoja: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>',
  gota: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  onda: '<path d="M3 12h1M7 8v8M11 4v16M15 7v10M19 10v4"/>',
  espejo: '<ellipse cx="12" cy="10" rx="6" ry="7.5"/><path d="M12 17.5V22M8 22h8M9.5 7.5l2-2M9.5 10.5l4-4"/>',
  ojo: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  fenix: '<path d="M12 21c-1-3-1-6 0-9 1 3 1 6 0 9z"/><path d="M12 12C9 9 5 9 3 5c4 0 7 1 9 4 2-3 5-4 9-4-2 4-6 4-9 7z"/><circle cx="12" cy="7" r="1.6"/>',
  bocina: '<path d="M4 10v4h4l5 4V6L8 10H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mudo: '<path d="M4 10v4h4l5 4V6L8 10H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  libro: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>',
  juego: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13h.01"/>',
  familia: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2 20c0-3.5 2.7-6 6-6s6 2.5 6 6M13 20c0-2.6 1.8-4.5 4-4.5s4 1.9 4 4.5"/>',
  docente: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
  pasaporte: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
  lupa: '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
  matraz: '<path d="M9 3h6M10 3v6L4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-10V3"/><path d="M7 15h10"/>',
  llave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  ventana: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>',
  pluma: '<path d="M20 4c-8 0-14 6-14 14l-2 2M6 18c4 0 10-2 12-8"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  imprimir: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
  izq: '<path d="M15 5l-7 7 7 7"/>', der: '<path d="M9 5l7 7-7 7"/>',
  estrella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  pregunta: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ''}</svg>`;

/* ---------- estado por investigador ---------- */
const KEY = 'aventurasMIELSY.v1';
let S = null;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!S || !Array.isArray(S.parts)) S = { parts: [], cur: null, sonido: true, data: {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (typeof CFG.guardar === 'function') { try { CFG.guardar(S); } catch (e) {} }
  if (window.AV) { try { AV.alGuardar(); const p = persona(); if (CFG.estudiante && p.clase === CFG.estudiante.clase) AV.avance(avanceDe(p)); } catch (e) {} } };
const persona = () => S.parts.find(p => p.id === S.cur) || { id: 'invitado', nombre: 'Invitado', rol: 'nino', color: '#7768A8' };
const D = () => { const id = persona().id; return S.data[id] || (S.data[id] = { leidas: {}, sellos: {}, quiz: {}, notas: {}, juegos: {}, gratitud: [], bienestar: [], pulso: [] }); };
const COLORES = ['#D9534F', '#3E8FC9', '#3A8F57', '#7E6BB8', '#C9A23F', '#B5579A', '#2FA3A0'];
const ROL = { nino: 'Niño o niña', familia: 'Familia', docente: 'Docente' };
const PLAN = CFG.muestra ? 'docente' : CFG.plan === 'familia' ? 'familia' : 'docente';
const bandaMuestra = () => CFG.muestra ? `<div class="ficha" style="border:2px solid var(--dorado);flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px"><p style="max-width:60ch"><b>Muestra gratuita.</b> Aquí ve completa la Aventura 1, tal como la recibirá. El libro completo trae las 10 aventuras con todo este material.</p><a class="btn oro" href="${esc(CFG.tienda || 'https://mielsy.org')}">Obtener el libro completo</a></div>` : '';
const candadoGuia = c => `<div class="gcard" style="border-top:6px solid ${X[c.n - 1].c};opacity:.75"><div class="kick">Aventura ${c.n}</div><h4>${esc(c.t)}</h4><p class="note">${ic('candado').replace('<svg', '<svg style="width:18px;height:18px;vertical-align:-3px"')} Incluida en el libro completo.</p></div>`;
const esAdulto = () => persona().rol === 'familia' || persona().rol === 'docente';
const veDocente = () => persona().rol === 'docente' && PLAN === 'docente';
const hashPin = v => { let x = 5381; for (const c of 'MIELSY·' + v) x = (Math.imul(x, 33) ^ c.charCodeAt(0)) >>> 0; return x.toString(36); };
const MIN_ADULTO = 30;

/* ---------- utilidades de interfaz ---------- */
let tT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3200); }
const TIMERS = new Set();
const later = (f, ms) => { const id = setTimeout(() => { TIMERS.delete(id); f(); }, ms); TIMERS.add(id); return id; };
const limpiarTimers = () => { TIMERS.forEach(clearTimeout); TIMERS.clear(); };
let AC;
function sfx(t) {
  if (!S.sonido) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notas = { ok: [660, 880], no: [240, 190], win: [523, 659, 784, 1046], tap: [520] }[t] || [440];
    notas.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + i * .11;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.07, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .3);
      o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + .32); });
  } catch (e) {}
}
function confeti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confeti'; document.body.append(c);
  const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
  const cols = ['#C8A96E', '#F2D99B', '#1A3A5C', '#7768A8', '#2D6A4F', '#D9534F', '#3E8FC9'];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * 200, y: H * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4, r: Math.random() * 6 + 4, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, s: Math.random() > .5 }));
  let f = 0;
  (function paso() { x.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .38; p.x += p.vx; p.y += p.vy; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c;
      if (p.s) x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { x.beginPath(); x.arc(0, 0, p.r / 2.4, 0, 7); x.fill(); } x.restore(); });
    if (++f < 150) requestAnimationFrame(paso); else c.remove(); })();
}
function ganar(k, msg) { const d = D(), nuevo = !d.juegos[k]; d.juegos[k] = hoy(); save(); confeti(); sfx('win'); if (nuevo) toast(msg || '¡Juego completado! Ya está en tu pasaporte.'); }

/* ---------- narración en voz alta ---------- */
let voz = { on: false, i: 0, list: [], btn: null, lab: '' };
function vozES() {
  const vs = (speechSynthesis.getVoices() || []).filter(v => /^es/i.test(v.lang));
  const pref = ['Paulina', 'Mónica', 'Monica', 'Google español de Estados Unidos', 'Google español', 'Helena', 'Sabina', 'Dalia', 'Elvira'];
  for (const p of pref) { const v = vs.find(v => v.name.includes(p)); if (v) return v; }
  return vs.find(v => /es-(MX|US|419)/i.test(v.lang)) || vs[0] || null;
}
function hablar(list, btn) {
  if (!('speechSynthesis' in window)) { toast('Este navegador no tiene lectura en voz alta.'); return; }
  if (voz.on) { pararVoz(); return; }
  let i0 = list.findIndex(el => el.getBoundingClientRect().top > 120);
  if (i0 < 0 || list.length < 3) i0 = 0;
  voz = { on: true, i: i0, list, btn, lab: btn.innerHTML };
  btn.innerHTML = ic('stop') + 'Detener';
  siguienteVoz();
}
function siguienteVoz() {
  if (!voz.on) return;
  if (voz.i >= voz.list.length) { pararVoz(); return; }
  const el = voz.list[voz.i];
  $$('.lee').forEach(x => x.classList.remove('lee')); el.classList.add('lee');
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  const u = new SpeechSynthesisUtterance(el.textContent.replace(/—/g, ' ').replace(/→/g, ', ').replace(/≠/g, ' no es igual a '));
  const v = vozES(); u.lang = v ? v.lang : 'es-MX'; if (v) u.voice = v; u.rate = .93;
  u.onend = () => { if (voz.on) { voz.i++; siguienteVoz(); } };
  u.onerror = () => { if (voz.on) { voz.i++; siguienteVoz(); } };
  speechSynthesis.speak(u);
}
function pararVoz() {
  const b = voz.btn, lab = voz.lab; voz.on = false;
  try { speechSynthesis.cancel(); } catch (e) {}
  $$('.lee').forEach(x => x.classList.remove('lee'));
  if (b && lab) b.innerHTML = lab;
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};

/* ---------- piezas comunes ---------- */
const pct = n => Math.round(n * 100);
function puertaHTML(c) {
  const x = X[c.n - 1], d = D(), lock = bloqueada(c.n);
  return `<a class="puerta" href="#aventura-${c.n}" style="--cc:${x.c}">
    <div class="im"><img src="${img(c.imgs[0], 1)}" alt="" loading="lazy"><span class="num" style="background:${x.c}">${c.n}</span>${lock ? `<div class="candado">${ic('candado').replace('<svg', '<svg style="width:28px;height:28px"')}&nbsp;En el libro completo</div>` : ''}</div>
    <div class="tx"><h3>${esc(c.t)}</h3><p class="note">${esc(c.pregunta)}</p>
    <div class="est"><span class="sello-mini ${d.sellos[c.n] ? 'on' : ''}">${d.sellos[c.n] ? ic(x.ic) : ''}</span>${d.sellos[c.n] ? 'Sello obtenido' : d.leidas[c.n] ? 'Leída · falta la misión' : 'Por descubrir'}</div></div></a>`;
}
function siguienteN() { const d = D(); for (const c of L.caps) if (!d.sellos[c.n] && !bloqueada(c.n)) return c.n; return 1; }
function quienHTML() {
  const ps = S.parts;
  return `<div class="row">${ps.map(p => `<button class="btn sm ${p.id === S.cur ? 'oro' : 'ghost'}" data-p="${p.id}"><i class="av" style="background:${p.color};width:26px;height:26px;font-size:13px">${esc(p.nombre[0] || '?')}</i>${esc(p.nombre)}</button>`).join('')}
    <button class="btn sm ghost" data-p="+">+ Agregar investigador</button>${CFG.protegido ? '' : `<button class="btn sm" data-p="clase">${ic('docente')}Soy estudiante de una clase</button>`}</div>`;
}
function activarQuien(root) { $$('[data-p]', root).forEach(b => b.onclick = () => { if (b.dataset.p === '+') abrirP(); else if (b.dataset.p === 'clase') abrirClase(false); else { S.cur = b.dataset.p; save(); pintarQuien(); route(); } }); }
function compra() {
  return `<div class="ficha" style="text-align:center;align-items:center;border:2px solid var(--dorado)"><h3>Esta aventura está en el libro completo</h3>
  <p class="lead" style="text-align:center">Las 10 aventuras ilustradas, 10 juegos, la narración en voz alta, el pasaporte de investigador y las guías para la familia y el docente.</p>
  <a class="btn oro" href="${esc(CFG.tienda || 'https://mielsy.org')}">Obtener el libro completo</a></div>`;
}


/* ---------- diplomas: uno por cada misión cumplida, y diplomas de la clase para el docente ---------- */
const ESPECIALIDAD = ['Emociones', 'Respiración', 'Plantas', 'Lágrimas y cristales', 'Luz y gratitud', 'Calma', 'Silencio y sonido', 'Empatía', 'Sentidos', 'Bienestar'];
function misDiplomasHTML(d) {
  const ok = L.caps.filter(c => d.sellos[c.n]);
  return `<div class="ficha no-print" style="margin-top:22px"><div class="row" style="justify-content:space-between"><div><div class="kick">Mis diplomas</div><h3>${ok.length ? 'Un diploma por cada misión cumplida' : 'Gana tu primer diploma'}</h3></div><span class="note">${ok.length} de 10</span></div>
    ${ok.length ? `<div class="dip-lista">${ok.map(c => `<button class="dip-btn" type="button" data-dip="${c.n}" style="--cc:${X[c.n - 1].c}"><span>${ic(X[c.n - 1].ic)}</span><b>${esc(ESPECIALIDAD[c.n - 1])}</b><small>Aventura ${c.n}</small></button>`).join('')}</div>`
      : '<p class="note">Cumple la misión de una aventura (2 de 3 respuestas correctas) y aquí aparecerá tu diploma para imprimir.</p>'}
    <div id="dipBox"></div></div>`;
}
function diplomaHTML(nombre, n, fecha, ilu) {
  const c = L.caps[n - 1], x = X[n - 1];
  return `<div class="cert dip"><div class="cert-in">
    <img class="cert-ilu" src="${ilu || img(c.imgs[0])}" alt="">
    <div class="cert-tx">
      <img src="img/logo.png" alt="" class="cert-logo">
      <div class="cert-kick">Instituto MIELSY · Laboratorio MIELSY</div>
      <h3>Diploma de Misión Cumplida</h3>
      <p>Se otorga con alegría a</p>
      <div class="nom">${esc(nombre)}</div>
      <p class="cert-por">por cumplir la misión de la <b>Aventura ${n}</b>, <i>${esc(c.t)}</i>, observando con atención y preguntando con curiosidad.</p>
      <div class="dip-esp" style="--cc:${x.c}"><span>${ic(x.ic)}</span>Especialidad: <b>${esc(ESPECIALIDAD[n - 1])}</b></div>
      <div class="firmas"><div><span class="firma">Alma</span><small>Profesora Alma<br>Directora del Laboratorio MIELSY</small></div><div><span class="firma">${esc(fecha || hoy())}</span><small>Fecha</small></div><div><span class="firma">Instituto MIELSY®</span><small>Ciencia, conciencia, bienestar</small></div></div>
    </div></div></div>`;
}
function verDiploma(n) {
  const box = $('#dipBox'), d = D();
  box.innerHTML = `<div id="dipImp">${diplomaHTML(persona().nombre, n, d.sellos[n])}</div><div class="row no-print" style="justify-content:center;margin-top:14px"><button class="btn" type="button" id="dipPrint">${ic('imprimir')}Imprimir o guardar en PDF</button></div>`;
  $('#dipPrint').onclick = () => { document.body.classList.add('solo-dip'); imprimir(); setTimeout(() => document.body.classList.remove('solo-dip'), 1500); };
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function certClaseHTML(nombre, av, f, ilu) {
  const s = (av && av.s) || {}, n = Object.keys(s).length, fin = n >= 10;
  return `<div class="cert lote-c"><div class="cert-in">
    <img class="cert-ilu" src="${ilu}" alt="">
    <div class="cert-tx">
      <img src="img/logo.png" alt="" class="cert-logo">
      <div class="cert-kick">Instituto MIELSY${f.colegio ? ' · ' + esc(f.colegio) : ''}</div>
      <h3>${fin ? 'Certificado de Investigación Científica' : 'Diploma de Investigador del Laboratorio MIELSY'}</h3>
      <p>Se otorga con orgullo a</p>
      <div class="nom">${esc(nombre)}</div>
      <p class="cert-por">${fin ? 'por completar las diez misiones de <i>Aventuras Científicas MIELSY</i>, observando antes de concluir, preguntando con curiosidad y cuidando su bienestar y el de los demás.'
        : `por su participación en <i>Aventuras Científicas MIELSY</i>, con <b>${n} ${n === 1 ? 'misión cumplida' : 'misiones cumplidas'}</b> en el Laboratorio MIELSY.`}</p>
      <div class="cert-sellos">${L.caps.map(c => `<span style="--cc:${X[c.n - 1].c};${s[c.n] ? '' : 'opacity:.18'}" title="${esc(c.t)}">${ic(X[c.n - 1].ic)}</span>`).join('')}</div>
      <p class="cert-lema">Observa. Siente. Pregunta. Cuida. Comparte. Vuelve a intentar.</p>
      <div class="firmas"><div><span class="firma">${esc(f.docente || '')}&nbsp;</span><small>${f.docente ? 'Docente' : 'Firma del docente'}</small></div><div><span class="firma">${hoy()}</span><small>Fecha</small></div><div><span class="firma">Instituto MIELSY®</span><small>Ciencia, conciencia, bienestar</small></div></div>
    </div></div></div>`;
}
function diplomasClase(a) {
  const f = S.firmaAula || (S.firmaAula = { colegio: '', docente: '' });
  const al = Object.values(a.alumnos).filter(x => x.av).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
  const fin = al.filter(x => Object.keys(x.av.s || {}).length >= 10);
  $('#auRes').innerHTML = `<div class="ficha" style="box-shadow:none;margin-top:10px"><h3>Diplomas de la clase «${esc(a.nombre)}»</h3>
    <label class="dp-f">Nombre del colegio<input type="text" id="dpCol" maxlength="70" value="${esc(f.colegio)}" placeholder="Colegio…"></label>
    <label class="dp-f">Su nombre, tal como debe firmar<input type="text" id="dpDoc" maxlength="60" value="${esc(f.docente)}" placeholder="Prof. …"></label>
    <div class="dp-op"><label><input type="radio" name="dpT" value="fin" checked><span><b>Certificado final</b> para quienes completaron las 10 misiones (${fin.length})</span></label>
      <label><input type="radio" name="dpT" value="todos"><span><b>Para todos los que tienen avance</b> (${al.length}): el certificado final para quien terminó y un diploma de participación, con sus sellos, para los demás</span></label></div>
    <div class="row"><button class="btn oro" type="button" id="dpOk">${ic('imprimir')}Preparar e imprimir</button></div><p class="note">Se imprime un diploma por página. Firme en la línea si lo imprime en papel.</p></div>`;
  $('#dpOk').onclick = async () => {
    f.colegio = $('#dpCol').value.trim(); f.docente = $('#dpDoc').value.trim(); save();
    const lista = document.querySelector('input[name=dpT]:checked').value === 'fin' ? fin : al;
    if (!lista.length) { toast('Todavía no hay estudiantes para esa opción.'); return; }
    let ilu = 'img/portada.webp'; try { if (window.AV && CFG.protegido) ilu = await AV.imagen(32); else ilu = img(32); } catch (e) {}
    let lote = $('#lote'); if (!lote) { lote = document.createElement('div'); lote.id = 'lote'; document.body.append(lote); }
    lote.innerHTML = lista.map(x => certClaseHTML(x.nombre, x.av, f, ilu)).join('');
    document.body.classList.add('solo-lote'); setTimeout(() => { imprimir(); setTimeout(() => document.body.classList.remove('solo-lote'), 1500); }, 300);
  };
}

/* ---------- vistas ---------- */
function vInicio() {
  const n = siguienteN(), d = D(), empezado = Object.keys(d.leidas).length > 0;
  const orbes = X.map((x, i) => `<i class="orbe" style="background:radial-gradient(circle at 35% 30%,#fff 0,${x.c} 45%,transparent 72%);width:${40 + (i * 13) % 50}px;height:${40 + (i * 13) % 50}px;left:${i % 2 ? 88 + (i * 7) % 9 : 1 + (i * 5) % 7}%;top:${(i * 53 + 8) % 88}%;animation-delay:-${i * .9}s"></i>`).join('');
  app.innerHTML = `
  <section class="hero">${orbes}<div class="wrap">
    <div class="libro3d"><img src="${img(1)}" alt="Portada de Aventuras Científicas MIELSY"></div>
    <div>
      <div class="kick" style="color:#E6C987">Editorial MIELSY · Ciencia, conciencia, bienestar</div>
      <h1>Aventuras Científicas MIELSY</h1>
      <p class="sub">Historias mágicas para descubrir el bienestar y la ciencia del sentir</p>
      <p class="d">${esc(L.intro[0])}</p>
      <div class="chips"><span class="chip">10 aventuras ilustradas</span><span class="chip">9 a 12 años</span><span class="chip">10 juegos</span><span class="chip">Narración en voz alta</span><span class="chip">Guías para la familia y el docente</span></div>
      <div class="row"><a class="btn oro" href="#aventura-${n}">${ic('libro')}${empezado ? 'Continuar en la aventura ' + n : 'Abrir la primera aventura'}</a><a class="btn ghost" href="#juegos">${ic('juego')}Ir a los juegos</a></div>
    </div></div></section>
  <section class="band"><div class="wrap">
    <div class="kick">Hola, ${esc(persona().nombre)}</div><h2>¿Quién investiga hoy?</h2>
    <p class="lead" style="margin:8px 0 16px">Cada lector tiene su propio pasaporte, su libreta y sus juegos. Pueden usarlo varios niños, la familia o una clase completa.</p>
    <div id="quienes">${quienHTML()}</div>
  </div></section>
  <section class="band" style="padding-top:0"><div class="wrap">
    <div class="kick">El mapa del laboratorio</div><h2>Diez puertas, diez preguntas</h2>
    <p class="lead" style="margin-top:8px">${esc(L.intro[1])}</p>
    <div class="mapa">${L.caps.map(puertaHTML).join('')}</div>
  </div></section>
  <section class="band" style="background:var(--paper2)"><div class="wrap pers">
    <figure><img src="${img(3)}" alt="Amira, Tomás, Leo y la profesora Alma en el Laboratorio MIELSY" loading="lazy"></figure>
    <div><div class="kick">Los protagonistas</div><h2>El equipo del Laboratorio MIELSY</h2>
      <ul>
        <li><i class="av" style="background:#7E6BB8">A</i><div><b>Amira</b>Quiere saber por qué el corazón se acelera cuando alguien tiene miedo. Observa con precisión y no acepta una respuesta fácil.</div></li>
        <li><i class="av" style="background:#3E8FC9">T</i><div><b>Tomás</b>Se pregunta por qué algunas personas lloran cuando están felices. Es sincero, algo escéptico y muy divertido.</div></li>
        <li><i class="av" style="background:#3A8F57">L</i><div><b>Leo</b>Lleva una libreta con su colección de preguntas imposibles. Sus notas aparecen a lo largo del libro.</div></li>
        <li><i class="av" style="background:#C9A23F">A</i><div><b>La profesora Alma</b>Cabello plateado y bata azul. Para ella, toda buena pregunta tiene algo mejor que una respuesta: una investigación.</div></li>
      </ul></div></div></section>
  <section class="band"><div class="wrap">
    <div class="kick">Un libro, tres maneras de usarlo</div><h2>Para el niño, la familia y el docente</h2>
    <div class="trio">
      <div class="modo"><span class="ic" style="background:#3E8FC9">${ic('lupa')}</span><h3>Para el investigador</h3><p>Lee o escucha cada aventura, juega, cumple la misión de verificación y gana los 10 sellos de tu pasaporte.</p><a class="btn sm" href="#aventura-${n}">Empezar a investigar</a></div>
      ${esAdulto() ? `<div class="modo"><span class="ic" style="background:#3A8F57">${ic('familia')}</span><h3>Para la familia</h3><p>Preguntas para conversar, retos seguros para hacer en casa y notas de cuidado en cada aventura.</p><a class="btn sm" href="#familia">Ver la guía familiar</a></div>
      <div class="modo"><span class="ic" style="background:#C9A23F">${ic('docente')}</span><h3>Para el docente</h3><p>Diez planes de clase de 45 minutos, con objetivos, conceptos clave, materiales, evidencias y una rúbrica.</p>${veDocente() ? '<div class="row"><a class="btn sm" href="#docente">Ver la guía docente</a><a class="btn sm oro" href="#aula">Mi aula</a></div>' : PLAN === 'docente' ? '<span class="note">Entre con un perfil de docente para verla.</span>' : '<span class="note">Incluida en el Plan Docente.</span>'}</div>` : `<div class="modo"><span class="ic" style="background:#13233D">${ic('candado')}</span><h3>Zona para adultos</h3><p>La guía para la familia${PLAN === 'docente' ? ' y la guía para el docente están protegidas' : ' está protegida'} con un PIN, para que cada lector vea lo que le corresponde.</p><button class="btn sm ghost" type="button" id="zonaAd">Soy un adulto</button></div>`}
    </div>
  </div></section>`;
  activarQuien($('#quienes'));
  const za = $('#zonaAd'); if (za) za.onclick = abrirP;
}

function vAventuras() {
  const d = D();
  app.innerHTML = `<section class="band"><div class="wrap">
    <div class="kick">${Object.keys(d.sellos).length} de 10 sellos · ${esc(persona().nombre)}</div><h2>Las diez aventuras</h2>
    <p class="lead" style="margin-top:8px">Amira, Tomás y Leo atraviesan las puertas del Laboratorio MIELSY para investigar emociones, respiración, plantas, lágrimas, luz, sensores, sonido, empatía, sentidos y bienestar.</p>
    <div class="mapa">${L.caps.map(puertaHTML).join('')}</div></div></section>`;
}

function clasePar(p, i) {
  if (p.includes('\n')) { const l1 = p.split('\n')[0]; return l1 === l1.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(l1) ? 'pantalla' : 'nota'; }
  if (p === p.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{4}/.test(p)) return 'pantalla';
  if (p.startsWith('—')) return 'dia';
  return i === 0 ? 'inicial' : '';
}

function vAventura(n) {
  const c = L.caps[n - 1]; if (!c) { location.hash = 'aventuras'; return; }
  const x = X[n - 1], d = D(), lock = bloqueada(n);
  const palabras = c.story.filter(p => typeof p === 'string').join(' ').split(/\s+/).length;
  let primera = true;
  const cuerpo = (lock ? c.story.slice(0, 8) : c.story).map((p, i) => {
    if (typeof p !== 'string') { if (lock) return ''; if (primera) { primera = false; return ''; } return `<figure data-img="${p.img}"><img src="${img(p.img)}" alt="Ilustración de la aventura ${n}" loading="lazy" draggable="false"></figure>`; }
    const k = clasePar(p, i);
    return `<p class="${k}" data-v>${esc(p)}</p>`;
  }).join('');
  const reto = c.reto.match(/^([^.]+)\.\s*(.*)$/) || [0, 'Reto', c.reto];
  const prev = n > 1 ? `<a class="btn ghost" href="#aventura-${n - 1}">${ic('izq')}Aventura ${n - 1}</a>` : '<span></span>';
  const next = n < 10 ? `<a class="btn" href="#aventura-${n + 1}">Aventura ${n + 1}${ic('der')}</a>` : `<a class="btn oro" href="#pasaporte">${ic('pasaporte')}Ver mi pasaporte</a>`;
  app.innerHTML = `
  <section class="cap-hero" style="--cc:${x.c}"><img src="${img(c.imgs[0], lock)}" alt="" draggable="false"><div class="wrap">
    <span class="num">${n}</span><div class="kick" style="color:#F2D99B">Aventura ${n} de 10</div><h1>${esc(c.t)}</h1></div></section>
  <div class="barlec" style="--cc:${x.c}"><div class="wrap">
    <button class="btn sm" id="vozBtn" type="button">${ic('bocina')}Escuchar<span class="lg">&nbsp;la aventura</span></button>
    <button class="btn sm ghost" id="fzMenos" type="button" aria-label="Letra más pequeña">A−</button>
    <button class="btn sm ghost" id="fzMas" type="button" aria-label="Letra más grande">A+</button>
    <a class="btn sm ghost" href="#aventura-${n}" id="irCuaderno">${ic('matraz')}Cuaderno<span class="lg">&nbsp;del laboratorio</span></a>
    <span class="note lg">Unos ${Math.max(5, Math.round(palabras / 140))} minutos de lectura</span></div><i class="prog" id="prog"></i></div>
  <article class="lectura" id="lectura" style="--cc:${x.c}">${cuerpo}</article>
  ${lock ? `<div class="cuaderno">${compra()}</div>` : `
  <section class="cuaderno" id="cuaderno" style="--cc:${x.c}">
    <div class="ficha gran"><div class="kick" style="color:#C9D3E4">La gran pregunta</div><p>${esc(c.pregunta)}</p></div>
    <div class="ficha vent"><h3 style="color:#3E8FC9">${ic('ventana')}Ventana científica</h3><p data-v2>${esc(c.ventana)}</p>
      <div><button class="btn sm ghost" type="button" id="vozV">${ic('bocina')}Escuchar</button></div></div>
    <div class="ficha clave"><h3 style="color:var(--oro)">${ic('llave')}Clave MIELSY</h3><p>${esc(c.clave)}</p></div>
    <div class="ficha reto"><h3 style="color:var(--verde)">${ic('matraz')}Reto científico MIELSY: ${esc(reto[1])}</h3><p>${esc(reto[2])}</p>
      <div id="herr"></div>
      <label><b>Mi registro del reto</b><textarea data-nota="reto${n}" placeholder="Fecha, qué hice, qué observé…">${esc(d.notas['reto' + n] || '')}</textarea></label><span class="guardado" data-g="reto${n}"></span></div>
    <div class="ficha refl"><h3 style="color:var(--lav)">${ic('pluma')}Reflexión final</h3><p>${esc(c.reflexion)}</p>
      <label><b>Lo que pienso</b><textarea data-nota="refl${n}" placeholder="Escribe aquí tu respuesta…">${esc(d.notas['refl' + n] || '')}</textarea></label><span class="guardado" data-g="refl${n}"></span></div>
    <div class="placa"><small>Regla del Laboratorio MIELSY</small><p>${esc(c.regla)}</p></div>
    <div id="juegoBox"></div>
    <div class="ficha" id="mision"></div>
    ${esAdulto() ? `<details class="guia"><summary>Para conversar en familia</summary><div>${familiaHTML(n)}</div></details>` : ''}
    ${veDocente() ? `<details class="guia"><summary>Para el docente: plan de clase</summary><div>${docenteHTML(n)}</div></details>` : ''}
    <div class="pasos">${prev}${next}</div>
  </section>`}`;
  // controles de lectura
  const art = $('#lectura');
  let fz = +(sessionStorage.getItem('fz') || 1);
  const setFz = v => { fz = Math.min(1.5, Math.max(.85, v)); art.style.setProperty('--fz', fz); try { sessionStorage.setItem('fz', fz); } catch (e) {} };
  setFz(fz);
  $('#fzMenos').onclick = () => setFz(fz - .1); $('#fzMas').onclick = () => setFz(fz + .1);
  $('#vozBtn').onclick = e => hablar($$('[data-v]', art), e.currentTarget);
  $('#irCuaderno').onclick = e => { e.preventDefault(); const t = $('#cuaderno') || $('.cuaderno'); t && t.scrollIntoView({ behavior: 'smooth' }); };
  $$('figure', art).forEach(f => f.onclick = () => lightbox(+f.dataset.img));
  const prog = $('#prog');
  const onScroll = () => { const r = art.getBoundingClientRect(); const v = Math.min(1, Math.max(0, (innerHeight * .5 - r.top) / r.height)); prog.style.width = pct(v) + '%';
    if (v >= .98 && !lock && !D().leidas[n]) { D().leidas[n] = hoy(); save(); toast('Aventura leída. Ahora completa la misión de verificación.'); } };
  window.onscroll = onScroll;
  if (lock) return;
  $('#vozV').onclick = e => hablar([$('[data-v2]')], e.currentTarget);
  notasAuto(app);
  if (n === 1) herramientaPulso($('#herr'));
  montarJuego($('#juegoBox'), n);
  mision($('#mision'), n);
}

function notasAuto(root) {
  $$('textarea[data-nota]', root).forEach(t => { let k; t.oninput = () => { clearTimeout(k); k = setTimeout(() => { D().notas[t.dataset.nota] = t.value; save(); const g = $(`[data-g="${t.dataset.nota}"]`); if (g) { g.textContent = 'Guardado en tu libreta ✓'; setTimeout(() => g.textContent = '', 2000); } }, 500); }; });
}
function lightbox(n) {
  const o = document.createElement('div'); o.className = 'lb protegido'; o.innerHTML = `<img src="${img(n)}" alt="" draggable="false">`;
  o.onclick = () => o.remove(); document.body.append(o);
  const k = e => { if (e.key === 'Escape') { o.remove(); removeEventListener('keydown', k); } }; addEventListener('keydown', k);
}

function familiaHTML(n) {
  const f = X[n - 1].familia;
  return `<b>Preguntas para conversar</b><ul class="lim">${f.preguntas.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
  <p><b>Para hacer juntos:</b> ${esc(f.juntos)}</p><p class="note"><b>Cuidado:</b> ${esc(f.cuidado)}</p>`;
}
function docenteHTML(n) {
  const t = X[n - 1].docente;
  return `<p><b>Objetivo:</b> ${esc(t.objetivo)}</p>
  <div><b>Conceptos clave de la clase</b> <span class="note">· vocabulario científico para presentar y trabajar en esta sesión. Toque cada uno para ver su definición.</span></div>
  <div class="fichas">${t.conceptos.map(k => `<button class="gl" type="button" data-gl="${esc(k)}" aria-expanded="false">${esc(k)}</button>`).join('')}</div><div class="gldef" hidden></div>
  <div class="plan"><div><b>Inicio</b>${esc(t.inicio)}</div><div><b>Desarrollo</b>${esc(t.desarrollo)}</div><div><b>Cierre</b>${esc(t.cierre)}</div></div>
  <p><b>Materiales:</b> ${esc(t.materiales)}</p><p><b>Evidencia de aprendizaje:</b> ${esc(t.evidencia)}</p>`;
}

/* ---------- misión de verificación (sello) ---------- */
function mision(box, n) {
  const q = X[n - 1].quiz, x = X[n - 1]; let r = q.map(() => null);
  const pinta = () => {
    const listo = r.every(v => v !== null), pts = r.filter((v, i) => v === q[i].k).length, d = D();
    box.innerHTML = `<h3 style="color:${x.c}">${ic('pasaporte')}Misión de verificación</h3>
    <p class="note">Responde 3 preguntas. Con 2 aciertos ganas el sello de esta aventura para tu pasaporte.${d.sellos[n] ? ' Ya tienes este sello (' + esc(d.sellos[n]) + ').' : ''}</p>
    ${q.map((p, i) => `<div style="display:grid;gap:8px;margin-top:8px"><b>${i + 1}. ${esc(p.q)}</b><div class="opc">${p.o.map((o, k) => `<button class="op ${r[i] === null ? '' : k === p.k ? 'si' : r[i] === k ? 'no' : ''}" data-i="${i}" data-k="${k}" type="button">${esc(o)}</button>`).join('')}</div>
      ${r[i] !== null ? `<div class="fb ${r[i] === p.k ? 'si' : 'no'}">${r[i] === p.k ? '¡Correcto!' : 'Casi.'}<span>${esc(p.p)}</span></div>` : ''}</div>`).join('')}
    ${listo ? `<div class="gana" style="--cc:${x.c}"><b>${pts} de 3</b>${pts >= 2 ? 'Misión cumplida. ¡Sello estampado en tu pasaporte!' : 'Necesitas 2 aciertos. Vuelve a leer la ventana científica e inténtalo otra vez.'}</div>
      <div class="row"><button class="btn sm ghost" id="reMision" type="button">Repetir la misión</button>${pts >= 2 ? '<a class="btn sm oro" href="#pasaporte">Ver mi pasaporte</a>' : ''}</div>` : ''}`;
    $$('.op', box).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (r[i] !== null) return; r[i] = +b.dataset.k; sfx(r[i] === q[i].k ? 'ok' : 'no');
      if (r.every(v => v !== null)) { const p2 = r.filter((v, j) => v === q[j].k).length; if (p2 >= 2) { const nuevo = !D().sellos[n]; D().sellos[n] = D().sellos[n] || hoy(); D().quiz[n] = Math.max(p2, D().quiz[n] || 0); save(); confeti(); sfx('win'); if (nuevo) toast(persona().clase ? `¡Sello y diploma de la aventura ${n}! Tu avance le llega a tu docente.` : `¡Sello de la aventura ${n}! Tu diploma de «${ESPECIALIDAD[n - 1]}» ya está en tu pasaporte.`); } }
      pinta(); });
    const re = $('#reMision', box); if (re) re.onclick = () => { r = q.map(() => null); pinta(); };
  };
  pinta();
}

/* ---------- herramienta del reto 1: medir el pulso ---------- */
function herramientaPulso(box) {
  let cuenta = 0, fin = 0, tick;
  const pinta = () => {
    const ms = D().pulso;
    box.innerHTML = `<div class="ficha" style="background:var(--paper2);box-shadow:none;align-items:stretch">
      <b>Herramienta: el contador del pulso</b>
      <p class="note">Busca tu pulso en la muñeca o en el cuello. Pulsa «Empezar» y toca el botón rojo con cada latido durante 30 segundos.</p>
      <div class="row" style="justify-content:center;gap:24px"><button class="tap" id="tap" type="button" disabled>Latido</button><div><div class="cronom" id="crono">30,0 s</div><div class="note" style="text-align:center"><span id="cta">0</span> latidos</div></div></div>
      <div class="row" style="justify-content:center"><select id="sit" aria-label="Situación"><option>En reposo</option><option>Después de actividad suave</option><option>Recordando algo emocionante</option><option>Otra situación</option></select><button class="btn sm" id="go" type="button">Empezar 30 segundos</button></div>
      <div id="res"></div>
      ${ms.length ? `<table class="tab"><thead><tr><th>Fecha</th><th>Situación</th><th>Latidos por minuto</th></tr></thead><tbody>${ms.map(m => `<tr><td>${esc(m.f)}</td><td>${esc(m.s)}</td><td class="n">${m.ppm}</td></tr>`).join('')}</tbody></table>` : ''}
    </div>`;
    $('#go', box).onclick = () => { cuenta = 0; fin = Date.now() + 30000; $('#tap', box).disabled = false; $('#cta', box).textContent = 0; $('#res', box).innerHTML = '';
      clearInterval(tick); tick = setInterval(() => { const q = Math.max(0, fin - Date.now()); const c = $('#crono', box); if (!c) { clearInterval(tick); return; } c.textContent = (q / 1000).toFixed(1).replace('.', ',') + ' s';
        if (q <= 0) { clearInterval(tick); const ppm = cuenta * 2, s = $('#sit', box).value; if (cuenta > 3) { D().pulso.push({ f: hoy(), s, ppm }); save(); } pinta(); $('#res', box).innerHTML = cuenta > 3 ? `<div class="fb si">Tu pulso: ${ppm} latidos por minuto (${esc(s.toLowerCase())}).<span>Ahora observa: ¿qué notas en tu cuerpo? ¿Qué explicación posible tienes? Anótalo en tu registro.</span></div>` : '<div class="fb no">Contamos muy pocos latidos. ¡Inténtalo de nuevo!</div>'; sfx('ok'); } }, 100); };
    $('#tap', box).onclick = () => { if (Date.now() < fin) { cuenta++; $('#cta', box).textContent = cuenta; sfx('tap'); } };
  };
  pinta();
}

/* ---------- motor de rondas de opción múltiple ---------- */
function rondas(b, { items, escena, pregunta, final, min, fin }) {
  let i = 0, pts = 0;
  const pinta = () => {
    if (i >= items.length) { b.innerHTML = final(pts) + '<div class="row"><button class="btn sm ghost" type="button" id="otra">Jugar otra vez</button></div>'; $('#otra', b).onclick = () => { i = 0; pts = 0; pinta(); }; if (pts >= min) fin(); return; }
    const r = items[i], ops = shuffle(r.o.map((o, k) => ({ o, k })));
    b.innerHTML = `<div class="marc">${items.map((_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join('')}</div>${escena(r, i)}<b>${pregunta}</b>
      <div class="opc">${ops.map(o => `<button class="op" type="button" data-k="${o.k}">${esc(o.o)}</button>`).join('')}</div><div id="fbx"></div>`;
    let hecho = false;
    $$('.op', b).forEach(bt => bt.onclick = () => { if (hecho) return; hecho = true; const k = +bt.dataset.k, ok = k === r.k; if (ok) pts++; sfx(ok ? 'ok' : 'no');
      bt.classList.add(ok ? 'si' : 'no'); if (!ok) $(`.op[data-k="${r.k}"]`, b).classList.add('si');
      $('#fbx', b).innerHTML = `<div class="fb ${ok ? 'si' : 'no'}">${ok ? '¡Bien investigado!' : 'Mira otra vez el contexto.'}<span>${esc(r.p)}</span></div><div class="row" style="margin-top:10px"><button class="btn sm" type="button" id="sig">${i + 1 < items.length ? 'Siguiente' : 'Ver resultado'}</button></div>`;
      $('#sig', b).onclick = () => { i++; pinta(); }; });
  };
  pinta();
}
/* ---------- motor de clasificación ---------- */
function clasificar(b, { items, cats, seg, final, min, fin }) {
  let lista = shuffle(items), i = 0, pts = 0, cajas = cats.map(() => []), tmr;
  const pinta = () => {
    clearInterval(tmr);
    if (i >= lista.length) { b.innerHTML = final(pts, lista.length) + '<div class="row"><button class="btn sm ghost" type="button" id="otra">Jugar otra vez</button></div>'; $('#otra', b).onclick = () => { lista = shuffle(items); i = 0; pts = 0; cajas = cats.map(() => []); pinta(); }; if (pts >= min) fin(); return; }
    const [t, cat, ex] = lista[i];
    b.innerHTML = `<div class="marc">${lista.map((_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="tarjeta">${esc(t)}</div>${seg ? '<div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden"><i id="tb" style="display:block;height:100%;width:100%;background:var(--cc);transition:width .1s linear"></i></div>' : ''}
      <div class="row" style="justify-content:center">${cats.map((c, k) => `<button class="btn ${k ? 'oro' : ''}" type="button" data-c="${k}">${esc(c)}</button>`).join('')}</div>
      <div id="fbx"></div>
      <div class="cajas">${cats.map((c, k) => `<div class="caja"><h4>${esc(c)}</h4>${cajas[k].map(z => `<span class="c">${esc(z)}</span>`).join('')}</div>`).join('')}</div>`;
    let hecho = false;
    const responde = k => { if (hecho) return; hecho = true; clearInterval(tmr); const ok = k === cat; if (ok) pts++; sfx(ok ? 'ok' : 'no'); cajas[cat].push(t);
      $('#fbx', b).innerHTML = `<div class="fb ${ok ? 'si' : 'no'}">${k < 0 ? '¡Se acabó el tiempo!' : ok ? '¡Correcto!' : 'No exactamente.'}<span>Es ${esc(cats[cat].toLowerCase())}. ${esc(ex || '')}</span></div><div class="row" style="margin-top:10px"><button class="btn sm" type="button" id="sig">Siguiente</button></div>`;
      $('#sig', b).onclick = () => { i++; pinta(); }; };
    $$('[data-c]', b).forEach(bt => bt.onclick = () => responde(+bt.dataset.c));
    if (seg) { const t0 = Date.now(); tmr = setInterval(() => { const q = 1 - (Date.now() - t0) / (seg * 1000), tb = $('#tb', b); if (!tb) { clearInterval(tmr); return; } tb.style.width = Math.max(0, q * 100) + '%'; if (q <= 0) responde(-1); }, 100); }
  };
  pinta();
}

/* ---------- los diez juegos ---------- */
const GAMES = {};
GAMES[1] = (b, fin) => rondas(b, {
  items: [
    { s: 'Tomás sube y baja un escalón durante un minuto.', bpm: 118, o: ['Tiene miedo', 'Está haciendo ejercicio', 'Está triste'], k: 1, p: 'El ejercicio acelera el corazón sin que haya miedo.' },
    { s: 'Leo abre una caja y un muñeco salta de golpe.', bpm: 112, o: ['Se asustó', 'Está haciendo ejercicio', 'Tiene sueño'], k: 0, p: 'Aquí el contexto sí indica un susto.' },
    { s: 'Amira lee: «Tu proyecto fue seleccionado para la feria científica».', bpm: 108, o: ['Tiene miedo', 'Está contentísima', 'Está cansada'], k: 1, p: 'La alegría también acelera el pulso.' },
    { s: 'Una niña está a punto de hablar frente a toda la escuela.', bpm: 114, o: ['Probablemente está nerviosa', 'Seguro está enferma', 'Está aburrida'], k: 0, p: 'Es una explicación probable; para saberlo de verdad, lo mejor sería preguntarle.' },
    { s: 'Un niño espera la señal de salida de una carrera.', bpm: 120, o: ['Está emocionado o nervioso', 'Está dormido', 'Está triste, seguro'], k: 0, p: 'La emoción y los nervios pueden ir juntos.' },
    { s: 'El corazón de alguien late rápido. No sabemos nada más.', bpm: 116, o: ['Tiene miedo', 'Está feliz', 'Necesitamos más contexto para saberlo'], k: 2, p: 'Sin contexto no podemos concluir. ¡Observa antes de concluir!' }],
  escena: r => `<div class="escena row" style="gap:22px;justify-content:center"><svg class="corazon" style="--bpm:${(60 / r.bpm).toFixed(2)}s" viewBox="0 0 24 22" aria-hidden="true"><path fill="currentColor" d="M12 21S1 14 1 7a5.5 5.5 0 0 1 11-1.5A5.5 5.5 0 0 1 23 7c0 7-11 14-11 14z"/></svg><div><div style="font:600 42px var(--t);color:#FFC2C2">${r.bpm} <small style="font-size:16px">latidos por minuto</small></div><p style="max-width:34ch;font-size:19px">${esc(r.s)}</p></div></div>`,
  pregunta: '¿Qué podría estar pasando?',
  final: p => `<div class="gana"><b>¡Detective del pulso: ${p} de 6!</b>Seis situaciones, una señal parecida… y explicaciones diferentes. El cuerpo da pistas, no respuestas completas.</div>`,
  min: 4, fin });

GAMES[2] = (b, fin) => {
  b.innerHTML = `<div class="burbuja"><i id="bu"></i><b id="bt">Respira cómodo<br>con la burbuja</b></div>
    <div class="row" style="justify-content:center"><button class="btn sm" id="bgo" type="button">Un minuto de pausa</button></div>
    <p class="note" style="text-align:center">Respiraciones lentas y cómodas, sin forzar. Si te mareas, vuelve a respirar normal.</p><hr style="border:0;border-top:1px solid var(--line);width:100%"><div id="esc"></div>`;
  let ciclo = 0, corre = false;
  const bu = $('#bu', b), bt = $('#bt', b);
  const paso = () => { if (!corre || !bu.isConnected) return; if (ciclo >= 6) { corre = false; bt.innerHTML = 'Pausa completada.<br>¿Qué notas?'; bu.style.transform = 'scale(1)'; return; }
    bu.style.transition = 'transform 4s ease-in-out'; bu.style.transform = 'scale(1.3)'; bt.innerHTML = 'Toma aire<br>cómodo';
    later(() => { bu.style.transition = 'transform 6s ease-in-out'; bu.style.transform = 'scale(.75)'; bt.innerHTML = 'Suéltalo<br>despacio'; later(() => { ciclo++; paso(); }, 6000); }, 4000); };
  $('#bgo', b).onclick = () => { if (corre) return; corre = true; ciclo = 0; paso(); };
  const esc2 = $('#esc', b);
  rondas(esc2, {
    items: [
      { s: 'Tu hermano borró sin querer tu dibujo favorito.', o: ['Le grito: «¡Siempre arruinas todo!»', 'Hago como que no me importa, aunque me duele', 'Hago una pausa, noto mi enojo y le digo cómo me siento'], k: 2, p: 'Pausa, observa, elige, habla. El enojo no desaparece, pero eliges qué hacer con él.' },
      { s: 'Un compañero se ríe de tu respuesta en clase.', o: ['Me burlo de él más fuerte', 'Respiro, observo qué siento y luego le digo que no me gustó', 'Me callo y finjo que no pasó nada'], k: 1, p: 'Fingir que una emoción no existe no es lo mismo que regularla.' },
      { s: 'Tu equipo pierde un partido por un punto.', o: ['Culpo a todos a gritos', 'Me doy un momento, reconozco que estoy frustrado y después hablo', 'Digo que no me importa nada'], k: 1, p: 'Una pausa puede impedir que algunas palabras necesiten ser curadas.' },
      { s: 'Tu amiga no te guardó un lugar en el bus.', o: ['Hago una pausa y luego le pregunto qué pasó', 'Le digo que ya no es mi amiga', 'La ignoro toda la semana'], k: 0, p: 'Observar y preguntar antes de concluir: ¡como en el laboratorio!' }],
    escena: r => `<div class="escena"><p style="font:600 20px/1.35 var(--t)">${esc(r.s)}</p></div>`,
    pregunta: '¿Qué respuesta sigue los pasos PAUSA → OBSERVA → ELIGE → HABLA?',
    final: p => `<div class="gana"><b>${p} de 4</b>Ahora ordena los cuatro pasos de la pantalla del laboratorio.</div><div id="ord"></div>`,
    min: 0, fin: () => ordenar($('#ord', esc2), ['PAUSA', 'OBSERVA', 'ELIGE', 'HABLA'], fin) });
};
function ordenar(b, pasos, fin) {
  let k = 0;
  b.innerHTML = `<div class="formula" id="fo">${pasos.map((_, i) => `<span class="slot" data-s="${i}">${i + 1}</span>${i < pasos.length - 1 ? '→' : ''}`).join('')}</div><div class="fichas" style="justify-content:center;margin-top:12px">${shuffle(pasos).map(p => `<button class="tile" type="button">${p}</button>`).join('')}</div>`;
  $$('.tile', b).forEach(t => t.onclick = () => { if (t.textContent === pasos[k]) { const s = $(`[data-s="${k}"]`, b); s.textContent = pasos[k]; s.classList.add('lleno'); t.classList.add('us'); sfx('ok'); k++; if (k === pasos.length) { later(() => { b.insertAdjacentHTML('beforeend', '<div class="gana" style="margin-top:12px"><b>¡Pausa. Observa. Elige. Habla!</b>Regular no significa borrar lo que siento: significa crear espacio entre lo que siento y lo que hago.</div>'); fin(); }, 300); } } else { t.classList.remove('mal'); void t.offsetWidth; t.classList.add('mal'); sfx('no'); } });
}

GAMES[3] = (b, fin) => {
  let lado = 1, curva = 0, dia = 0;
  b.innerHTML = `<svg class="svgbox" viewBox="0 0 400 320" id="pl" role="img" aria-label="Planta y lámpara"></svg>
    <div class="row" style="justify-content:center"><span class="note">Lámpara:</span>${[['-1', 'Izquierda'], ['0', 'Arriba'], ['1', 'Derecha']].map(([v, t]) => `<button class="btn sm ${+v === lado ? '' : 'ghost'}" data-l="${v}" type="button">${t}</button>`).join('')}</div>
    <div class="row" style="justify-content:center"><button class="btn sm oro" id="dia" type="button">Pasa un día</button><button class="btn sm ghost" id="rei" type="button">Sembrar de nuevo</button></div>
    <p class="fb si" id="obs" style="text-align:center">Día 0. Una plántula recién brotada. Coloca la lámpara y deja pasar los días.</p>
    <hr style="border:0;border-top:1px solid var(--line);width:100%"><b>Segunda parte: ¿observación o interpretación?</b><div id="cl"></div>`;
  const sv = $('#pl', b);
  const draw = () => {
    const Lg = 70 + dia * 16, tx = 200 + curva * Lg * .62, ty = 252 - Lg * (1 - Math.abs(curva) * .25), cx = 200, cy = 252 - Lg * .6;
    const lx = lado < 0 ? 46 : lado > 0 ? 354 : 200, ly = lado === 0 ? 26 : 70, ang = curva * 40;
    sv.innerHTML = `<defs><radialGradient id="luz" cx="${lx / 4}%" cy="${ly / 3.2}%" r="75%"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".6" stop-color="#FFE9A8" stop-opacity=".15"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="320" rx="20" fill="#13233D"/><rect width="400" height="320" rx="20" fill="url(#luz)"/>
      <g transform="translate(${lx} ${ly})"><circle r="17" fill="#FFF3C4"/><circle r="26" fill="#FFE9A8" opacity=".35"/><rect x="-7" y="${lado === 0 ? -34 : -36}" width="14" height="18" rx="3" fill="#C8A96E"/></g>
      <path d="M200 252 Q ${cx} ${cy} ${tx} ${ty}" stroke="#5DBB63" stroke-width="7" fill="none" stroke-linecap="round"/>
      <g transform="translate(${tx} ${ty}) rotate(${ang})"><ellipse cx="-15" cy="-4" rx="17" ry="8" fill="#6FD06F" transform="rotate(-25)"/><ellipse cx="15" cy="-4" rx="17" ry="8" fill="#57B957" transform="rotate(25)"/></g>
      <path d="M150 250h100l-12 52h-76z" fill="#B8753E"/><rect x="144" y="244" width="112" height="14" rx="4" fill="#A0602E"/>
      <text x="20" y="300" fill="#F2D99B" font-family="Nunito" font-weight="700" font-size="16">Día ${dia}</text>`;
  };
  const obs = () => { $('#obs', b).textContent = dia === 0 ? 'Día 0. Una plántula recién brotada.' : Math.abs(curva) < .1 ? `Día ${dia}. Observación: el tallo crece recto, con la luz arriba.` : `Día ${dia}. Observación: el tallo se orienta hacia la luz que viene de la ${curva < 0 ? 'izquierda' : 'derecha'}.`; };
  $$('[data-l]', b).forEach(t => t.onclick = () => { lado = +t.dataset.l; $$('[data-l]', b).forEach(x => x.classList.toggle('ghost', x !== t)); draw(); });
  $('#dia', b).onclick = () => { if (dia >= 7) { toast('La planta ya creció bastante. ¡Siémbrala de nuevo y prueba otra luz!'); return; } dia++; curva += Math.max(-.22, Math.min(.22, lado * .9 - curva)); sfx('tap'); draw(); obs(); };
  $('#rei', b).onclick = () => { dia = 0; curva = 0; draw(); obs(); };
  draw();
  clasificar($('#cl', b), {
    cats: ['Observación', 'Interpretación'],
    items: [['El tallo se inclinó hacia la ventana.', 0, 'Describe lo que se ve.'], ['Las hojas de la mimosa se cerraron al tocarlas.', 0, 'Es lo que ocurrió, sin añadir intenciones.'], ['La planta creció 2 cm en tres días.', 0, 'Es una medición.'], ['Las raíces crecieron hacia la tierra húmeda.', 0, 'Es lo que se observó.'],
      ['La planta quería ver el sol.', 1, 'Atribuye un deseo humano sin evidencia.'], ['La mimosa se asustó.', 1, 'Mejor: «respondió al contacto».'], ['El girasol nos estaba mirando.', 1, 'Quizá respondía a la luz de las lámparas.'], ['La enredadera tiene miedo.', 1, 'Una idea atractiva no es una explicación apoyada por evidencia.']],
    final: (p, t) => `<div class="gana"><b>${p} de ${t}</b>${p >= 7 ? 'Observar primero. Interpretar después. ¡Así trabaja el jardín de las plantas que responden!' : 'Necesitas 7 aciertos. ¡Inténtalo otra vez!'}</div>`,
    min: 7, fin });
};

GAMES[4] = (b, fin) => {
  const V = { sup: ['Vidrio', 'Cerámica', 'Papel'], sal: ['Poca sal', 'Media', 'Mucha sal'], tem: ['Fría', 'Templada', 'Cálida'], hum: ['Aire seco', 'Aire húmedo'] };
  const st = { sup: 0, sal: 1, tem: 1, hum: 0 }, vistos = new Set();
  b.innerHTML = `<canvas id="cv" style="width:100%;max-width:380px;aspect-ratio:1;margin:0 auto;display:block;border-radius:50%;box-shadow:var(--sombra)"></canvas>
    <div style="display:grid;gap:8px">${Object.entries(V).map(([k, ops]) => `<div class="row"><span class="note" style="min-width:7em">${{ sup: 'Superficie', sal: 'Sal', tem: 'Temperatura', hum: 'Humedad' }[k]}</span>${ops.map((o, i) => `<button class="btn sm ${st[k] === i ? '' : 'ghost'}" data-k="${k}" data-i="${i}" type="button">${o}</button>`).join('')}</div>`).join('')}</div>
    <div class="row" style="justify-content:center"><button class="btn oro" id="sec" type="button">${ic('gota')}Secar la gota</button></div><p class="note" id="cnt" style="text-align:center">Prueba al menos 3 combinaciones distintas.</p><div id="preg"></div>`;
  const cv = $('#cv', b), x = cv.getContext('2d');
  const size = () => { const r = devicePixelRatio || 1, w = cv.clientWidth || 360; cv.width = w * r; cv.height = w * r; x.setTransform(r * w / 360, 0, 0, r * w / 360, 0, 0); };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const fondo = () => { const g = x.createRadialGradient(150, 130, 20, 180, 180, 200); const c = [['#2A4466', '#0F1D33'], ['#F4EFE6', '#D8CFBF'], ['#F5ECD6', '#E3D3AE']][st.sup]; g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); x.fillStyle = g; x.fillRect(0, 0, 360, 360); };
  const patron = (t) => {
    fondo(); const R = rng(st.sup * 1000 + st.sal * 100 + st.tem * 10 + st.hum + 7), oscuro = st.sup === 0;
    const tinta = oscuro ? 'rgba(220,240,255,' : 'rgba(60,72,96,', rad = 118 + st.hum * 16 + (st.sup === 2 ? 8 : 0);
    x.lineCap = 'round';
    x.beginPath(); for (let a = 0; a <= 6.3; a += .05) { const rr = rad * (1 + (st.sup === 2 ? (R() - .5) * .12 : (R() - .5) * .03)); x.lineTo(180 + Math.cos(a) * rr * t, 180 + Math.sin(a) * rr * t); }
    x.closePath(); x.strokeStyle = tinta + (.35 + st.sal * .2) + ')'; x.lineWidth = 3 + st.sal * 3; if (st.sup === 2) { x.shadowColor = tinta + '.5)'; x.shadowBlur = 10; } x.stroke(); x.shadowBlur = 0;
    const n = [7, 14, 26][st.sal] * (st.tem === 2 ? 1.6 : 1), largo = [40, 26, 14][st.tem] * (st.hum ? 1.3 : 1) * (st.sup === 2 ? .6 : 1);
    const rama = (px, py, a, l, d) => { if (d > 3 || l < 3) return; const ex = px + Math.cos(a) * l, ey = py + Math.sin(a) * l; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.lineWidth = Math.max(.6, 2.4 - d * .6); x.stroke();
      for (let k = 1; k <= 2; k++) { const fx = px + (ex - px) * k / 3, fy = py + (ey - py) * k / 3; rama(fx, fy, a + Math.PI / 3, l * .42, d + 1); rama(fx, fy, a - Math.PI / 3, l * .42, d + 1); } };
    for (let k = 0; k < n * t; k++) { const a = R() * 6.28, r = Math.sqrt(R()) * rad * .92, px = 180 + Math.cos(a) * r, py = 180 + Math.sin(a) * r;
      x.strokeStyle = tinta + (.45 + R() * .45) + ')';
      if (R() < .45) { const s = largo * (.3 + R() * .5); x.save(); x.translate(px, py); x.rotate(R() * 1.57); x.strokeRect(-s / 2, -s / 2, s, s); x.strokeRect(-s / 4, -s / 4, s / 2, s / 2); x.restore(); }
      else { const a0 = R() * 6.28; for (let j = 0; j < 6; j++) rama(px, py, a0 + j * Math.PI / 3, largo * (.6 + R() * .6), 0); } }
  };
  const gota = t => { fondo(); const g = x.createRadialGradient(165, 160, 10, 180, 180, 130 * t); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.4, 'rgba(160,220,255,.55)'); g.addColorStop(1, 'rgba(90,170,230,.15)'); x.fillStyle = g; x.beginPath(); x.arc(180, 180, Math.max(4, 125 * t), 0, 7); x.fill(); };
  size(); gota(1);
  $$('[data-k]', b).forEach(t => t.onclick = () => { st[t.dataset.k] = +t.dataset.i; $$(`[data-k="${t.dataset.k}"]`, b).forEach(z => z.classList.toggle('ghost', z !== t)); gota(1); });
  let anim = false;
  $('#sec', b).onclick = () => { if (anim) return; anim = true; const t0 = performance.now();
    const f = now => { const e = (now - t0) / 2200; if (!cv.isConnected) return; if (e < .45) gota(1 - e / .45 * .85); else patron(Math.min(1, (e - .45) / .55)); if (e < 1) requestAnimationFrame(f); else { anim = false; vistos.add(JSON.stringify(st)); $('#cnt', b).textContent = `Combinaciones probadas: ${vistos.size}. Cada condición deja un dibujo distinto.`; sfx('ok'); if (vistos.size >= 3 && !$('#preg', b).innerHTML) preg(); } };
    requestAnimationFrame(f); };
  const preg = () => rondas($('#preg', b), { items: [{ o: ['Tristeza', 'Alegría', 'No se puede saber: el dibujo depende de las condiciones'], k: 2, p: 'La forma depende de la composición, la cantidad, la superficie, la temperatura, la humedad y la velocidad de evaporación. La belleza no necesita una explicación falsa para ser extraordinaria.' }],
    escena: () => '', pregunta: 'Pregunta del laboratorio: ¿qué emoción tenía la gota que dejó este dibujo?', final: p => `<div class="gana"><b>${p ? '¡Pensamiento científico!' : 'Vuelve a intentarlo'}</b>Sentir profundamente y pensar científicamente pueden coexistir.</div>`, min: 1, fin });
};

GAMES[5] = (b, fin) => {
  const etapas = [[0, 5.5, 'Noche: dormir ayuda al cuerpo y al cerebro a recuperarse.'], [5.5, 9, 'Amanecer: la luz de la mañana es una de las señales que le dicen al cuerpo que el día empezó.'], [9, 12, 'Mañana: buen momento para aprender, moverse y jugar.'], [12, 16, 'Mediodía: la radiación ultravioleta es más fuerte. Sombra, sombrero y nunca mirar el sol directamente.'], [16, 19, 'Tarde: el cuerpo sigue su ritmo; la luz empieza a cambiar.'], [19, 22, 'Anochecer: con menos luz, el cuerpo se va preparando para dormir. Las pantallas muy brillantes pueden confundirlo.'], [22, 24.1, 'Noche: dormir ayuda al cuerpo y al cerebro a recuperarse.']];
  b.innerHTML = `<svg class="svgbox" viewBox="0 0 400 210" id="cielo" style="aspect-ratio:1.9" role="img" aria-label="Cielo según la hora"></svg>
    <div class="desl"><label>Hora del día<input type="range" id="hr" min="0" max="23.5" step=".5" value="7"><output id="ho">7:00</output></label></div><p class="fb si" id="et"></p>
    <hr style="border:0;border-top:1px solid var(--line);width:100%"><b>El frasco de gratitud</b><p class="note">Escribe tres cosas que apreciaste hoy. No tienen que ser extraordinarias.</p>
    <div class="row" style="align-items:flex-start;gap:18px"><svg class="frasco" viewBox="0 0 170 210" id="fr" aria-hidden="true"></svg>
    <div style="flex:1;display:grid;gap:8px;min-width:220px"><input type="text" id="g1" maxlength="80" placeholder="1. Algo que vi, escuché o sentí"><input type="text" id="g2" maxlength="80" placeholder="2."><input type="text" id="g3" maxlength="80" placeholder="3.">
    <span class="note">Hoy me siento (cualquier respuesta vale):</span><div class="fichas">${['alegre', 'tranquilo', 'cansado', 'triste', 'preocupado', 'enojado', 'emocionado'].map(e => `<button class="tile" data-e="${e}" type="button">${e}</button>`).join('')}</div>
    <button class="btn sm oro" id="gg" type="button">${ic('estrella')}Guardar en el frasco</button><div id="gm"></div></div></div>`;
  let animo = '';
  const sky = h => { const lerp = (a, c, t) => a.map((v, i) => Math.round(v + (c[i] - v) * t));
    const dia = Math.max(0, Math.sin(Math.PI * (h - 6) / 12)), tope = lerp([12, 22, 48], [96, 170, 235], dia), base = lerp([28, 40, 80], [255, 222, 160], Math.max(dia, h > 5 && h < 8 || h > 17 && h < 20 ? .7 : 0));
    const sx = 30 + (h - 6) / 12 * 340, sy = 180 - Math.sin(Math.PI * (h - 6) / 12) * 150, esD = h >= 6 && h <= 18, mx = 30 + ((h + 6) % 24) / 12 * 340, my = 180 - Math.sin(Math.PI * ((h + 6) % 24) / 12) * 150;
    $('#cielo', b).innerHTML = `<defs><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(${tope})"/><stop offset="1" stop-color="rgb(${base})"/></linearGradient></defs><rect width="400" height="210" rx="18" fill="url(#gc)"/>
      ${!esD ? Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 71) % 400}" cy="${(i * 37) % 120 + 8}" r="${i % 3 ? 1 : 1.6}" fill="#fff" opacity=".8"/>`).join('') : ''}
      ${esD ? `<circle cx="${sx}" cy="${sy}" r="24" fill="#FFE27A"/><circle cx="${sx}" cy="${sy}" r="38" fill="#FFE27A" opacity=".3"/>` : `<circle cx="${mx}" cy="${my}" r="16" fill="#F3F0E0"/><circle cx="${mx + 7}" cy="${my - 4}" r="14" fill="rgb(${tope})"/>`}
      <path d="M0 175 Q 80 140 160 170 T 320 160 T 400 170 V210 H0z" fill="${esD ? '#3F8A4C' : '#1C3B2A'}"/><path d="M0 190 Q 120 165 240 188 T 400 185 V210 H0z" fill="${esD ? '#2F6E3B' : '#132A1E'}"/>`;
    $('#ho', b).textContent = Math.floor(h) + ':' + (h % 1 ? '30' : '00'); $('#et', b).textContent = etapas.find(e => h >= e[0] && h < e[1])[2]; };
  const jar = () => { const n = Math.min(36, D().gratitud.reduce((a, g) => a + g.cosas.length, 0)), R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
    $('#fr', b).innerHTML = `<rect x="40" y="18" width="90" height="16" rx="5" fill="#C8A96E"/><path d="M36 36h98c8 0 14 6 14 14v128c0 12-10 22-22 22H44c-12 0-22-10-22-22V50c0-8 6-14 14-14z" fill="rgba(160,210,240,.18)" stroke="#9CC3EA" stroke-width="3"/>
      ${Array.from({ length: n }, (_, i) => { const cx = 40 + R(i + 1, 90), cy = 190 - R(i + 7, 22) - Math.floor(i / 6) * 22; return `<path transform="translate(${cx} ${cy}) scale(.7)" d="M0 -10l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="${COLORES[i % 7]}"/>`; }).join('')}
      <text x="85" y="120" text-anchor="middle" font-family="Fredoka" font-size="15" fill="var(--muted)">${n ? '' : 'vacío'}</text>`; };
  $('#hr', b).oninput = e => sky(+e.target.value); sky(7); jar();
  $$('[data-e]', b).forEach(t => t.onclick = () => { animo = t.dataset.e; $$('[data-e]', b).forEach(z => z.style.background = z === t ? 'color-mix(in srgb,var(--cc) 25%,var(--paper))' : ''); });
  $('#gg', b).onclick = () => { const cosas = ['#g1', '#g2', '#g3'].map(s => $(s, b).value.trim()).filter(Boolean);
    if (cosas.length < 3) { $('#gm', b).innerHTML = '<div class="fb no">Escribe las tres cosas: pueden ser muy pequeñas.</div>'; sfx('no'); return; }
    D().gratitud.push({ f: hoy(), cosas, animo }); save(); jar(); ['#g1', '#g2', '#g3'].forEach(s => $(s, b).value = '');
    $('#gm', b).innerHTML = `<div class="fb si">¡Tres estrellas más en tu frasco!<span>${animo ? `Puedes sentirte ${esc(animo)} y aun así reconocer algo valioso. ` : ''}Reconocer lo bueno no obliga a ignorar lo difícil.</span></div>`; fin(); };
};

GAMES[6] = (b, fin) => clasificar(b, {
  cats: ['Dato', 'Interpretación'], seg: 10,
  items: [['Mi corazón latía a 110 por minuto.', 0, 'Es una medición.'], ['Respiré 18 veces en un minuto.', 0, 'Se puede contar y comprobar.'], ['Caminé 3000 pasos hoy.', 0, 'Lo registra un sensor.'], ['Me sudaban las manos.', 0, 'Es una observación del cuerpo.'], ['Dormí 9 horas.', 0, 'Es un dato del sueño.'],
    ['Estaba aterrado.', 1, 'Es una conclusión sobre la emoción.'], ['El reloj sabe que estoy estresado.', 1, 'Un sensor mide variables; no lee la mente.'], ['Seguro estaba enojada conmigo.', 1, 'Hace falta contexto y, a veces, preguntar.'], ['Hoy fue el peor día de mi vida.', 1, 'Es una valoración personal.'], ['Me late rápido porque algo malo va a pasar.', 1, 'Convierte una señal en una conclusión absoluta.']],
  final: (p, t) => `<div class="gana"><b>${p} de ${t}</b>${p >= 8 ? 'El reloj azul cambió sus palabras: DATOS + CONTEXTO + INTERPRETACIÓN. Los sensores ayudan a observar; no son jueces de tus emociones.' : 'Necesitas 8 aciertos. ¡Otra ronda!'}</div>`,
  min: 8, fin });

/* ---------- paisajes sonoros seguros (juego 7) ---------- */
let sonando = null;
function pararPaisaje() { if (!sonando) return; const s = sonando; sonando = null; try { s.master.gain.setTargetAtTime(0, AC.currentTime, .08); } catch (e) {} setTimeout(() => s.stop(), 300); if (s.btn) s.btn.innerHTML = s.lab; }
const gananciaDB = db => Math.min(.32, .32 * Math.pow(10, (db - 120) / 50));
function paisaje(tipo, db, btn) {
  pararPaisaje();
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { toast('Este navegador no puede reproducir sonido.'); return; }
  const ac = AC, master = ac.createGain(), comp = ac.createDynamicsCompressor(), nodes = [], ivs = [];
  comp.threshold.value = -18; comp.ratio.value = 8; master.gain.value = 0; master.connect(comp).connect(ac.destination);
  master.gain.setTargetAtTime(gananciaDB(db), ac.currentTime, .15);
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ruido = (f, q, tipoF, g) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = tipoF; fl.frequency.value = f; fl.Q.value = q; const gg = ac.createGain(); gg.gain.value = g; s.connect(fl).connect(gg).connect(master); s.start(); nodes.push(s); return gg; };
  const lfo = (param, rate, depth) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(param); o.start(); nodes.push(o); };
  const tono = (f, dur, tipoO, vol, cuando, hasta) => { const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + (cuando || 0); o.type = tipoO || 'sine'; o.frequency.setValueAtTime(f, t0); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t0 + dur); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + .05); };
  const cada = (ms, fn) => { fn(); ivs.push(setInterval(fn, ms)); };
  if (tipo === 0) { const g = ruido(500, 1.2, 'bandpass', .5); lfo(g.gain, 3, .25); ruido(1200, 2, 'bandpass', .15); }
  else if (tipo === 1) { ruido(120, 1, 'lowpass', .25); cada(1100, () => tono(880, .18, 'sine', .25)); }
  else if (tipo === 2) { ruido(600, .5, 'lowpass', .25); cada(650, () => { if (Math.random() < .7) { const f = 2200 + Math.random() * 1800; tono(f, .12, 'sine', .25, 0, f * 1.4); tono(f * 1.1, .1, 'sine', .2, .16, f * .9); } }); }
  else if (tipo === 3) { const a = ruido(400, 1, 'bandpass', .45), m = ruido(900, 1.5, 'bandpass', .3), c = ruido(1600, 2, 'bandpass', .15); lfo(a.gain, 2.3, .25); lfo(m.gain, 3.7, .2); lfo(c.gain, 5.1, .1); cada(900, () => { if (Math.random() < .4) tono(300 + Math.random() * 200, .25, 'triangle', .08); }); }
  else if (tipo === 4) { const seq = [261.6, 329.6, 392, 523.3, 392, 329.6]; let k = 0; cada(260, () => { tono(seq[k % 6], .5, 'triangle', .25); if (k % 6 === 0) { tono(130.8, .9, 'sine', .3); tono(70, .25, 'sine', .5, 0, 40); } k++; }); }
  else { ruido(900, .7, 'lowpass', .35); cada(380, () => { if (Math.random() < .5) tono(1500 + Math.random() * 1500, .05, 'sine', .04); }); }
  const lab = btn.innerHTML; btn.innerHTML = ic('stop') + 'Detener';
  sonando = { tipo, master, btn, lab, stop: () => { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); ivs.forEach(clearInterval); try { master.disconnect(); } catch (e) {} } };
  const yo = sonando; later(() => { if (sonando === yo) pararPaisaje(); }, 20000);
}

GAMES[7] = (b, fin) => {
  const Z = [['Escuela', 'Clases y concentración', 35, 55, 85], ['Hospital', 'Personas que descansan y se recuperan', 30, 45, 70], ['Parque', 'Pájaros, juegos y conversaciones', 40, 65, 20], ['Mercado', 'Voces, vida y movimiento', 55, 75, 100], ['Sala de música', 'Conciertos con volumen cuidado', 65, 85, 115], ['Rincón de calma', 'Para Nina, muy sensible al ruido', 20, 40, 60]];
  let ok = false;
  b.innerHTML = `<div class="regla-db">${[['20 dB', 'hojas', '#3A8F57'], ['40 dB', 'biblioteca', '#5E9A3A'], ['60 dB', 'conversación', '#B59A2F'], ['85 dB', 'tráfico intenso', '#C0602F'], ['110 dB', 'concierto fuerte', '#B0413E']].map(r => `<div style="background:${r[2]}">${r[0]}<br>${r[1]}</div>`).join('')}</div>
    <p class="note">Valores aproximados. A partir de unos 85 dB, si el sonido dura mucho tiempo, puede dañar el oído.</p>
    <p class="fb si" style="font-weight:600">Toca «Escuchar» en una zona y mueve su control: el sonido sube y baja contigo. Es una representación segura: el libro nunca lo reproduce fuerte de verdad. Mantén moderado el volumen del dispositivo, sobre todo con audífonos.</p>
    <div class="zonas">${Z.map((z, i) => `<div class="zona" id="z${i}"><b>${z[0]}</b><span class="note">${z[1]}</span><div class="ondas" id="o${i}"></div><button class="btn sm ghost" type="button" data-son="${i}">${ic('bocina')}Escuchar</button><div class="desl"><label style="grid-template-columns:minmax(0,1fr) 4.2em">
      <input type="range" min="10" max="120" step="5" value="${z[4]}" data-z="${i}" aria-label="Volumen de ${z[0]}"><output id="v${i}">${z[4]} dB</output></label></div><span class="st" id="s${i}"></span></div>`).join('')}</div><div id="zfin"></div>`;
  const ev = () => { let todos = true;
    Z.forEach((z, i) => { const v = +$(`[data-z="${i}"]`, b).value, bien = v >= z[2] && v <= z[3]; todos = todos && bien;
      $('#v' + i, b).textContent = v + ' dB'; $('#z' + i, b).className = 'zona ' + (bien ? 'ok' : 'mal');
      $('#s' + i, b).style.color = bien ? 'var(--ok)' : 'var(--bad)';
      $('#s' + i, b).textContent = bien ? 'En equilibrio' : v > 85 ? 'Riesgo para el oído si dura mucho' : v > z[3] ? 'Demasiado fuerte para esta zona' : 'Tan silencioso que resulta incómodo';
      const nb = Math.round(v / 10); $('#o' + i, b).innerHTML = Array.from({ length: 14 }, (_, k) => `<i style="height:${k < nb ? 8 + ((k * 7) % 22) * v / 120 : 3}px;animation-duration:${(1.4 - v / 120).toFixed(2)}s;animation-delay:-${k * .07}s;${k < nb ? '' : 'opacity:.25'}"></i>`).join(''); });
    if (todos && !ok) { ok = true; $('#zfin', b).innerHTML = '<div class="gana"><b>¡Ciudad en equilibrio!</b>Los guardianes del silencio no destruyen el sonido: protegen el equilibrio. Y diseñar bienestar no obliga a todos a soportar lo mismo.</div>'; fin(); } };
  $$('[data-z]', b).forEach(r => r.oninput = () => { ev(); const i = +r.dataset.z; if (sonando && sonando.tipo === i) sonando.master.gain.setTargetAtTime(gananciaDB(+r.value), AC.currentTime, .1); });
  $$('[data-son]', b).forEach(t => t.onclick = () => { const i = +t.dataset.son; if (sonando && sonando.tipo === i) { pararPaisaje(); return; } paisaje(i, +$(`[data-z="${i}"]`, b).value, t); });
  ev();
};

GAMES[8] = (b, fin) => {
  const E = [
    { s: 'Una compañera está sola durante el recreo.', ex: ['Está triste', 'Quiere estar sola un rato', 'Está esperando a alguien', 'Está pensando en algo', 'Está cansada'], o: ['Decidir que está triste y contárselo a todos', 'Acercarme y preguntarle si quiere compañía', 'Ignorarla'], k: 1, p: 'No era decidir por ella: era acercarse y preguntar.' },
    { s: 'Tu amigo no responde tu mensaje.', ex: ['Está enojado conmigo', 'No tiene el teléfono a mano', 'Está haciendo tareas', 'Se quedó sin batería', 'Todavía no lo ha visto'], o: ['Mandarle diez mensajes seguidos', 'Esperar y después preguntarle con calma', 'Decir a todos que ya no es mi amigo'], k: 1, p: 'Hay muchas explicaciones posibles. Esperar y preguntar evita conclusiones apresuradas.' },
    { s: 'Un niño frunce el ceño mirando la pizarra.', ex: ['Está enojado', 'Está concentrado', 'No ve bien', 'No entiende el ejercicio', 'Le duele la cabeza'], o: ['Decirle «no te enojes»', 'Preguntarle si necesita ayuda', 'Reírme de su cara'], k: 1, p: 'Una cara que parece «enojada» puede ser de alguien concentrado.' },
    { s: 'Tu abuelo está muy callado durante la cena.', ex: ['Está cansado', 'Está preocupado por algo', 'Está disfrutando la comida', 'Está triste', 'Le cuesta escuchar con tanto ruido'], o: ['Preguntarle con cariño cómo está', 'Decirle «ya sé lo que te pasa»', 'Subir el volumen de la televisión'], k: 0, p: 'Empatía no es decir «sé lo que sientes»: es acercarse con respeto y curiosidad.' }];
  let i = 0;
  const pinta = () => {
    if (i >= E.length) { b.innerHTML = '<div class="gana"><b>NO PUEDO SABERLO TODO. PUEDO ESCUCHAR.</b>El espejo se reconstruyó. Imaginar varias explicaciones y luego preguntar es investigar con respeto.</div><div class="row"><button class="btn sm ghost" type="button" id="otra">Jugar otra vez</button></div>'; $('#otra', b).onclick = () => { i = 0; pinta(); }; fin(); return; }
    const e = E[i], sel = new Set();
    b.innerHTML = `<div class="marc">${E.map((_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join('')}</div><div class="escena"><p style="font:600 20px/1.35 var(--t)">${esc(e.s)}</p></div>
      <b>Paso 1: elige tres explicaciones posibles</b><div class="fichas">${e.ex.map((x, k) => `<button class="tile" data-x="${k}" type="button">${esc(x)}</button>`).join('')}</div><button class="btn sm" id="lis" type="button" disabled>Listo (0 de 3)</button><div id="p2"></div>`;
    $$('[data-x]', b).forEach(t => t.onclick = () => { const k = +t.dataset.x; if (sel.has(k)) sel.delete(k); else if (sel.size < 3) sel.add(k); $$('[data-x]', b).forEach(z => z.style.background = sel.has(+z.dataset.x) ? 'color-mix(in srgb,var(--cc) 25%,var(--paper))' : ''); const l = $('#lis', b); l.disabled = sel.size !== 3; l.textContent = `Listo (${sel.size} de 3)`; sfx('tap'); });
    $('#lis', b).onclick = () => { $('#lis', b).remove(); $$('[data-x]', b).forEach(t => t.disabled = true);
      rondas($('#p2', b), { items: [{ o: e.o, k: e.k, p: e.p }], escena: () => '<p class="fb si">¡Tres explicaciones posibles! Cualquiera podría ser cierta. Por eso…</p>', pregunta: 'Paso 2: ¿cuál es la acción más respetuosa?', final: () => '<div class="row"><button class="btn sm" type="button" id="sigE">Siguiente situación</button></div>', min: 99, fin: () => {} });
      const obs = new MutationObserver(() => { const s = $('#sigE', b); if (s) { obs.disconnect(); s.onclick = () => { i++; pinta(); }; const o = $('#otra', b); if (o) o.remove(); } }); obs.observe(b, { childList: true, subtree: true }); };
  };
  pinta();
};

GAMES[9] = (b, fin) => {
  const H = [['Sol', 'Le encantan la música y moverse', '#D9534F', [3, 5], [3, 5], [0, 5]], ['Nina', 'Prefiere poca luz, poco ruido y aromas suaves', '#7E6BB8', [0, 2], [0, 1], [0, 2]], ['Bruno', 'Ama la naturaleza: luz media y aroma de jardín', '#3A8F57', [2, 3], [1, 3], [3, 5]]];
  const Zn = ['Plaza', 'Jardín', 'Biblioteca'], val = Zn.map(() => [5, 5, 5]), dim = ['Luz', 'Sonido', 'Aromas'];
  let ok = false;
  b.innerHTML = `<p class="fb no" style="margin:0">¡Demasiado! El Administrador subió todo al máximo. Ajusta cada zona para que cada habitante encuentre su lugar.</p>
    <div class="row" style="justify-content:center;gap:14px" id="hab"></div>
    <div class="zonas">${Zn.map((z, i) => `<div class="zona" id="sz${i}"><b>${z}</b><div class="desl">${dim.map((d, j) => `<label style="grid-template-columns:5em minmax(0,1fr) 1.5em">${d}<input type="range" min="0" max="5" value="5" data-i="${i}" data-j="${j}"><output>5</output></label>`).join('')}</div></div>`).join('')}</div><div id="sfin"></div>`;
  const ev = () => { let todos = true;
    const enc = H.map(h => { const zi = val.findIndex(v => v.every((x, j) => x >= h[3 + j][0] && x <= h[3 + j][1])); if (zi < 0) todos = false; return zi; });
    $('#hab', b).innerHTML = H.map((h, k) => `<div style="display:flex;gap:8px;align-items:center;padding:8px 12px;border-radius:14px;border:2px solid ${enc[k] >= 0 ? 'var(--ok)' : 'var(--line)'}"><i class="av" style="background:${h[2]}">${h[0][0]}</i><div><b>${h[0]}</b><div class="note">${h[1]}</div><div class="st" style="color:${enc[k] >= 0 ? 'var(--ok)' : 'var(--bad)'};font-weight:700;font-size:13px">${enc[k] >= 0 ? 'Feliz en: ' + Zn[enc[k]] : 'Todavía no encuentra su lugar'}</div></div></div>`).join('');
    Zn.forEach((z, i) => { const [l, s, a] = val[i]; $('#sz' + i, b).style.background = `linear-gradient(160deg,color-mix(in srgb,#FFE27A ${l * 12}%,var(--bg)),color-mix(in srgb,#B5579A ${a * 6}%,var(--bg)))`; $('#sz' + i, b).style.boxShadow = s > 3 ? `0 0 0 ${s - 3}px color-mix(in srgb,var(--bad) 40%,transparent)` : ''; });
    if (todos && !ok) { ok = true; $('#sfin', b).innerHTML = '<div class="gana"><b>¡La ciudad despertó!</b>No porque todos sintieran más, sino porque cada quien encontró mejores condiciones para sentir. Más no siempre es mejor. Menos tampoco. El contexto importa.</div>'; fin(); } };
  $$('input[type=range]', b).forEach(r => r.oninput = () => { val[+r.dataset.i][+r.dataset.j] = +r.value; r.nextElementSibling.textContent = r.value; ev(); });
  ev();
};

GAMES[10] = (b, fin) => {
  const buenas = ['OBSERVAR', 'COMPRENDER', 'CUIDAR', 'ADAPTAR'], malas = { 'FELICIDAD': 'Rechazada: puedes vivir una vida saludable y aun así sentir tristeza algunos días.', 'NO TENER PROBLEMAS': 'Rechazada: nadie vive sin dificultades.', 'EQUILIBRIO PERFECTO': 'Rechazada: la vida cambia; cuando un área sube, otra puede bajar.', '100% EN TODO': 'Rechazada: el objetivo 100% en todas las áreas es imposible.' };
  const AR = ['Cuerpo', 'Mente', 'Emociones', 'Relaciones', 'Escuela o trabajo', 'Entorno', 'Cultura', 'Tecnología', 'Economía', 'Creatividad', 'Familia', 'Vida social', 'Sentido personal'];
  let k = 0;
  b.innerHTML = `<div class="puertaf" id="pf"><div class="lema">OBSERVA. SIENTE. PREGUNTA.<br>CUIDA. COMPARTE.<br>VUELVE A INTENTAR.</div><div class="h i">¿CUÁL ES LA FÓRMULA</div><div class="h d">DEL BIENESTAR?</div></div>
    <div class="formula"><span>BIENESTAR =</span>${buenas.map((_, i) => `<span class="slot" data-s="${i}">?</span>${i < 3 ? '<span>+</span>' : ''}`).join('')}</div>
    <div class="fichas" style="justify-content:center">${shuffle([...buenas, ...Object.keys(malas)]).map(t => `<button class="tile" type="button">${t}</button>`).join('')}</div><div id="ff"></div><div id="rueda"></div>`;
  $$('.tile', b).forEach(t => t.onclick = () => { const w = t.textContent;
    if (malas[w]) { t.classList.remove('mal'); void t.offsetWidth; t.classList.add('mal', 'us'); sfx('no'); $('#ff', b).innerHTML = `<div class="fb no">${malas[w]}</div>`; return; }
    if (w !== buenas[k]) { t.classList.remove('mal'); void t.offsetWidth; t.classList.add('mal'); sfx('no'); $('#ff', b).innerHTML = `<div class="fb no">Buena palabra, pero el proceso empieza por otro paso. ¿Qué hacemos primero en el laboratorio?</div>`; return; }
    const s = $(`[data-s="${k}"]`, b); s.textContent = w; s.classList.add('lleno'); t.classList.add('us'); sfx('ok'); k++; $('#ff', b).innerHTML = '';
    if (k === 4) { $('#pf', b).classList.add('abierta'); $('#ff', b).innerHTML = '<div class="gana"><b>¡La puerta se abrió!</b>No es una fórmula universal: es un proceso. Ahora, el espejo final te pregunta algo…</div>'; fin(); rueda(); } });
  const rueda = () => { const cx = 200, cy = 200, R = 185, r0 = 62, segs = AR.map((a, i) => { const a0 = i / 13 * 6.283 - 1.571, a1 = (i + 1) / 13 * 6.283 - 1.571, p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`, am = (a0 + a1) / 2;
      return `<path data-a="${i}" d="M${p(r0, a0)} L${p(R, a0)} A${R} ${R} 0 0 1 ${p(R, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)}z" fill="${COLORES[i % 7]}" opacity=".85" stroke="var(--paper)" stroke-width="3"/><text x="${cx + 125 * Math.cos(am)}" y="${cy + 125 * Math.sin(am) + 6}" text-anchor="middle" font-family="Fredoka" font-size="18" fill="#fff" pointer-events="none">${i + 1}</text>`; }).join('');
    $('#rueda', b).innerHTML = `<hr style="border:0;border-top:1px solid var(--line)"><b>¿Qué área de tu vida necesita atención hoy?</b><p class="note">No hay áreas buenas ni malas. Elige una, piensa una acción pequeña y segura, y después observa qué ocurrió.</p>
      <svg class="ruedab" viewBox="0 0 400 400" role="img" aria-label="Rueda de las 13 áreas">${segs}<circle cx="200" cy="200" r="56" fill="var(--paper)"/><text x="200" y="196" text-anchor="middle" font-family="Fredoka" font-size="17" fill="var(--oro)">13 salas</text><text x="200" y="216" text-anchor="middle" font-family="Nunito" font-size="12" fill="var(--muted)">toca una</text></svg>
      <div class="fichas" style="justify-content:center">${AR.map((a, i) => `<button class="tile" data-a="${i}" type="button">${i + 1}. ${a}</button>`).join('')}</div><div id="acc"></div>`;
    $$('[data-a]', b).forEach(el => el.onclick = () => { const i = +el.dataset.a; sfx('tap'); $('#acc', b).innerHTML = `<div class="ficha" style="box-shadow:none;background:var(--paper2)"><b>Área elegida: ${AR[i]}</b><input type="text" id="acT" maxlength="120" placeholder="Mi acción pequeña y segura para esta semana"><button class="btn sm oro" id="acG" type="button">Guardar en mi libreta</button><span class="guardado" id="acM"></span></div>`;
      $('#acG', b).onclick = () => { const v = $('#acT', b).value.trim(); if (!v) return; D().bienestar.push({ f: hoy(), area: AR[i], accion: v }); save(); $('#acM', b).textContent = 'Guardado. No necesitas tener la vida resuelta para empezar a cuidarla.'; sfx('ok'); }; }); };
};

GAMES.memorama = (b, fin) => {
  const ims = [2, 6, 8, 11, 14, 17, 21, 24]; let cartas = shuffle([...ims, ...ims]), abiertas = [], hechas = 0, mov = 0, bloque = false;
  b.innerHTML = `<p class="note" style="text-align:center">Encuentra las 8 parejas de ilustraciones del laboratorio. Movimientos: <b id="mv">0</b></p><div class="memo">${cartas.map((n, i) => `<button class="carta" data-i="${i}" type="button" aria-label="Carta ${i + 1}"><span class="f"><img src="img/logo.png" alt=""></span><span class="r"><img src="${img(n, 1)}" alt="" draggable="false"></span></button>`).join('')}</div><div id="mfin"></div>`;
  $$('.carta', b).forEach(c => c.onclick = () => { if (bloque || c.classList.contains('v')) return; c.classList.add('v'); sfx('tap'); abiertas.push(c);
    if (abiertas.length === 2) { mov++; $('#mv', b).textContent = mov; const [a, z] = abiertas; abiertas = [];
      if (cartas[a.dataset.i] === cartas[z.dataset.i]) { a.classList.add('hecha'); z.classList.add('hecha'); hechas++; sfx('ok'); if (hechas === 8) { $('#mfin', b).innerHTML = `<div class="gana"><b>¡Memoria de científico!</b>Lo lograste en ${mov} movimientos.</div><div class="row" style="justify-content:center"><button class="btn sm ghost" id="otra" type="button">Jugar otra vez</button></div>`; $('#otra', b).onclick = () => GAMES.memorama(b, fin); fin(); } }
      else { bloque = true; later(() => { a.classList.remove('v'); z.classList.remove('v'); bloque = false; }, 900); } } });
};

function montarJuego(cont, n) {
  const x = X[n - 1];
  cont.innerHTML = `<div class="juego" style="--cc:${x.c}"><div class="jh"><span class="ico">${ic(x.ic)}</span><div><div class="kick">Juego de la aventura ${n}${D().juegos['j' + n] ? ' · completado' : ''}</div><h3>${esc(x.juego)}</h3><p class="note">${esc(x.jdesc)}</p></div></div><div class="jb"></div></div>`;
  GAMES[n]($('.jb', cont), () => ganar('j' + n));
}

function vJuegos() {
  const d = D(), hechos = Object.keys(d.juegos).length;
  app.innerHTML = `<section class="band"><div class="wrap"><div class="kick">${hechos} de 11 juegos completados · ${esc(persona().nombre)}</div><h2>La sala de juegos del laboratorio</h2>
    <p class="lead" style="margin-top:8px">Cada juego practica la idea científica de su aventura. Puedes jugarlos en cualquier orden, pero son más divertidos después de leer.</p>
    <div class="mapa">${L.caps.map(c => { const x = X[c.n - 1], lock = bloqueada(c.n); return `<a class="puerta" href="#juego-${c.n}" style="--cc:${x.c}"><div class="im"><img src="${img(c.imgs[1], 1)}" alt="" loading="lazy"><span class="num" style="background:${x.c}">${ic(x.ic).replace('<svg', '<svg style="width:24px;height:24px"')}</span>${lock ? '<div class="candado">En el libro completo</div>' : ''}</div><div class="tx"><h3>${esc(x.juego)}</h3><p class="note">${esc(x.jdesc)}</p><div class="est">${d.juegos['j' + c.n] ? '<span class="sello-mini on">' + ic('check') + '</span>Completado' : 'Aventura ' + c.n}</div></div></a>`; }).join('')}
    <a class="puerta" href="#juego-memorama" style="--cc:#C8A96E"><div class="im"><img src="${img(32, 1)}" alt="" loading="lazy"><span class="num" style="background:#C8A96E">${ic('estrella').replace('<svg', '<svg style="width:24px;height:24px"')}</span></div><div class="tx"><h3>Memorama del laboratorio</h3><p class="note">Encuentra las parejas de ilustraciones del libro.</p><div class="est">${d.juegos.memorama ? '<span class="sello-mini on" style="--cc:#C8A96E">' + ic('check') + '</span>Completado' : 'Juego extra'}</div></div></a>
    </div></div></section>`;
}
function vJuego(id) {
  if (id === 'memorama') {
    app.innerHTML = `<section class="band"><div class="wrap" style="max-width:900px"><a class="btn sm ghost" href="#juegos">${ic('izq')}Todos los juegos</a><div style="height:16px"></div>
      <div class="juego" style="--cc:#C8A96E"><div class="jh"><span class="ico">${ic('estrella')}</span><div><div class="kick">Juego extra</div><h3>Memorama del laboratorio</h3></div></div><div class="jb"></div></div></div></section>`;
    GAMES.memorama($('.jb'), () => ganar('memorama')); return;
  }
  const n = +id; if (!X[n - 1]) { location.hash = 'juegos'; return; }
  app.innerHTML = `<section class="band"><div class="wrap" style="max-width:900px"><div class="row"><a class="btn sm ghost" href="#juegos">${ic('izq')}Todos los juegos</a><a class="btn sm ghost" href="#aventura-${n}">${ic('libro')}Leer la aventura ${n}</a></div><div style="height:16px"></div><div id="jbox"></div></div></section>`;
  if (bloqueada(n)) { $('#jbox').innerHTML = compra(); return; }
  montarJuego($('#jbox'), n);
}

function vPasaporte() {
  const d = D(), p = persona(), ns = Object.keys(d.sellos).length;
  app.innerHTML = `<section class="band"><div class="wrap">
    <div class="pasaporte"><div class="row" style="justify-content:space-between"><div><div class="kick" style="color:#E6C987">Pasaporte del Laboratorio MIELSY</div><h2 style="color:#F2D99B">${esc(p.nombre)}</h2><p style="color:#C9D3E4">${ROL[p.rol] || ''}</p></div><img src="img/logo.png" alt="" style="width:84px;border-radius:50%;background:#fff"></div>
      <div class="stats"><div class="stat"><b>${Object.keys(d.leidas).length}/10</b><span>aventuras leídas</span></div><div class="stat"><b>${ns}/10</b><span>sellos de misión</span></div><div class="stat"><b>${Object.keys(d.juegos).length}/11</b><span>juegos completados</span></div><div class="stat"><b>${Object.values(d.notas).filter(v => v && v.trim()).length + d.gratitud.length + d.bienestar.length + d.pulso.length}</b><span>registros en la libreta</span></div></div>
      <div class="pg"><div class="sellos">${L.caps.map(c => { const x = X[c.n - 1], on = d.sellos[c.n]; return `<a class="sello ${on ? 'on' : ''}" href="#aventura-${c.n}" style="--cc:${x.c}"><span class="s">${on ? ic(x.ic) : c.n}</span><b style="font:600 15px/1.2 var(--t)">${esc(c.t)}</b><small>${on ? 'Estampado el ' + esc(on) : 'Cumple la misión'}</small></a>`; }).join('')}</div></div>
    </div>
    ${misDiplomasHTML(d)}
    ${tarjetaClaseHTML()}
    ${ns >= 10 ? `<div class="cert" id="cert"><div class="cert-in">
      <img class="cert-ilu" src="${img(32, CFG.muestra ? 1 : 0)}" alt="">
      <div class="cert-tx">
        <img src="img/logo.png" alt="" class="cert-logo">
        <div class="cert-kick">Instituto MIELSY · Laboratorio MIELSY</div>
        <h3>Certificado de Investigación Científica</h3>
        <p>Se otorga con orgullo a</p>
        <div class="nom">${esc(p.nombre)}</div>
        <p class="cert-por">por completar las diez misiones de <i>Aventuras Científicas MIELSY</i>, observando antes de concluir, preguntando con curiosidad y cuidando su bienestar y el de los demás.</p>
        <div class="cert-sellos">${L.caps.map(c => `<span style="--cc:${X[c.n - 1].c}" title="${esc(c.t)}">${ic(X[c.n - 1].ic)}</span>`).join('')}</div>
        <p class="cert-lema">Observa. Siente. Pregunta. Cuida. Comparte. Vuelve a intentar.</p>
        <div class="firmas"><div><span class="firma">Alma</span><small>Profesora Alma<br>Directora del Laboratorio MIELSY</small></div><div><span class="firma">${hoy()}</span><small>Fecha</small></div><div><span class="firma">Instituto MIELSY®</span><small>Ciencia, conciencia, bienestar</small></div></div>
      </div></div>
      <div class="row no-print" style="justify-content:center;margin-top:16px"><button class="btn" type="button" id="imp">${ic("imprimir")}Imprimir o guardar en PDF</button></div></div>`
    : `<div class="ficha" style="margin-top:22px;text-align:center;align-items:center"><h3>Tu certificado te espera</h3><p>Te faltan ${10 - ns} sellos. Lee cada aventura y cumple su misión de verificación.</p><a class="btn oro" href="#aventura-${siguienteN()}">Ir a la siguiente misión</a></div>`}
  </div></section>`;
  const im = $('#imp'); if (im) im.onclick = () => { document.body.classList.add('solo-cert'); imprimir(); setTimeout(() => document.body.classList.remove('solo-cert'), 1500); };
  $$('[data-dip]').forEach(b => b.onclick = () => verDiploma(+b.dataset.dip));
  activarTarjetaClase();
}
function imprimir() { try { window.print(); } catch (e) {} toast('Si no se abre la ventana de impresión, abre el libro en su propia pestaña.'); }

function vLibreta() {
  const d = D(), p = persona();
  const bloques = L.caps.map(c => { const r = d.notas['reto' + c.n], f = d.notas['refl' + c.n]; if (!(r && r.trim()) && !(f && f.trim())) return ''; return `<div class="gcard" style="border-left:6px solid ${X[c.n - 1].c}"><h4>${c.n}. ${esc(c.t)}</h4>${r && r.trim() ? `<b>Mi registro del reto</b><p style="font:600 21px/1.35 var(--m);white-space:pre-line">${esc(r)}</p>` : ''}${f && f.trim() ? `<b>Lo que pienso</b><p style="font:600 21px/1.35 var(--m);white-space:pre-line">${esc(f)}</p>` : ''}<a class="note" href="#aventura-${c.n}">Editar en la aventura</a></div>`; }).join('');
  const vacio = !bloques && !d.gratitud.length && !d.bienestar.length && !d.pulso.length;
  app.innerHTML = `<section class="band"><div class="wrap"><div class="kick">${esc(p.nombre)}</div><h2>Mi libreta de científico</h2>
    <p class="lead" style="margin-top:8px">Como la libreta de Leo: aquí se reúnen tus registros, reflexiones, mediciones y descubrimientos.</p>
    <div class="row no-print" style="margin-top:14px"><button class="btn sm" type="button" id="imp">${ic('imprimir')}Imprimir o guardar en PDF</button><button class="btn sm ghost" type="button" id="cop">Copiar mi libreta</button></div>
    ${vacio ? `<div class="ficha" style="margin-top:20px;text-align:center;align-items:center"><h3>Tu libreta está esperando</h3><p>Escribe en los retos y reflexiones de cada aventura, mide tu pulso o llena el frasco de gratitud.</p><a class="btn oro" href="#aventura-1">Abrir la aventura 1</a></div>` : ''}
    <div class="gcards">${bloques}
    ${d.pulso.length ? `<div class="gcard" style="border-left:6px solid ${X[0].c}"><h4>Mis mediciones del pulso</h4><table class="tab"><thead><tr><th>Fecha</th><th>Situación</th><th>Por minuto</th></tr></thead><tbody>${d.pulso.map(m => `<tr><td>${esc(m.f)}</td><td>${esc(m.s)}</td><td class="n">${m.ppm}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${d.gratitud.length ? `<div class="gcard" style="border-left:6px solid ${X[4].c}"><h4>Mi frasco de gratitud</h4>${d.gratitud.map(g => `<p><b>${esc(g.f)}</b>${g.animo ? ' · me sentía ' + esc(g.animo) : ''}</p><ul class="lim" style="font:600 20px/1.3 var(--m)">${g.cosas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>` : ''}
    ${d.bienestar.length ? `<div class="gcard" style="border-left:6px solid ${X[9].c}"><h4>Mi mapa de bienestar</h4>${d.bienestar.map(g => `<p><b>${esc(g.f)} · ${esc(g.area)}:</b> <span style="font:600 20px var(--m)">${esc(g.accion)}</span></p>`).join('')}</div>` : ''}
    </div></div></section>`;
  $('#imp').onclick = imprimir;
  $('#cop').onclick = async () => { const t = [`Mi libreta de científico · ${p.nombre}`, ...L.caps.flatMap(c => { const r = d.notas['reto' + c.n], f = d.notas['refl' + c.n]; return (r || f) ? [`\n${c.n}. ${c.t}`, r ? 'Reto: ' + r : '', f ? 'Reflexión: ' + f : ''] : []; }),
      ...d.pulso.map(m => `Pulso ${m.f} (${m.s}): ${m.ppm} por minuto`), ...d.gratitud.map(g => `Gratitud ${g.f}: ${g.cosas.join('; ')}`), ...d.bienestar.map(g => `Bienestar ${g.f} · ${g.area}: ${g.accion}`)].filter(Boolean).join('\n');
    try { await navigator.clipboard.writeText(t); toast('Libreta copiada.'); } catch (e) { toast('No se pudo copiar en este navegador.'); } };
}

function vFamilia() {
  if (!esAdulto()) { zonaAdultos('familia'); return; }
  app.innerHTML = `<section class="cap-hero" style="--cc:#3A8F57;min-height:min(46vh,420px)"><img src="${img(16)}" alt=""><div class="wrap"><div class="kick" style="color:#F2D99B">Guía para la familia</div><h1>Investigar juntos en casa</h1></div></section>
  <section class="band"><div class="wrap">${bandaMuestra()}<p class="lead">Este libro no pide que nadie se sienta bien todo el tiempo. Invita a observar, preguntar y cuidar. Estas ideas ayudan a acompañar la lectura sin convertirla en tarea.</p>
    <div class="gcards">${G.familia.map(([t, d]) => `<div class="gcard"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join('')}</div>
    <h2 style="margin-top:44px">Aventura por aventura</h2>
    <div class="gcards">${L.caps.map(c => bloqueada(c.n) ? candadoGuia(c) : `<div class="gcard" style="border-top:6px solid ${X[c.n - 1].c}"><div class="kick">Aventura ${c.n}</div><h4>${esc(c.t)}</h4>${familiaHTML(c.n)}<a class="btn sm ghost" href="#aventura-${c.n}">Leer juntos</a></div>`).join('')}</div>
  </div></section>`;
}

function vDocente() {
  if (PLAN !== 'docente') { app.innerHTML = `<section class="band"><div class="wrap" style="max-width:760px"><div class="ficha" style="text-align:center;align-items:center;border:2px solid var(--dorado)"><span class="av" style="background:#C9A23F;width:64px;height:64px">${ic('docente').replace('<svg', '<svg style="width:34px;height:34px"')}</span><h3>La guía docente está en el Plan Docente</h3><p class="lead" style="text-align:center">Diez planes de clase de 45 minutos, conceptos clave con su definición, materiales, evidencias de aprendizaje y una rúbrica, para usar el libro con un grupo completo.</p><a class="btn oro" href="${esc(CFG.tienda || 'https://mielsy.org')}">Conocer el Plan Docente</a></div></div></section>`; return; }
  if (!veDocente()) { zonaAdultos('docente'); return; }
  app.innerHTML = `<section class="cap-hero" style="--cc:#C9A23F;min-height:min(46vh,420px)"><img src="${img(19)}" alt=""><div class="wrap"><div class="kick" style="color:#F2D99B">Guía para el docente</div><h1>Diez clases para pensar como científicos</h1></div></section>
  <section class="band"><div class="wrap">${bandaMuestra()}
    <nav class="indice no-print" aria-label="Contenido de la guía docente">${[['g-uso', 'Cómo usar la guía'], ['g-planes', '10 planes de clase'], ['g-glosario', 'Glosario'], ['g-rubrica', 'Rúbrica de evaluación']].map(([id, t]) => `<button class="btn sm ${id === 'g-rubrica' ? 'oro' : 'ghost'}" type="button" data-ir="${id}">${t}</button>`).join('')}<a class="btn sm oro" href="#aula">${ic('familia')}Mi aula: estudiantes</a><button class="btn sm" type="button" id="imp">${ic('imprimir')}Imprimir</button></nav>
    <p class="note" id="g-uso" style="margin-top:12px">Para proyectar en clase, abra la aventura y use A+ para agrandar el texto.</p>
    <div class="gcards">${G.docente.map(([t, d]) => `<div class="gcard"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join('')}</div>
    <h2 style="margin-top:44px" id="g-planes">Planes de clase</h2><div style="display:grid;gap:12px;margin-top:18px">
    ${L.caps.map(c => bloqueada(c.n) ? `<div class="guia" style="border:1px solid var(--line);border-left:6px solid ${X[c.n - 1].c};border-radius:16px;padding:14px 18px;opacity:.75;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b style="font:600 18px var(--t)">Aventura ${c.n}: ${esc(c.t)}</b><span class="note">${ic('candado').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} En el libro completo</span></div>` : `<details class="guia" ${CFG.muestra ? 'open' : ''} style="border-left:6px solid ${X[c.n - 1].c}"><summary>Aventura ${c.n}: ${esc(c.t)}</summary><div>
      <p class="note"><b>Gran pregunta:</b> ${esc(c.pregunta)}</p>${docenteHTML(c.n)}
      <p><b>Reto del libro:</b> ${esc(c.reto)}</p><p><b>Reflexión final:</b> ${esc(c.reflexion)}</p><p><b>Regla del laboratorio:</b> ${esc(c.regla)}</p>
      <div class="row"><a class="btn sm ghost" href="#aventura-${c.n}">Abrir la aventura</a><a class="btn sm ghost" href="#juego-${c.n}">Abrir el juego</a><button class="btn sm ghost" type="button" data-ir="g-rubrica">Evaluar con la rúbrica</button></div></div></details>`).join('')}</div>
    <h2 style="margin-top:44px" id="g-glosario">Glosario de conceptos clave</h2><p class="note" style="margin-top:6px">Definiciones sencillas para explicar en clase, en el orden en que aparecen en el libro.</p>
    ${CFG.muestra ? '<p class="note">En la muestra aparecen los conceptos de la Aventura 1. El libro completo trae los 38 conceptos de las 10 aventuras.</p>' : ''}<dl class="glosario">${[...new Set(X.filter((x, i) => !bloqueada(i + 1)).flatMap(x => x.docente.conceptos))].map(k => `<div><dt>${esc(k)}</dt><dd>${esc((window.GLOSARIO || {})[k] || '')}</dd></div>`).join('')}</dl>
    <section class="rubrica" id="g-rubrica"><div class="kick">Evaluación formativa</div><h2>Rúbrica del pensamiento científico MIELSY</h2>
    <p style="max-width:70ch;margin-top:8px">Sirve para las diez aventuras. Evalúa cuatro habilidades que el libro entrena en cada sesión. Observe a cada estudiante durante el reto, el juego y la reflexión final, y ubíquelo en el nivel que mejor describe lo que hizo. No es una calificación: muestra hacia dónde acompañarlo.</p>
    <div class="scroll" style="margin-top:16px"><table class="tab stack rub"><thead><tr><th>Habilidad</th><th class="n1">Logrado</th><th class="n2">En proceso</th><th class="n3">Inicial</th></tr></thead><tbody>${G.rubrica.map(r => `<tr>${r.map((v, i) => `<td class="${i ? 'n' + i : ''}" data-l="${['Habilidad', 'Logrado', 'En proceso', 'Inicial'][i]}">${i ? esc(v) : '<b>' + esc(v) + '</b>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="note" style="margin-top:10px">Sugerencia: aplíquela al terminar las aventuras 1, 5 y 10 para ver el avance del grupo. La misión de verificación y la libreta del científico de cada estudiante sirven como evidencia.</p></section>
  </div></section>`;
  $('#imp').onclick = () => { $$('details.guia').forEach(d => d.open = true); imprimir(); };
  $$('[data-ir]').forEach(bt => bt.onclick = () => { const t = document.getElementById(bt.dataset.ir); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

function zonaAdultos(que) {
  app.innerHTML = `<section class="band"><div class="wrap" style="max-width:760px"><div class="ficha" style="text-align:center;align-items:center">
    <span class="av" style="background:#13233D;width:64px;height:64px">${ic('candado').replace('<svg', '<svg style="width:32px;height:32px"')}</span>
    <h3>Esta sección es para adultos</h3><p class="lead" style="text-align:center">La guía ${que === 'docente' ? 'para el docente' : 'para la familia'} se abre con un perfil de ${que === 'docente' ? 'docente' : 'familia o docente'} y el PIN de adultos.</p>
    <div class="row" style="justify-content:center"><button class="btn oro" type="button" id="zaBtn">Soy un adulto</button><a class="btn ghost" href="#aventuras">Volver a las aventuras</a></div></div></div></section>`;
  $('#zaBtn').onclick = abrirP;
}

/* ---------- PIN de adultos ---------- */
let pinCb = null;
function pedirPIN(motivo, cb) {
  const dl = $('#dlgPin'); pinCb = cb;
  const crear = !S.pin;
  $('#pinTit').textContent = crear ? 'Crear el PIN de adultos' : 'PIN de adultos';
  $('#pinTxt').textContent = crear ? 'Elija 4 números que solo conozcan los adultos. Protegerá la guía para la familia, la guía docente y los perfiles de adulto.' : motivo;
  $('#pin2Wrap').hidden = !crear; $('#pinOlv').hidden = crear; $('#pinRec').hidden = true; $('#pinMsg').textContent = '';
  $('#pin1').value = ''; $('#pin2').value = ''; dl.dataset.modo = crear ? 'crear' : 'pedir';
  dl.showModal(); setTimeout(() => $('#pin1').focus(), 50);
}
function okPIN() {
  const dl = $('#dlgPin'), a = $('#pin1').value.trim(), m = $('#pinMsg');
  if (!/^\d{4}$/.test(a)) { m.textContent = 'El PIN debe tener 4 números.'; return; }
  if (dl.dataset.modo === 'crear') { if (a !== $('#pin2').value.trim()) { m.textContent = 'Los dos PIN no coinciden.'; return; } S.pin = hashPin(a); save(); toast('PIN de adultos creado.'); }
  else if (hashPin(a) !== S.pin) { m.textContent = 'PIN incorrecto.'; $('#pin1').value = ''; sfx('no'); return; }
  S.adultoHasta = Date.now() + MIN_ADULTO * 60000; save();
  dl.close(); const cb = pinCb; pinCb = null; if (cb) cb();
}
function olvidePIN() {
  const r = $('#pinRec'); r.hidden = false;
  if (CFG.titular) { r.innerHTML = `<p class="note">Para crear un PIN nuevo, escriba el correo con el que se compró el libro.</p><input type="text" id="recV" autocomplete="off" placeholder="correo@ejemplo.com"><button class="btn sm" type="button" id="recOk">Restablecer</button>`; }
  else { const a = 12 + Math.floor(Math.random() * 7), b = 13 + Math.floor(Math.random() * 6); r.dataset.k = a * b; r.innerHTML = `<p class="note">Pregunta para adultos: ¿cuánto es ${a} × ${b}?</p><input type="text" inputmode="numeric" id="recV" autocomplete="off"><button class="btn sm" type="button" id="recOk">Restablecer</button>`; }
  $('#recOk').onclick = () => { const v = $('#recV').value.trim().toLowerCase(); const bien = CFG.titular ? v === String(CFG.titular).trim().toLowerCase() : v === r.dataset.k;
    if (!bien) { $('#pinMsg').textContent = 'No coincide. Si necesita ayuda, escriba a soporte: direccion@mielsy.org'; return; }
    delete S.pin; save(); const cb = pinCb; pedirPIN('', cb); };
}
$('#pinOk').onclick = okPIN;
$('#pin1').onkeydown = $('#pin2').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); okPIN(); } };
$('#pinOlv').onclick = olvidePIN;
$('#pinNo').onclick = () => { pinCb = null; $('#dlgPin').close(); };

/* ---------- investigadores ---------- */
function pintarQuien() {
  const p = persona(); $('#quienAv').style.background = p.color; $('#quienAv').textContent = (p.nombre[0] || '?').toUpperCase(); $('#quienNom').textContent = p.nombre;
  $('#sonidoBtn').innerHTML = ic(S.sonido ? 'bocina' : 'mudo'); $('#sonidoBtn').title = S.sonido ? 'Efectos de sonido activados' : 'Efectos de sonido silenciados';
}
function abrirP() {
  const dl = $('#dlgP');
  $('#plist').innerHTML = S.parts.length ? S.parts.map(p => `<button class="pitem ${p.id === S.cur ? 'on' : ''}" type="button" data-id="${p.id}"><i class="av" style="background:${p.color}">${esc((p.nombre[0] || '?').toUpperCase())}</i><span><b>${esc(p.nombre)}</b><small>${ROL[p.rol]}${p.rol === 'nino' ? ' · ' + Object.keys((S.data[p.id] || {}).sellos || {}).length + ' sellos' + (p.clase ? ' · clase ' + verCodigo(p.clase) : '') : ' · con PIN'}</small></span></button><button class="pquitar" type="button" data-id="${p.id}" aria-label="Quitar a ${esc(p.nombre)}">Quitar</button>`).map(x => `<div class="prow">${x}</div>`).join('') : '<p class="note">Todavía no hay investigadores. Agrega el primero.</p>';
  $$('.pitem', dl).forEach(b => b.onclick = () => { const p = S.parts.find(x => x.id === b.dataset.id); const entra = () => { if (p.rol === 'nino') S.ultimoNino = p.id; S.cur = p.id; save(); dl.close(); pintarQuien(); route(); };
    if (p.rol !== 'nino' && p.id !== S.cur) { dl.close(); pedirPIN(`Para entrar como ${p.nombre} escriba el PIN de adultos.`, entra); } else entra(); });
  $$('.pquitar', dl).forEach(b => b.onclick = () => { const p = S.parts.find(x => x.id === b.dataset.id); dl.close();
    pedirPIN(`Para quitar a ${p.nombre} y borrar su pasaporte y su libreta, escriba el PIN de adultos.`, () => { S.parts = S.parts.filter(x => x.id !== p.id); delete S.data[p.id]; if (S.cur === p.id) S.cur = null; save(); pintarQuien(); route(); toast('Perfil quitado.'); }); });
  const rd = $('input[name=rol][value=docente]'); rd.closest('label').hidden = PLAN !== 'docente';
  let cu = $('#cuentaRow'); if (CFG.protegido && window.AV) { if (!cu) { cu = document.createElement('div'); cu.id = 'cuentaRow'; cu.className = 'note'; cu.style.cssText = 'border-top:1px solid var(--line);padding-top:12px'; $('#formP').append(cu); }
    cu.innerHTML = (CFG.estudiante ? `Estudiante de la clase ${esc(verCodigo(CFG.estudiante.clase))}` : `Cuenta: <b>${esc(CFG.cuentaEmail || '')}</b>`) + ' · <button class="btn sm ghost" type="button" id="salirBtn">Cerrar sesión en este dispositivo</button>';
    $('#salirBtn').onclick = () => { dl.close(); if (S.pin && !CFG.estudiante) pedirPIN('Para cerrar la sesión de este dispositivo, escriba el PIN de adultos.', () => AV.salir()); else AV.salir(); }; }
  $('#pNom').value = ''; dl.showModal();
}
$('#quienBtn').onclick = abrirP;
$('#pAdd').onclick = () => { const nom = $('#pNom').value.trim(); if (!nom) { $('#pNom').focus(); return; }
  const rol = ($('input[name=rol]:checked') || {}).value || 'nino', id = 'p' + Date.now().toString(36);
  const crea = () => { if (rol === 'nino' && !S.parts.some(p => p.rol === 'nino') && S.data.invitado) { S.data[id] = S.data.invitado; delete S.data.invitado; }
    S.parts.push({ id, nombre: nom, rol, color: COLORES[S.parts.length % COLORES.length] }); if (rol === 'nino') S.ultimoNino = id; S.cur = id; save(); pintarQuien(); route();
    toast(rol === 'nino' ? `¡Bienvenido al laboratorio, ${nom}!` : `Perfil de ${ROL[rol].toLowerCase()} creado. La zona de adultos está abierta.`); };
  $('#dlgP').close();
  if (rol === 'nino') crea(); else pedirPIN(`Para crear un perfil de ${ROL[rol].toLowerCase()} escriba el PIN de adultos.`, crea); };
$('#pNom').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#pAdd').click(); } };
$('#sonidoBtn').onclick = () => { S.sonido = !S.sonido; save(); pintarQuien(); sfx('ok'); };

app.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-gl]'); if (!g) return;
  const box = g.parentElement.nextElementSibling, k = g.dataset.gl, abierto = g.getAttribute('aria-expanded') === 'true';
  $$('[data-gl]', g.parentElement).forEach(x => x.setAttribute('aria-expanded', 'false'));
  if (abierto) { box.hidden = true; return; }
  g.setAttribute('aria-expanded', 'true'); box.hidden = false; box.innerHTML = `<b>${esc(k)}:</b> ${esc((window.GLOSARIO || {})[k] || '')}`; });

/* ---------- protección del contenido ---------- */
document.addEventListener('copy', e => { const a = document.activeElement; if (a && /TEXTAREA|INPUT/.test(a.tagName)) return; const s = getSelection(); if (s && s.anchorNode && app.contains(s.anchorNode)) { e.preventDefault(); toast('El contenido del libro está protegido. Editorial MIELSY®'); } });
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('img,.lectura,.lb')) e.preventDefault(); });
document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
if (CFG.licencia) { const a = document.createElement('div'); a.className = 'agua'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = Array.from({ length: 60 }, () => `<span>${esc(CFG.titular || '')} · ${esc(CFG.licencia)}</span>`).join(''); document.body.append(a); }

/* ---------- MODO AULA: clases, códigos y avances ---------- */
const ALF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const verifica = s => ALF[[...s].reduce((a, c, i) => a + ALF.indexOf(c) * (i + 1), 0) % ALF.length];
const nuevoCodigo = () => { let s = ''; for (let i = 0; i < 4; i++) s += ALF[Math.floor(Math.random() * ALF.length)]; return s + verifica(s); };
const limpiaCodigo = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const codigoValido = c => c.length === 5 && [...c].every(x => ALF.includes(x)) && verifica(c.slice(0, 4)) === c[4];
const verCodigo = c => c ? c.slice(0, 3) + '-' + c.slice(3) : '';
const normNom = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const desdeB64u = t => { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; const s = atob(t); return Uint8Array.from(s, c => c.charCodeAt(0)); };
async function empacar(obj, pre) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (window.CompressionStream) { try { const st = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw')); return pre + '.z.' + b64u(new Uint8Array(await new Response(st).arrayBuffer())); } catch (e) {} }
  return pre + '.p.' + b64u(raw);
}
async function desempacar(code) {
  const m = code.match(/^(MIELSY-[AR]1)\.([zp])\.([A-Za-z0-9_-]+)$/); if (!m) throw new Error('formato');
  let bytes = desdeB64u(m[3]);
  if (m[2] === 'z') { const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')); bytes = new Uint8Array(await new Response(st).arrayBuffer()); }
  return { tipo: m[1], datos: JSON.parse(new TextDecoder().decode(bytes)) };
}
const buscarCodigos = (t, pre) => (String(t || '').match(new RegExp(pre + '\\.[zp]\\.[A-Za-z0-9_-]+', 'g')) || []);
function avanceDe(p) {
  const d = S.data[p.id] || {}, corta = t => String(t || '').slice(0, 300);
  return { v: 1, c: p.clase, n: p.nombre, f: Date.now(), l: Object.keys(d.leidas || {}).map(Number), s: d.sellos || {}, q: d.quiz || {}, j: Object.keys(d.juegos || {}),
    r: Object.fromEntries(Object.entries(d.notas || {}).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, corta(v)])), g: (d.gratitud || []).length, b: (d.bienestar || []).length, p: (d.pulso || []).length };
}
const aulas = () => D().aulas || (D().aulas = []);
const fechaCorta = t => t ? new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' }) + ' ' + new Date(t).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : '';
const HAB = ['Observa', 'Pregunta', 'Explica', 'Cuida'], NIV = ['', 'Logrado', 'En proceso', 'Inicial'], MOM = [1, 5, 10];

/* --- el estudiante se une a una clase --- */
function abrirClase(paraActual) {
  const dl = $('#dlgClase'); dl.dataset.actual = paraActual ? '1' : '';
  $('#clCod').value = ''; $('#clNom').value = paraActual ? persona().nombre : ''; $('#clNomWrap').hidden = !!paraActual; $('#clMsg').textContent = '';
  dl.showModal(); setTimeout(() => $('#clCod').focus(), 50);
}
function unirseClase() {
  const c = limpiaCodigo($('#clCod').value), nom = $('#clNom').value.trim().replace(/\s+/g, ' '), msg = $('#clMsg');
  if (!codigoValido(c)) { msg.textContent = 'Ese código no es válido. Revisa que tenga 5 letras o números, como te lo dio tu docente.'; sfx('no'); return; }
  if (!$('#dlgClase').dataset.actual && nom.split(' ').length < 2) { msg.textContent = 'Escribe tu nombre y tu apellido, para que tu docente te reconozca.'; return; }
  if ($('#dlgClase').dataset.actual && persona().id !== 'invitado') { const p = S.parts.find(x => x.id === S.cur); p.clase = c; }
  else { const id = 'p' + Date.now().toString(36); if (!S.parts.some(p => p.rol === 'nino') && S.data.invitado) { S.data[id] = S.data.invitado; delete S.data.invitado; }
    S.parts.push({ id, nombre: nom, rol: 'nino', color: COLORES[S.parts.length % COLORES.length], clase: c }); S.cur = id; S.ultimoNino = id; }
  save(); $('#dlgClase').close(); pintarQuien(); route(); confeti(); sfx('win');
  toast(`¡Ya estás en la clase ${verCodigo(c)}! Cuando tu docente lo pida, envía tu avance desde tu pasaporte.`);
}
$('#clOk').onclick = unirseClase;
$('#clNo').onclick = () => $('#dlgClase').close();
$('#clCod').onkeydown = $('#clNom').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); unirseClase(); } };

/* --- tarjeta de clase en el pasaporte del estudiante --- */
function tarjetaClaseHTML() {
  const p = persona();
  if (p.rol !== 'nino') return '';
  if (CFG.estudiante && p.clase === CFG.estudiante.clase) { const u = window.AV ? AV.ultimoEnvio() : 0;
    return `<div class="ficha no-print aula-env" style="margin-top:22px"><div class="row" style="justify-content:space-between"><div><div class="kick">Mi clase</div><h3>${esc(CFG.estudiante.claseNombre || 'Clase')} · ${verCodigo(p.clase)}</h3></div><button class="btn oro" type="button" id="envYa">${ic('estrella')}Enviar mi avance ahora</button></div>
      <p class="fb si" style="margin:0">Tu avance le llega solo a tu docente cada vez que lees, juegas o ganas un sello.<span id="ultEnv">${u ? 'Último envío: ' + fechaCorta(u) : 'Todavía no se ha enviado.'}</span></p></div>`; }
  if (CFG.protegido) return '';
  if (!p.clase) return `<div class="ficha no-print" style="margin-top:22px;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px"><div><h3>¿Tu docente te dio un código de clase?</h3><p class="note">Únete a tu clase para enviarle tu avance.</p></div><button class="btn" type="button" id="unirmeYa">Unirme a mi clase</button></div>`;
  return `<div class="ficha no-print aula-env" style="margin-top:22px"><div class="row" style="justify-content:space-between"><div><div class="kick">Mi clase</div><h3>Código ${verCodigo(p.clase)}</h3></div><button class="btn oro" type="button" id="envAv">${ic('estrella')}Enviar mi avance al docente</button></div>
    <ol class="pasos-n"><li>Toca <b>«Enviar mi avance al docente»</b>.</li><li>Toca <b>«Copiar mi código de avance»</b>.</li><li>Pégalo en el mensaje que tu docente te indicó (WhatsApp, correo o la plataforma del colegio) y envíalo.</li></ol>
    <div id="avBox"></div></div>`;
}
function activarTarjetaClase() {
  const y = $('#envYa'); if (y) y.onclick = async () => { y.disabled = true; const r = await AV.enviarAvance(avanceDe(persona())); y.disabled = false;
    if (r.ok) { sfx('ok'); $('#ultEnv').textContent = 'Último envío: ' + fechaCorta(Date.now()); toast('¡Avance enviado a tu docente!'); } else toast('No se pudo enviar. Revisa tu internet.'); };
  const u = $('#unirmeYa'); if (u) u.onclick = () => abrirClase(persona().id !== 'invitado');
  const e = $('#envAv'); if (!e) return;
  e.onclick = async () => {
    const p = persona(), code = await empacar(avanceDe(p), 'MIELSY-A1'), d = D();
    const txt = `Avance de ${p.nombre} · Aventuras Científicas MIELSY · ${Object.keys(d.sellos).length} sellos\n${code}`;
    $('#avBox').innerHTML = `<label><b>Tu código de avance</b><textarea id="avTxt" readonly style="font:13px/1.4 ui-monospace,monospace;min-height:90px">${esc(txt)}</textarea></label>
      <div class="row"><button class="btn" type="button" id="avCop">Copiar mi código de avance</button><span class="guardado" id="avMsg"></span></div>
      <p class="note">Incluye tus aventuras leídas, tus sellos, tus juegos y lo que escribiste en tus retos y reflexiones. Puedes enviarlo las veces que quieras: tu docente siempre verá el más reciente.</p>`;
    $('#avCop').onclick = async () => { try { await navigator.clipboard.writeText(txt); $('#avMsg').textContent = '¡Copiado! Ahora pégalo en el mensaje para tu docente.'; sfx('ok'); } catch (er) { const t = $('#avTxt'); t.focus(); t.select(); $('#avMsg').textContent = 'Mantén presionado el texto y elige «Copiar».'; } };
  };
}

/* --- vistas del docente --- */
let aulaSel = null, alumnoSel = null, AULA_INFO = null, panelCargado = {};
const enlaceLibro = () => { try { return new URL(CFG.APP_URL || 'app.html', location.href).href.split('?')[0]; } catch (e) { return ''; } };
async function sincronizarClases() {
  const r = await AV.api('avClases'); if (!r.ok) { AULA_INFO = { error: r.error }; return; }
  const A = aulas(); r.clases.forEach(c => { const a = A.find(x => x.codigo === c.codigo); if (!a) A.push({ codigo: c.codigo, nombre: c.nombre, creada: Date.now(), alumnos: {}, servidor: true }); else a.servidor = true; });
  AULA_INFO = r; save();
}
async function cargarPanel(a, forzar) {
  if (!CFG.aulaServidor || !a.servidor || (panelCargado[a.codigo] && !forzar)) return;
  panelCargado[a.codigo] = true;
  const r = await AV.api('avPanel', { codigo: a.codigo }); if (!r.ok) { toast('No se pudo actualizar la clase. Revise su internet.'); return; }
  r.estudiantes.forEach(e => { const k = normNom(e.nombre), x = a.alumnos[k] || (a.alumnos[k] = { lista: false, rub: {} });
    x.nombre = x.nombre || e.nombre; x.unido = true; if (e.avance && (!x.av || (e.avance.f || 0) > (x.av.f || 0))) { x.av = e.avance; x.recibido = e.avance.f; } });
  save(); if (location.hash === '#aula' && aulaSel === a.codigo) vAula();
  if (forzar) toast('Avances actualizados.');
}
function vAula() {
  if (PLAN !== 'docente') { location.hash = 'docente'; return; }
  if (!veDocente()) { zonaAdultos('docente'); return; }
  if (CFG.aulaServidor && !AULA_INFO) { app.innerHTML = '<section class="band"><div class="wrap"><h2>Mi aula</h2><p class="note" style="margin-top:12px"><span class="spin"></span> Cargando sus clases…</p></div></section>'; sincronizarClases().then(() => { if (location.hash === '#aula') vAula(); }); return; }
  const A = aulas(); if (!A.find(a => a.codigo === aulaSel)) aulaSel = A.length ? A[0].codigo : null;
  const a = A.find(x => x.codigo === aulaSel);
  app.innerHTML = `<section class="band"><div class="wrap">
    <div class="kick">Modo aula · ${esc(persona().nombre)}</div><h2>Mi aula</h2>
    <p class="lead" style="margin-top:8px">Cada estudiante usa el libro en su propio dispositivo, en el colegio o en casa. Usted crea la clase, comparte un código y recibe aquí el avance de cada uno.</p>
    ${CFG.aulaServidor && AULA_INFO && !AULA_INFO.error ? `<div class="ficha" style="margin-top:16px;flex-direction:row;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between"><div><b>Estudiantes conectados: ${AULA_INFO.usados} de ${AULA_INFO.cupo}</b><div class="barrita" style="width:220px;height:10px;margin-top:6px"><i style="width:${Math.min(100, AULA_INFO.usados / Math.max(1, AULA_INFO.cupo) * 100)}%"></i></div><span class="note">${AULA_INFO.vence ? 'Licencia escolar hasta el ' + fechaCorta(Date.parse(AULA_INFO.vence)) : ''}</span></div>
      ${AULA_INFO.coordinador && AULA_INFO.cupo > 35 ? '<button class="btn sm" type="button" id="invDoc">Invitar a un docente del colegio</button>' : ''}</div><div id="invBox"></div>` : ''}
    ${CFG.aulaServidor && AULA_INFO && AULA_INFO.error === 'SIN_PLAN_AULA' ? '<div class="fb no" style="margin-top:14px">Su licencia escolar terminó. Sus clases y avances siguen guardados aquí; para que sus estudiantes vuelvan a entrar, renueve el Plan Aula.</div>' : ''}
    ${CFG.protegido && !CFG.aulaServidor ? '<div class="aviso" style="margin-top:14px"><b>Su plan no incluye estudiantes.</b> Puede usar Mi aula para registrar avances que le envíen sus estudiantes con su propio libro. Para que entren con el código de clase sin comprar, necesita el Plan Aula.</div>' : ''}
    <details class="guia instr" ${A.length ? '' : 'open'} style="margin-top:18px"><summary>Cómo funciona, paso a paso</summary><div>${instruccionesAula()}</div></details>
    <div class="aula-top">
      <div class="ficha"><h3>${A.length ? 'Mis clases' : 'Paso 1 · Cree su primera clase'}</h3>
        ${A.length ? `<div class="fichas">${A.map(x => `<button class="tile ${x.codigo === aulaSel ? 'on' : ''}" type="button" data-aula="${x.codigo}">${esc(x.nombre)} · ${Object.keys(x.alumnos).length}</button>`).join('')}</div>` : ''}
        <div class="row"><input type="text" id="auNom" maxlength="40" placeholder="Nombre de la clase, por ejemplo: 5.º grado B" style="flex:1;min-width:220px"><button class="btn oro" type="button" id="auCrear">Crear clase</button></div></div>
    </div>
    ${a ? panelAula(a) : ''}
    <details class="guia" style="margin-top:22px"><summary>Respaldo de mis clases</summary><div>
      <p>Las clases y los avances se guardan <b>solo en este dispositivo</b>. Copie un respaldo de vez en cuando y guárdelo en su correo o en un documento. Si cambia de dispositivo, péguelo aquí para recuperar todo.</p>
      <div class="row"><button class="btn sm" type="button" id="resCop">Copiar respaldo</button><span class="guardado" id="resMsg"></span></div>
      <textarea id="resTxt" placeholder="Para restaurar, pegue aquí un respaldo (empieza con MIELSY-R1)" style="font:13px ui-monospace,monospace;min-height:70px"></textarea>
      <div><button class="btn sm ghost" type="button" id="resOk">Restaurar respaldo</button></div></div></details>
  </div></section>`;
  $$('[data-aula]').forEach(b => b.onclick = () => { aulaSel = b.dataset.aula; alumnoSel = null; vAula(); });
  const inv = $('#invDoc'); if (inv) inv.onclick = () => { $('#invBox').innerHTML = `<div class="ficha" style="box-shadow:none;margin-top:10px"><b>Invitar a un docente</b><p class="note">Recibirá por correo su acceso a la guía docente y a Mi aula hasta que termine la licencia del colegio. Sus estudiantes usan el mismo cupo.</p><div class="row"><input type="text" id="invMail" placeholder="correo@colegio.edu" style="flex:1;min-width:220px"><button class="btn oro" type="button" id="invOk">Enviar invitación</button></div><span class="guardado" id="invMsg"></span></div>`;
    $('#invOk').onclick = async () => { const r = await AV.api('avInvitarDocente', { email: $('#invMail').value.trim() }); $('#invMsg').textContent = r.ok ? 'Invitación enviada.' : r.error === 'LIMITE_DOCENTES' ? 'Llegó al máximo de docentes (' + r.max + ') para su cupo.' : r.error === 'EMAIL_INVALIDO' ? 'Revise el correo.' : 'No se pudo enviar.'; }; };
  $('#auCrear').onclick = async () => { const n = $('#auNom').value.trim(); if (!n) { $('#auNom').focus(); return; }
    if (CFG.aulaServidor) { const b = $('#auCrear'); b.disabled = true; const r = await AV.api('avCrearClase', { nombre: n }); b.disabled = false;
      if (!r.ok) { toast(r.error === 'SIN_PLAN_AULA' ? 'Su licencia escolar terminó.' : 'No se pudo crear la clase. Revise su internet.'); return; }
      A.push({ codigo: r.codigo, nombre: r.nombre, creada: Date.now(), alumnos: {}, servidor: true }); aulaSel = r.codigo; save(); sfx('win'); AULA_INFO = null; vAula(); toast(`Clase creada. Su código es ${verCodigo(r.codigo)}.`); return; }
    let c; do { c = nuevoCodigo(); } while (A.some(x => x.codigo === c));
    A.push({ codigo: c, nombre: n, creada: Date.now(), alumnos: {} }); aulaSel = c; save(); sfx('win'); vAula(); toast(`Clase creada. Su código es ${verCodigo(c)}.`); };
  $('#auNom').onkeydown = e => { if (e.key === 'Enter') $('#auCrear').click(); };
  $('#resCop').onclick = async () => { const code = await empacar(A, 'MIELSY-R1'); try { await navigator.clipboard.writeText(code); $('#resMsg').textContent = 'Respaldo copiado. Péguelo en un correo para usted.'; } catch (e) { $('#resTxt').value = code; $('#resMsg').textContent = 'Copie el texto del recuadro.'; } };
  $('#resOk').onclick = async () => { const cs = buscarCodigos($('#resTxt').value, 'MIELSY-R1'); if (!cs.length) { toast('No encontré un respaldo en el texto.'); return; }
    try { const { datos } = await desempacar(cs[0]); datos.forEach(x => { const y = A.find(z => z.codigo === x.codigo); if (!y) A.push(x); else Object.entries(x.alumnos).forEach(([k, v]) => { const w = y.alumnos[k]; if (!w || (v.recibido || 0) > (w.recibido || 0)) y.alumnos[k] = { ...w, ...v, rub: { ...(w && w.rub), ...v.rub } }; }); });
      save(); vAula(); toast('Respaldo restaurado.'); } catch (e) { toast('El respaldo está incompleto o dañado.'); } };
  if (a) { activarPanel(a); cargarPanel(a); }
}
function instruccionesAula() {
  if (CFG.aulaServidor) return `<ol class="pasos-n grande">
    <li><b>Cree la clase.</b> Escriba su nombre (por ejemplo, «5.º grado B») y toque «Crear clase». El libro le da un <b>código de clase</b> de 5 letras y números.</li>
    <li><b>Comparta el código y el enlace del libro.</b> Imprima la <b>hoja para estudiantes y familias</b> o toque «Copiar mensaje para WhatsApp» y envíelo al grupo de la clase.</li>
    <li><b>Cada estudiante entra desde su dispositivo.</b> Abre el enlace del libro, toca <b>«Soy estudiante de una clase»</b> y escribe el código y su nombre y apellido. No necesita comprar nada. Sirve cualquier dispositivo, del colegio o de casa.</li>
    <li><b>Los estudiantes leen, juegan y ganan sus sellos.</b> Su avance le llega a usted solo, cada vez que avanzan.</li>
    <li><b>Revise el panel.</b> Toque «Actualizar avances» para ver lo más reciente de cada estudiante: aventuras leídas, sellos, juegos y lo que escribió.</li>
    <li><b>Evalúe.</b> Toque el nombre de un estudiante para ver su detalle y marcar la rúbrica en las aventuras 1, 5 y 10. Puede imprimir el informe o copiarlo a Excel.</li></ol>
    <div class="aviso"><b>Bueno saber</b><ul class="lim">
      <li>Cada estudiante que entra ocupa un lugar del cupo. Si un estudiante se va, quítelo desde su detalle y su lugar queda libre.</li>
      <li>Si un estudiante cambia de dispositivo, vuelve a entrar con el mismo código y el mismo nombre: recupera su avance y no ocupa otro lugar.</li>
      <li>Pídales que escriban siempre su nombre y apellido igual. Si alguien se une con otro nombre, aparecerá aparte.</li>
      <li>El avance incluye lo que el estudiante escribió en sus retos y reflexiones. Trátelo con la misma reserva que un cuaderno.</li>
      <li>Si un estudiante no tiene internet en casa, puede enviarle su código de avance desde su Pasaporte cuando se conecte; usted lo pega en «Recibir avances».</li></ul></div>`;
  return `<ol class="pasos-n grande">
    <li><b>Cree la clase.</b> Escriba su nombre (por ejemplo, «5.º grado B») y toque «Crear clase». El libro le da un <b>código de clase</b> de 5 letras y números.</li>
    <li><b>Comparta el código.</b> Imprima la <b>hoja para estudiantes y familias</b> o toque «Copiar mensaje para WhatsApp» y envíelo al grupo de la clase. Ahí van el código y las instrucciones.</li>
    <li><b>Cada estudiante se une desde su dispositivo.</b> En la portada del libro toca <b>«Soy estudiante de una clase»</b>, escribe el código y su nombre y apellido. Sirve cualquier dispositivo: del colegio o de casa. Cada niño usa siempre el mismo.</li>
    <li><b>Los estudiantes leen, juegan y ganan sus sellos.</b> Todo se guarda en su dispositivo.</li>
    <li><b>Pida el avance.</b> Cuando usted lo indique (por ejemplo, al terminar cada aventura), el estudiante abre su <b>Pasaporte</b>, toca <b>«Enviar mi avance al docente»</b>, copia su código de avance y se lo envía por WhatsApp, correo o la plataforma del colegio.</li>
    <li><b>Registre los avances.</b> Pegue aquí, en «Recibir avances», todo lo que le enviaron. Puede pegar muchos a la vez, incluso una conversación completa copiada: el libro encuentra los códigos solo.</li>
    <li><b>Evalúe.</b> Toque el nombre de un estudiante para ver sus sellos, sus respuestas y marcar la rúbrica en las aventuras 1, 5 y 10. Puede imprimir el informe o copiarlo a Excel.</li></ol>
    <div class="aviso"><b>Bueno saber</b><ul class="lim">
      <li>Si un estudiante se une con un nombre distinto al de su lista, aparecerá aparte. Pídale que use siempre su nombre y apellido completos.</li>
      <li>Si un estudiante cambia de dispositivo, empieza de cero en el nuevo. Usted conserva en el panel lo último que recibió.</li>
      <li>El avance incluye lo que el estudiante escribió en sus retos y reflexiones. Trátelo con la misma reserva que un cuaderno.</li>
      <li>Sus clases se guardan solo en este dispositivo. Use siempre el mismo y copie un respaldo de vez en cuando.</li></ul></div>`;
}
function filaAlumno(k, x) {
  const av = x.av; const ns = av ? Object.keys(av.s || {}).length : 0;
  return `<tr class="${k === alumnoSel ? 'sel' : ''}"><td data-l="Estudiante"><button class="alink" type="button" data-al="${esc(k)}">${esc(x.nombre)}</button>${x.lista && !av ? `<small class="note"> · ${x.unido ? 'ya entró, sin avance todavía' : CFG.aulaServidor ? 'aún no entra' : 'aún no envía'}</small>` : ''}${!x.lista ? '<small class="note"> · no estaba en la lista</small>' : ''}</td>
    <td data-l="Leídas" class="n">${av ? av.l.length : '—'}/10</td><td data-l="Sellos" class="n"><span class="barrita"><i style="width:${ns * 10}%"></i></span> ${av ? ns : '—'}</td><td data-l="Juegos" class="n">${av ? av.j.length : '—'}/11</td><td data-l="Último envío">${av ? fechaCorta(x.recibido) : '—'}</td></tr>`;
}
function panelAula(a) {
  const al = Object.entries(a.alumnos).sort((x, y) => x[1].nombre.localeCompare(y[1].nombre, 'es'));
  const env = al.filter(([, x]) => x.av).length;
  return `<div class="codigo-clase"><div><div class="kick" style="color:#E6C987">Código de la clase «${esc(a.nombre)}»</div><div class="cod">${verCodigo(a.codigo)}</div><p style="color:#C9D3E4">Los estudiantes lo escriben en «Soy estudiante de una clase».</p></div>
      <div class="row"><a class="btn oro" href="#hoja">${ic('imprimir')}Hoja para estudiantes y familias</a><button class="btn ghost" style="color:#F2D99B;border-color:#F2D99B" type="button" id="auWa">Copiar mensaje para WhatsApp</button></div></div>
    <div class="aula-grid">
      <div class="ficha"><h3>Recibir avances</h3><p class="note">Pegue aquí los mensajes de sus estudiantes. Puede pegar varios a la vez.</p>
        <textarea id="auPeg" placeholder="Pegue aquí los códigos de avance (empiezan con MIELSY-A1)" style="font:13px/1.4 ui-monospace,monospace"></textarea>
        <div><button class="btn oro" type="button" id="auReg">Registrar avances</button></div><div id="auRes"></div></div>
      <div class="ficha"><h3>Lista de la clase <span class="note">(opcional)</span></h3><p class="note">Escriba un nombre y apellido por línea. Así verá quién todavía no ha enviado su avance.</p>
        <textarea id="auLista" placeholder="Ana López&#10;Bruno Pérez&#10;…" style="font:16px/1.5 var(--b)">${esc(al.filter(([, x]) => x.lista).map(([, x]) => x.nombre).join('\n'))}</textarea>
        <div><button class="btn sm" type="button" id="auListaOk">Guardar lista</button></div></div>
    </div>
    <div class="ficha" style="margin-top:18px"><div class="row" style="justify-content:space-between"><h3>Estudiantes · ${al.length} (${env} con avance)</h3>
      <div class="row no-print">${CFG.aulaServidor && a.servidor ? '<button class="btn sm oro" type="button" id="auAct">Actualizar avances</button>' : ''}<button class="btn sm ghost" type="button" id="auXls">Copiar tabla para Excel</button><button class="btn sm ghost" type="button" id="auImp">${ic('imprimir')}Imprimir informe</button><button class="btn sm oro" type="button" id="auDip">🎓 Diplomas de la clase</button></div></div>
      ${al.length ? `<div class="scroll"><table class="tab stack aula-t"><thead><tr><th>Estudiante</th><th class="n">Leídas</th><th class="n">Sellos</th><th class="n">Juegos</th><th>Último envío</th></tr></thead><tbody>${al.map(([k, x]) => filaAlumno(k, x)).join('')}</tbody></table></div>` : '<p class="note">Todavía no hay estudiantes. Aparecerán cuando guarde la lista o registre el primer avance.</p>'}
      <div id="auDet"></div></div>
    <div class="row no-print" style="margin-top:12px"><button class="btn sm ghost" type="button" id="auBorrar" style="color:var(--bad);border-color:var(--bad)">Eliminar esta clase</button></div>`;
}
function activarPanel(a) {
  const act = $('#auAct'); if (act) act.onclick = () => cargarPanel(a, true);
  $('#auWa').onclick = async () => { const t = mensajeWA(a); try { await navigator.clipboard.writeText(t); toast('Mensaje copiado. Péguelo en el grupo de WhatsApp de la clase.'); } catch (e) { $('#auRes').innerHTML = `<textarea readonly style="min-height:200px;font:15px var(--b)">${esc(t)}</textarea>`; } };
  $('#auReg').onclick = async () => {
    const cs = buscarCodigos($('#auPeg').value, 'MIELSY-A1'), res = { nuevos: 0, act: 0, otra: 0, mal: 0, viejo: 0, nombres: [] };
    if (!cs.length) { $('#auRes').innerHTML = '<div class="fb no">No encontré códigos de avance. Asegúrese de pegar el mensaje completo; el código empieza con MIELSY-A1.</div>'; return; }
    for (const c of cs) { try { const { datos: v } = await desempacar(c);
        if (v.c !== a.codigo) { res.otra++; continue; }
        const k = normNom(v.n), x = a.alumnos[k];
        if (x && x.av && x.av.f >= v.f) { res.viejo++; continue; }
        a.alumnos[k] = { ...(x || { lista: false, rub: {} }), nombre: (x && x.nombre) || v.n, av: v, recibido: v.f }; x ? res.act++ : res.nuevos++; res.nombres.push(v.n);
      } catch (e) { res.mal++; } }
    save(); sfx(res.act + res.nuevos ? 'win' : 'no');
    const msg = [`${res.act + res.nuevos} avance${res.act + res.nuevos === 1 ? '' : 's'} registrado${res.act + res.nuevos === 1 ? '' : 's'}${res.nombres.length ? ': ' + res.nombres.join(', ') : ''}.`, res.nuevos ? `${res.nuevos} estudiante${res.nuevos === 1 ? '' : 's'} nuevo${res.nuevos === 1 ? '' : 's'} en la clase.` : '', res.viejo ? `${res.viejo} ya estaba${res.viejo === 1 ? '' : 'n'} al día.` : '', res.otra ? `${res.otra} corresponde${res.otra === 1 ? '' : 'n'} a otra clase (revise el código que usó el estudiante).` : '', res.mal ? `${res.mal} venía${res.mal === 1 ? '' : 'n'} incompleto${res.mal === 1 ? '' : 's'}: pida que lo copien de nuevo.` : ''].filter(Boolean).join(' ');
    vAula(); $('#auRes').innerHTML = `<div class="fb ${res.act + res.nuevos ? 'si' : 'no'}">${esc(msg)}</div>`; };
  $('#auListaOk').onclick = () => { const ns = $('#auLista').value.split('\n').map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
    Object.values(a.alumnos).forEach(x => x.lista = false);
    ns.forEach(n => { const k = normNom(n); a.alumnos[k] = { ...(a.alumnos[k] || { rub: {} }), nombre: (a.alumnos[k] && a.alumnos[k].nombre) || n, lista: true }; });
    Object.entries(a.alumnos).forEach(([k, x]) => { if (!x.lista && !x.av) delete a.alumnos[k]; });
    save(); vAula(); toast('Lista guardada.'); };
  $$('[data-al]').forEach(b => b.onclick = () => { alumnoSel = alumnoSel === b.dataset.al ? null : b.dataset.al; vAula(); const d = $('#auDet'); if (d && alumnoSel) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  if (alumnoSel && a.alumnos[alumnoSel]) detalleAlumno(a, alumnoSel);
  $('#auXls').onclick = async () => { const filas = [['Estudiante', 'Aventuras leídas', 'Sellos', 'Juegos', ...MOM.flatMap(m => HAB.map(h => `A${m} ${h}`)), 'Último envío']];
    Object.values(a.alumnos).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es')).forEach(x => filas.push([x.nombre, x.av ? x.av.l.length : '', x.av ? Object.keys(x.av.s).length : '', x.av ? x.av.j.length : '', ...MOM.flatMap(m => HAB.map((h, i) => NIV[((x.rub || {})[m] || {})[i] || 0])), x.av ? fechaCorta(x.recibido) : '']));
    try { await navigator.clipboard.writeText(filas.map(f => f.join('\t')).join('\n')); toast('Tabla copiada. Péguela en Excel o en Hojas de cálculo.'); } catch (e) { toast('No se pudo copiar en este navegador.'); } };
  $('#auImp').onclick = imprimir;
  $('#auDip').onclick = () => { diplomasClase(a); $('#auRes').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  $('#auBorrar').onclick = () => { const dl = $('#dlgPin'); pedirPIN(`Para eliminar la clase «${a.nombre}» y todos sus avances, escriba el PIN de adultos.`, () => { const A = aulas(); if (CFG.aulaServidor && a.servidor) AV.api('avEliminarClase', { codigo: a.codigo }); A.splice(A.indexOf(a), 1); aulaSel = null; AULA_INFO = null; save(); vAula(); toast('Clase eliminada.'); }); };
}
function detalleAlumno(a, k) {
  const x = a.alumnos[k], av = x.av; x.rub = x.rub || {};
  $('#auDet').innerHTML = `<div class="detalle"><div class="row" style="justify-content:space-between"><h3>${esc(x.nombre)}</h3><button class="btn sm ghost" type="button" id="detX">Cerrar</button></div>
    ${av ? `<p class="note">Último avance: ${fechaCorta(x.recibido)} · ${av.l.length}/10 leídas · ${Object.keys(av.s).length}/10 sellos · ${av.j.length}/11 juegos · ${av.p} mediciones de pulso · ${av.g} frascos de gratitud · ${av.b} acciones de bienestar</p>
    <div class="mini-sellos">${L.caps.map(c => { const xx = X[c.n - 1], s = av.s[c.n]; return `<div class="ms ${s ? 'on' : ''}" style="--cc:${xx.c}" title="${esc(c.t)}"><span>${s ? ic(xx.ic) : c.n}</span><small>${s ? (av.q[c.n] || '') + '/3' : av.l.includes(c.n) ? 'leída' : ''}</small></div>`; }).join('')}</div>
    ${L.caps.filter(c => av.r['reto' + c.n] || av.r['refl' + c.n]).map(c => `<div class="resp" style="border-left:5px solid ${X[c.n - 1].c}"><b>${c.n}. ${esc(c.t)}</b>${av.r['reto' + c.n] ? `<p><span class="note">Reto:</span> ${esc(av.r['reto' + c.n])}</p>` : ''}${av.r['refl' + c.n] ? `<p><span class="note">Reflexión:</span> ${esc(av.r['refl' + c.n])}</p>` : ''}</div>`).join('') || '<p class="note">Todavía no ha escrito retos ni reflexiones.</p>'}`
    : '<div class="fb no">Este estudiante todavía no ha enviado su avance.</div>'}
    <h4 style="margin-top:16px">Rúbrica del pensamiento científico</h4><p class="note">Marque el nivel observado al terminar las aventuras 1, 5 y 10.</p>
    <div class="scroll"><table class="tab rubx"><thead><tr><th>Habilidad</th>${MOM.map(m => `<th>Aventura ${m}</th>`).join('')}</tr></thead><tbody>${HAB.map((h, i) => `<tr><td><b>${h}</b></td>${MOM.map(m => `<td><select data-m="${m}" data-h="${i}" aria-label="${h}, aventura ${m}">${NIV.map((n, j) => `<option value="${j}" ${((x.rub[m] || {})[i] || 0) === j ? 'selected' : ''}>${n || '—'}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  $('#detX').onclick = () => { alumnoSel = null; vAula(); };
  if (CFG.aulaServidor && a.servidor && x.unido) { const d = document.createElement('div'); d.className = 'row no-print'; d.innerHTML = '<button class="btn sm ghost" type="button" style="color:var(--bad);border-color:var(--bad)">Quitar de la clase (libera su lugar)</button>'; $('#auDet .detalle').append(d);
    d.querySelector('button').onclick = () => pedirPIN(`Para quitar a ${x.nombre} de la clase, escriba el PIN de adultos.`, async () => { const r = await AV.api('avQuitarEstudiante', { codigo: a.codigo, nombre: x.nombre });
      if (r.ok || r.error === 'ESTUDIANTE_NO_ENCONTRADO') { delete a.alumnos[k]; alumnoSel = null; AULA_INFO = null; save(); vAula(); toast('Estudiante quitado. Su lugar quedó libre.'); } else toast('No se pudo quitar. Revise su internet.'); }); }
  $$('#auDet select').forEach(s => s.onchange = () => { const m = s.dataset.m; x.rub[m] = x.rub[m] || {}; x.rub[m][s.dataset.h] = +s.value; save(); toast('Rúbrica guardada.'); });
}
function mensajeWA(a) {
  if (CFG.aulaServidor && a.servidor) return `📚 *Aventuras Científicas MIELSY* · ${a.nombre}\n\n*Para entrar (solo la primera vez):*\n1. Abre este enlace en tu tablet, teléfono o computadora: ${enlaceLibro()}\n2. Toca «Soy estudiante de una clase».\n3. Escribe el código *${verCodigo(a.codigo)}* y tu nombre y apellido.\n\n¡Listo! Lee, juega y gana tus sellos: tu avance me llega solo.\n\nFamilias: no tienen que comprar nada. Usen siempre el mismo dispositivo y el mismo nombre. ¡Gracias!`;
  return `📚 *Aventuras Científicas MIELSY* · ${a.nombre}\n\nCódigo de nuestra clase: *${verCodigo(a.codigo)}*\n\n*Para unirte (solo la primera vez):*\n1. Abre el libro en tu dispositivo.\n2. En la portada toca «Soy estudiante de una clase».\n3. Escribe el código ${verCodigo(a.codigo)} y tu nombre y apellido.\n\n*Para enviar tu avance cuando te lo pida:*\n1. Abre tu Pasaporte.\n2. Toca «Enviar mi avance al docente».\n3. Toca «Copiar mi código de avance» y pégalo aquí en un mensaje para mí.\n\nFamilias: el libro guarda todo en el dispositivo del niño. Usen siempre el mismo dispositivo. ¡Gracias!`;
}
function vHoja() {
  if (!veDocente()) { zonaAdultos('docente'); return; }
  const a = aulas().find(x => x.codigo === aulaSel) || aulas()[0]; if (!a) { location.hash = 'aula'; return; }
  app.innerHTML = `<section class="band"><div class="wrap" style="max-width:820px"><div class="row no-print" style="margin-bottom:16px"><a class="btn sm ghost" href="#aula">${ic('izq')}Volver a Mi aula</a><button class="btn sm" type="button" id="imp">${ic('imprimir')}Imprimir la hoja</button></div>
    <div class="hoja"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="kick">Aventuras Científicas MIELSY</div><h2>Bienvenidos a nuestra clase de científicos</h2><p class="lead" style="margin-top:6px">${esc(a.nombre)}</p></div><img src="img/logo.png" alt="" style="width:80px;border-radius:50%"></div>
      <div class="hcod"><span>Código de la clase</span><b>${verCodigo(a.codigo)}</b></div>
      ${CFG.aulaServidor && a.servidor ? `<div class="hcod" style="background:var(--paper2);color:var(--ink)"><span style="color:var(--oro)">Enlace del libro</span><b style="font:700 clamp(16px,2.6vw,22px)/1.3 var(--b);letter-spacing:0;color:var(--azul);word-break:break-all">${esc(enlaceLibro())}</b></div>` : ''}
      <div class="hcols"><div><h3>Para unirte (solo la primera vez)</h3><ol class="pasos-n grande"><li>Abre el libro en tu dispositivo: tablet, teléfono o computadora${CFG.aulaServidor && a.servidor ? ', con el enlace de arriba' : ''}.</li><li>En la portada toca <b>«Soy estudiante de una clase»</b>.</li><li>Escribe el código <b>${verCodigo(a.codigo)}</b> y tu <b>nombre y apellido</b>.</li><li>¡Listo! Ya puedes leer, jugar y ganar tus sellos.</li></ol></div>
      ${CFG.aulaServidor && a.servidor ? '<div><h3>Tu avance</h3><ol class="pasos-n grande"><li>Cada vez que lees, juegas o ganas un sello, tu avance le llega solo a tu docente.</li><li>Si cambias de dispositivo, vuelve a entrar con el mismo código y el mismo nombre: recuperas tus sellos.</li></ol></div>' : '<div><h3>Para enviar tu avance</h3><ol class="pasos-n grande"><li>Abre tu <b>Pasaporte</b>.</li><li>Toca <b>«Enviar mi avance al docente»</b>.</li><li>Toca <b>«Copiar mi código de avance»</b>.</li><li>Pégalo en un mensaje para tu docente y envíalo.</li></ol></div>'}</div>
      <div class="aviso"><b>Para las familias</b><ul class="lim"><li>${CFG.aulaServidor && a.servidor ? 'No tienen que comprar nada: el colegio o el docente ya tiene la licencia.' : 'El libro guarda el progreso en el dispositivo del niño: usen siempre el mismo.'}</li><li>El código de avance incluye las aventuras leídas, los sellos y lo que el niño escribió en sus retos y reflexiones, para que el docente acompañe su aprendizaje.</li><li>Las guías para adultos están protegidas con un PIN: el niño solo ve su parte del libro.</li></ul></div>
      <p class="note" style="margin-top:14px">Editorial MIELSY® · Recurso educativo y de bienestar.</p></div></div></section>`;
  $('#imp').onclick = imprimir;
}

/* ---------- enrutador ---------- */
const VIEWS = { inicio: vInicio, aventuras: vAventuras, juegos: vJuegos, pasaporte: vPasaporte, libreta: vLibreta, familia: vFamilia, docente: vDocente, aula: vAula, hoja: vHoja };
function route() {
  pararVoz(); pararPaisaje(); limpiarTimers(); window.onscroll = null; $('#toast').classList.remove('on');
  const h = location.hash.slice(1) || 'inicio'; let m, base = h;
  if ((m = h.match(/^aventura-(\d+)$/))) { vAventura(+m[1]); base = 'aventuras'; }
  else if ((m = h.match(/^juego-(\d+|memorama)$/))) { vJuego(m[1]); base = 'juegos'; }
  else { (VIEWS[h] || vInicio)(); if (!VIEWS[h]) base = 'inicio'; if (h === 'hoja') base = 'aula'; }
  if (esAdulto()) { S.adultoHasta = Date.now() + MIN_ADULTO * 60000; save(); }
  $('#nav a[data-v=familia]').hidden = !esAdulto(); $('#nav a[data-v=aula]').hidden = !veDocente(); $('#nav a[data-v=docente]').hidden = !(veDocente() || (PLAN !== 'docente' && esAdulto()));
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === base));
  const on = $('#nav a.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  window.scrollTo(0, 0);
  document.title = (base === 'inicio' ? '' : ($('h1, h2', app) || {}).textContent + ' · ') + 'Aventuras Científicas MIELSY';
}
addEventListener('hashchange', route);
$('#yr').textContent = new Date().getFullYear();
if (CFG.protegido && window.AV) {
  const hidratar = () => $$('img[data-full]').forEach(im => { const n = +im.dataset.full; im.removeAttribute('data-full'); im.classList.add('cargando');
    AV.imagen(n, im.dataset.m === '1').then(src => { im.src = src; }).catch(() => {}).finally(() => im.classList.remove('cargando')); });
  new MutationObserver(hidratar).observe(document.body, { childList: true, subtree: true });
}
if (CFG.estudiante) {
  const e = CFG.estudiante;
  let p = S.parts.find(x => x.clase === e.clase && normNom(x.nombre) === normNom(e.nombre));
  if (!p) { p = { id: 'p' + Date.now().toString(36), nombre: e.nombre, rol: 'nino', color: COLORES[S.parts.length % COLORES.length], clase: e.clase }; S.parts.push(p); }
  S.cur = p.id; S.ultimoNino = p.id;
  let prev = null; try { prev = JSON.parse(sessionStorage.getItem('avPrevio')); sessionStorage.removeItem('avPrevio'); } catch (er) {}
  if (prev) { const d = D(); (prev.l || []).forEach(n => { d.leidas[n] = d.leidas[n] || 'recuperado'; }); Object.assign(d.sellos, prev.s || {}, d.sellos); Object.assign(d.quiz, prev.q || {}, d.quiz);
    (prev.j || []).forEach(k => { d.juegos[k] = d.juegos[k] || 'recuperado'; }); Object.entries(prev.r || {}).forEach(([k, v]) => { if (!d.notas[k]) d.notas[k] = v; }); toast('¡Bienvenido de vuelta! Recuperamos tus sellos.'); }
  save();
}
if (esAdulto() && !(S.adultoHasta > Date.now())) { S.cur = S.parts.some(p => p.id === S.ultimoNino) ? S.ultimoNino : null; save(); }
pintarQuien(); route();
}
