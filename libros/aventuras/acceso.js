/* Aventuras Científicas MIELSY® · Acceso al libro con la cuenta del Aula MIELSY
   · Quien compró entra con su correo y un código de 6 números (la misma cuenta del Aula).
   · Los estudiantes de una clase entran con el código de clase y su nombre con la inicial del apellido.
   · El libro llega cifrado: la central entrega la llave solo a quien tiene acceso. Al terminar carga app.js. */
{
const CFG = window.AVENTURAS_CFG || (window.AVENTURAS_CFG = {});
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get: k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} } };
const KEY_ESTADO = 'aventurasMIELSY.v1', KEY_EST = 'aventuras.estudiante.v1';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
function deviceId() { let d = LS.get('mielsy365.device'); if (!d || !/^[a-zA-Z0-9_-]{16,64}$/.test(d)) { const a = new Uint8Array(24); crypto.getRandomValues(a); d = 'd' + Array.from(a, x => x.toString(36).padStart(2, '0')).join('').slice(0, 40); LS.set('mielsy365.device', d); } return d; }
const nombreDisp = () => { const u = navigator.userAgent; return (/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Teléfono Android' : 'Tablet Android') : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Computadora Windows' : 'Dispositivo') + ' · Aventuras Científicas'; };
let EST = leer(KEY_EST, null);          // { etoken, nombre, clase, claseNombre }
const esEstudiante = () => !!(EST && EST.etoken);

async function api(action, data = {}) {
  try {
    const base = { action, deviceId: deviceId() };
    if (/^avE/.test(action) || action === 'avUnirse') { if (EST && EST.etoken) base.etoken = EST.etoken; }
    else { const t = LS.get('mielsy365.session'); if (t) base.token = t; }
    const r = await fetch(CFG.CENTRAL, { method: 'POST', body: JSON.stringify(Object.assign(base, data)) });
    return await r.json();
  } catch (e) { return { ok: false, error: 'RED' }; }
}
const ERR = {
  RED: 'No hay conexión con el servidor. Revise su internet e inténtelo de nuevo.',
  EMAIL_INVALIDO: 'Revise el correo: parece incompleto.', DATOS_INVALIDOS: 'Revise los datos e inténtelo de nuevo.',
  DEMASIADOS_INTENTOS: 'Demasiados intentos. Espere unos minutos.',
  CODIGO_VENCIDO: 'El código venció o ya se usó. Pida uno nuevo.', CODIGO_INCORRECTO: 'El código no es correcto. Revíselo.', CODIGO_INVALIDO: 'El código no es correcto o ya venció. Pida uno nuevo.',
  SIN_LICENCIA: 'Ese correo todavía no tiene Aventuras Científicas. Si acaba de comprar, espere un minuto y vuelva a intentarlo.',
  LIMITE_DISPOSITIVOS: 'Su libro ya está abierto en el máximo de dispositivos (3). Escríbanos a direccion@mielsy.org para liberar uno.',
  CODIGO_CLASE_INVALIDO: 'Ese código de clase no es válido. Revisa que tenga 5 letras o números.',
  NOMBRE_INCOMPLETO: 'Escribe tu nombre y la inicial de tu apellido. Por ejemplo: Ana M.',
  CLASE_NO_ENCONTRADA: 'No encontramos esa clase. Revisa el código con tu docente.',
  CLASE_VENCIDA: 'La licencia de tu clase terminó. Avísale a tu docente.',
  CUPO_LLENO: 'Tu clase ya está completa. Avísale a tu docente.',
  SESION_INVALIDA: 'Su sesión terminó. Vuelva a entrar.'
};
const err = c => ERR[c] || 'Hubo un problema. Inténtelo de nuevo.';
const COMPRA = () => CFG.AULA + 'comprar.html?producto=AVENTURAS';

/* ---------- cifrado: el libro y las ilustraciones llegan cifrados (AES-256-GCM) ---------- */
const b64 = t => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const LLAVES = {};
async function llave(k) { return LLAVES[k] || (LLAVES[k] = await crypto.subtle.importKey('raw', b64(k), 'AES-GCM', false, ['decrypt'])); }
async function descifrar(k, url) {
  const r = await fetch(url, { cache: 'force-cache' }); if (!r.ok) throw new Error('NO_ARCHIVO');
  const buf = new Uint8Array(await r.arrayBuffer());
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, await llave(k), buf.slice(12)));
}
const texto = u8 => JSON.parse(new TextDecoder().decode(u8));

/* ---------- pantalla de acceso ---------- */
function pantalla(html) {
  let el = $('#acceso');
  if (!el) { el = document.createElement('section'); el.id = 'acceso'; el.className = 'acceso'; document.body.prepend(el); }
  el.innerHTML = `<div class="acc-card"><img src="img/portada_m.webp" alt="" class="acc-portada"><div class="acc-tx">
    <div class="row" style="gap:10px"><img src="img/logo.png" alt="" style="width:46px;border-radius:50%;background:#fff"><div><div class="kick" style="margin:0">Editorial MIELSY · Aula MIELSY</div><h2 style="font-size:28px">Aventuras Científicas</h2></div></div>${html}</div></div>`;
  return el;
}
function inicio(msg) {
  const mail = new URLSearchParams(location.search).get('email') || LS.get('mielsy365.email') || '';
  pantalla(`<div class="acc-tabs" role="tablist"><button class="on" type="button" data-t="c">Compré el libro</button><button type="button" data-t="e">Soy estudiante de una clase</button></div>
    <div id="tC" class="acc-f"><label class="field">Correo de su compra<input type="email" id="aMail" autocomplete="email" value="${esc(mail)}" placeholder="correo@ejemplo.com"></label>
      <button class="btn oro" type="button" id="aEnv">Enviarme un código</button><p class="note">Es la misma cuenta del Aula MIELSY. Le enviaremos un código de un solo uso; no hay contraseñas.</p></div>
    <div id="tE" class="acc-f" hidden><label class="field">Código de tu clase<input type="text" id="eCod" class="pin" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="Ej.: K7Q-2X" style="letter-spacing:6px"></label>
      <label class="field">Tu nombre y la inicial de tu apellido<input type="text" id="eNom" maxlength="30" autocomplete="off" placeholder="Ej.: Ana M."></label>
      <button class="btn oro" type="button" id="eOk">Entrar a mi clase</button><p class="note">Tu docente te dio el código. No necesitas comprar nada ni escribir tu correo.</p></div>
    <div class="fb ${msg ? 'no' : ''}" id="aFb" ${msg ? '' : 'hidden'}>${esc(msg || '')}</div>
    <p class="note">¿Todavía no lo tiene? <a href="${esc(COMPRA())}">Ver planes en el Aula</a> · <a href="muestra/">Leer la muestra gratis</a> · <a href="${esc(CFG.AULA)}">← Aula</a></p>`);
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); $('#tC').hidden = b.dataset.t !== 'c'; $('#tE').hidden = b.dataset.t !== 'e'; $('#aFb').hidden = true; });
  $('#aEnv').onclick = pedirCodigo; $('#aMail').onkeydown = e => { if (e.key === 'Enter') pedirCodigo(); };
  $('#eOk').onclick = unirse; $('#eNom').onkeydown = e => { if (e.key === 'Enter') unirse(); };
}
const aviso = (m, bien) => { const f = $('#aFb'); f.hidden = false; f.className = 'fb ' + (bien ? 'si' : 'no'); f.innerHTML = m; };
async function pedirCodigo() {
  const email = $('#aMail').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { aviso(err('EMAIL_INVALIDO')); return; }
  $('#aEnv').disabled = true; aviso('<span class="spin"></span> Enviando el código…', true);
  const r = await api('enviarCodigo', { email }); $('#aEnv').disabled = false;
  if (!r.ok) { aviso(esc(err(r.error))); return; }
  LS.set('mielsy365.email', email);
  pantalla(`<p>Si <b>${esc(email)}</b> tiene una cuenta del Aula, le llegó un código de 6 números. Revise también la carpeta de correo no deseado.</p>
    <label class="field">Código<input type="text" id="aCod" class="pin" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"></label>
    <button class="btn oro" type="button" id="aOk">Entrar</button><div class="fb" id="aFb" hidden></div>
    <p class="note"><button class="btn sm ghost" type="button" id="aOtro">Usar otro correo o pedir otro código</button></p>`);
  setTimeout(() => $('#aCod').focus(), 50);
  const ir = async () => { const code = $('#aCod').value.replace(/\D/g, ''); if (code.length !== 6) { aviso('Escriba los 6 números.'); return; }
    $('#aOk').disabled = true; aviso('<span class="spin"></span> Comprobando…', true);
    const v = await api('verificarCodigo', { email, code, deviceName: nombreDisp() }); $('#aOk').disabled = false;
    if (v.ok && v.token) { LS.set('mielsy365.session', v.token); if (v.email) LS.set('mielsy365.email', v.email); EST = null; LS.set(KEY_EST, ''); return arrancar(); }
    aviso(esc(err(v.error))); };
  $('#aOk').onclick = ir; $('#aCod').onkeydown = e => { if (e.key === 'Enter') ir(); };
  $('#aOtro').onclick = () => inicio();
}
async function unirse() {
  const codigo = $('#eCod').value, nombre = $('#eNom').value.trim().replace(/\s+/g, ' ');
  if (nombre.split(' ').length < 2) { aviso(err('NOMBRE_INCOMPLETO')); return; }
  $('#eOk').disabled = true; aviso('<span class="spin"></span> Buscando tu clase…', true);
  EST = null; const r = await api('avUnirse', { codigo, nombre }); $('#eOk').disabled = false;
  if (!r.ok) { aviso(esc(err(r.error))); return; }
  EST = { etoken: r.token, nombre: r.nombre, clase: r.clase.codigo, claseNombre: r.clase.nombre, clave: r.clave }; guardar(KEY_EST, EST);
  if (r.previo) try { sessionStorage.setItem('avPrevio', JSON.stringify(r.previo)); } catch (e) {}
  arrancar();
}
function sinLibro(email) {
  pantalla(`<h3 style="margin-top:12px">Este correo todavía no tiene Aventuras Científicas</h3>
    <p>Entró como <b>${esc(email)}</b>. Si compró con otro correo, entre con ese. Si todavía no lo tiene, puede comprarlo en el Aula.</p>
    <div class="row" style="gap:10px;flex-wrap:wrap"><a class="btn oro" href="${esc(COMPRA())}">Ver planes en el Aula</a><button class="btn ghost" type="button" id="aOtro">Entrar con otro correo</button><a class="btn ghost" href="muestra/">Muestra gratis</a></div>`);
  $('#aOtro').onclick = async () => { await api('cerrarSesion', { token: LS.get('mielsy365.session') }); LS.set('mielsy365.session', ''); inicio(); };
}

/* ---------- progreso en la nube (compradores) ---------- */
let rev = 0, tGuardar = null, guardando = false;
const unir = (a, b) => { // une dos estados del libro sin perder lo hecho en ningún dispositivo
  if (!a) return b; if (!b) return a;
  const out = JSON.parse(JSON.stringify(a));
  (b.parts || []).forEach(p => { if (!out.parts.some(x => x.id === p.id)) out.parts.push(p); });
  if (!out.pin && b.pin) out.pin = b.pin;
  Object.entries(b.data || {}).forEach(([id, d]) => {
    const o = out.data[id] || (out.data[id] = {});
    ['leidas', 'sellos', 'quiz', 'juegos'].forEach(k => { o[k] = Object.assign({}, d[k] || {}, o[k] || {}); });
    o.notas = Object.assign({}, d.notas || {}, o.notas || {}); Object.entries(d.notas || {}).forEach(([k, v]) => { if (String(v || '').length > String(o.notas[k] || '').length) o.notas[k] = v; });
    ['gratitud', 'bienestar', 'pulso'].forEach(k => { const vis = new Set((o[k] || []).map(x => JSON.stringify(x))); o[k] = (o[k] || []).concat((d[k] || []).filter(x => !vis.has(JSON.stringify(x)))); });
    const au = o.aulas || []; (d.aulas || []).forEach(x => { const y = au.find(z => z.codigo === x.codigo); if (!y) au.push(x); else Object.entries(x.alumnos || {}).forEach(([k, v]) => { if (!y.alumnos[k] || ((v.recibido || 0) > (y.alumnos[k].recibido || 0))) y.alumnos[k] = Object.assign({}, y.alumnos[k], v); }); }); if (au.length) o.aulas = au;
  });
  return out;
};
async function subir() {
  if (guardando) { tGuardar = setTimeout(subir, 3000); return; }
  guardando = true;
  const local = leer(KEY_ESTADO, null);
  let r = await api('avGuardarProgreso', { doc: local, rev });
  if (!r.ok && r.error === 'CONFLICTO') { const m = unir(local, r.doc); rev = r.rev; guardar(KEY_ESTADO, m); r = await api('avGuardarProgreso', { doc: m, rev }); }
  if (r.ok) rev = r.rev;
  guardando = false;
}

/* ---------- avance del estudiante, automático ---------- */
let tAvance = null;
async function enviarAvance(av) { const r = await api('avEAvance', { avance: av }); if (r.ok) { EST.ultimoEnvio = Date.now(); guardar(KEY_EST, EST); } if (!r.ok && r.error === 'SESION_INVALIDA') salir(true); return r; }

/* ---------- ilustraciones cifradas ---------- */
const IMG = new Map();
function imagen(n, m) {
  const k = n + (m ? 'm' : '');
  if (IMG.has(k)) return IMG.get(k);
  const p = descifrar(CFG._k, 'img/p/il' + String(n).padStart(2, '0') + (m ? '_m' : '') + '.bin').then(u => URL.createObjectURL(new Blob([u], { type: 'image/webp' })));
  IMG.set(k, p); p.catch(() => IMG.delete(k));
  return p;
}

function salir(forzado) {
  if (esEstudiante()) { EST = null; LS.set(KEY_EST, ''); }
  else { const t = LS.get('mielsy365.session'); if (!forzado && t) api('cerrarSesion', { token: t }); LS.set('mielsy365.session', ''); ['k', 'kd', 'p', 't'].forEach(x => LS.set('mielsy365.av.' + x, '')); }
  location.href = location.pathname + (forzado ? '?salida=1' : '');
}

/* ---------- arranque ---------- */
async function arrancar() {
  pantalla('<p style="display:flex;gap:10px;align-items:center"><span class="spin"></span> Abriendo el Laboratorio MIELSY…</p>');
  const est = esEstudiante(); let k = '', kd = '', plan = 'familia', aula = null, email = '';
  if (est) {
    const r = await api('avEAcceso');
    if (r.ok) { k = r.clave; EST = Object.assign(EST, r.estudiante, { clave: k }); guardar(KEY_EST, EST); }
    else if (r.error === 'RED' && EST.clave) k = EST.clave;
    else { EST = null; LS.set(KEY_EST, ''); return inicio('Tu acceso a la clase terminó o se abrió en otro dispositivo. Vuelve a entrar con el código.'); }
  } else {
    const t = LS.get('mielsy365.session'); if (!t) return inicio();
    const s = await api('sesion');
    if (s && s.error === 'RED') {   // sin internet: se usa la llave guardada (30 días)
      if (LS.get('mielsy365.av.k') && Date.now() - Number(LS.get('mielsy365.av.t') || 0) < 30 * 864e5) { k = LS.get('mielsy365.av.k'); kd = LS.get('mielsy365.av.kd'); plan = LS.get('mielsy365.av.p') || 'familia'; email = LS.get('mielsy365.email'); }
      else return pantalla(`<div class="fb no">${err('RED')}</div><button class="btn oro" type="button" onclick="location.reload()">Reintentar</button>`);
    } else {
      const cu = s && s.ok && s.cuenta;
      if (!cu) { LS.set('mielsy365.session', ''); return inicio(err('SESION_INVALIDA')); }
      email = cu.email || LS.get('mielsy365.email');
      if ([].concat(cu.incluye || []).indexOf('aventuras') < 0) return sinLibro(email);
      const c = await api('avClave');
      if (!c.ok) return c.error === 'SIN_ACCESO_AVENTURAS' ? sinLibro(email) : inicio(err(c.error));
      k = c.clave; kd = c.claveDocente || ''; plan = c.plan; aula = c.aula;
      LS.set('mielsy365.av.k', k); LS.set('mielsy365.av.kd', kd); LS.set('mielsy365.av.p', plan); LS.set('mielsy365.av.t', String(Date.now()));
    }
  }
  let t;
  try {
    t = texto(await descifrar(k, 'contenido.bin'));
    if (kd) { const d = texto(await descifrar(kd, 'docente.bin'));
      (t.EXTRAS || []).forEach((x, i) => { x.docente = d.docente[i]; }); t.GLOSARIO = d.GLOSARIO; t.GUIA.docente = d.guiaDocente; t.GUIA.rubrica = d.rubrica; }
  } catch (e) { return pantalla(`<div class="fb no">No se pudo abrir el libro. Recargue la página; si sigue igual, escríbanos a direccion@mielsy.org.</div><button class="btn oro" type="button" onclick="location.reload()">Reintentar</button>`); }
  Object.assign(window, { LIBRO: t.LIBRO, EXTRAS: t.EXTRAS, GUIA: t.GUIA, GLOSARIO: t.GLOSARIO || {} });
  Object.assign(CFG, { _k: k, protegido: true, muestra: false, plan: est ? 'familia' : plan, licencia: est ? EST.nombre + ' · clase ' + EST.clase : email, titular: est ? '' : email,
    estudiante: est ? { nombre: EST.nombre, clase: EST.clase, claseNombre: EST.claseNombre } : null, aulaServidor: !est && !!aula, aula: aula, cuentaEmail: est ? '' : email, APP_URL: location.href.split('?')[0].split('#')[0] });
  if (!est) { // traer el progreso guardado en la nube y unirlo con el de este dispositivo
    const p = await api('avProgreso');
    if (p.ok) { rev = p.rev || 0; if (p.doc) guardar(KEY_ESTADO, unir(leer(KEY_ESTADO, null), p.doc)); }
    const pie = $('#licAv'); if (pie) { pie.hidden = false; pie.innerHTML = `Licencia personal de <b>${esc(email)}</b> · <a href="${esc(CFG.AULA)}#cuenta">Mi cuenta</a>`; }
  }
  window.AV = {
    api, imagen, salir: () => salir(false), modo: est ? 'estudiante' : 'cuenta', email,
    alGuardar: () => { if (est) return; clearTimeout(tGuardar); tGuardar = setTimeout(subir, 4000); },
    avance: av => { clearTimeout(tAvance); tAvance = setTimeout(() => enviarAvance(av), 8000); },
    enviarAvance, ultimoEnvio: () => (EST && EST.ultimoEnvio) || 0
  };
  const ac = $('#acceso'); if (ac) ac.remove();
  const sc = document.createElement('script'); sc.src = 'app.js?v=' + (CFG.VERSION || '1'); document.body.append(sc);
}
window.addEventListener('beforeunload', () => { if (tGuardar) { clearTimeout(tGuardar); subir(); } });

if (esEstudiante() || LS.get('mielsy365.session')) arrancar();
else inicio(new URLSearchParams(location.search).get('salida') ? 'Su sesión se cerró. Vuelva a entrar.' : '');
}
