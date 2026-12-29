/* Biblioteca de Investigación en Salud · Editorial MIELSY® — funciones comunes (Aula MIELSY)
   Utilidades, estadística básica, gráficos en canvas y registro de visitas en la central (sin datos personales). */
(function () {
'use strict';
const AULA = window.AULA_MIELSY || {};
const B = window.BIB = Object.assign(window.BIB || {}, {
  CENTRAL: (window.BIB && window.BIB.CENTRAL) || AULA.CENTRAL_API_URL || '',
  SOPORTE: AULA.SOPORTE || 'direccion@mielsy.org'
});
B.REVISION = !!(B.REVISION || /[?&]revision\b/.test(location.search));

/* ---------- utilidades ---------- */
B.$ = s => document.querySelector(s);
B.h = (tag, a = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in a) { const v = a[k]; if (v === false || v == null) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v); }
  kids.flat(9).forEach(x => x != null && x !== false && e.append(x.nodeType ? x : document.createTextNode(String(x))));
  return e;
};
B.LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
B.vibrar = ms => { try { navigator.vibrate && navigator.vibrate(ms || 8); } catch (e) {} };
B.libro = id => (B.LIBROS || []).find(l => l.id === id);
B.pad = n => String(n).padStart(3, '0');
B.portada = id => B.EMB ? B.EMB[id][1] : B.ASSETS + id + '-portada.webp';
/* Páginas: muestra en <id>-muestra.pak (libre) y el resto en <id>-NN.pak, cifradas con AES-256-GCM.
   Formato: 'MPK1' + uint32 (largo del encabezado) + encabezado JSON [[página, desde, largo], …] + imágenes WebP. */
const paks = {}, urls = {};
function leerPak(buf) {
  const v = new DataView(buf), n = v.getUint32(4, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), base = 8 + n, r = {};
  cab.forEach(([p, o, l]) => { r[p] = URL.createObjectURL(new Blob([new Uint8Array(buf, base + o, l)], { type: 'image/webp' })); });
  return r;
}
function bajarPak(id, k) {
  const nombre = id + '-' + (k ? String(k).padStart(2, '0') : 'muestra') + '.pak';
  return paks[nombre] = paks[nombre] || fetch(B.ASSETS + nombre).then(r => { if (!r.ok) throw new Error('pak'); return r.arrayBuffer(); })
    .then(async buf => { if (!k) return leerPak(buf); if (!B.LLAVE) throw new Error('sin llave');
      const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, B.LLAVE, new Uint8Array(buf, 12)); return leerPak(plano); })
    .catch(e => { delete paks[nombre]; throw e; });
}
B.urlPagina = async (id, n) => {
  if (B.EMB) { const u = (B.EMB[id] || {})[n]; if (!u) throw new Error('sin imagen'); return u; }
  const L = B.libro(id), k = (L.bloques || [])[n - 1] || 0, m = await bajarPak(id, k);
  if (!m[n]) throw new Error('sin página'); return m[n];
};
B.pagina = B.portada;
B.imgDiferida = (img, id, n) => {   // carga la imagen solo cuando se acerca a la pantalla
  const ir = () => B.urlPagina(id, n).then(u => { img.src = u; }).catch(() => { img.style.visibility = 'hidden'; });
  if (!('IntersectionObserver' in window)) return ir();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); ir(); } }, { rootMargin: '400px' }); io.observe(img);
};
B.esMuestra = (L, n) => !!(L.paginas[n - 1] && L.paginas[n - 1][2] & 1);
B.abierto = (L, n) => B.REVISION || !!B.LLAVE || B.esMuestra(L, n);

/* ---------- acceso con la cuenta del Aula (mielsy365.session) ---------- */
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
B.CUENTA = { email: '' };
B.api = (action, data) => fetch(B.CENTRAL, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data || {})) }).then(r => r.json()).catch(() => ({ ok: false, error: 'RED' }));
function deviceId() {
  let d = ls.get('mielsy365.device');
  if (!d || !/^[a-zA-Z0-9_-]{16,64}$/.test(d)) { const a = new Uint8Array(24); crypto.getRandomValues(a); d = 'd' + Array.from(a, x => x.toString(36).padStart(2, '0')).join('').slice(0, 40); ls.set('mielsy365.device', d); }
  return d;
}
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function usarLlave(k) { B.LLAVE = await crypto.subtle.importKey('raw', b64(k), 'AES-GCM', false, ['decrypt']); }
B.acceso = async () => {
  if (B.REVISION || B.EMB) return;
  const t = ls.get('mielsy365.session'); if (!t || !window.crypto || !crypto.subtle) return;
  const r = await B.api('sesion', { token: t, deviceId: deviceId() });
  if (r && r.error === 'RED') {   // sin conexión: la última llave guardada sirve 30 días
    const k = ls.get('mielsy365.bib.k'), tt = +(ls.get('mielsy365.bib.t') || 0);
    if (k && Date.now() - tt < 30 * 864e5) { try { await usarLlave(k); B.CUENTA.email = ls.get('mielsy365.bib.e') || ''; } catch (e) {} }
    return;
  }
  const cu = r && r.ok && r.cuenta; if (!cu) { ls.set('mielsy365.bib.k', ''); return; }
  B.CUENTA.email = cu.email || '';
  if ([].concat(cu.incluye || []).indexOf('bib') < 0) { ls.set('mielsy365.bib.k', ''); return; }
  const c = await B.api('bibClave', { token: t, deviceId: deviceId() });
  if (!c || !c.ok || !c.clave) return;
  await usarLlave(c.clave);
  ls.set('mielsy365.bib.k', c.clave); ls.set('mielsy365.bib.t', String(Date.now())); ls.set('mielsy365.bib.e', B.CUENTA.email);
};
const MSG = { RED: 'Sin conexión. Inténtalo de nuevo.', EMAIL_INVALIDO: 'Revisa el correo.', CODIGO_INCORRECTO: 'El código no coincide.', CODIGO_VENCIDO: 'El código venció. Pide uno nuevo.',
  SIN_LICENCIA: 'Este correo aún no tiene la biblioteca. Si acabas de comprar, espera un minuto y vuelve a intentarlo.', DEMASIADOS_INTENTOS: 'Demasiados intentos. Espera unos minutos.',
  LIMITE_DISPOSITIVOS: 'Tu biblioteca ya está abierta en el máximo de dispositivos (3). Escríbenos a direccion@mielsy.org para liberar uno.' };
B.entrar = (otro) => {
  const h = B.h, t = ls.get('mielsy365.session');
  const caja = h('div', { class: 'caja' }), velo = h('div', { class: 'ritual bib-modal', role: 'dialog', 'aria-modal': 'true' }, caja);
  const cerrar = () => velo.remove(); velo.addEventListener('click', e => { if (e.target === velo) cerrar(); });
  if (t && B.CUENTA.email && !otro) {
    caja.append(h('h2', {}, 'Mi cuenta'), h('p', {}, 'Entraste como ', h('b', {}, B.CUENTA.email), '.'),
      B.LLAVE ? null : h('p', {}, 'Este correo todavía no tiene la biblioteca completa. Si la compraste con otro correo, entra con ese.'),
      h('p', { class: 'fila-b' }, B.LLAVE ? h('a', { class: 'btn azul chico', href: B.AULA_URL + '#cuenta' }, 'Ir a mi cuenta del Aula') : h('a', { class: 'btn vino chico', href: B.VENTA.url }, 'Obtener la biblioteca'),
        B.LLAVE ? null : h('button', { class: 'btn claro chico', type: 'button', onclick: () => { cerrar(); B.entrar(true); } }, 'Entrar con otro correo'),
        h('button', { class: 'btn claro chico', type: 'button', onclick: () => B.api('cerrarSesion', { token: t }).then(() => { ls.set('mielsy365.session', ''); ls.set('mielsy365.bib.k', ''); location.reload(); }) }, 'Cerrar sesión'),
        h('button', { class: 'btn claro chico', type: 'button', onclick: cerrar }, 'Cerrar')));
    document.body.append(velo); return;
  }
  const em = h('input', { type: 'email', autocomplete: 'email', placeholder: 'tucorreo@ejemplo.com', class: 'bib-in' }), cod = h('input', { inputmode: 'numeric', maxlength: 6, placeholder: 'Código de 6 números', class: 'bib-in', hidden: true });
  const msg = h('p', { class: 'bib-err', role: 'alert' }), ok = h('button', { class: 'btn azul', type: 'button' }, 'Enviar código');
  em.value = ls.get('mielsy365.email') || ''; let paso = 1;
  ok.onclick = async () => {
    const e1 = (em.value || '').trim().toLowerCase(); msg.textContent = '';
    if (paso === 1) { ok.disabled = true; const r = await B.api('enviarCodigo', { email: e1 }); ok.disabled = false;
      if (!r || !r.ok) { msg.textContent = MSG[r && r.error] || 'No se pudo enviar el código.'; return; }
      ls.set('mielsy365.email', e1); paso = 2; cod.hidden = false; ok.textContent = 'Entrar'; cod.focus(); return; }
    const c = (cod.value || '').replace(/\D/g, ''); if (c.length !== 6) { msg.textContent = 'Escribe los 6 números.'; return; }
    ok.disabled = true; const r = await B.api('verificarCodigo', { email: e1, code: c, deviceId: deviceId(), deviceName: 'Biblioteca de Investigación en Salud' }); ok.disabled = false;
    if (!r || !r.ok || !r.token) { msg.textContent = MSG[r && r.error] || 'No se pudo entrar.'; return; }
    ls.set('mielsy365.session', r.token); location.reload();
  };
  caja.append(h('h2', {}, 'Entrar con mi correo'), h('p', {}, 'Escribe el correo con el que compraste. Te enviaremos un código de 6 números.'), em, cod, msg,
    h('p', { class: 'fila-b' }, ok, h('button', { class: 'btn claro chico', type: 'button', onclick: cerrar }, 'Cancelar')));
  velo.addEventListener('keydown', e => { if (e.key === 'Enter') ok.click(); });
  document.body.append(velo); (em.value ? (paso === 1 ? ok : cod) : em).focus();
};
/* Cinta del Aula: volver, cuenta y licencia */
B.cinta = () => {
  const h = B.h, pie = document.querySelector('.pie');
  if (pie && B.LLAVE && B.CUENTA.email) pie.prepend(h('span', { class: 'lic' }, 'Licencia personal de ', h('b', {}, B.CUENTA.email), ' · ', h('a', { href: B.AULA_URL + '#cuenta' }, 'Mi cuenta')), h('br'));
  const b = document.getElementById('btn-cuenta'); if (b) { b.textContent = B.CUENTA.email ? 'Mi cuenta' : 'Entrar'; b.onclick = () => B.entrar(); }
};
B.registrar = (tipo, producto, pagina, detalle) => {
  if (!B.CENTRAL || B.REVISION || B.EMB) return;
  const body = JSON.stringify({ action: 'registrar', tipo, producto: producto || 'BIBLIOTECA', pagina: pagina || '', detalle: detalle || '' });
  try { if (navigator.sendBeacon && navigator.sendBeacon(B.CENTRAL, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
  try { fetch(B.CENTRAL, { method: 'POST', body, mode: 'no-cors', keepalive: true }); } catch (e) {}
};
B.sinAcentos = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
B.num = (x, d = 2) => (x == null || !isFinite(x)) ? '—' : Number(x).toLocaleString('es', { minimumFractionDigits: 0, maximumFractionDigits: d });
B.leerNumeros = txt => String(txt || '').replace(/(\d),(\d)/g, '$1.$2').split(/[\s;\t\n|]+/).map(Number).filter(v => isFinite(v) && v !== '' );
B.campana = (freq = 784) => { try { const AC = B._ac = B._ac || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.16, AC.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 1.3); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + 1.4); } catch (e) {} };
B.confeti = (donde) => { const c = B.h('div', { class: 'confeti', 'aria-hidden': 'true' });
  for (let i = 0; i < 26; i++) c.append(B.h('i', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * .4}s;background:${['#cf9e4a', '#3f74b3', '#7b5aa6', '#5e7f37', '#c4473f'][i % 5]}` }));
  (donde || document.body).append(c); setTimeout(() => c.remove(), 2200); };

/* ---------- estadística ---------- */
const S = B.est = {};
S.suma = a => a.reduce((s, x) => s + x, 0);
S.media = a => a.length ? S.suma(a) / a.length : NaN;
S.varianza = a => { if (a.length < 2) return NaN; const m = S.media(a); return S.suma(a.map(x => (x - m) ** 2)) / (a.length - 1); };
S.de = a => Math.sqrt(S.varianza(a));
S.ordenar = a => [...a].sort((x, y) => x - y);
S.cuantil = (a, q) => { const o = S.ordenar(a), p = (o.length - 1) * q, b = Math.floor(p); return o[b + 1] !== undefined ? o[b] + (p - b) * (o[b + 1] - o[b]) : o[b]; };
S.mediana = a => S.cuantil(a, .5);
S.moda = a => { const f = new Map(); a.forEach(x => f.set(x, (f.get(x) || 0) + 1)); const mx = Math.max(...f.values()); if (mx === 1) return []; return [...f].filter(([, c]) => c === mx).map(([x]) => x); };
S.normCDF = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989422804 * Math.exp(-z * z / 2);
  const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
S.normInv = p => { // Acklam
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
    b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    c = [-.007784894002430293, -.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
    d = [.007784695709041462, .3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = .02425; let q, r;
  if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - .5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
};
function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .1208650973866179e-2, -.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + .5) * Math.log(t); let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
  for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break; }
  return h; }
S.betaInc = (a, b, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; };
S.tP2 = (t, gl) => S.betaInc(gl / 2, .5, gl / (gl + t * t));          // p bilateral de t con gl grados de libertad
S.pearson = (x, y) => { const mx = S.media(x), my = S.media(y); let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  const r = sxy / Math.sqrt(sxx * syy), b = sxy / sxx; return { r, b, a: my - b * mx, r2: r * r }; };
S.rangos = a => { const o = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(a.length); let i = 0, ties = 0;
  while (i < o.length) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; const rk = (i + j) / 2 + 1; const t = j - i + 1; if (t > 1) ties += t ** 3 - t;
    for (let k = i; k <= j; k++) r[o[k][1]] = rk; i = j + 1; } return { r, ties }; };
S.cronbach = filas => { // filas: sujetos × ítems
  const k = filas[0].length, items = Array.from({ length: k }, (_, j) => filas.map(f => f[j])), tot = filas.map(f => S.suma(f));
  const sv = S.suma(items.map(S.varianza)), vt = S.varianza(tot); const alfa = k / (k - 1) * (1 - sv / vt);
  const sinItem = items.map((_, j) => { if (k < 3) return NaN; const f2 = filas.map(f => f.filter((_, c) => c !== j)); return S.cronbach(f2).alfa; });
  const rit = items.map((it, j) => S.pearson(it, filas.map(f => S.suma(f) - f[j])).r);
  return { alfa, k, n: filas.length, sinItem, rit };
};

/* ---------- gráficos sencillos en canvas ---------- */
B.lienzo = (w = 720, hh = 360) => { const c = B.h('canvas', { width: w * 2, height: hh * 2, class: 'grafico', style: `aspect-ratio:${w}/${hh}` }); c._w = w; c._h = hh; const x = c.getContext('2d'); x.scale(2, 2); return c; };
B.ejes = (cv, xr, yr, o = {}) => {
  const x = cv.getContext('2d'), W = cv._w, H = cv._h, m = { l: 54, r: 18, t: 18, b: 40 };
  x.clearRect(0, 0, W, H); x.fillStyle = '#fffdf7'; x.fillRect(0, 0, W, H);
  const X = v => m.l + (v - xr[0]) / (xr[1] - xr[0] || 1) * (W - m.l - m.r), Y = v => H - m.b - (v - yr[0]) / (yr[1] - yr[0] || 1) * (H - m.t - m.b);
  x.strokeStyle = '#e3d9c3'; x.lineWidth = 1; x.font = '12px system-ui,sans-serif'; x.fillStyle = '#5b4630';
  const tick = (a, b, n) => { const st = Math.pow(10, Math.floor(Math.log10((b - a) / n || 1))), e = (b - a) / n / st, s = st * (e > 5 ? 10 : e > 2 ? 5 : e > 1 ? 2 : 1); const r = []; for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) r.push(+v.toFixed(10)); return r; };
  tick(yr[0], yr[1], 5).forEach(v => { x.beginPath(); x.moveTo(m.l, Y(v)); x.lineTo(W - m.r, Y(v)); x.stroke(); x.textAlign = 'right'; x.fillText(B.num(v, 2), m.l - 6, Y(v) + 4); });
  if (!o.sinX) tick(xr[0], xr[1], 8).forEach(v => { x.textAlign = 'center'; x.fillText(o.etqX ? o.etqX(v) : B.num(v, 2), X(v), H - m.b + 16); });
  x.strokeStyle = '#8a7350'; x.beginPath(); x.moveTo(m.l, m.t); x.lineTo(m.l, H - m.b); x.lineTo(W - m.r, H - m.b); x.stroke();
  if (o.tx) { x.textAlign = 'center'; x.fillText(o.tx, (W + m.l) / 2, H - 6); }
  if (o.ty) { x.save(); x.translate(13, (H - m.b + m.t) / 2); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.fillText(o.ty, 0, 0); x.restore(); }
  return { x, X, Y, m, W, H, inv: (px, py) => [xr[0] + (px - m.l) / (W - m.l - m.r) * (xr[1] - xr[0]), yr[0] + (H - m.b - py) / (H - m.t - m.b) * (yr[1] - yr[0])] };
};
B.rango = (a, pad = .08) => { const mn = Math.min(...a), mx = Math.max(...a), d = (mx - mn) || Math.abs(mx) || 1; return [mn - d * pad, mx + d * pad]; };

/* ---------- búsqueda en el texto de los libros ---------- */
const textos = {};
B.texto = async id => { if (textos[id]) return textos[id];
  textos[id] = fetch(B.TEXTO + id + '-texto.json').then(r => r.ok ? r.json() : []).then(a => a.map(t => ({ t, n: B.sinAcentos(t) }))).catch(() => []);
  return textos[id]; };
B.buscar = async (id, q, max = 40) => {
  const VACIAS = new Set(['de','la','el','los','las','del','y','e','o','u','en','a','al','por','para','con','un','una','se','que','su','sus','lo']);
  let pal = B.sinAcentos(q).split(/[\s,.;:]+/).filter(w => w.length > 1 && !VACIAS.has(w)); if (!pal.length) pal = B.sinAcentos(q).split(/\s+/).filter(w => w.length > 1); if (!pal.length) return [];
  const T = await B.texto(id), res = [];
  T.forEach((p, i) => { if (pal.every(w => p.n.includes(w))) { const k = p.n.indexOf(pal[0]), a = Math.max(0, k - 70);
    const cerr = p.t.charCodeAt(0) === 0;   // página fuera de la muestra: solo palabras clave, sin texto
    res.push({ libro: id, pag: i + 1, frag: cerr ? '' : (a ? '…' : '') + p.t.slice(a, k + 150).replace(/\s+/g, ' ') + '…', pal, peso: pal.reduce((s, w) => s + p.n.split(w).length - 1, 0) }); } });
  return res.sort((x, y) => y.peso - x.peso || x.pag - y.pag).slice(0, max);
};
B.resaltar = (frag, pal) => { const e = B.h('span'); let t = frag; const n = B.sinAcentos(t); let pos = 0; const marcas = [];
  pal.forEach(w => { let k = -1; while ((k = n.indexOf(w, k + 1)) >= 0) marcas.push([k, k + w.length]); });
  marcas.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (a < pos) return; e.append(t.slice(pos, a), B.h('mark', {}, t.slice(a, b))); pos = b; });
  e.append(t.slice(pos)); return e; };

/* ---------- pausa de enfoque (lo sensorial MIELSY, antes de estudiar) ---------- */
B.pausa = async () => {
  const h = B.h, orbe = h('div', { class: 'orbe' }), t = h('p', { class: 'orbe-txt' }, 'Deja el celular a un lado un minuto…');
  const cerrar = h('button', { class: 'btn claro chico', type: 'button' }, 'Cerrar');
  const r = h('div', { class: 'ritual', role: 'dialog', 'aria-label': 'Pausa de enfoque' }, h('div', { class: 'caja' }, h('div', { class: 'orbe-caja' }, orbe, t), cerrar));
  let vivo = true; cerrar.onclick = () => { vivo = false; r.remove(); }; document.body.append(r); cerrar.focus();
  for (let c = 1; c <= 3 && vivo; c++) for (const [txt, ms, cls] of [['Inhala…', 4000, 'crece'], ['Sostén…', 3000, 'quieto'], ['Suelta…', 6000, 'baja']]) {
    if (!vivo) break; t.textContent = txt + ' (' + c + '/3)'; orbe.className = 'orbe ' + cls; orbe.style.transitionDuration = ms + 'ms'; await new Promise(z => setTimeout(z, ms)); }
  if (vivo) { t.textContent = 'Mente clara: una pregunta, una página, un paso.'; B.campana(660); setTimeout(() => vivo && r.remove(), 2400); }
};
})();
