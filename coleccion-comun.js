/* Trece Puertas: Fábulas MIELSY® — funciones comunes (Aula MIELSY)
   Usa la MISMA central de pagos del Aula (config.js → CENTRAL_API_URL). No cambia nada del cobro. */
(function () {
'use strict';
const AULA = window.AULA_MIELSY || {};
const IEBI_BASE = (AULA.IEBI_URL || '').split('?')[0];
const C = window.COL13 = Object.assign(window.COL13 || {}, {
  ID: 'COL13',                                                   // producto en la central de pagos (Producto_COL13.gs)
  CENTRAL: AULA.CENTRAL_API_URL ? AULA.CENTRAL_API_URL.split('?')[0] + '?producto=COL13' : '',
  IEBI_URL: IEBI_BASE + '?org=ORGCOL13',                         // canal gratuito de la colección (MIELSY Clínico 2.10)
  IEBI_PAGO_URL: IEBI_BASE,                                      // evaluación con plan de 30 días (pago aparte)
  COMPRAR: n => 'comprar.html?producto=COL13&plan=VOL' + String(n).padStart(2, '0'),
  LECTOR: n => 'volumen.html?v=' + n,
  LIBRO365: 'index.html#libro-fabulas365',
  SOPORTE: AULA.SOPORTE || 'direccion@mielsy.org',
  PRECIO_USD: 2, TIPO_CAMBIO: 7.8
});
C.precioQ = () => Math.ceil(C.PRECIO_USD * C.TIPO_CAMBIO);

/* ---------- utilidades ---------- */
C.$ = s => document.querySelector(s);
C.h = (tag, a = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in a) { const v = a[k]; if (v === false || v == null) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v); }
  kids.flat(9).forEach(x => x != null && x !== false && e.append(x.nodeType ? x : document.createTextNode(String(x))));
  return e;
};
C.LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
C.vibrar = ms => { try { navigator.vibrate && navigator.vibrate(ms || 8); } catch (e) {} };
C.vol = n => (C.VOLS || []).find(v => v.n === Number(n));
C.registrar = (tipo, producto, pagina, detalle) => {   // visitas y clics (hoja «Actividad» de la central), sin datos personales
  if (!C.CENTRAL || C.REVISION || /[?&]revision/.test(location.search)) return;
  const body = JSON.stringify({ action: 'registrar', tipo, producto: producto || 'COL13', pagina: pagina || '', detalle: detalle || '' });
  try { if (navigator.sendBeacon && navigator.sendBeacon(C.CENTRAL, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
  try { fetch(C.CENTRAL, { method: 'POST', body, mode: 'no-cors', keepalive: true }); } catch (e) {}
};

/* ---------- central de pagos: la MISMA cuenta del Aula y de 365 Fábulas ----------
   Claves compartidas (texto plano, como en aula.js): mielsy365.device · mielsy365.session (token) · mielsy365.email */
const K_SES = 'mielsy365.session', K_DEV = 'mielsy365.device', K_MAIL = 'mielsy365.email', K_INC = 'mielsy.col13.incluye';
const RAW = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
C.dispositivo = () => {
  let d = RAW.get(K_DEV) || '';
  if (!/^[a-zA-Z0-9_-]{16,64}$/.test(d)) { const a = new Uint8Array(16); crypto.getRandomValues(a); d = 'd' + Array.from(a, x => x.toString(16).padStart(2, '0')).join(''); RAW.set(K_DEV, d); }
  return d;
};
C.nombreDispositivo = () => { const u = navigator.userAgent; return (/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Navegador') + ' · ' + new Date().toLocaleDateString('es'); };
C.sesion = () => { const t = RAW.get(K_SES); return t ? { token: t, email: RAW.get(K_MAIL) || '', incluye: C.LS.get(K_INC, []) } : null; };
const guardarSesion = r => { RAW.set(K_SES, r.token); if (r.cuenta) { RAW.set(K_MAIL, r.cuenta.email); C.LS.set(K_INC, r.cuenta.incluye || []); } };
C.api = async (action, data = {}, conSesion) => {
  if (!C.CENTRAL) return { ok: false, error: 'SIN_SERVIDOR' };
  const body = Object.assign({ action }, data);
  if (conSesion) { const s = C.sesion(); if (!s) return { ok: false, error: 'SESION_INVALIDA' }; body.token = s.token; body.deviceId = C.dispositivo(); }
  try { const r = await fetch(C.CENTRAL, { method: 'POST', body: JSON.stringify(body) }); const j = await r.json();
    if (conSesion && j && j.error === 'SESION_INVALIDA') { RAW.del(K_SES); C.LS.del(K_INC); }
    return j || { ok: false, error: 'ERROR_INTERNO' }; }
  catch (e) { return { ok: false, error: 'RED' }; }
};
C.enviarCodigo = email => C.api('enviarCodigo', { email });
C.verificarCodigo = async (email, code) => {
  const r = await C.api('verificarCodigo', { email, code, deviceId: C.dispositivo(), deviceName: C.nombreDispositivo() });
  if (r.ok) guardarSesion(r);
  return r;
};
C.liberar = async (ticket, liberar) => {
  const r = await C.api('liberarDispositivo', { ticket, liberar });
  if (r.ok) guardarSesion(r);
  return r;
};
C.refrescarCuenta = async () => {
  const r = await C.api('sesion', {}, true);
  if (r.ok) { RAW.set(K_MAIL, r.cuenta.email); C.LS.set(K_INC, r.cuenta.incluye || []); }
  return r;
};
C.salir = async () => { await C.api('cerrarSesion', {}, true); RAW.del(K_SES); C.LS.del(K_INC); };
C.tieneVolumen = n => { const s = C.sesion(); return !!(s && (s.incluye || []).includes('vol' + String(n).padStart(2, '0'))); };
C.MSG = {
  EMAIL_INVALIDO: 'Revise su correo: parece que falta algo.', CODIGO_INCORRECTO: 'El código no coincide. Revíselo e inténtelo de nuevo.',
  CODIGO_VENCIDO: 'El código venció o ya se usó. Pida uno nuevo.', DEMASIADOS_INTENTOS: 'Demasiados intentos. Espere unos minutos.',
  SIN_LICENCIA: 'Este correo todavía no tiene volúmenes comprados. Si acaba de pagar, espere un minuto y vuelva a intentarlo.',
  SIN_ACCESO_VOLUMEN: 'Su cuenta no incluye este volumen todavía.', SESION_INVALIDA: 'Su sesión terminó. Entre de nuevo con su correo.',
  LIMITE_DISPOSITIVOS: 'Ya usa este acceso en el máximo de dispositivos.', SIN_LIBERACIONES: 'Ya usó los cambios de dispositivo de este mes. Escríbanos y lo resolvemos.',
  TICKET_VENCIDO: 'Pasó demasiado tiempo. Vuelva a pedir un código.', RED: 'No hay conexión con el servidor. Revise su internet.',
  SIN_SERVIDOR: 'Falta configurar la central de pagos (config.js).', ERROR_INTERNO: 'El servidor tuvo un problema. Inténtelo de nuevo en un momento.'
};
C.msg = c => C.MSG[c] || C.MSG.ERROR_INTERNO;

/* ---------- formulario de acceso (correo + código), reutilizable ---------- */
C.formAcceso = (alEntrar, opciones = {}) => {
  const h = C.h, fb = h('p', { class: 'aviso oculto', role: 'status' });
  const email = h('input', { type: 'email', autocomplete: 'email', placeholder: 'su-correo@ejemplo.com', value: opciones.email || RAW.get(K_MAIL) || '' });
  const code = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', placeholder: '6 dígitos' });
  const paso2 = h('div', { class: 'oculto' }, h('label', {}, 'Código que le enviamos'), code);
  const b = h('button', { class: 'btn azul', type: 'submit' }, 'Enviarme un código');
  const avisar = (t, cls) => { fb.textContent = t; fb.className = 'aviso ' + (cls || ''); };
  const form = h('form', { class: 'acceso', novalidate: true }, h('label', {}, 'Correo con el que compró'), email, paso2, h('div', { style: 'margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center' }, b), fb);
  let enviado = false;
  form.onsubmit = async ev => {
    ev.preventDefault(); C.vibrar();
    const e = email.value.trim().toLowerCase();
    if (!enviado) {
      b.disabled = true; b.innerHTML = '<span class="girando"></span> Enviando…';
      const r = await C.enviarCodigo(e); b.disabled = false;
      if (!r.ok) { b.textContent = 'Enviarme un código'; return avisar(C.msg(r.error), 'mal'); }
      enviado = true; paso2.classList.remove('oculto'); b.textContent = 'Entrar'; code.focus();
      return avisar('Si ' + e + ' tiene volúmenes comprados, le llegó un código (revise también «Spam» o «Promociones»).');
    }
    b.disabled = true; b.innerHTML = '<span class="girando"></span> Entrando…';
    const r = await C.verificarCodigo(e, code.value.trim()); b.disabled = false; b.textContent = 'Entrar';
    if (r.ok) return alEntrar(r);
    if (r.error === 'LIMITE_DISPOSITIVOS') {
      avisar(C.msg(r.error) + (r.liberacionesRestantes > 0 ? ' Elija cuál dejar de usar:' : ''), 'mal');
      if (r.liberacionesRestantes > 0) fb.append(h('div', { style: 'display:flex;flex-direction:column;gap:6px;margin-top:8px' },
        (r.dispositivos || []).map(d => h('button', { class: 'btn claro chico', type: 'button', onclick: async () => { const x = await C.liberar(r.ticket, d.id); x.ok ? alEntrar(x) : avisar(C.msg(x.error), 'mal'); } }, 'Dejar de usar: ' + d.nombre))));
      return;
    }
    avisar(C.msg(r.error), 'mal');
  };
  return form;
};

/* ---------- sonido ambiente (se genera en el navegador: no descarga nada) ---------- */
let AC = null, nodos = null;
C.sonido = {
  activo: false,
  async alternar(btn) {
    if (this.activo) { this.parar(); } else { await this.iniciar(); }
    if (btn) btn.setAttribute('aria-pressed', String(this.activo));
    C.LS.set('mielsy.col13.sonido', this.activo);
  },
  async iniciar() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') await AC.resume();
      const g = AC.createGain(); g.gain.value = 0; g.connect(AC.destination);
      // lluvia suave: ruido marrón filtrado
      const len = 2 * AC.sampleRate, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      const ruido = AC.createBufferSource(); ruido.buffer = buf; ruido.loop = true;
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      const gr = AC.createGain(); gr.gain.value = 0.32; ruido.connect(lp).connect(gr).connect(g); ruido.start();
      // acorde cálido que respira (la mayor 9)
      const osc = [220, 277.18, 329.63, 493.88].map((f, i) => { const o = AC.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f;
        const og = AC.createGain(); og.gain.value = 0.018; const lfo = AC.createOscillator(); lfo.frequency.value = 0.07 + i * 0.023; const lg = AC.createGain(); lg.gain.value = 0.012;
        lfo.connect(lg).connect(og.gain); o.connect(og).connect(g); o.start(); lfo.start(); return [o, lfo]; });
      g.gain.linearRampToValueAtTime(0.9, AC.currentTime + 2.5);
      nodos = { g, ruido, osc }; this.activo = true;
    } catch (e) { this.activo = false; }
  },
  parar() {
    if (!nodos || !AC) { this.activo = false; return; }
    const n = nodos; n.g.gain.linearRampToValueAtTime(0, AC.currentTime + 1);
    setTimeout(() => { try { n.ruido.stop(); n.osc.forEach(([o, l]) => { o.stop(); l.stop(); }); } catch (e) {} }, 1100);
    nodos = null; this.activo = false;
  },
  campana(freq = 784) {   // pequeño «tin» al completar algo
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.18, AC.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 1.6); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + 1.7); } catch (e) {}
  }
};

/* ---------- resultado del IEBI guardado por iebi.html (mismo sitio) ---------- */
C.resultado = () => C.LS.get('mielsy.coleccion.resultado', null);
/* El IEBI (otro sitio) devuelve el resultado en la dirección: …/coleccion.html#resultado=<datos>.
   Se guarda en este navegador y la dirección queda limpia (#resultado). */
C.leerResultadoDeLaDireccion = () => {
  const m = location.hash.match(/^#resultado=([A-Za-z0-9_-]+)/);
  if (!m) return false;
  try {
    const b = m[1].replace(/-/g, '+').replace(/_/g, '/'), txt = decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4)))), o = JSON.parse(txt);
    if (Array.isArray(o.p) && o.p.length) C.LS.set('mielsy.coleccion.resultado', { fecha: o.f || new Date().toISOString(), prioridades: o.p.map(Number).slice(0, 3),
      D: Array.isArray(o.d) ? o.d.map(Number) : null, zD: String(o.z || '').split(''), zona: o.g || '', plan: o.pl ? { plan: o.pl, nombre: o.pn || '' } : null, comprarPlanUrl: C.IEBI_PAGO_URL });
  } catch (e) {}
  try { history.replaceState(null, '', location.pathname + location.search + '#resultado'); } catch (e) {}
  return true;
};
C.ZONA = { R: { n: 'Rojo', t: 'Necesita atención ahora', c: '#b23b3b' }, A: { n: 'Amarillo', t: 'Conviene cuidarla', c: '#b8860b' }, V: { n: 'Verde', t: 'Fortaleza para mantener', c: '#5e7f37' } };
})();
