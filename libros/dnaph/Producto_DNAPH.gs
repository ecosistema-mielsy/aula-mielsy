/**
 * ============================================================================
 *  Producto_DNAPH.gs — Diplomado en Neurociencia Aplicada al Potencial Humano
 *  Módulo de producto para la CENTRAL DE PAGOS MIELSY® (v2.4.0-central o superior).
 *
 *  Se agrega como un archivo más dentro del MISMO proyecto de Apps Script de la central
 *  (+ Add a file → Script → «Producto_DNAPH»). No modifica CentralPagos.gs:
 *  el cobro, las licencias, los correos, las devoluciones y el panel los hace la central.
 *
 *  Qué agrega este módulo:
 *   · Producto DNAPH y sus planes (lanzamiento US$59 por 60 días → luego US$97;
 *     plan institucional con código para N personas).
 *   · Llave del contenido cifrado del aula: solo para cuentas que compraron (palabra «dnaph»).
 *   · Archivos protegidos (PDF, textos del audio, infografías, cómics, talleres) servidos
 *     desde una carpeta PRIVADA de Drive, solo a compradores; el módulo 0 es muestra gratis.
 *   · Progreso del estudiante en la nube, certificado con código y verificación pública.
 *   · Compra institucional en línea (Recurrente) y canje de códigos por cada persona.
 * ============================================================================
 */

var DNAPH = {
  ID: 'DNAPH',
  PALABRA: 'dnaph',                 // palabra de acceso única de este producto
  NOMBRE: 'Diplomado en Neurociencia Aplicada al Potencial Humano',
  CORTO: 'Diplomado NAPH',
  URL_AULA: 'https://aula.mielsy.org/libros/dnaph/',
  URL_COMPRA: 'https://aula.mielsy.org/comprar.html?producto=DNAPH',
  HORAS: 60,
  NOTA: 70,
  ULTIMO_MODULO: 16,                // M0 … M16 + cierre (examen)
  // Llave AES-256 del contenido cifrado del aula. La genera el paquete; no la comparta.
  CLAVE: 'HW3WMAJo3czDMS4WTVhiTNkHs8XCmJkV1UnOmzZuuh0=',
  VERSION: '1.1.2'
};

/* Columnas de las hojas propias. Van fuera de extension_DNAPH() para que los menús y las tareas
   automáticas (que no pasan por extension_DNAPH) también las conozcan. (1.0.1) */
var DNAPH_HOJAS = {
  DNAPH_Archivos: ['ruta', 'archivo_id', 'mime', 'bytes'],
  DNAPH_Codigos: ['codigo', 'institucion', 'email_responsable', 'plazas', 'usadas', 'creado', 'canjear_hasta', 'pedido_id', 'estado', 'nota'],
  DNAPH_Certificados: ['codigo', 'nombre', 'email', 'fecha', 'nota', 'horas', 'inicio', 'estado']
};

function extension_DNAPH() {
  // ---------- Producto ----------
  if (!PRODUCTOS_POR_DEFECTO.some(function (r) { return r[0] === 'DNAPH'; })) {
    PRODUCTOS_POR_DEFECTO.push(['DNAPH', DNAPH.NOMBRE, DNAPH.URL_COMPRA, DNAPH.URL_AULA, 'Entrar al diplomado', 'NO',
      'Diplomado virtual de 60 horas · Competencias humanas en la Era de la IA. Incluye IEBI-M13 inicial y final, plan de 30 días y certificado verificable.']);
  }
  // ---------- Planes ----------
  // [código, nombre, precio_usd, dispositivos, vigencia_meses, a_la_venta, incluye, descripción, producto, requisito]
  [
    ['DNAPH_LANZ', 'Diplomado NAPH · precio de lanzamiento', 59, 3, 12, 'NO', 'dnaph',
      'Acceso completo durante 12 meses: 17 módulos, conferencias, lecturas con audio, infografías, cómics, juegos, evaluaciones, IEBI-M13 inicial y final, plan de 30 días y certificado verificable de 60 horas.', 'DNAPH', ''],
    ['DNAPH_PERSONAL', 'Diplomado NAPH · acceso personal', 97, 3, 12, 'NO', 'dnaph',
      'Acceso completo durante 12 meses: 17 módulos, conferencias, lecturas con audio, infografías, cómics, juegos, evaluaciones, IEBI-M13 inicial y final, plan de 30 días y certificado verificable de 60 horas.', 'DNAPH', ''],
    // No se venden sueltos: los crea el módulo
    ['DNAPH_INSTITUCIONAL', 'Diplomado NAPH · compra institucional', 0, 3, 0, 'NO', 'dnaph_inst',
      'Compra para un equipo: la persona responsable recibe por correo un código con las plazas pagadas.', 'DNAPH', ''],
    ['DNAPH_ALUMNO', 'Diplomado NAPH · plaza institucional', 0, 3, 12, 'NO', 'dnaph',
      'Acceso de 12 meses que recibe cada persona al usar el código de su institución.', 'DNAPH', '']
  ].forEach(function (p) { if (!PLANES_POR_DEFECTO.some(function (r) { return r[0] === p[0]; })) PLANES_POR_DEFECTO.push(p); });

  // ---------- Configuración propia (se agrega a la hoja Config al instalar) ----------
  [
    ['DNAPH_LANZ_INICIO', '2027-01-06', 'Diplomado NAPH: fecha (AAAA-MM-DD) en que empieza SOLO el lanzamiento, a las 6:00 de Guatemala. Vacío = se inicia a mano con el menú «2 Iniciar lanzamiento».'],
    ['DNAPH_LANZ_DIAS', '60', 'Diplomado NAPH: días que dura el precio de lanzamiento (US$59) desde que usa «Iniciar lanzamiento».'],
    ['DNAPH_INST_LANZ', '5-100000:49', 'Diplomado NAPH: precio por persona (USD) para instituciones durante el lanzamiento. Formato desde-hasta:precio; separados por punto y coma.'],
    ['DNAPH_INST', '5-20:79; 21-50:69', 'Diplomado NAPH: precio por persona (USD) para instituciones después del lanzamiento. Más del último tramo = cotización.'],
    ['DNAPH_ARCHIVOS_DIA', '400', 'Diplomado NAPH: archivos protegidos que una cuenta puede abrir por día (freno a la copia masiva).'],
    ['DNAPH_CODIGO_MESES', '12', 'Diplomado NAPH: meses que tiene el personal de una institución para activar su plaza con el código.'],
    ['DNAPH_IA', 'NO', 'Diplomado NAPH: SI = evalúa los retos con IA (requiere la propiedad ANTHROPIC_API_KEY).']
  ].forEach(function (c) { if (!CONFIG_POR_DEFECTO.some(function (r) { return r[0] === c[0]; })) CONFIG_POR_DEFECTO.push(c); });

  // ---------- Hojas propias (pestañas dentro de la misma hoja de la central) ----------
  Object.keys(DNAPH_HOJAS).forEach(function (k) { HOJAS[k] = DNAPH_HOJAS[k]; });

  // ---------- Acciones ----------
  ACCIONES_PUBLICAS.dnaphPrecios = dnaphPrecios_;
  ACCIONES_PUBLICAS.dnaphMuestra = dnaphMuestra_;
  ACCIONES_PUBLICAS.dnaphVerificar = dnaphVerificar_;
  ACCIONES_PUBLICAS.dnaphInstitucional = dnaphInstitucional_;
  ACCIONES_PUBLICAS.dnaphCanjear = dnaphCanjear_;
  ACCIONES_PRIVADAS.dnaphClave = dnaphClave_;
  ACCIONES_PRIVADAS.dnaphArchivo = dnaphArchivo_;
  ACCIONES_PRIVADAS.dnaphProgreso = dnaphProgreso_;
  ACCIONES_PRIVADAS.dnaphGuardar = dnaphGuardar_;
  ACCIONES_PRIVADAS.dnaphCertificado = dnaphCertificado_;
  ACCIONES_PRIVADAS.dnaphAudio = dnaphAudio_;
  ACCIONES_PRIVADAS.dnaphEvaluar = dnaphEvaluar_;
  // Al confirmar un pago desde el navegador, la compra institucional recibe su código en el acto
  if (ACCIONES_PUBLICAS.verificarPago && !ACCIONES_PUBLICAS.verificarPago.dnaph) {
    var verificarOriginal = ACCIONES_PUBLICAS.verificarPago;
    ACCIONES_PUBLICAS.verificarPago = function (req) {
      var r = verificarOriginal(req);
      try { if (r && r.ok) dnaphRevisarInstitucionales_(); } catch (e) { registrar_('ERROR', '', 'DNAPH códigos: ' + e); }
      return r;
    };
    ACCIONES_PUBLICAS.verificarPago.dnaph = true;
  }

  return {
    menu: [
      ['Diplomado NAPH · 1 Registrar archivos de Drive', 'menuDnaphArchivos'],
      ['Diplomado NAPH · 2 Iniciar lanzamiento (60 días a US$59)', 'menuDnaphLanzamiento'],
      ['Diplomado NAPH · Terminar lanzamiento ahora (US$97)', 'menuDnaphFinLanzamiento'],
      ['Diplomado NAPH · Crear código institucional…', 'menuDnaphCodigo'],
      ['Diplomado NAPH · Ver estado', 'menuDnaphEstado']
    ]
  };
}

/* ---------------------------------------------------------------------------
 * Utilidades del módulo
 * ------------------------------------------------------------------------- */
function dnaphTiene_(ses) { return !!(ses && ses.acc && ses.acc.incluye && ses.acc.incluye[DNAPH.PALABRA]); }
function dnaphHoja_(n) {
  var sh = ss_().getSheetByName(n);
  if (!sh) {
    sh = ss_().insertSheet(n); sh.getRange(1, 1, 1000, DNAPH_HOJAS[n].length).setNumberFormat('@'); sh.appendRow(DNAPH_HOJAS[n]);
    sh.getRange(1, 1, 1, DNAPH_HOJAS[n].length).setFontWeight('bold').setBackground('#3B6B93').setFontColor('#FFFFFF'); sh.setFrozenRows(1);
  }
  return sh;
}
function dnaphFilas_(n) {
  var sh = dnaphHoja_(n), last = sh.getLastRow();
  return last < 2 ? [] : sh.getRange(2, 1, last - 1, DNAPH_HOJAS[n].length).getValues();
}
/** Carpeta privada del diplomado en Drive, con sus subcarpetas. */
function dnaphCarpeta_(sub) {
  var p = props_(), id = p.getProperty('DNAPH_CARPETA'), raiz = null;
  if (id) { try { raiz = DriveApp.getFolderById(id); } catch (e) { raiz = null; } }
  if (!raiz) { raiz = DriveApp.createFolder('MIELSY Central · Diplomado NAPH (privado)'); p.setProperty('DNAPH_CARPETA', raiz.getId()); }
  if (!sub) return raiz;
  var k = 'DNAPH_CARPETA_' + sub.toUpperCase(), sid = p.getProperty(k);
  if (sid) { try { return DriveApp.getFolderById(sid); } catch (e) { /* recrear */ } }
  var it = raiz.getFoldersByName('_' + sub), f = it.hasNext() ? it.next() : raiz.createFolder('_' + sub);
  p.setProperty(k, f.getId());
  return f;
}
function dnaphLanzamientoActivo_() {
  var h = props_().getProperty('DNAPH_LANZ_HASTA');
  return !!h && new Date(h) > ahora_();
}
/** Fecha programada del lanzamiento (Config DNAPH_LANZ_INICIO), solo si nunca se lanzó. */
function dnaphInicioProgramado_() {
  if (props_().getProperty('DNAPH_LANZ_HASTA')) return null;
  // La hoja puede guardar la fecha como texto o convertirla en fecha: se aceptan las dos formas.
  var v = cfg_('DNAPH_LANZ_INICIO', ''), d = null, m;
  try { var sh = hoja_('Config'), f = filas_('Config'); f.forEach(function (r, i) { if (String(r[0]).trim() === 'DNAPH_LANZ_INICIO') v = sh.getRange(i + 2, 2).getValue(); }); } catch (e) { /* se usa cfg_ */ }
  if (v && typeof v.getTime === 'function' && !isNaN(v.getTime())) d = new Date(Utilities.formatDate(v, 'America/Guatemala', 'yyyy-MM-dd') + 'T00:00:00-06:00');
  else if ((m = String(v).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) d = new Date(m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) + 'T00:00:00-06:00');
  else if ((m = String(v).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) d = new Date(m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) + 'T00:00:00-06:00');
  else if (String(v).trim()) { var t = new Date(String(v)); if (!isNaN(t)) d = new Date(Utilities.formatDate(t, 'America/Guatemala', 'yyyy-MM-dd') + 'T00:00:00-06:00'); }
  return d && !isNaN(d) ? d : null;
}
function dnaphProximo_() { var i = dnaphInicioProgramado_(); return !!i && i > ahora_() && !dnaphLanzamientoActivo_(); }
/** Pone el diplomado a la venta al precio de lanzamiento durante DNAPH_LANZ_DIAS. */
function dnaphIniciarLanzamiento_() {
  var hasta = ahora_(); hasta.setDate(hasta.getDate() + cfgNum_('DNAPH_LANZ_DIAS', 60));
  props_().setProperty('DNAPH_LANZ_HASTA', iso_(hasta)); props_().deleteProperty('DNAPH_LANZ_CERRADO');
  dnaphPonerALaVenta_('DNAPH_LANZ', 'SI'); dnaphPonerALaVenta_('DNAPH_PERSONAL', 'NO'); dnaphActivarProducto_();
  dnaphTriggers_(); registrar_('DNAPH_LANZAMIENTO', '', 'Inicio · hasta ' + iso_(hasta));
  return hasta;
}
function dnaphTramos_(clave, defecto) {
  return String(cfg_(clave, defecto)).split(';').map(function (t) {
    var m = String(t).trim().match(/^(\d+)\s*-\s*(\d+)\s*:\s*([\d.]+)$/);
    return m ? { desde: Number(m[1]), hasta: Number(m[2]), precio: Number(m[3]) } : null;
  }).filter(Boolean).sort(function (a, b) { return a.desde - b.desde; });
}
function dnaphTramosVigentes_() {
  return dnaphLanzamientoActivo_() || dnaphProximo_() ? dnaphTramos_('DNAPH_INST_LANZ', '5-100000:49') : dnaphTramos_('DNAPH_INST', '5-20:79; 21-50:69');
}
function dnaphPrecioInst_(n) {
  var hit = dnaphTramosVigentes_().filter(function (x) { return n >= x.desde && n <= x.hasta; })[0];
  return hit ? { precio: hit.precio, total: Math.round(hit.precio * n * 100) / 100 } : null;
}
function dnaphPonerALaVenta_(codigo, valor) {
  var sh = hoja_('Planes'), filas = filas_('Planes'), j = col_('Planes', 'a_la_venta');
  filas.forEach(function (r, i) { if (String(r[0]).trim().toUpperCase() === codigo) sh.getRange(i + 2, j + 1).setValue(valor); });
}
function dnaphActivarProducto_() {
  var sh = hoja_('Productos'), filas = filas_('Productos'), j = col_('Productos', 'activo');
  filas.forEach(function (r, i) { if (String(r[0]).trim().toUpperCase() === 'DNAPH') sh.getRange(i + 2, j + 1).setValue('SI'); });
}

/* ---------------------------------------------------------------------------
 * Acciones públicas
 * ------------------------------------------------------------------------- */
/** Precios vigentes, para mostrarlos en el aula. */
function dnaphPrecios_() {
  var lanz = dnaphLanzamientoActivo_(), prox = dnaphProximo_(), pl = plan_(lanz || prox ? 'DNAPH_LANZ' : 'DNAPH_PERSONAL'), reg = plan_('DNAPH_PERSONAL');
  var ini = prox ? dnaphInicioProgramado_() : null, finProx = null;
  if (ini) { finProx = new Date(ini.getTime()); finProx.setDate(finProx.getDate() + cfgNum_('DNAPH_LANZ_DIAS', 60)); }
  return { ok: true, lanzamiento: lanz, proximo: prox, abre: ini ? iso_(ini) : null,
    hasta: lanz ? props_().getProperty('DNAPH_LANZ_HASTA') : (finProx ? iso_(finProx) : null),
    individual: pl ? pl.precio : null, regular: reg ? reg.precio : null, aLaVenta: !!(pl && pl.aLaVenta),
    plan: pl ? pl.codigo : '', institucional: dnaphTramosVigentes_(), institucionalRegular: dnaphTramos_('DNAPH_INST', '5-20:79; 21-50:69'), tipoCambio: cfgNum_('TIPO_CAMBIO_GTQ', 7.8),
    urlCompra: DNAPH.URL_COMPRA + (pl ? '&plan=' + pl.codigo : '') };
}
var DNAPH_RUTA_ = /^(pdf|textos|infografias|comics|interactivos)\/[A-Za-z0-9_.\/-]{3,120}$/;
function dnaphEsMuestra_(ruta) { return /(^|\/)M00([._\/-]|_|$)/.test(ruta); }
/** Muestra gratis: solo los archivos del módulo 0. */
function dnaphMuestra_(req) {
  var ruta = String(req.ruta || '');
  if (!DNAPH_RUTA_.test(ruta) || ruta.indexOf('..') > -1 || !dnaphEsMuestra_(ruta)) return { ok: false, error: 'NO_DISPONIBLE' };
  if (!limitar_('dnaph:muestra', 3000, 3600)) return { ok: false, error: 'DEMASIADOS_INTENTOS' };
  return dnaphLeer_(ruta);
}
function dnaphVerificar_(req) {
  var cod = String(req.codigo || '').trim().toUpperCase();
  if (!/^MIELSY-NAPH-\d{2}-[A-Z0-9]{6}$/.test(cod)) return { ok: true, valido: false };
  if (!limitar_('dnaph:verif', 600, 3600)) return { ok: false, error: 'DEMASIADOS_INTENTOS' };
  var r = dnaphFilas_('DNAPH_Certificados').filter(function (x) { return String(x[0]).toUpperCase() === cod; })[0];
  if (!r || String(r[7]) !== 'Válido') return { ok: true, valido: false };
  return { ok: true, valido: true, nombre: String(r[1]), fecha: new Date(r[3]).toISOString(), nota: Number(r[4]), horas: Number(r[5]) || DNAPH.HORAS, programa: DNAPH.NOMBRE };
}

/** Compra institucional en línea con Recurrente (mínimo 5 personas). El responsable recibe el código por correo. */
function dnaphInstitucional_(req) {
  if (!recurrenteListo_()) return { ok: false, error: 'PASARELA_NO_CONFIGURADA' };
  var abierto = [plan_('DNAPH_LANZ'), plan_('DNAPH_PERSONAL')].some(function (p) { return p && p.aLaVenta; });
  if (!abierto) return { ok: false, error: 'AUN_NO_A_LA_VENTA' };
  var email = normEmail_(req.email);
  if (!emailValido_(email)) return { ok: false, error: 'EMAIL_INVALIDO' };
  var inst = String(req.institucion || '').replace(/[<>|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 100);
  if (inst.length < 2) return { ok: false, error: 'FALTA_INSTITUCION' };
  var n = Math.floor(Number(req.usuarios));
  if (!(n >= 5)) return { ok: false, error: 'MINIMO_5' };
  var pr = dnaphPrecioInst_(n);
  if (!pr) return { ok: false, error: 'COTIZAR' };
  if (!limitar_('ord:' + email, 15, 3600)) return { ok: false, error: 'DEMASIADOS_INTENTOS' };
  var pedidoId = 'PED-' + hoyClave_().replace(/-/g, '') + '-' + tokenAleatorio_().slice(0, 8).toUpperCase();
  var m = montoRecurrente_(pr.total, req.moneda), base = DNAPH.URL_COMPRA + '&';
  var ch = recurrente_('post', '/checkouts', {
    items: [{ name: (DNAPH.CORTO + ' · ' + inst + ' · ' + n + ' personas').slice(0, 120), amount_in_cents: m.centavos, currency: m.moneda, quantity: 1 }],
    success_url: base + 'pago=ok&ped=' + pedidoId, cancel_url: base + 'pago=cancelado', customer_email: email,
    metadata: { pedido_id: pedidoId, plan: 'DNAPH_INSTITUCIONAL', email: email }
  });
  if (!ch || !ch.id || !ch.checkout_url) return { ok: false, error: 'PASARELA_NO_RESPONDE' };
  conBloqueo_(function () {
    agregar_('Pedidos', [pedidoId, iso_(), email, 'DNAPH_INSTITUCIONAL', m.monto, m.moneda, 'CREADO', String(ch.id), '', '', 'RECURRENTE',
      JSON.stringify({ inst: inst, n: n, pp: pr.precio, dnaph: 1 })]);
  });
  registrar_('DNAPH_INST_PEDIDO', email, pedidoId + ' · ' + inst + ' · ' + n + ' personas · US$' + pr.total);
  return { ok: true, url: ch.checkout_url, pedidoId: pedidoId, total: pr.total, precio: pr.precio };
}

/** Cada persona activa su plaza con el código de su institución. */
function dnaphCanjear_(req) {
  var email = normEmail_(req.email), codigo = normCodigo_(req.codigo);
  if (!emailValido_(email)) return { ok: false, error: 'EMAIL_INVALIDO' };
  if (!/^NAPH-[A-Z0-9]{1,10}-[A-Z0-9]{8}$/.test(codigo)) return { ok: false, error: 'CODIGO_INVALIDO' };
  if (!limitar_('canje:' + email, 8, 3600) || !limitar_('canje:cod:' + codigo, 300, 3600)) return { ok: false, error: 'DEMASIADOS_INTENTOS' };
  try { dnaphRevisarInstitucionales_(); } catch (e) { /* no esencial */ }
  return conBloqueo_(function () {
    var sh = dnaphHoja_('DNAPH_Codigos'), filas = dnaphFilas_('DNAPH_Codigos'), idx = -1;
    filas.forEach(function (r, i) { if (normCodigo_(r[0]) === codigo) idx = i; });
    if (idx < 0) { registrar_('DNAPH_CODIGO_FALLIDO', email, codigo); return { ok: false, error: 'CODIGO_INVALIDO' }; }
    var f = filas[idx], plazas = Number(f[3]) || 0, usadas = Number(f[4]) || 0;
    var ya = filas_('Licencias').some(function (r) { return normEmail_(r[1]) === email && String(r[7]) === codigo && String(r[2]) === 'DNAPH_ALUMNO'; });
    if (ya) return { ok: true, email: email, institucion: String(f[1]), yaActivado: true };
    if (String(f[8]).toUpperCase() !== 'ACTIVO') return { ok: false, error: 'CODIGO_INACTIVO' };
    if (f[6] && new Date(f[6]) < ahora_()) return { ok: false, error: 'CODIGO_VENCIDO' };
    if (usadas >= plazas) return { ok: false, error: 'CODIGO_SIN_PLAZAS' };
    var lic = crearLicencia_(email, 'DNAPH_ALUMNO', codigo, 'Código de ' + f[1]);
    sh.getRange(idx + 2, 5).setValue(String(usadas + 1));
    try { correoBienvenida_(email, lic.plan, lic.id, lic.vence); } catch (e) { registrar_('ERROR_CORREO', email, String(e)); }
    if (usadas + 1 === plazas) {
      try { enviarCorreo_(String(f[2]), 'Su código ' + codigo + ' ya usó todas sus plazas', 'Todas las plazas están en uso',
        '<p>Las ' + plazas + ' plazas del código <b>' + codigo + '</b> (' + escHtml_(f[1]) + ') del ' + DNAPH.NOMBRE + ' ya fueron activadas. Si necesita más, responda a este correo.</p>'); } catch (e) { /* opcional */ }
    }
    return { ok: true, email: email, institucion: String(f[1]), quedan: plazas - usadas - 1 };
  });
}

/* ---------------------------------------------------------------------------
 * Acciones privadas (requieren sesión de la central)
 * ------------------------------------------------------------------------- */
/** Llave del contenido cifrado del aula: solo a quien compró. */
function dnaphClave_(req, ses) {
  if (!dnaphTiene_(ses)) return { ok: false, error: 'SIN_ACCESO' };
  return { ok: true, clave: DNAPH.CLAVE, email: ses.email, vence: ses.acc.vence ? iso_(ses.acc.vence) : null };
}
function dnaphArchivo_(req, ses) {
  var ruta = String(req.ruta || '');
  if (!DNAPH_RUTA_.test(ruta) || ruta.indexOf('..') > -1) return { ok: false, error: 'NO_DISPONIBLE' };
  if (!dnaphTiene_(ses) && !dnaphEsMuestra_(ruta)) return { ok: false, error: 'SIN_ACCESO' };
  // Freno a la copia masiva: archivos distintos por día y cuenta
  var c = cache_(), k = 'dnaph:vis:' + ses.email + ':' + hoyClave_(), vistos = JSON.parse(c.get(k) || '[]');
  if (vistos.indexOf(ruta) < 0) {
    if (vistos.length >= cfgNum_('DNAPH_ARCHIVOS_DIA', 400)) return { ok: false, error: 'LIMITE_DIARIO' };
    vistos.push(ruta); try { c.put(k, JSON.stringify(vistos), 86400); } catch (e) { /* lista llena */ }
  }
  var r = dnaphLeer_(ruta);
  if (r.ok) r.wm = ses.email;
  return r;
}
function dnaphMapa_() {
  var c = cache_(), raw = c.get('dnaph:mapa');
  if (raw) return JSON.parse(raw);
  var mapa = {};
  dnaphFilas_('DNAPH_Archivos').forEach(function (r) { if (r[0]) mapa[String(r[0])] = [String(r[1]), String(r[2])]; });
  try { c.put('dnaph:mapa', JSON.stringify(mapa), 21600); } catch (e) { /* sin caché */ }
  return mapa;
}
function dnaphLeer_(ruta) {
  var e = dnaphMapa_()[ruta];
  if (!e) return { ok: false, error: 'SIN_ARCHIVO' };
  var f = DriveApp.getFileById(e[0]), mime = e[1];
  if (/^text\/|html/.test(mime)) return { ok: true, ruta: ruta, mime: mime, texto: f.getBlob().getDataAsString('UTF-8') };
  // Imágenes pequeñas: caché de 6 horas en trozos
  var key = 'dnaph:f:' + ruta, c = cache_(), meta = c.get(key);
  if (meta) {
    meta = JSON.parse(meta); var ks = []; for (var i = 0; i < meta.n; i++) ks.push(key + ':' + i);
    var got = c.getAll(ks), partes = []; for (var j = 0; j < ks.length && got[ks[j]]; j++) partes.push(got[ks[j]]);
    if (partes.length === meta.n) return { ok: true, ruta: ruta, mime: mime, data: partes.join('') };
  }
  var data = Utilities.base64Encode(f.getBlob().getBytes());
  if (data.length < 1400000) {
    try { var lote = {}, n = Math.ceil(data.length / 90000); for (var t = 0; t < n; t++) lote[key + ':' + t] = data.slice(t * 90000, (t + 1) * 90000);
      c.putAll(lote, 21600); c.put(key, JSON.stringify({ n: n }), 21600); } catch (err) { /* caché llena */ }
  }
  return { ok: true, ruta: ruta, mime: mime, data: data };
}

/* ---------- Progreso en la nube (un archivo privado por estudiante) ---------- */
function dnaphArchivoProgreso_(email, crear) {
  var nombre = 'dnaph_' + sha256_(sal_() + ':dnaph:' + email).slice(0, 32) + '.json';
  var carpeta = dnaphCarpeta_('progreso'), it = carpeta.getFilesByName(nombre);
  if (it.hasNext()) return it.next();
  return crear ? carpeta.createFile(nombre, JSON.stringify({ email: email, actualizado: null, estado: null }), 'application/json') : null;
}
function dnaphLeerProgreso_(email) {
  var f = dnaphArchivoProgreso_(email, false);
  if (!f) return { actualizado: null, estado: null };
  try { return JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) { return { actualizado: null, estado: null }; }
}
function dnaphProgreso_(req, ses) {
  if (!dnaphTiene_(ses)) return { ok: false, error: 'SIN_ACCESO' };
  var o = dnaphLeerProgreso_(ses.email);
  return { ok: true, actualizado: o.actualizado || null, estado: o.estado || null };
}
function dnaphGuardarEstado_(email, estado) {
  var txt = JSON.stringify(estado || null);
  if (txt.length > 1500 * 1024) return { ok: false, error: 'PROGRESO_DEMASIADO_GRANDE' };
  return conBloqueo_(function () {
    var f = dnaphArchivoProgreso_(email, true), act = iso_();
    f.setContent(JSON.stringify({ email: email, actualizado: act, estado: estado }));
    return { ok: true, actualizado: act };
  });
}
function dnaphGuardar_(req, ses) {
  if (!dnaphTiene_(ses)) return { ok: false, error: 'SIN_ACCESO' };
  if (!limitar_('dnaph:g:' + ses.email, 240, 3600)) return { ok: false, error: 'DEMASIADOS_INTENTOS' };
  return dnaphGuardarEstado_(ses.email, req.estado);
}

/* ---------- Certificado ---------- */
function dnaphCertificado_(req, ses) {
  if (!dnaphTiene_(ses)) return { ok: false, error: 'SIN_ACCESO' };
  var email = ses.email, sh = dnaphHoja_('DNAPH_Certificados');
  var ya = dnaphFilas_('DNAPH_Certificados').filter(function (r) { return normEmail_(r[2]) === email && String(r[7]) === 'Válido'; })[0];
  if (ya) return { ok: true, codigo: String(ya[0]), fecha: new Date(ya[3]).toISOString(), nota: Number(ya[4]) };
  if (req.estado) dnaphGuardarEstado_(email, req.estado);
  var est = dnaphLeerProgreso_(email).estado || {}, faltan = [];
  for (var i = 0; i <= DNAPH.ULTIMO_MODULO; i++) if (!(est.mod && est.mod[i] && est.mod[i].hecho)) faltan.push('M' + i);
  if (!est.final || Number(est.final.mejor) < DNAPH.NOTA) faltan.push('examen integrador');
  if (faltan.length) return { ok: false, error: 'Aún falta completar: ' + faltan.join(', ') };
  var nombre = String(req.nombre || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (nombre.length < 5) return { ok: false, error: 'Escriba su nombre completo.' };
  var nota = Math.max(DNAPH.NOTA, Math.min(100, Math.round(Number(req.nota) || 0)));
  var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', existentes = {}, codigo;
  dnaphFilas_('DNAPH_Certificados').forEach(function (r) { existentes[String(r[0])] = 1; });
  return conBloqueo_(function () {
    do { var h = sha256_(Utilities.getUuid() + email), s = ''; for (var k = 0; k < 6; k++) s += A.charAt(parseInt(h.substr(k * 4, 4), 16) % A.length);
      codigo = 'MIELSY-NAPH-' + String(ahora_().getFullYear()).slice(2) + '-' + s; } while (existentes[codigo]);
    var fecha = ahora_();
    sh.appendRow([codigo, nombre, email, iso_(fecha), String(nota), String(DNAPH.HORAS), String(req.inicio || ''), 'Válido']);
    registrar_('DNAPH_CERTIFICADO', email, codigo + ' · ' + nombre + ' · ' + nota);
    try {
      enviarCorreo_(email, '¡Felicidades! Tu certificado del ' + DNAPH.NOMBRE, '¡Completaste el diplomado!',
        '<p>Hola, ' + escHtml_(nombre.split(' ')[0]) + ':</p><p>Completaste el <b>' + DNAPH.NOMBRE + '</b> (' + DNAPH.HORAS + ' horas) con una calificación de <b>' + nota + '/100</b>.</p>' +
        '<p>Tu código de verificación es <b>' + codigo + '</b>.</p>' +
        '<p>Puedes descargar tu certificado desde el aula. Cualquier persona puede verificarlo aquí:<br><a href="' + DNAPH.URL_AULA + '#/verificar/' + codigo + '">' + DNAPH.URL_AULA + '#/verificar/' + codigo + '</a></p>');
    } catch (e) { registrar_('ERROR_CORREO', email, String(e)); }
    return { ok: true, codigo: codigo, fecha: iso_(fecha), nota: nota };
  });
}

/* ---------- Audios (opcional: el aula los envía solo si SUBIR_AUDIO = true) ---------- */
function dnaphAudio_(req, ses) {
  if (!dnaphTiene_(ses)) return { ok: false, error: 'SIN_ACCESO' };
  var b64 = String(req.base64 || '');
  if (b64.length > 8 * 1024 * 1024) return { ok: false, error: 'AUDIO_PESADO' };
  if (!limitar_('dnaph:a:' + ses.email, 60, 86400)) return { ok: false, error: 'DEMASIADOS_INTENTOS' };
  var nombre = sha256_(sal_() + ':dnaph:' + ses.email).slice(0, 12) + '_' + String(req.modulo || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 30) + '_' + Date.now() + '.webm';
  dnaphCarpeta_('audios').createFile(Utilities.newBlob(Utilities.base64Decode(b64), String(req.mime || 'audio/webm').slice(0, 40), nombre));
  return { ok: true };
}

/* ---------- Evaluación de retos con IA (opcional: Config DNAPH_IA = SI y propiedad ANTHROPIC_API_KEY) ---------- */
var DNAPH_RUBRICA = 'Rúbrica analítica PDCH-CS (0–3 por criterio). C1 Análisis y precisión del problema: identifica cuestiones centrales; distingue hechos, interpretaciones y datos ausentes. C2 Pensamiento crítico y uso de evidencia: justifica, evalúa incertidumbre, supuestos, alternativas y consecuencias. C3 Pertinencia ética y socioemocional: bienestar, diversidad, respeto, responsabilidades y riesgos. C4 Solución, comunicación y verificabilidad: pasos, responsables, tiempos e indicador de seguimiento. No puntuar por extensión ni por coincidencia literal; respuestas alternativas justificadas pueden alcanzar el máximo.';
function dnaphEvaluar_(req, ses) {
  if (!dnaphTiene_(ses)) return { ok: false, error: 'SIN_ACCESO' };
  if (String(cfg_('DNAPH_IA', 'NO')).toUpperCase() !== 'SI') return { ok: false, error: 'IA_NO_ACTIVA' };
  var key = props_().getProperty('ANTHROPIC_API_KEY'); if (!key) return { ok: false, error: 'IA_NO_CONFIGURADA' };
  if (!limitar_('dnaph:ia:' + ses.email, 20, 86400)) return { ok: false, error: 'DEMASIADOS_INTENTOS' };
  var modelo = props_().getProperty('MODELO_IA') || 'claude-sonnet-5-5', res = {};
  (req.casos || []).slice(0, 6).forEach(function (c) {
    var prompt = DNAPH_RUBRICA + '\n\nCaso ' + c.id + ': ' + String(c.situacion || '').slice(0, 3000) + '\n\n' + (c.preguntas || []).map(function (p, i) {
      return 'Pregunta ' + (i + 1) + ': ' + p + '\nRespuesta: ' + String((c.respuestas || [])[i] || '(sin respuesta)').slice(0, 3000); }).join('\n\n') +
      '\n\nDevuelve SOLO un JSON: {"C1":n,"C2":n,"C3":n,"C4":n,"comentario":"una frase breve, amable y orientada al crecimiento"}';
    try {
      var r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' }, payload: JSON.stringify({ model: modelo, max_tokens: 300, messages: [{ role: 'user', content: prompt }] }) });
      var txt = JSON.parse(r.getContentText()).content[0].text, j = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
      ['C1', 'C2', 'C3', 'C4'].forEach(function (k) { j[k] = Math.max(0, Math.min(3, Number(j[k]) || 0)); });
      res[c.id] = j;
    } catch (e) { /* ese caso queda con la puntuación automática del aula */ }
  });
  return { ok: Object.keys(res).length > 0, resultados: res };
}

/* ---------------------------------------------------------------------------
 * Compras institucionales: al pagarse, la central crea la licencia DNAPH_INSTITUCIONAL
 * del responsable; aquí se crea su código con N plazas y se le envía por correo.
 * ------------------------------------------------------------------------- */
function dnaphCrearCodigo_(inst, emailResp, plazas, pedidoId, nota) {
  var pref = String(inst).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'MIELSY';
  var h = sha256_(Utilities.getUuid() + Utilities.getUuid()), azar = '';
  for (var i = 0; i < 8; i++) azar += LETRAS_CODIGO.charAt(parseInt(h.substr(i * 4, 4), 16) % LETRAS_CODIGO.length);
  var codigo = 'NAPH-' + pref + '-' + azar, hasta = ahora_(); hasta.setMonth(hasta.getMonth() + cfgNum_('DNAPH_CODIGO_MESES', 12));
  dnaphHoja_('DNAPH_Codigos').appendRow([codigo, inst, emailResp, String(plazas), '0', iso_(), iso_(hasta), pedidoId || '', 'ACTIVO', nota || '']);
  registrar_('DNAPH_CODIGO_CREADO', emailResp, codigo + ' · ' + inst + ' · ' + plazas + ' plazas');
  var link = DNAPH.URL_AULA + '?codigo=' + encodeURIComponent(codigo) + '#/canjear';
  try {
    enviarCorreo_(emailResp, 'Código de acceso para ' + inst + ' · ' + DNAPH.CORTO, '¡Gracias por su confianza!',
      '<p>La inscripción institucional de <b>' + escHtml_(inst) + '</b> al <b>' + DNAPH.NOMBRE + '</b> ya está activa para <b>' + plazas + ' personas</b>.</p>' +
      '<p>Este es el código que debe compartir con su equipo:</p>' +
      '<p style="font-size:24px;letter-spacing:2px;font-weight:bold;color:#3B6B93;text-align:center;margin:16px 0">' + escHtml_(codigo) + '</p>' +
      '<p><b>Cómo lo usa cada persona:</b></p><ol><li>Abre este enlace: <a href="' + escHtml_(link) + '">' + escHtml_(link) + '</a></li>' +
      '<li>Escribe su propio correo (el código ya viene escrito).</li><li>Recibe su correo de bienvenida y entra al diplomado con ese correo.</li></ol>' +
      '<p>Cada persona tiene 12 meses de acceso, que cuentan desde el día en que activa su plaza. El código puede usarse hasta el <b>' + fechaLarga_(hasta) + '</b>.</p>' +
      '<p style="font-size:13px;color:#5D6672">Comparta el código solo con su personal: cada uso ocupa una plaza. Si necesita más plazas, responda a este correo.</p>');
  } catch (e) { registrar_('ERROR_CORREO', emailResp, String(e)); }
  return { codigo: codigo, hasta: hasta };
}
function dnaphRevisarInstitucionales_() {
  var hechos = {}; dnaphFilas_('DNAPH_Codigos').forEach(function (r) { if (r[7]) hechos[String(r[7])] = 1; });
  var pedidos = {}; filas_('Pedidos').forEach(function (r) { pedidos[String(r[0])] = r; });
  var n = 0;
  filas_('Licencias').forEach(function (r) {
    if (String(r[2]) !== 'DNAPH_INSTITUCIONAL' || String(r[3]).toUpperCase() !== 'ACTIVA') return;
    var ped = String(r[7] || ''); if (!ped || hechos[ped]) return;
    var p = pedidos[ped], d = {}; try { d = JSON.parse(String(p && p[11] || '{}')); } catch (e) { /* vacío */ }
    if (!d.n) return;
    conBloqueo_(function () {
      if (dnaphFilas_('DNAPH_Codigos').some(function (x) { return String(x[7]) === ped; })) return;
      var cod = dnaphCrearCodigo_(d.inst || 'Institución', normEmail_(r[1]), Number(d.n), ped, 'Pago en línea · ' + (p ? p[4] + ' ' + p[5] : ''));
      hechos[ped] = 1; n++;
      try { enviarCorreo_(cfg_('CORREO_SOPORTE', ''), '🏛️ Venta institucional NAPH: ' + (d.inst || '') + ' · ' + d.n + ' personas', 'Nueva venta institucional',
        '<p><b>' + escHtml_(d.inst || '') + '</b> pagó ' + (p ? p[4] + ' ' + p[5] : '') + ' por ' + d.n + ' plazas del ' + DNAPH.NOMBRE + '.</p><p>Código: <b>' + cod.codigo + '</b> · Pedido ' + ped + '</p>'); } catch (e) { /* opcional */ }
    });
  });
  return n;
}
function dnaphTareaCodigos() { try { dnaphRevisarInstitucionales_(); } catch (e) { registrar_('ERROR', '', 'DNAPH códigos: ' + e); } }

/** Tarea diaria: al terminar el lanzamiento, cambia solo al precio regular. */
function dnaphTareaDiaria() {
  try {
    var ini = dnaphInicioProgramado_();
    if (ini && ini <= ahora_()) {
      var fin = dnaphIniciarLanzamiento_();
      try { enviarCorreo_(cfg_('CORREO_SOPORTE', ''), '🎉 Empezó el lanzamiento del ' + DNAPH.CORTO, 'El diplomado ya está a la venta',
        '<p>Hoy empezó el lanzamiento: el diplomado se vende a <b>US$' + (plan_('DNAPH_LANZ') || {}).precio + '</b> hasta el <b>' + fechaLarga_(fin) + '</b>. Ese día cambiará solo al precio regular.</p>'); } catch (e) { /* opcional */ }
    }
    var h = props_().getProperty('DNAPH_LANZ_HASTA');
    if (h && new Date(h) <= ahora_() && !props_().getProperty('DNAPH_LANZ_CERRADO')) {
      dnaphFinLanzamiento_();
      try { enviarCorreo_(cfg_('CORREO_SOPORTE', ''), 'Terminó el lanzamiento del ' + DNAPH.CORTO, 'Precio regular activo',
        '<p>Terminaron los días de lanzamiento. Desde hoy el diplomado se vende a <b>US$' + (plan_('DNAPH_PERSONAL') || {}).precio + '</b> y las instituciones pagan según los tramos de <b>DNAPH_INST</b>.</p>'); } catch (e) { /* opcional */ }
    }
    dnaphRevisarInstitucionales_();
  } catch (e) { registrar_('ERROR', '', 'DNAPH diaria: ' + e); }
}
function dnaphFinLanzamiento_() {
  dnaphPonerALaVenta_('DNAPH_LANZ', 'NO'); dnaphPonerALaVenta_('DNAPH_PERSONAL', 'SI');
  props_().setProperty('DNAPH_LANZ_HASTA', iso_()); props_().setProperty('DNAPH_LANZ_CERRADO', iso_());
  registrar_('DNAPH_LANZAMIENTO', '', 'Fin del lanzamiento: precio regular activo');
}
function dnaphTriggers_() {
  var tienen = {}; ScriptApp.getProjectTriggers().forEach(function (t) { tienen[t.getHandlerFunction()] = 1; });
  if (!tienen.dnaphTareaDiaria) ScriptApp.newTrigger('dnaphTareaDiaria').timeBased().everyDays(1).atHour(6).inTimezone('America/Guatemala').create();
  if (!tienen.dnaphTareaCodigos) ScriptApp.newTrigger('dnaphTareaCodigos').timeBased().everyMinutes(15).create();
}

/* ---------------------------------------------------------------------------
 * Menús
 * ------------------------------------------------------------------------- */
function dnaphRegistrarArchivos_() {
  var raiz = dnaphCarpeta_(), filas = [];
  (function recorrer(carpeta, prefijo) {
    var fs = carpeta.getFiles();
    while (fs.hasNext()) {
      var f = fs.next(), ruta = prefijo + f.getName(), ext = (f.getName().split('.').pop() || '').toLowerCase();
      var mime = { pdf: 'application/pdf', txt: 'text/plain', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', html: 'text/html', htm: 'text/html' }[ext];
      if (mime && DNAPH_RUTA_.test(ruta)) filas.push([ruta, f.getId(), mime, String(f.getSize())]);
    }
    var ds = carpeta.getFolders();
    while (ds.hasNext()) { var d = ds.next(); if (d.getName().charAt(0) !== '_') recorrer(d, prefijo + d.getName() + '/'); }
  })(raiz, '');
  filas.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
  var sh = dnaphHoja_('DNAPH_Archivos');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, DNAPH_HOJAS.DNAPH_Archivos.length).clearContent();
  if (filas.length) sh.getRange(2, 1, filas.length, DNAPH_HOJAS.DNAPH_Archivos.length).setValues(filas);
  cache_().remove('dnaph:mapa');
  var cuenta = {}; filas.forEach(function (r) { var k = r[0].split('/')[0]; cuenta[k] = (cuenta[k] || 0) + 1; });
  return { total: filas.length, cuenta: cuenta, carpeta: raiz };
}
function menuDnaphArchivos() {
  var ui = SpreadsheetApp.getUi(), r = dnaphRegistrarArchivos_(); dnaphTriggers_();
  var esperado = { pdf: 18, textos: 18, infografias: 17, comics: 92, interactivos: 2 };
  ui.alert('Archivos del Diplomado NAPH',
    'Carpeta privada: ' + r.carpeta.getName() + '\n' + r.carpeta.getUrl() + '\n\n' +
    Object.keys(esperado).map(function (k) { return '· ' + k + ': ' + (r.cuenta[k] || 0) + ' de ' + esperado[k] + ((r.cuenta[k] || 0) >= esperado[k] ? ' ✓' : ' ⚠'); }).join('\n') +
    '\n\nTotal registrados: ' + r.total + '.\nSi falta algo, suba las carpetas (pdf, textos, infografias, comics, interactivos) dentro de esa carpeta y repita este menú.', ui.ButtonSet.OK);
}
function menuDnaphLanzamiento() {
  var ui = SpreadsheetApp.getUi(), dias = cfgNum_('DNAPH_LANZ_DIAS', 60);
  if (dnaphFilas_('DNAPH_Archivos').length < 10 && ui.alert('Faltan los archivos', 'Todavía no registró los archivos del diplomado (menú «1 Registrar archivos de Drive»). ¿Iniciar el lanzamiento de todos modos?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  if (ui.alert('Iniciar lanzamiento', 'El diplomado se pondrá a la venta a US$' + (plan_('DNAPH_LANZ') || {}).precio + ' durante ' + dias + ' días.\nDespués cambiará solo a US$' + (plan_('DNAPH_PERSONAL') || {}).precio + '.\n\n¿Continuar?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var hasta = dnaphIniciarLanzamiento_();
  ui.alert('Lanzamiento iniciado', 'El diplomado ya se vende a US$' + (plan_('DNAPH_LANZ') || {}).precio + ' hasta el ' + fechaLarga_(hasta) + '.\nEse día cambia solo al precio regular y le llega un correo.', ui.ButtonSet.OK);
}
function menuDnaphFinLanzamiento() {
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('Terminar lanzamiento', '¿Pasar ya al precio regular (US$' + (plan_('DNAPH_PERSONAL') || {}).precio + ')?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  dnaphFinLanzamiento_(); dnaphActivarProducto_(); dnaphTriggers_();
  ui.alert('Listo: el diplomado se vende al precio regular.');
}
function menuDnaphCodigo() {
  var ui = SpreadsheetApp.getUi();
  var a = ui.prompt('Código institucional NAPH (1 de 3)', 'Nombre de la institución:', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK || !a.getResponseText().trim()) return;
  var b = ui.prompt('Código institucional NAPH (2 de 3)', 'Correo de la persona responsable (ahí llega el código):', ui.ButtonSet.OK_CANCEL);
  if (b.getSelectedButton() !== ui.Button.OK) return;
  var email = normEmail_(b.getResponseText()); if (!emailValido_(email)) { ui.alert('Ese correo no parece válido.'); return; }
  var c = ui.prompt('Código institucional NAPH (3 de 3)', '¿Cuántas personas (plazas)?', ui.ButtonSet.OK_CANCEL);
  if (c.getSelectedButton() !== ui.Button.OK) return;
  var n = Math.floor(Number(c.getResponseText())); if (!(n >= 1 && n <= 100000)) { ui.alert('Escriba un número válido.'); return; }
  var r = conBloqueo_(function () { return dnaphCrearCodigo_(a.getResponseText().trim().slice(0, 100), email, n, '', 'Creado a mano por ' + Session.getActiveUser().getEmail()); });
  ui.alert('Código creado', 'Código: ' + r.codigo + '\nPlazas: ' + n + '\n\nYa se lo enviamos a ' + email + ' con las instrucciones.', ui.ButtonSet.OK);
}
function menuDnaphEstado() {
  var ui = SpreadsheetApp.getUi(), pr = dnaphPrecios_(), lic = 0, cert = dnaphFilas_('DNAPH_Certificados').length, cods = dnaphFilas_('DNAPH_Codigos');
  filas_('Licencias').forEach(function (r) { if (/^DNAPH_(LANZ|PERSONAL|ALUMNO)$/.test(String(r[2])) && String(r[3]).toUpperCase() === 'ACTIVA') lic++; });
  ui.alert('Diplomado NAPH · estado',
    'Venta: ' + (pr.aLaVenta ? 'ACTIVA' : 'no está a la venta') + ' · ' + (pr.lanzamiento ? 'lanzamiento hasta ' + fechaLarga_(pr.hasta) : pr.proximo ? 'lanzamiento programado: empieza solo el ' + fechaLarga_(pr.abre) + ' a las 6:00 y dura hasta el ' + fechaLarga_(pr.hasta) : 'precio regular') + '\n' +
    'Precio individual vigente: US$' + pr.individual + '\n' +
    'Instituciones: ' + pr.institucional.map(function (t) { return t.desde + '–' + (t.hasta > 9999 ? 'más' : t.hasta) + ': US$' + t.precio; }).join(' · ') + '\n\n' +
    'Licencias de estudiantes activas: ' + lic + '\nCódigos institucionales: ' + cods.length + '\nCertificados emitidos: ' + cert + '\n' +
    'Archivos protegidos registrados: ' + dnaphFilas_('DNAPH_Archivos').length + '\nMódulo ' + DNAPH.VERSION, ui.ButtonSet.OK);
}
