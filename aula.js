'use strict';
/* Aula Mielsy® — usa la tienda y el servidor que ya cobran (Recurrente y PayPal). No cobra ni cambia nada de los pagos. */
const CFG = window.AULA_MIELSY || {};
const REV = !!window.AULA_REVISION;
const $ = id => document.getElementById(id);
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const K_DEV = 'mielsy365.device', K_SES = 'mielsy365.session', K_MAIL = 'mielsy365.email'; // las mismas claves del lector de 365 Fábulas
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const k in attrs) { if (attrs[k] == null) continue; if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } kids.flat().forEach(k => k != null && k !== false && e.append(k.nodeType ? k : document.createTextNode(k))); return e; };
const url = (k, hash) => { const u = CFG[k] || ''; return u ? u.split('#')[0] + (hash || '') : '#'; };
let toastTimer;
function notify(s) { $('toast').textContent = s; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 4400); }

/* ---------- servidor de la tienda (solo lectura de precios y acceso con código) ---------- */
async function api(action, data = {}) {
  if (!CFG.API_URL) return { ok: false, error: 'RED' };
  try { const r = await fetch(CFG.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data)) }); return (await r.json()) || { ok: false, error: 'ERROR_INTERNO' }; }
  catch (e) { return { ok: false, error: 'RED' }; }
}
const MSG = {
  RED: 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.',
  EMAIL_INVALIDO: 'Revisa el correo: parece incompleto.',
  DEMASIADOS_INTENTOS: 'Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.',
  CODIGO_INCORRECTO: 'El código no coincide. Usa el del correo más reciente.',
  CODIGO_VENCIDO: 'El código venció o ya se usó. Pide uno nuevo.',
  SIN_LICENCIA: 'Este correo no tiene una licencia activa. Si acabas de comprar, espera un minuto y vuelve a intentarlo.',
  TICKET_VENCIDO: 'Pasó demasiado tiempo. Vuelve a pedir un código.',
  DATOS_INVALIDOS: 'Faltan datos. Recarga la página e inténtalo de nuevo.',
  LIMITE_DISPOSITIVOS: 'Tu licencia ya está abierta en el máximo de dispositivos. Entra desde el lector para elegir cuál liberar.',
  ERROR_INTERNO: 'El servidor tuvo un problema. Inténtalo de nuevo en un momento.'
};
const msg = c => MSG[c] || MSG.ERROR_INTERNO;
function deviceId() {
  let d = LS.get(K_DEV);
  if (!d || !/^[a-zA-Z0-9_-]{16,64}$/.test(d)) { const a = new Uint8Array(24); crypto.getRandomValues(a); d = 'd' + Array.from(a, x => x.toString(36).padStart(2, '0')).join('').slice(0, 40); LS.set(K_DEV, d); }
  return d;
}
function nombreDispositivo() {
  const u = navigator.userAgent;
  const nav = /Edg\//.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Navegador';
  const so = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Android (teléfono)' : 'Android (tableta)') : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? (navigator.maxTouchPoints > 1 ? 'iPad' : 'Mac') : /CrOS/.test(u) ? 'Chromebook' : /Linux/.test(u) ? 'Linux' : 'dispositivo';
  return nav + ' en ' + so;
}

/* ---------- navegación (igual que la v10) ---------- */
function page(id, update = true) {
  if (/^libro-/.test(id)) { FOCO = id; ESP = 'todos'; TIPO = 'todos'; id = 'libros'; update = false; }
  else if (espacios().some(e => e.id === id)) { ESP = id; TIPO = 'todos'; id = 'libros'; update = false; renderCatalog(); }
  else if (id === 'cursos') { ESP = 'todos'; TIPO = 'curso'; id = 'libros'; update = false; renderCatalog(); }
  if (id !== 'nosotros' && (!$(id) || !$(id).classList.contains('page'))) id = 'inicio';
  const target = id === 'nosotros' ? 'inicio' : id;
  document.querySelectorAll('.page').forEach(x => x.hidden = x.id !== target);
  document.querySelectorAll('.nav [data-page]').forEach(x => { x.classList.toggle('active', x.dataset.page === id); if (x.dataset.page === id) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  if (update && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  if (id === 'ciencia') renderRefs();
  if (id === 'admin') renderAdminAccess();
  if (id === 'biblioteca') renderLibrary();
  if (id === 'acceso') renderAccess();
  if (id === 'acceso') $('access-nav').setAttribute('aria-current', 'page'); else $('access-nav').removeAttribute('aria-current');
  if (id === 'nosotros') $('nosotros').scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
  if (FOCO) setTimeout(enfocarLibro, 60);
}
/* Dentro de mielsy.org (iframe), las secciones con sesión se abren en una pestaña propia:
   así comparten la sesión y el dispositivo con el lector y no gastan un dispositivo más. */
const ENMARCO = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
const CON_SESION = ['acceso', 'biblioteca', 'admin'];
function ir(id) { if (ENMARCO && !REV && CON_SESION.includes(id)) { window.open(location.href.split('#')[0] + '#' + id, '_blank', 'noopener'); return; } page(id); }
document.querySelectorAll('[data-page]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); ir(el.dataset.page); }));
document.querySelectorAll('[data-page-link]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); ir(el.dataset.pageLink); }));
window.addEventListener('popstate', () => page(location.hash.slice(1), false));
document.querySelectorAll('[data-link]').forEach(a => { a.href = url(a.dataset.link, a.dataset.hash); });

/* ---------- catálogo con precios en vivo desde la tienda ---------- */
let CONF = null;
const EJEMPLO = { ok: true, ejemplo: true, tipoCambio: 7.8, recurrente: true, paypalClientId: 'x', planes: [
  { codigo: 'LIBRO', nombre: 'Libro digital', precio: 12, aLaVenta: true, incluye: ['libro'] },
  { codigo: 'PROGRAMA', nombre: 'Programa completo MIELSY', precio: 28, aLaVenta: true, incluye: ['libro', 'iebi', 'programa'], vigenciaMeses: 6 }] };
const quetzales = p => Math.ceil(p.precio * ((CONF && CONF.tipoCambio) || 7.8));
const usd = n => 'US$' + (n % 1 ? n.toFixed(2) : n);
let CONFC = null; // configuración de la central de pagos (libros nuevos)
function planesVenta() { return CONF && CONF.ok ? (CONF.planes || []).filter(p => p.aLaVenta && p.precio > 0 && !['RENOVACION', 'INSTITUCIONAL', 'PRO'].includes(p.codigo)) : []; }
function planesCentral(prod) { return CONFC && CONFC.ok ? (CONFC.planes || []).filter(p => p.producto === prod && p.aLaVenta && p.precio > 0 && !p.requisito) : []; }
const idLibro = L => 'libro-' + String(L.id || L.titulo).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function urlCompra(L) { return L.producto ? 'comprar.html?producto=' + encodeURIComponent(L.producto) : (L.tienda || CFG.TIENDA_URL || '').split('#')[0] + '#planes'; }
/* ---------- espacios del catálogo (v1.3): Infantil · General · Empresarial · Investigación ---------- */
const ESPACIOS_DEF = [
  { id: 'infantil', nombre: 'MIELSY Infantil', lema: 'Libros y juegos de razonamiento para niñas y niños' },
  { id: 'general', nombre: 'MIELSY General', lema: 'Bienestar, superación personal y juegos de lógica para adultos' },
  { id: 'empresarial', nombre: 'MIELSY Empresarial', lema: 'Libros y programas para equipos y organizaciones' },
  { id: 'investigacion', nombre: 'MIELSY Investigación', lema: 'Libros, cursos y diplomados para investigar con propósito' }];
const TIPOS = [['libro', 'Libros'], ['curso', 'Cursos y diplomados'], ['juego', 'Juegos'], ['programa', 'Programas']];
let ESP = 'todos', TIPO = 'todos';
const espacios = () => CFG.ESPACIOS || ESPACIOS_DEF;
const espDe = L => [].concat(L.espacio || 'general');
const tipoDe = L => { const t = String(L.tipo || 'libro'); return t === 'diplomado' ? 'curso' : t; };
function renderFiltros(items) {
  const bar = $('catalogo-filtros'); if (!bar) return;
  const min = CFG.MIN_POR_ESPACIO || 2, visibles = espacios().filter(e => items.filter(L => espDe(L).includes(e.id)).length >= min);
  if (ESP !== 'todos' && !visibles.some(e => e.id === ESP)) { const e = espacios().find(x => x.id === ESP); if (e && items.some(L => espDe(L).includes(e.id))) visibles.push(e); else ESP = 'todos'; }
  const enEsp = items.filter(L => ESP === 'todos' || espDe(L).includes(ESP)), tipos = TIPOS.filter(t => enEsp.some(L => tipoDe(L) === t[0]));
  if (TIPO !== 'todos' && !tipos.some(t => t[0] === TIPO)) TIPO = 'todos';
  const chip = (txt, act, fn, cls) => h('button', { class: 'chip' + (cls ? ' ' + cls : '') + (act ? ' on' : ''), type: 'button', 'aria-pressed': act ? 'true' : 'false', onclick: fn }, txt);
  const esp = espacios().find(e => e.id === ESP);
  bar.replaceChildren(...[
    visibles.length ? h('div', { class: 'esp-row', role: 'group', 'aria-label': 'Espacios MIELSY' },
      chip('Todo el catálogo', ESP === 'todos', () => { ESP = 'todos'; TIPO = 'todos'; history.replaceState(null, '', '#libros'); renderCatalog(); }),
      visibles.map(e => chip(e.nombre, ESP === e.id, () => { ESP = e.id; TIPO = 'todos'; history.replaceState(null, '', '#' + e.id); renderCatalog(); }, 'esp esp-' + e.id))) : null,
    esp ? h('p', { class: 'esp-lema' }, esp.lema) : null,
    tipos.length > 1 ? h('div', { class: 'tipo-row', role: 'group', 'aria-label': 'Tipo' },
      chip('Todo', TIPO === 'todos', () => { TIPO = 'todos'; renderCatalog(); }, 'small'),
      tipos.map(t => chip(t[1], TIPO === t[0], () => { TIPO = t[0]; renderCatalog(); }, 'small'))) : null].filter(Boolean));
  return enEsp.filter(L => TIPO === 'todos' || tipoDe(L) === TIPO);
}
function renderCatalog() {
  const box = $('catalogo'); box.replaceChildren();
  const lista = renderFiltros(CFG.LIBROS || []) || (CFG.LIBROS || []);
  for (const L of lista) {
    if (L.pagina) { // ficha que lleva a una sección del Aula (p. ej. el programa de bienestar)
      const qf = L.precio ? Math.ceil(L.precio * ((CONF && CONF.tipoCambio) || 7.8)) : 0;
      box.append(h('article', { class: 'card libro-card', id: idLibro(L) }, h('div', { class: 'product' }, h('div', {}, h('p', { class: 'tag' }, L.etiqueta || 'Programa'), h('h3', {}, L.titulo), h('p', {}, L.descripcion || ''),
          L.precio ? h('div', { class: 'price-box' }, h('p', { class: 'price-from' }, h('b', {}, usd(L.precio)), ' · o Q' + qf), L.notaPrecio ? h('p', { class: 'muted' }, L.notaPrecio) : null) : null)),
        h('div', { class: 'actions' }, h('button', { class: 'btn green', type: 'button', onclick: () => ir(L.pagina) }, L.boton || 'Conocer ›'))));
      continue;
    }
    const lector = L.lector || (L.producto || L.sinVenta ? '' : CFG.LECTOR_URL);
    const PR = L.accionPrecios && PRECIOS_PROPIOS[L.id];
    if (PR && PR.ok) { box.append(fichaConPrecios(L, PR, lector)); continue; }
    const conf = L.producto ? CONFC : CONF, ps = L.producto ? planesCentral(L.producto) : (L.usaPreciosTienda ? planesVenta() : []);
    const prodC = L.producto && CONFC && CONFC.ok ? (CONFC.productos || []).find(x => x.producto === L.producto) : null;
    const aLaVenta = L.sinVenta ? false : L.producto ? !!(prodC && prodC.activo && ps.length) : true;
    const precios = h('div', { class: 'price-box' });
    if (L.sinVenta) precios.append(h('p', { class: 'nota-gratis' }, L.notaVenta || 'Gratis y completo: sin registro, sin pago.'));
    else if (ps.length && aLaVenta) {
      const min = ps.reduce((a, b) => a.precio <= b.precio ? a : b), q = p => Math.ceil(p.precio * ((conf && conf.tipoCambio) || 7.8));
      precios.append(h('p', { class: 'price-from' }, 'Desde ', h('b', {}, usd(min.precio)), conf.recurrente ? ' · o Q' + q(min) : ''),
        ps.length <= (CFG.MAX_PLANES_FICHA || 3)
          ? h('ul', { class: 'plans-mini' }, ps.map(p => h('li', {}, h('span', {}, p.nombre), h('b', {}, usd(p.precio) + (conf.recurrente ? ' · Q' + q(p) : '')))))
          : h('p', { class: 'muted' }, ps.every(p => p.precio === min.precio) ? ps.length + ' opciones, todas a ' + usd(min.precio) + (conf.recurrente ? ' · Q' + q(min) : '') + '. Elige la tuya al pulsar «Comprar».' : ps.length + ' opciones. Elige la tuya al pulsar «Comprar».'));
      if (conf.ejemplo) precios.append(h('p', { class: 'muted' }, 'Precios de ejemplo: en la web publicada se leen en vivo.'));
    } else if (L.producto && CONFC && !aLaVenta) precios.append(h('p', { class: 'muted' }, 'Muy pronto a la venta. Mientras tanto, pruébalo gratis.'));
    else precios.append(h('p', { class: 'muted' }, conf ? 'Consulta los planes vigentes al pulsar «Comprar».' : 'Cargando precios…'));
    box.append(h('article', { class: 'card libro-card' + (L.sinVenta ? ' gratis' : '') + (idLibro(L) === DESTACADO ? ' destacado' : ''), id: idLibro(L) },
      L.sinVenta ? h('span', { class: 'badge-gratis' }, '★ GRATIS') : null,
      h('div', { class: 'product' },
        L.portada ? h('img', { class: 'cover', src: L.portada, alt: 'Portada de ' + L.titulo, loading: 'lazy', width: '120', height: '183' }) : h('div', { class: 'book', 'aria-hidden': 'true' }, h('span', {}, L.titulo)),
        h('div', {}, h('p', { class: 'tag' }, L.etiqueta || 'Libro digital'), h('h3', {}, L.titulo), h('p', {}, L.descripcion || ''),
          L.isbn ? h('p', { class: 'isbn' }, 'ISBN ' + L.isbn) : null, precios)),
      h('div', { class: 'actions' },
        L.muestra ? h('a', { class: 'btn green', href: L.muestra, target: '_blank', rel: 'noopener' }, L.sinVenta ? 'Leer gratis ›' : 'Probar gratis ›') : null,
        aLaVenta ? h('a', { class: 'btn blue', href: urlCompra(L), target: '_blank', rel: 'noopener' }, 'Comprar ›') : null,
        lector && !L.sinVenta ? h('a', { class: 'plain', href: lector, target: '_blank', rel: 'noopener' }, 'Ya lo tengo: entrar') : null)));
  }
  if (!lista.length) box.append(h('article', { class: 'card' }, h('h3', {}, 'Muy pronto'), h('p', {}, 'Estamos preparando nuevos títulos para este espacio.')));
  const prox = CFG.PROXIMOS || [];
  if (ESP === 'todos' && TIPO === 'todos') box.append(h('article', { class: 'card' }, h('p', { class: 'tag' }, 'Próximas incorporaciones'), h('h3', {}, 'Más libros MIELSY®'),
    prox.length ? h('ul', { class: 'soon-list' }, prox.map(t => h('li', {}, t))) : h('p', {}, 'Este catálogo está preparado para incorporar nuevas publicaciones interactivas sin cambiar la estructura de Aula Mielsy.'),
    h('p', { class: 'muted' }, 'Los títulos, portadas y precios se publicarán cuando estén confirmados.')));
  if (FOCO) enfocarLibro();
}
/* Ficha con los precios que da el propio producto (lanzamiento, fecha de apertura, precio regular e institucional) */
const PRECIOS_PROPIOS = {};
function fichaConPrecios(L, pr, lector) {
  const q = n => Math.ceil(n * (pr.tipoCambio || 7.8)), f = d => fecha(d), inst = (pr.institucional || []).length ? Math.min.apply(null, pr.institucional.map(x => x.precio)) : 0;
  const caja = h('div', { class: 'price-box' });
  if (pr.lanzamiento && pr.aLaVenta) caja.append(h('p', { class: 'oferta-tag' }, '★ Oferta de lanzamiento'), h('p', { class: 'price-from' }, h('b', {}, usd(pr.individual)), ' · o Q' + q(pr.individual), '  ', h('s', { class: 'muted' }, usd(pr.regular))), h('p', { class: 'muted' }, 'Hasta el ' + f(pr.hasta) + '. Después ' + usd(pr.regular) + '.'));
  else if (pr.proximo) caja.append(h('p', { class: 'oferta-tag' }, '★ Oferta de lanzamiento'), h('p', { class: 'price-from' }, h('b', {}, usd(pr.individual)), ' · o Q' + q(pr.individual), '  ', h('s', { class: 'muted' }, usd(pr.regular))), h('p', { class: 'muted' }, 'Inscripciones desde el ' + f(pr.abre) + ' hasta el ' + f(pr.hasta) + '. Mientras tanto, pruébalo gratis.'));
  else if (pr.aLaVenta) caja.append(h('p', { class: 'price-from' }, h('b', {}, usd(pr.individual)), ' · o Q' + q(pr.individual)));
  else caja.append(h('p', { class: 'muted' }, 'Muy pronto a la venta. Mientras tanto, pruébalo gratis.'));
  if (inst && (pr.aLaVenta || pr.proximo)) caja.append(h('p', { class: 'muted' }, 'Instituciones: ' + usd(inst) + ' por persona (desde 5).'));
  return h('article', { class: 'card libro-card' + (idLibro(L) === DESTACADO ? ' destacado' : ''), id: idLibro(L) },
    h('div', { class: 'product' },
      L.portada ? h('img', { class: 'cover', src: L.portada, alt: 'Portada de ' + L.titulo, loading: 'lazy', width: '120', height: '183' }) : h('div', { class: 'book', 'aria-hidden': 'true' }, h('span', {}, L.titulo)),
      h('div', {}, h('p', { class: 'tag' }, L.etiqueta || 'Libro digital'), h('h3', {}, L.titulo), h('p', {}, L.descripcion || ''), caja)),
    h('div', { class: 'actions' },
      L.muestra ? h('a', { class: 'btn green', href: L.muestra, target: '_blank', rel: 'noopener' }, 'Probar gratis ›') : null,
      pr.aLaVenta && pr.urlCompra ? h('a', { class: 'btn blue', href: pr.urlCompra, target: '_blank', rel: 'noopener' }, pr.lanzamiento ? 'Inscribirme con la oferta ›' : 'Inscribirme ›') : null,
      lector ? h('a', { class: 'plain', href: lector, target: '_blank', rel: 'noopener' }, 'Ya lo tengo: entrar') : null));
}
/* Enlace directo a un libro: …/aula-mielsy/#libro-<id> abre Libros y resalta ese libro */
let FOCO = null, DESTACADO = null;
function enfocarLibro() { const c = FOCO && $(FOCO); if (!c || $('libros').hidden) return; DESTACADO = FOCO; c.classList.add('destacado'); c.scrollIntoView({ block: 'center' }); FOCO = null; }
async function cargarPrecios() {
  renderCatalog();
  const central = (CFG.LIBROS || []).some(L => L.producto) && CFG.CENTRAL_API_URL;
  const [r, rc] = await Promise.all([api('config'), central ? fetch(CFG.CENTRAL_API_URL, { method: 'POST', body: JSON.stringify({ action: 'config' }) }).then(x => x.json()).catch(() => ({ ok: false })) : Promise.resolve(null)]);
  CONF = r.ok ? r : (REV ? EJEMPLO : { ok: false });
  CONFC = rc && rc.ok ? rc : (central ? { ok: false } : null);
  await Promise.all((CFG.LIBROS || []).filter(L => L.accionPrecios && CFG.CENTRAL_API_URL && !REV).map(L =>
    fetch(CFG.CENTRAL_API_URL, { method: 'POST', body: JSON.stringify({ action: L.accionPrecios }) }).then(x => x.json()).then(j => { PRECIOS_PROPIOS[L.id] = j; }).catch(() => {})));
  renderCatalog();
  if (DESTACADO && !$('libros').hidden && $(DESTACADO)) $(DESTACADO).scrollIntoView({ block: 'center' });
}

/* ---------- cuenta: la misma sesión del lector de 365 Fábulas ---------- */
let CUENTA = null, sesionRevisada = false;
const MUESTRA_CUENTA = { email: 'lectora@ejemplo.com', licencia: 'Programa completo MIELSY', incluye: ['libro', 'iebi', 'programa'], venceProg: new Date(Date.now() + 150 * 864e5).toISOString() };
async function comprobarSesion() {
  if (REV) { CUENTA = MUESTRA_CUENTA; sesionRevisada = true; return; }
  const t = LS.get(K_SES); sesionRevisada = true;
  if (!t) { CUENTA = null; return; }
  const r = await api('sesion', { token: t, deviceId: deviceId() });
  CUENTA = r.ok ? r.cuenta : null; // si la sesión no vale, el lector la renueva; aquí no se borra nada
}
const fecha = iso => { try { return new Date(iso).toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
function recursos(c) {
  const inc = new Set(c.incluye || []), out = [];
  if (inc.has('libro')) out.push(['365 Fábulas MIELSY®', 'Libro digital · de por vida', CFG.LECTOR_URL, 'Leer']);
  if (inc.has('iebi')) out.push(['Cuestionario IEBI-M13', 'Evaluación del bienestar integral de 13 dimensiones', CFG.IEBI_LECTORES_URL || CFG.IEBI_URL, 'Abrir']);
  if (inc.has('programa')) out.push(['Programa digital MIELSY®', c.venceProg ? 'Disponible hasta el ' + fecha(c.venceProg) : 'Asignado según tu resultado del IEBI-M13', CFG.LECTOR_URL, 'Abrir']);
  if (inc.has('pro')) out.push(['Uso profesional', 'Licencia profesional o institucional', CFG.LECTOR_URL, 'Abrir']);
  // Trece Puertas: Fábulas MIELSY® (COL13): cada volumen comprado aparece aquí (palabras de acceso vol01…vol13)
  const DIM13 = ['Física', 'Mental', 'Emocional', 'Espiritual', 'Creativa', 'Profesional', 'Económica', 'Familiar', 'Amor y Pareja', 'Social', 'Cultural', 'Medioambiental', 'Digital'];
  [...inc].filter(x => /^vol\d\d$/.test(x)).sort().forEach(x => { const n = parseInt(x.slice(3), 10);
    if (n >= 1 && n <= 13) out.push(['Trece Puertas · Volumen ' + n + ' · ' + DIM13[n - 1], 'Fábulas MIELSY® · de por vida', 'volumen.html?v=' + n, 'Leer']); });
  // Productos de la central con palabra de acceso (diplomados, cursos, libros nuevos): su ficha dice «palabra»
  (CFG.LIBROS || []).forEach(L => { if (L.palabra && inc.has(L.palabra)) out.push([L.titulo, L.etiqueta || 'Tu acceso', L.lector || L.muestra || '#', 'Entrar']); });
  return out;
}
function renderLibrary() {
  const list = $('mi-biblioteca'); list.replaceChildren();
  if (!sesionRevisada) { list.append(h('p', { class: 'muted' }, 'Comprobando tu sesión…')); return; }
  if (!CUENTA) {
    $('library-active-count').textContent = '0'; $('library-active-note').textContent = 'Entra con tu correo para verlos.';
    list.append(h('p', { class: 'muted' }, 'Aún no has entrado con tu correo en este navegador.'), h('button', { class: 'btn gold small', type: 'button', onclick: () => ir('acceso') }, 'Entrar en Mi acceso ›'));
    return;
  }
  const rs = recursos(CUENTA);
  $('library-active-count').textContent = rs.length; $('library-active-note').textContent = CUENTA.email + (REV ? ' · ejemplo' : '');
  list.append(...rs.map(([t, d, u, b]) => h('div', { class: 'library-entry' }, h('div', {}, h('strong', {}, t), h('span', {}, d)), h('a', { class: 'btn green small', href: u || '#', target: '_blank', rel: 'noopener' }, b + ' ›'))));
  if (CUENTA.venceProg) list.append(h('a', { class: 'plain', href: url('TIENDA_URL', '#renovar'), target: '_blank', rel: 'noopener' }, 'Renovar el programa'));
}
function renderAccess() {
  const on = !!CUENTA;
  $('access-guest').hidden = on && !REV; $('access-member').hidden = !on;
  $('access-nav').lastChild.textContent = on && !REV ? ' Mi cuenta' : ' Mi acceso';
  if (on) {
    $('member-eyebrow').textContent = REV ? 'EJEMPLO · ASÍ SE VE CON LA SESIÓN INICIADA' : 'SESIÓN INICIADA';
    $('member-email').textContent = CUENTA.email || '';
    const dd = []; if (CUENTA.licencia) dd.push(['Licencia', CUENTA.licencia + ' · personal e intransferible']);
    dd.push(['Accesos', recursos(CUENTA).map(r => r[0]).join(' · ') || '—']);
    if (CUENTA.venceProg) dd.push(['Programa', 'Hasta el ' + fecha(CUENTA.venceProg)]);
    $('member-data').replaceChildren(...dd.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
  }
}
function accessMode(register) {
  $('login-form').hidden = register; $('code-form').hidden = true; $('register-form').hidden = !register;
  $('login-tab').classList.toggle('selected', !register); $('register-tab').classList.toggle('selected', register);
  $('login-tab').setAttribute('aria-pressed', String(!register)); $('register-tab').setAttribute('aria-pressed', String(register));
  $('access-status').textContent = '';
}
$('login-tab').onclick = () => accessMode(false); $('register-tab').onclick = () => accessMode(true);
let correo = '', reloj;
function pedirCodigo(email) {
  $('login-form').hidden = true; $('code-form').hidden = false; $('login-code').value = '';
  $('code-info').replaceChildren('Si ', h('b', {}, email), ' tiene una licencia activa, recibirá un código de 6 dígitos en uno o dos minutos. Mire también en «Spam» o «Promociones».');
  let s = 60; const re = $('code-resend'); re.disabled = true; clearInterval(reloj);
  reloj = setInterval(() => { s--; re.textContent = s > 0 ? `Reenviar código (${s})` : 'Reenviar código'; if (s <= 0) { re.disabled = false; clearInterval(reloj); } }, 1000);
  $('login-code').focus();
}
$('login-form').onsubmit = async e => {
  e.preventDefault();
  const email = $('login-email').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $('access-status').textContent = msg('EMAIL_INVALIDO'); return; }
  if (REV) { correo = email; pedirCodigo(email); $('access-status').textContent = 'Revisión: no se envía ningún correo.'; return; }
  const b = $('login-send'); b.disabled = true; $('access-status').textContent = 'Enviando…';
  const r = await api('enviarCodigo', { email }); b.disabled = false;
  if (!r.ok) { $('access-status').textContent = msg(r.error); return; }
  correo = email; LS.set(K_MAIL, email); $('access-status').textContent = ''; pedirCodigo(email);
};
$('code-resend').onclick = async () => { if (REV) return; $('code-resend').disabled = true; const r = await api('enviarCodigo', { email: correo }); $('access-status').textContent = r.ok ? 'Código reenviado.' : msg(r.error); };
$('code-back').onclick = () => { clearInterval(reloj); $('code-form').hidden = true; $('login-form').hidden = false; $('access-status').textContent = ''; };
$('login-code').oninput = () => { const c = $('login-code'); c.value = c.value.replace(/\D/g, '').slice(0, 6); };
$('code-form').onsubmit = async e => {
  e.preventDefault();
  const code = $('login-code').value; if (!/^\d{6}$/.test(code)) { $('access-status').textContent = 'Escribe los 6 dígitos del código.'; return; }
  if (REV) { $('access-status').textContent = 'Revisión: en la web publicada aquí se comprueba el código con el servidor.'; return; }
  const b = $('code-go'); b.disabled = true; $('access-status').textContent = 'Comprobando…';
  const r = await api('verificarCodigo', { email: correo, code, deviceId: deviceId(), deviceName: nombreDispositivo() }); b.disabled = false;
  if (!r.ok) {
    $('access-status').replaceChildren(msg(r.error));
    if (r.error === 'LIMITE_DISPOSITIVOS') $('access-status').append(' ', h('a', { href: url('LECTOR_URL'), target: '_blank', rel: 'noopener' }, 'Abrir el lector ↗'));
    return;
  }
  clearInterval(reloj); LS.set(K_SES, r.token); CUENTA = r.cuenta; $('access-status').textContent = '';
  renderAccess(); renderLibrary(); notify('Sesión iniciada. Tus accesos están en Mi biblioteca.');
};

/* ---------- base científica (lista publicada en config.js) ---------- */
function refCard(r) {
  return h('article', { class: 'ref-item' }, h('div', { class: 'ref-top' }, h('span', { class: 'tag' }, r.category + ' · ' + r.year)), h('h3', {}, r.title), h('p', { class: 'muted' }, r.journal),
    h('div', { class: 'actions' }, /^https:\/\//i.test(r.url) ? h('a', { class: 'plain', href: r.url, target: '_blank', rel: 'noopener noreferrer' }, 'Consultar fuente original ↗') : null));
}
async function cargarPublicas() {
  if (!CFG.CENTRAL_API_URL || REV) return;
  try { const r = await fetch(CFG.CENTRAL_API_URL, { method: 'POST', body: JSON.stringify({ action: 'publicaciones' }) }).then(x => x.json());
    if (r && r.ok && Array.isArray(r.publicaciones) && r.publicaciones.length) { CFG.PUBLICACIONES = r.publicaciones; renderRefs(); } } catch (e) { /* se queda la lista de config.js */ }
}
function renderRefs() {
  const all = CFG.PUBLICACIONES || [], select = $('ref-category'), cat = select.value || 'all', q = $('ref-search').value.toLowerCase();
  select.replaceChildren(new Option('Todos los temas', 'all'), ...[...new Set(all.map(r => r.category))].sort().map(x => new Option(x, x)));
  select.value = [...select.options].some(o => o.value === cat) ? cat : 'all';
  const list = all.filter(r => (select.value === 'all' || r.category === select.value) && [r.title, r.category, r.journal].join(' ').toLowerCase().includes(q));
  $('public-refs').replaceChildren(...list.map(refCard));
  if (!list.length) $('public-refs').append(h('p', { class: 'callout' }, all.length ? 'No hay publicaciones que coincidan con la búsqueda.' : 'Consulta los perfiles académicos y la revista enlazados arriba.'));
}
$('ref-search').oninput = renderRefs; $('ref-category').onchange = renderRefs;

/* ---------- contacto: se envía directo a la dirección por la central (sin abrir el correo del visitante) ---------- */
const CMSG = { FALTA_NOMBRE: 'Escribe tu nombre completo.', EMAIL_INVALIDO: 'Revisa tu correo: parece incompleto.', FALTA_MOTIVO: 'Elige el motivo de tu consulta.', MENSAJE_CORTO: 'Escribe un mensaje un poco más largo (al menos 10 letras).', FALTA_CONSENTIMIENTO: 'Marca la casilla de autorización para poder responderte.', DEMASIADOS_INTENTOS: 'Ya recibimos varios mensajes desde este correo. Espera un rato antes de enviar otro.', RED: 'No hay conexión. Revisa tu internet e inténtalo de nuevo.' };
$('contact-form').onsubmit = async e => {
  e.preventDefault();
  const f = e.currentTarget, d = Object.fromEntries(new FormData(f)), b = $('send-contact'), st = $('contact-status');
  if (d.website) return;
  if (REV) { st.textContent = 'Revisión: en la web publicada el mensaje se envía directo a la dirección y se guarda en la hoja.'; return; }
  if (!CFG.CENTRAL_API_URL) { st.textContent = 'Escríbenos a ' + (CFG.SOPORTE || 'direccion@mielsy.org') + '.'; return; }
  b.disabled = true; st.textContent = 'Enviando…';
  let r; try { r = await fetch(CFG.CENTRAL_API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'contacto' }, d)) }).then(x => x.json()); } catch (err) { r = { ok: false, error: 'RED' }; }
  b.disabled = false;
  if (r && r.ok) { f.reset(); st.textContent = '¡Gracias! Recibimos tu mensaje y te responderemos a tu correo lo antes posible.'; notify('Mensaje enviado.'); }
  else st.textContent = CMSG[r && r.error] || 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbenos a ' + (CFG.SOPORTE || 'direccion@mielsy.org') + '.';
};

/* ---------- administración: panel de ventas real, solo lectura (Panel.gs) ---------- */
// Excel export: genuine Office Open XML, stored ZIP, no external library.
const enc=new TextEncoder();
const xml=v=>String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const crc32=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
function zipStore(files){let chunks=[],central=[],offset=0,size=0;for(const [name,value] of Object.entries(files)){const n=enc.encode(name),b=enc.encode(value),crc=crc32(b),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,crc,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);h.set(n,30);chunks.push(h,b);const ch=new Uint8Array(46+n.length),cv=new DataView(ch.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint32(16,crc,true);cv.setUint32(20,b.length,true);cv.setUint32(24,b.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);ch.set(n,46);central.push(ch);offset+=h.length+b.length;size+=ch.length}let end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function xlsx(sheets){const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pn='http://schemas.openxmlformats.org/package/2006/relationships',head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';let files={};files['[Content_Types].xml']=head+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`;files['_rels/.rels']=head+`<Relationships xmlns="${pn}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;files['xl/workbook.xml']=head+`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${sheets.map(([n],i)=>`<sheet name="${xml(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`;files['xl/_rels/workbook.xml.rels']=head+`<Relationships xmlns="${pn}">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${rel}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`;files['xl/styles.xml']=head+`<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF09275D"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;function col(n){let a='';for(n++;n;n=Math.floor((n-1)/26))a=String.fromCharCode(65+(n-1)%26)+a;return a}for(let i=0;i<sheets.length;i++){let [,rows,widths]=sheets[i];let range=`A1:${col(rows[0].length-1)}${rows.length}`;files[`xl/worksheets/sheet${i+1}.xml`]=head+`<worksheet xmlns="${ns}"><dimension ref="${range}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,j)=>`<col min="${j+1}" max="${j+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r,j)=>`<row r="${j+1}">${r.map((v,k)=>{const a=col(k)+(j+1);return typeof v==='number'&&Number.isFinite(v)?`<c r="${a}" s="2"><v>${v}</v></c>`:`<c r="${a}" t="inlineStr" s="${j===0?1:0}"><is><t xml:space="preserve">${xml(v??'')}</t></is></c>`}).join('')}</row>`).join('')}</sheetData><autoFilter ref="${range}"/></worksheet>`}return zipStore(files)}
function downloadBlob(blob,name){let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}

const SS = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
const FUENTES = [['central', 'Central de pagos MIELSY', CFG.CENTRAL_API_URL], ['tienda', 'Tienda de 365 Fábulas', (CFG.API_URL || '').split('?')[0] === CFG.CENTRAL_API_URL ? '' : CFG.API_URL]].filter(f => f[2]);
let FUENTE = (FUENTES.find(f => f[0] === SS.get('aula.panel.fuente')) || FUENTES[0] || ['tienda', 'Tienda de 365 Fábulas', ''])[0];
const fuente = () => FUENTES.find(f => f[0] === FUENTE) || ['tienda', 'Tienda de 365 Fábulas', CFG.API_URL];
let K_PANEL = 'aula.panel.' + FUENTE;
async function apiP(action, data = {}) { const u = fuente()[2]; if (!u) return { ok: false, error: 'RED' }; try { const r = await fetch(u, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data)) }); return (await r.json()) || { ok: false, error: 'ERROR_INTERNO' }; } catch (e) { return { ok: false, error: 'RED' }; } }
function elegirFuente(id) { FUENTE = id; K_PANEL = 'aula.panel.' + id; SS.set('aula.panel.fuente', id); PANEL = null; $('panel-fuente').value = id; }
$('panel-fuente').replaceChildren(...FUENTES.map(f => new Option(f[1], f[0]))); $('panel-fuente').value = FUENTE;
$('panel-fuente').onchange = () => { elegirFuente($('panel-fuente').value); $('admin-code-form').hidden = true; $('admin-auth-status').textContent = ''; renderAdminAccess(); };
const PMSG = { PANEL_SESION: 'La sesión del panel terminó. Solicita un código nuevo.', CODIGO_INCORRECTO: 'Código incorrecto. Usa el del correo más reciente.', CODIGO_VENCIDO: 'El código venció o ya se usó. Solicita uno nuevo.', DEMASIADOS_INTENTOS: 'Demasiados intentos. Espera unos minutos.', PANEL_SIN_CORREO: 'Falta el correo de la dirección (CORREO_SOPORTE) en la hoja Config.', ACCION_DESCONOCIDA: 'El panel todavía no está instalado en el servidor (falta Panel.gs o una nueva versión de la implementación).', RED: MSG.RED };
const pmsg = c => PMSG[c] || MSG.ERROR_INTERNO;
let PANEL = null;
const money = (v, c) => new Intl.NumberFormat('es-GT', { style: 'currency', currency: c, currencyDisplay: 'code', minimumFractionDigits: 2 }).format(v || 0);
const num = v => new Intl.NumberFormat('es-GT').format(v);
const pasarelaDe = f => f[4].startsWith('PayPal') ? 'PayPal' : f[4];
function muestraPanel() {
  const P = ['LIBRO', 'PROGRAMA', 'RENOVACION'], precio = { LIBRO: 12, PROGRAMA: 28, RENOVACION: 15 }, filas = [];
  for (let i = 0; i < 46; i++) { const cod = P[i % 3 === 2 ? 2 : (i % 5 ? 0 : 1)], gtq = i % 3 === 0, pas = gtq ? 'Recurrente' : (i % 4 ? 'PayPal GT' : (i % 7 ? 'Recurrente' : 'Transferencia')); const d = new Date(Date.now() - (i % 25) * 864e5 - i * 3e6);
    filas.push([d.toISOString(), 'PED-EJEMPLO-' + i, '365 Fábulas MIELSY®', cod, pas, gtq ? 'GTQ' : 'USD', gtq ? Math.ceil(precio[cod] * 7.8) : precio[cod], i === 9 ? 'REEMBOLSADO' : 'PAGADO', 'lector' + i + '@ejemplo.com']); }
  const vpd = {}; for (let i = 0; i < 30; i++) { const d = new Date(Date.now() - i * 864e5); vpd[d.toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' })] = 18 + (i * 13) % 29; }
  const actividad = { visitas: Object.values(vpd).reduce((a, b) => a + b, 0), visitasPorDia: vpd, clics: 271, clicsPorProducto: { FABULAS365: 201, AVENTURAS: 0, IEBI: 70 }, clicsPorDetalle: { comprar: 112, muestra: 64, lector: 25, iebi: 70 }, intentos: 61 };
  return { ok: true, ejemplo: true, generado: new Date().toISOString(), filas, actividad, planes: { LIBRO: 'Libro digital 365 Fábulas MIELSY®', PROGRAMA: 'Programa completo MIELSY', RENOVACION: 'Renovación del Programa MIELSY' }, pendientes: 2, cortesias: 3, canjes: 5, truncado: false };
}
function desdeISO() { const n = Number($('period').value); if (!n) return ''; const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n + 1); return d.toISOString(); }
async function cargarPanel() {
  $('admin-origen').textContent = 'Cargando datos de la hoja de la tienda…';
  const r = REV ? muestraPanel() : await apiP('panelResumen', { token: SS.get(K_PANEL), desde: desdeISO() });
  if (!r.ok) { if (r.error === 'PANEL_SESION') { SS.del(K_PANEL); renderAdminAccess(); $('admin-auth-status').textContent = pmsg(r.error); return; } $('admin-origen').textContent = pmsg(r.error); return; }
  PANEL = r;
  if (REV) { const d = desdeISO(); PANEL.filas = r.filas.filter(f => !d || f[0] >= d); }
  const prods = [...new Set(PANEL.filas.map(f => f[2]))].sort(), sel = $('filter'), prev = sel.value;
  sel.replaceChildren(new Option('Todos', 'all'), ...prods.map(p => new Option(p, p))); sel.value = prods.includes(prev) ? prev : 'all';
  $('admin-origen').textContent = (r.ejemplo ? 'DATOS DE EJEMPLO (vista de revisión). ' : 'Datos reales · ' + fuente()[1] + ' · solo lectura. ') + 'Actualizado: ' + new Date(r.generado).toLocaleString('es-GT');
  renderPanel();
}
function filtradas() { const p = $('filter').value, m = $('method').value; return (PANEL ? PANEL.filas : []).filter(f => (p === 'all' || f[2] === p) && (m === 'all' || pasarelaDe(f) === m)); }
const sum = (a, c, est) => a.filter(f => f[5] === c && (!est || f[7] === est)).reduce((s, f) => s + Number(f[6]), 0);
function renderPanel() {
  if (!PANEL) return;
  const fs = filtradas(), pag = fs.filter(f => f[7] === 'PAGADO'), reem = fs.filter(f => f[7] === 'REEMBOLSADO');
  const bU = sum(fs, 'USD'), bG = sum(fs, 'GTQ'), rU = sum(fs, 'USD', 'REEMBOLSADO'), rG = sum(fs, 'GTQ', 'REEMBOLSADO');
  const A = PANEL.actividad, sinA = '—';
  const m = [['Visitas al Aula', A ? num(A.visitas) : sinA, A ? 'Aperturas de páginas en el período' : 'Se ven al elegir «Central de pagos»'], ['Clics a libros y programas', A ? num(A.clics) : sinA, 'Comprar, muestra, entrar, IEBI-M13'],
    ['Compras iniciadas', A ? num(A.intentos) : sinA, 'Pedidos abiertos, pagados o no'], ['Conversión', A && A.intentos ? Math.round(100 * fs.filter(f => f[7] === 'PAGADO').length / A.intentos) + ' %' : sinA, 'Ventas pagadas ÷ compras iniciadas'],
    ['Ventas pagadas', num(fs.length), 'Operaciones, no compradores únicos'], ['Reembolsadas', num(reem.length), 'Incluidas en «Ventas pagadas»'],
    ['Pendientes de confirmar', num(PANEL.pendientes), 'Pagos aún en revisión (todas las pasarelas)'], ['Accesos sin cobro en línea', num(PANEL.cortesias) + ' / ' + num(PANEL.canjes), 'Cortesías / códigos institucionales canjeados'],
    ['Ingreso bruto · USD', money(bU, 'USD'), 'PayPal, Recurrente y transferencias'], ['Ingreso bruto · GTQ', money(bG, 'GTQ'), 'Recurrente y transferencias'],
    ['Neto · USD', money(bU - rU, 'USD'), 'Bruto menos reembolsos'], ['Neto · GTQ', money(bG - rG, 'GTQ'), 'Bruto menos reembolsos']];
  $('metrics').replaceChildren(...m.map(([l, v, d]) => h('div', { class: 'metric' }, h('span', {}, l), h('b', {}, v), h('small', {}, d))));
  const n = Math.min(Number($('period').value) || 14, 14), cols = [];
  const diaClave = d => d.toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' });
  for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toDateString();
    cols.push({ c: A ? (A.visitasPorDia[diaClave(d)] || 0) : fs.filter(f => new Date(f[0]).toDateString() === k).length, l: d.toLocaleDateString('es-GT', { day: 'numeric', month: 'short' }) }); }
  $('chart-nota').textContent = A ? 'Aperturas del Aula por día · últimos días del período' : 'Ventas pagadas por día (las visitas se registran en la central de pagos)';
  const max = Math.max(1, ...cols.map(x => x.c));
  $('visit-chart').replaceChildren(...cols.map(x => h('div', { class: 'chart-col' }, h('small', {}, String(x.c)), h('div', { class: 'bar-track' }, h('div', { class: 'bar', style: `height:${100 * x.c / max}%` })), h('small', {}, x.l))));
  $('methods').replaceChildren(...[['Recurrente', ''], ['PayPal', 'paypal'], ['Transferencia', '']].flatMap(([p, c]) => { const k = fs.filter(f => pasarelaDe(f) === p).length;
    return [h('div', { class: 'methodline' }, h('b', {}, p), h('span', {}, k + (k === 1 ? ' venta' : ' ventas'))), h('div', { class: 'progress ' + c }, h('i', { style: `width:${fs.length ? 100 * k / fs.length : 0}%` }))]; }));
  const DEST = { comprar: 'Comprar / ver planes', muestra: 'Muestra gratis', lector: 'Entrar al libro', iebi: 'IEBI-M13' };
  const barras = (obj, nombres) => { const e = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]), t = e.reduce((s, x) => s + x[1], 0);
    return e.length ? e.flatMap(([k, v]) => [h('div', { class: 'methodline' }, h('b', {}, (nombres && nombres[k]) || k), h('span', {}, v + (v === 1 ? ' clic' : ' clics'))), h('div', { class: 'progress' }, h('i', { style: `width:${100 * v / t}%` }))]) : [h('p', { class: 'muted' }, A ? 'Sin clics en el período.' : 'Elija «Central de pagos» para ver los clics.')]; };
  const NOMPROD = { FABULAS365: '365 Fábulas MIELSY®', AVENTURAS: 'Aventuras Científicas MIELSY®', IEBI: 'IEBI-M13' };
  $('act-destino').replaceChildren(...barras(A && A.clicsPorDetalle, DEST)); $('act-producto').replaceChildren(...barras(A && A.clicsPorProducto, NOMPROD));
  const grupos = new Map();
  for (const f of fs) { const k = f[2] + '\u0000' + f[3]; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(f); }
  const fila = (prod, plan, a, cls) => h('tr', { class: cls || '' }, h('td', {}, prod), h('td', {}, plan), h('td', { class: 'num' }, num(a.length)),
    ...[['USD', 0], ['GTQ', 0], ['USD', 1], ['GTQ', 1], ['USD', 2], ['GTQ', 2]].map(([c, t]) => h('td', { class: 'num' }, money(t === 0 ? sum(a, c) : t === 1 ? sum(a, c, 'REEMBOLSADO') : sum(a, c) - sum(a, c, 'REEMBOLSADO'), c))));
  const filasT = [], porProd = new Map();
  for (const [k, a] of grupos) { const [p] = k.split('\u0000'); if (!porProd.has(p)) porProd.set(p, []); porProd.get(p).push([k.split('\u0000')[1], a]); }
  for (const [p, planes] of [...porProd].sort()) {
    for (const [cod, a] of planes.sort()) filasT.push(fila(p, (PANEL.planes && PANEL.planes[cod]) || cod, a));
    filasT.push(fila(p, 'Total del libro o programa', planes.flatMap(x => x[1]), 'total-row'));
  }
  if (porProd.size > 1) filasT.push(fila('TOTAL', 'Todos', fs, 'total-row'));
  $('product-rows').replaceChildren(...(filasT.length ? filasT : [h('tr', {}, h('td', { colspan: '9', class: 'empty' }, 'No hay ventas en el período y filtros elegidos.'))]));
  const ult = fs.slice(0, 300);
  $('order-rows').replaceChildren(...(ult.length ? ult.map(f => h('tr', {}, h('td', {}, new Date(f[0]).toLocaleString('es-GT', { dateStyle: 'short', timeStyle: 'short' })), h('td', {}, f[2]), h('td', {}, (PANEL.planes && PANEL.planes[f[3]]) || f[3]), h('td', {}, f[4]),
    h('td', { class: f[7] === 'PAGADO' ? 'status' : '' }, f[7] === 'PAGADO' ? 'Pagado' : 'Reembolsado'), h('td', { class: 'num' }, money(f[6], f[5])), h('td', {}, f[8]), h('td', {}, f[1]))) : [h('tr', {}, h('td', { colspan: '8', class: 'empty' }, 'No hay operaciones en el filtro seleccionado.'))]));
  $('order-note').textContent = (fs.length > 300 ? 'Se muestran las 300 más recientes; la descarga incluye todas. ' : '') + (PANEL.truncado ? 'El período tiene más de 20 000 operaciones: elige un período más corto para verlas todas.' : '');
}
function exportFilas() { return [['Fecha ISO', 'Pedido', 'Libro o programa', 'Plan', 'Pasarela', 'Moneda', 'Importe', 'Estado', 'Correo'], ...filtradas().map(f => [f[0], f[1], f[2], (PANEL.planes && PANEL.planes[f[3]]) || f[3], f[4], f[5], Number(f[6]), f[7] === 'PAGADO' ? 'Pagado' : 'Reembolsado', f[8]])]; }
function resumenFilas() { const out = [['Libro o programa', 'Plan', 'Moneda', 'Ventas', 'Bruto', 'Reembolsos', 'Neto']], fs = filtradas(), g = new Map();
  for (const f of fs) { const k = [f[2], (PANEL.planes && PANEL.planes[f[3]]) || f[3], f[5]].join('\u0000'); if (!g.has(k)) g.set(k, []); g.get(k).push(f); }
  for (const [k, a] of [...g].sort()) { const [p, pl, c] = k.split('\u0000'), b = sum(a, c), r = sum(a, c, 'REEMBOLSADO'); out.push([p, pl, c, a.length, b, r, Math.round((b - r) * 100) / 100]); }
  return out; }
const nombreArchivo = ext => 'mielsy-ventas-' + new Date().toISOString().slice(0, 10) + (PANEL && PANEL.ejemplo ? '-EJEMPLO' : '') + '.' + ext;
$('export').onclick = () => { if (!PANEL) return; const csv = '﻿' + exportFilas().map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n'); downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), nombreArchivo('csv')); };
$('export-xlsx').onclick = () => { if (!PANEL) return; downloadBlob(xlsx([['Ventas', exportFilas(), [24, 26, 26, 34, 16, 10, 12, 14, 30]], ['Por libro o programa', resumenFilas(), [28, 34, 10, 10, 14, 14, 14]],
  ['Información', [['Campo', 'Valor'], ['Origen', PANEL.ejemplo ? 'DATOS DE EJEMPLO' : fuente()[1] + ' (Pedidos, Solicitudes, Registro)'], ['Generado', PANEL.generado], ['Período', $('period').selectedOptions[0].textContent], ['Libro o programa', $('filter').value], ['Pasarela', $('method').value], ['Monedas', 'USD y GTQ por separado; no se convierten ni se suman'], ['Neto', 'Bruto menos reembolsos; sin comisiones de las pasarelas']], [24, 70]]]), nombreArchivo('xlsx')); };
['filter', 'method'].forEach(id => $(id).onchange = renderPanel);
$('period').onchange = cargarPanel; $('admin-refresh').onclick = cargarPanel;
function renderAdminAccess() {
  const on = REV || !!SS.get(K_PANEL);
  $('admin-gate').hidden = on; $('admin-content').hidden = !on; $('admin-logout').hidden = !on || REV;
  $('pub-admin').hidden = !REV && FUENTE !== 'central'; $('rend-admin').hidden = !REV && FUENTE !== 'central';
  if (on && !PANEL) { cargarPanel(); if (REV || FUENTE === 'central') { cargarPubs(); cargarRend(); } }
}
/* ---------- rendimiento académico de los estudiantes (solo la dirección) ---------- */
// Cada programa con seguimiento envía sus datos a la central; aquí se leen con la sesión del panel.
const REND_PRODUCTOS = [['DDATO', 'Del Dato a la Evidencia', 'ddatoPanel']];
let REND = null;
const rMedia = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
const rDE = a => { if (a.length < 2) return NaN; const m = rMedia(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const rF = (x, d = 1) => isFinite(x) ? x.toLocaleString('es-GT', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
const rNum = v => v === '' || v == null || !isFinite(Number(v)) ? null : Number(v);
function rPhi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
/** Prueba de rangos con signo de Wilcoxon (bilateral, aproximación normal con corrección por empates y por continuidad). */
function rWilcoxon(pares) {
  const d = pares.map(([a, b]) => b - a).filter(x => x !== 0), n = d.length;
  if (n < 1) return { n, p: NaN };
  const ord = d.map((x, i) => [Math.abs(x), i]).sort((a, b) => a[0] - b[0]), rk = new Array(n); let ties = 0;
  for (let i = 0; i < n;) { let j = i; while (j + 1 < n && ord[j + 1][0] === ord[i][0]) j++; const r = (i + j + 2) / 2, t = j - i + 1; ties += t ** 3 - t; for (let k = i; k <= j; k++) rk[ord[k][1]] = r; i = j + 1; }
  const wpos = d.reduce((s, x, i) => s + (x > 0 ? rk[i] : 0), 0), mu = n * (n + 1) / 4, sd = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - ties / 48);
  const z = sd > 0 ? (Math.abs(wpos - mu) - 0.5) / sd : 0;
  return { n, wpos, z, p: Math.min(1, 2 * (1 - rPhi(Math.max(0, z)))) };
}
function muestraRend() {
  const cols = ['email', 'nombre', 'primer_registro', 'actualizado', 'avance_pct', 'diag_ini', 'diag_ini_fecha', 'diag_ini_aciertos', 'diag_ini_respuestas', 'diag_fin', 'diag_fin_fecha', 'diag_fin_aciertos', 'diag_fin_respuestas', 'cambio_diag', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'prom_cuestionarios', 'prom_productos', 'examen_final', 'tfi', 'nota_global', 'certificado'];
  const filas = []; let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 24; i++) {
    const av = i < 9 ? 100 : Math.round(15 + rnd() * 80), ini = Array.from({ length: 9 }, () => rnd() < 0.5 ? '1' : '0').join(''), fin = av === 100 ? ini.split('').map(c => c === '1' || rnd() < 0.7 ? '1' : '0').join('') : '';
    const sc = x => x ? x.split('').filter(c => c === '1').length : '', mods = Array.from({ length: 9 }, (_, k) => av >= (k + 1) * 11 ? Math.round(70 + rnd() * 30) : '');
    const ex = av === 100 ? Math.round(72 + rnd() * 28) : '', nota = av === 100 ? Math.round(75 + rnd() * 22) : Math.round(av * 0.6);
    filas.push(['estudiante' + (i + 1) + '@ejemplo.com', 'Estudiante de ejemplo ' + (i + 1), '2027-01-0' + (1 + i % 9) + 'T10:00:00Z', new Date(Date.now() - i * 864e5).toISOString(), av, sc(ini), '2027-01-05T10:00:00Z', ini, '', sc(fin), fin ? '2027-06-20T10:00:00Z' : '', fin, '', fin ? sc(fin) - sc(ini) : '', ...mods, 85, 80, ex, av === 100 ? 90 : 0, nota, av === 100 && i < 7 ? 'MIELSY-DDATO-27-EJEM0' + i : '']);
  }
  return { ok: true, ejemplo: true, generado: new Date().toISOString(), columnas: cols, filas, preguntas: 9 };
}
async function cargarRend() {
  const p = REND_PRODUCTOS.find(x => x[0] === $('rend-prod').value) || REND_PRODUCTOS[0];
  $('rend-resumen').textContent = 'Cargando los datos de los estudiantes…';
  const r = REV ? muestraRend() : await apiP(p[2], { token: SS.get(K_PANEL) });
  if (!r.ok) { if (r.error === 'PANEL_SESION') { SS.del(K_PANEL); renderAdminAccess(); $('admin-auth-status').textContent = pmsg(r.error); return; } $('rend-resumen').textContent = r.error === 'ACCION_DESCONOCIDA' || r.error === 'ACCION_INVALIDA' ? 'La central aún no tiene el seguimiento de este programa (instale su módulo actualizado).' : pmsg(r.error); return; }
  REND = { p, generado: r.generado, ejemplo: !!r.ejemplo, columnas: r.columnas, nPreg: r.preguntas || 9, filas: r.filas.map(f => Object.fromEntries(r.columnas.map((c, i) => [c, f[i]]))) };
  renderRend();
}
function renderRend() {
  if (!REND) return;
  const F = REND.filas, col = c => F.map(f => rNum(f[c])).filter(x => x != null), n = REND.nPreg;
  const pares = F.filter(f => rNum(f.diag_ini) != null && rNum(f.diag_fin) != null).map(f => [Number(f.diag_ini), Number(f.diag_fin)]);
  const conExamen = F.filter(f => rNum(f.examen_final) != null), W = rWilcoxon(pares), dif = pares.map(([a, b]) => b - a);
  const mej = dif.filter(x => x > 0).length, cert = F.filter(f => f.certificado).length;
  $('rend-resumen').textContent = (REND.ejemplo ? 'DATOS DE EJEMPLO (vista de revisión). ' : 'Datos reales · central de pagos · solo lectura. ') + 'Actualizado: ' + new Date(REND.generado).toLocaleString('es-GT');
  const m = [
    ['Estudiantes con registro', num(F.length), 'Compradores que abrieron el programa'],
    ['Avance medio', rF(rMedia(col('avance_pct'))) + ' %', 'Porcentaje del programa completado'],
    ['Diagnóstico inicial', rF(rMedia(col('diag_ini')), 2) + ' / ' + n, col('diag_ini').length + ' estudiantes · DE ' + rF(rDE(col('diag_ini')), 2)],
    ['Diagnóstico final', rF(rMedia(col('diag_fin')), 2) + ' / ' + n, col('diag_fin').length + ' estudiantes · DE ' + rF(rDE(col('diag_fin')), 2)],
    ['Cambio inicial → final', (rMedia(dif) >= 0 ? '+' : '') + rF(rMedia(dif), 2), pares.length + ' pares · DE ' + rF(rDE(dif), 2)],
    ['Mejoran', pares.length ? mej + ' de ' + pares.length : '—', pares.length ? Math.round(100 * mej / pares.length) + ' % con diagnóstico final mayor que el inicial' : 'Diagnóstico final mayor que el inicial'],
    ['Wilcoxon (pares)', W.n >= 10 ? 'p = ' + (W.p < 0.001 ? '< 0,001' : rF(W.p, 3)) : 'n insuficiente', W.n >= 10 ? 'Rangos con signo, bilateral, aprox. normal (n = ' + W.n + ' sin empates en 0)' : 'Se calcula con 10 pares o más con cambio'],
    ['Examen final', conExamen.length ? rF(rMedia(col('examen_final'))) : '—', conExamen.length + ' estudiantes lo presentaron'],
    ['Nota global', conExamen.length ? rF(rMedia(conExamen.map(f => Number(f.nota_global) || 0))) : '—', 'Media de quienes presentaron el examen final'],
    ['Aprobados (≥ 70)', conExamen.length ? conExamen.filter(f => Number(f.nota_global) >= 70).length + ' de ' + conExamen.length : '—', 'Entre quienes presentaron el examen final'],
    ['Certificados emitidos', num(cert), F.length ? Math.round(100 * cert / F.length) + ' % de los estudiantes con registro' : ''],
    ['Completaron el programa', num(F.filter(f => Number(f.avance_pct) >= 100).length), 'Avance del 100 %']
  ];
  $('rend-metrics').replaceChildren(...m.map(([l, v, d]) => h('div', { class: 'metric' }, h('span', {}, l), h('b', {}, v), h('small', {}, d))));
  // aciertos por pregunta: inicial frente a final
  const pct = (campo, i) => { const v = F.map(f => String(f[campo] || '')).filter(s => s.length === n); return v.length ? [Math.round(100 * v.filter(s => s[i] === '1').length / v.length), v.length] : [null, 0]; };
  $('rend-items').replaceChildren(...Array.from({ length: n }, (_, i) => { const [a, na] = pct('diag_ini_aciertos', i), [b, nb] = pct('diag_fin_aciertos', i);
    return [h('div', { class: 'methodline' }, h('b', {}, 'Pregunta ' + (i + 1)), h('span', {}, 'inicial ' + (a == null ? '—' : a + ' %') + ' → final ' + (b == null ? '—' : b + ' %'))),
      h('div', { class: 'progress' }, h('i', { style: `width:${a || 0}%;background:#9aa9c2` })), h('div', { class: 'progress', style: 'margin-top:3px' }, h('i', { style: `width:${b || 0}%` }))]; }).flat());
  // nota media de cada cuestionario
  $('rend-modulos').replaceChildren(...Array.from({ length: 9 }, (_, k) => { const v = col('M' + (k + 1)), mm = rMedia(v);
    return [h('div', { class: 'methodline' }, h('b', {}, 'Módulo ' + (k + 1)), h('span', {}, v.length ? rF(mm) + ' · ' + v.length + (v.length === 1 ? ' estudiante' : ' estudiantes') : 'sin datos')), h('div', { class: 'progress paypal' }, h('i', { style: `width:${v.length ? mm : 0}%` }))]; }).flat());
  // tabla de estudiantes
  const q = ($('rend-buscar').value || '').toLowerCase().trim(), lista = F.filter(f => !q || (String(f.nombre) + ' ' + String(f.email)).toLowerCase().includes(q))
    .sort((a, b) => String(b.actualizado).localeCompare(String(a.actualizado)));
  const fecha = v => v ? new Date(v).toLocaleDateString('es-GT', { dateStyle: 'short' }) : '—', d = v => rNum(v) == null ? '—' : String(v);
  $('rend-rows').replaceChildren(...(lista.length ? lista.map(f => h('tr', {}, h('td', {}, f.nombre || '—'), h('td', {}, f.email), h('td', { class: 'num' }, d(f.avance_pct) + (rNum(f.avance_pct) != null ? ' %' : '')),
    h('td', { class: 'num' }, d(f.diag_ini)), h('td', { class: 'num' }, d(f.diag_fin)), h('td', { class: 'num' }, rNum(f.cambio_diag) == null ? '—' : (f.cambio_diag > 0 ? '+' : '') + f.cambio_diag),
    h('td', { class: 'num' }, d(f.examen_final)), h('td', { class: 'num' }, d(f.nota_global)), h('td', {}, f.certificado || '—'), h('td', {}, fecha(f.actualizado))))
    : [h('tr', {}, h('td', { colspan: '10', class: 'empty' }, F.length ? 'Ningún estudiante coincide con la búsqueda.' : 'Aún no hay estudiantes con registro en este programa.'))]));
}
function rendExport() {
  if (!REND) return;
  const R = REND, cols = R.columnas, fil = R.filas.map(f => cols.map(c => f[c] == null ? '' : f[c]));
  const resumen = [['Indicador', 'Valor', 'Detalle'], ...[...$('rend-metrics').children].map(m => [...m.children].map(x => x.textContent))];
  downloadBlob(xlsx([['Estudiantes', [cols, ...fil], cols.map(c => c === 'email' || c === 'nombre' ? 30 : 14)], ['Resumen', resumen, [28, 22, 50]],
    ['Información', [['Campo', 'Valor'], ['Programa', R.p[1]], ['Origen', R.ejemplo ? 'DATOS DE EJEMPLO' : 'Central de pagos · hoja ' + R.p[0] + '_Seguimiento'], ['Generado', R.generado], ['Aciertos', 'Un dígito por pregunta del diagnóstico: 1 = correcta, 0 = incorrecta'], ['Respuestas', 'Opción elegida en cada pregunta: 0 = a, 1 = b, 2 = c, 3 = d']], [18, 70]]]),
    'mielsy-rendimiento-' + R.p[0].toLowerCase() + '-' + new Date().toISOString().slice(0, 10) + (R.ejemplo ? '-EJEMPLO' : '') + '.xlsx');
}
$('rend-prod').replaceChildren(...REND_PRODUCTOS.map(p => new Option(p[1], p[0])));
$('rend-prod').onchange = cargarRend; $('rend-refresh').onclick = cargarRend; $('rend-buscar').oninput = renderRend; $('rend-export').onclick = rendExport;
/* ---------- publicaciones científicas: moderación de la dirección ---------- */
let PUBS = [];
const MUESTRA_PUBS = () => (CFG.PUBLICACIONES || []).map((p, i) => ({ id: 'E' + i, anio: p.year, tema: p.category, titulo: p.title, revista: p.journal, url: p.url, estado: 'APROBADA', origen: 'Inicial' }))
  .concat([{ id: 'EN1', anio: 2025, tema: 'Editorial', titulo: 'Revista Conexiones Científicas, Neuroarte y Bienestar: apertura y perspectivas', revista: 'Revista Conexiones Científicas, Neuroarte y Bienestar', url: 'https://editorial.mielsy.org/index.php/RCCNB/article/view/e0001', estado: 'PENDIENTE', origen: 'Ejemplo' }]);
async function cargarPubs() {
  const r = REV ? { ok: true, publicaciones: PUBS.length ? PUBS : MUESTRA_PUBS() } : await apiP('panelPublicaciones', { token: SS.get(K_PANEL) });
  if (!r.ok) { $('pub-resumen').textContent = pmsg(r.error); return; }
  PUBS = r.publicaciones; renderPubs();
}
function renderPubs() {
  const f = $('pub-filtro').value, cuenta = e => PUBS.filter(p => p.estado === e).length;
  $('pub-resumen').textContent = `${cuenta('PENDIENTE')} pendientes · ${cuenta('APROBADA')} aprobadas (se ven en Base científica) · ${cuenta('DESCARTADA')} descartadas`;
  const lista = PUBS.filter(p => f === 'TODAS' || p.estado === f).sort((a, b) => (b.anio || 0) - (a.anio || 0));
  const etiqueta = { PENDIENTE: ['Pendiente de revisión', ''], APROBADA: ['Aprobada', 'approved'], DESCARTADA: ['Descartada', 'rejected'] };
  $('admin-refs').replaceChildren(...(lista.length ? lista.map(p => h('article', { class: 'ref-item' },
    h('div', { class: 'ref-top' }, h('span', { class: 'tag' }, (p.tema || 'Otros') + ' · ' + (p.anio || '')), h('span', { class: 'ref-status ' + etiqueta[p.estado][1] }, etiqueta[p.estado][0] + (p.origen === 'OpenAlex' ? ' · encontrada en OpenAlex' : ''))),
    h('h3', {}, p.titulo), h('p', { class: 'muted' }, p.revista),
    h('div', { class: 'actions' }, h('a', { class: 'plain', href: p.url, target: '_blank', rel: 'noopener noreferrer' }, 'Consultar fuente original ↗'),
      ...[['APROBADA', 'Aprobar: es mía', 'btn green small'], ['DESCARTADA', 'Descartar', 'plain'], ['PENDIENTE', 'Volver a pendiente', 'plain']].filter(x => x[0] !== p.estado)
        .map(([e, l, c]) => h('button', { class: c, type: 'button', onclick: () => decidirPub(p, e) }, l))))) : [h('p', { class: 'muted' }, 'No hay publicaciones en esta lista.')]));
}
async function decidirPub(p, estado) {
  if (!REV) { const r = await apiP('panelDecidir', { token: SS.get(K_PANEL), id: p.id, estado }); if (!r.ok) { notify(pmsg(r.error)); return; } }
  p.estado = estado; renderPubs(); notify(estado === 'APROBADA' ? 'Aprobada: ya se muestra en Base científica.' : estado === 'DESCARTADA' ? 'Descartada.' : 'Devuelta a pendientes.');
  if (estado === 'APROBADA' || !REV) cargarPublicas();
}
$('pub-filtro').onchange = renderPubs;
$('pub-buscar').onclick = async () => {
  if (REV) { notify('Revisión: en la web publicada aquí se buscan sus publicaciones en OpenAlex.'); return; }
  const b = $('pub-buscar'); b.disabled = true; $('pub-resumen').textContent = 'Buscando en OpenAlex…';
  const r = await apiP('panelBuscarPublicaciones', { token: SS.get(K_PANEL) }); b.disabled = false;
  if (!r.ok) { $('pub-resumen').textContent = r.error === 'OPENALEX_NO_RESPONDE' ? 'OpenAlex no respondió. Inténtelo más tarde.' : pmsg(r.error); return; }
  notify(r.nuevas ? r.nuevas + ' publicaciones nuevas para revisar.' : 'No hay publicaciones nuevas.'); $('pub-filtro').value = 'PENDIENTE'; cargarPubs();
};
/* ---------- cierre por inactividad: 30 minutos ---------- */
const INACTIVIDAD_MIN = 30; let ultimaActividad = Date.now();
['click', 'keydown', 'mousemove', 'scroll', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { ultimaActividad = Date.now(); }, { passive: true }));
setInterval(() => {
  if (REV || !SS.get(K_PANEL) || Date.now() - ultimaActividad < INACTIVIDAD_MIN * 60000) return;
  const t = SS.get(K_PANEL); SS.del(K_PANEL); PANEL = null; apiP('panelSalir', { token: t }); renderAdminAccess();
  $('admin-auth-status').textContent = 'La sesión administrativa se cerró tras ' + INACTIVIDAD_MIN + ' minutos sin actividad.';
}, 60000);
$('admin-request-code').onclick = async () => {
  const b = $('admin-request-code'); b.disabled = true; $('admin-auth-status').textContent = 'Enviando el código…';
  const r = await apiP('panelEnviarCodigo'); b.disabled = false;
  if (!r.ok) { $('admin-auth-status').textContent = pmsg(r.error); return; }
  $('admin-code-form').hidden = false; b.textContent = 'Solicitar nuevo código';
  $('admin-auth-status').textContent = 'Código enviado al correo de la dirección. Vence en 10 minutos.'; $('admin-code-input').focus();
};
$('admin-code-input').oninput = () => { const c = $('admin-code-input'); c.value = c.value.replace(/\D/g, '').slice(0, 6); };
$('admin-code-form').onsubmit = async e => {
  e.preventDefault(); const code = $('admin-code-input').value;
  if (!/^\d{6}$/.test(code)) { $('admin-auth-status').textContent = 'Escribe los 6 dígitos.'; return; }
  $('admin-auth-status').textContent = 'Comprobando…';
  const r = await apiP('panelEntrar', { code });
  if (!r.ok) { $('admin-auth-status').textContent = pmsg(r.error); $('admin-code-input').select(); return; }
  SS.set(K_PANEL, r.token); $('admin-code-form').reset(); $('admin-code-form').hidden = true; $('admin-auth-status').textContent = '';
  PANEL = null; renderAdminAccess(); notify('Panel de ventas abierto.');
};
$('admin-fuente-btn').onclick = () => { const otra = FUENTES.find(f => f[0] !== FUENTE); if (!otra) { notify('Solo hay una hoja configurada.'); return; } elegirFuente(otra[0]); renderAdminAccess(); if (!SS.get(K_PANEL)) $('admin-auth-status').textContent = 'Para ver ' + otra[1] + ', solicita su código.'; };
$('admin-logout').onclick = async () => { const t = SS.get(K_PANEL); SS.del(K_PANEL); PANEL = null; if (t) apiP('panelSalir', { token: t }); renderAdminAccess(); $('admin-auth-status').textContent = 'Sesión administrativa cerrada.'; window.scrollTo(0, 0); };

/* ---------- visitas y clics: se anotan en la central, sin datos personales ---------- */
function anotar(tipo, datos) {
  if (REV || !CFG.CENTRAL_API_URL) return;
  const body = JSON.stringify(Object.assign({ action: 'registrar', tipo }, datos));
  try { if (navigator.sendBeacon && navigator.sendBeacon(CFG.CENTRAL_API_URL, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
  try { fetch(CFG.CENTRAL_API_URL, { method: 'POST', body, mode: 'no-cors', keepalive: true }); } catch (e) {}
}
function anotarVisita(pagina) { if (pagina === 'admin') return; const k = 'aula.visto.' + pagina; if (SS.get(k)) return; SS.set(k, '1'); anotar('visita', { pagina }); }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
  const u = a.href; let detalle = '', producto = '';
  if (/comprar\.html/.test(u)) { detalle = 'comprar'; producto = (u.match(/producto=([A-Z0-9_]+)/i) || [])[1] || ((u.match(/plan=([A-Z0-9_]+)/i) || [])[1] ? 'PLAN' : ''); }
  else if (/fabulas365\/index\.html|#planes|#comprar|#renovar/.test(u)) { detalle = 'comprar'; producto = 'FABULAS365'; }
  else if (/[?&]demo/.test(u)) { detalle = 'muestra'; producto = /fabulas365/.test(u) ? 'FABULAS365' : ''; }
  else if (/iebi\.html/.test(u)) { detalle = 'iebi'; producto = 'IEBI'; }
  else if (/fabulas365\/app\.html/.test(u)) { detalle = 'lector'; producto = 'FABULAS365'; }
  if (detalle) anotar('clic', { detalle, producto: producto.toUpperCase(), pagina: location.hash.slice(1) || 'inicio' });
}, true);
const _page = page; page = function (id, update) { _page(id, update); anotarVisita(location.hash.slice(1) || 'inicio'); };

/* ---------- etiqueta «GRATIS» en las fichas sin venta ---------- */
(() => { const st = document.createElement('style'); st.textContent =
  '.libro-card.gratis{position:relative;border:2px solid #8ec332;background:linear-gradient(160deg,#fff 55%,#f3faea)}' +
  '.badge-gratis{position:absolute;top:-13px;right:16px;z-index:2;background:linear-gradient(180deg,#7fd13b,#36780e);color:#fff;font:800 13px/1 Arial,sans-serif;letter-spacing:1.5px;padding:8px 14px;border-radius:999px;border:2px solid #fff;box-shadow:0 0 0 3px #f6bb33,0 0 14px 4px #9be05a99;animation:brilloGratis 2.2s ease-in-out infinite}' +
  '@keyframes brilloGratis{0%,100%{box-shadow:0 0 0 3px #f6bb33,0 0 8px 2px #9be05a66}50%{box-shadow:0 0 0 3px #f6bb33,0 0 20px 8px #9be05acc}}' +
  '.nota-gratis{color:#2f6b0c;font-weight:700;font-size:15px;margin:6px 0}' +
  '.oferta-tag{display:inline-block;background:#fff3d1;color:#8a5a00;border:1px solid #f0c95a;border-radius:999px;padding:4px 12px;font-weight:800;font-size:12px;letter-spacing:.5px;margin:6px 0}' +
  '@media(prefers-reduced-motion:reduce){.badge-gratis{animation:none}}';
  document.head.append(st); })();

/* ---------- arranque ---------- */
renderRefs(); cargarPublicas();
page(location.hash.slice(1) || 'inicio', false);
cargarPrecios();
comprobarSesion().then(() => { renderAccess(); renderLibrary(); });
