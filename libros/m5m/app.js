/* Mis 5 Minutos MIELSY® · motor del libro web interactivo
   Modos: "completo" (archivo único con todo incluido), "muestra" (gratis, días 1 y 2),
   "libro" (versión de venta: acceso con correo + código, contenido desde el servidor). */
(function () {
  'use strict';
  var CFG = window.M5_CONFIG || {};
  var MODO = CFG.modo || 'completo';
  var DATA = window.M5_DATA;              // contenido (en modo libro llega del servidor)
  var IMGS = window.M5_IMGS || null;      // imágenes incrustadas (modo completo)
  var FASES = [
    { d: [1, 7], nom: 'Volver al cuerpo y al presente', col: '#5b3a91' },
    { d: [8, 15], nom: 'Ordenar mente y emociones', col: '#1f5aa6' },
    { d: [16, 23], nom: 'Vínculos, límites y propósito', col: '#3c7a3f' },
    { d: [24, 31], nom: 'Integrar y elegir', col: '#b8913f' }
  ];
  var COL_MIN = ['#5b3a91', '#1f5aa6', '#3c7a3f', '#c08a2c', '#5b3a91'];
  var ANIMO_COL = ['#c0392b', '#d35400', '#e67e22', '#e3a21a', '#d4b106', '#9bb317', '#62a832', '#2e9e57', '#1f8a70', '#1A7A8C'];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app, sesion = null, estado = null, claveLocal = 'm5m_' + MODO;
  var urlsImg = {}, guardarT = null, syncT = null;

  /* ---------------- utilidades ---------------- */
  function h(tag, attrs, hijos) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    [].concat(hijos || []).forEach(function (c) {
      if (c == null || c === false) return;
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function faseDe(d) { for (var i = 0; i < FASES.length; i++) if (d >= FASES[i].d[0] && d <= FASES[i].d[1]) return FASES[i]; return FASES[0]; }
  function hoyISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function toast(t) {
    var e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('ver');
    clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('ver'); }, 2200);
  }
  function diaData(n) { return DATA.dias[n - 1]; }
  function diaDisponible(n) { var d = diaData(n); return !!(d && d.minutos && d.minutos.length === 5); }
  function paginaDisponible(p) {
    if (MODO !== 'muestra') return true;
    return (CFG.paginasMuestra || []).indexOf(p) >= 0;
  }
  function paginaDeDia(n) { return 10 + n; }

  /* ---------------- estado y guardado ---------------- */
  function estadoVacio() {
    return { v: 1, compromiso: {}, dias: {}, despues: {}, recordatorio: {}, pagina: 1, creado: new Date().toISOString() };
  }
  function ed(n) {
    var k = String(n);
    if (!estado.dias[k]) estado.dias[k] = { m: [0, 0, 0, 0, 0], fav: [0, 0, 0, 0, 0], resp: ['', '', '', '', ''], aa: null, ad: null, nota: '', fin: null };
    return estado.dias[k];
  }
  function cargarLocal() {
    try { var s = localStorage.getItem(claveLocal); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function guardar() {
    estado.actualizado = new Date().toISOString();
    try { localStorage.setItem(claveLocal, JSON.stringify(estado)); } catch (e) {}
    if (MODO === 'libro' && sesion) {
      clearTimeout(syncT);
      syncT = setTimeout(sincronizar, 2500);
    }
  }
  function guardarPronto() { clearTimeout(guardarT); guardarT = setTimeout(guardar, 400); }
  function sincronizar() {
    if (!sesion) return;
    api({ accion: 'guardar', token: sesion.token, progreso: JSON.stringify(estado) }).then(function (r) {
      if (r && r.ok) { var g = $('#sync'); if (g) g.textContent = '☁ Guardado en tu cuenta'; }
    }).catch(function () { var g = $('#sync'); if (g) g.textContent = 'Sin conexión: se guardará después'; });
  }
  function diasCompletos() { var c = 0; for (var i = 1; i <= 31; i++) if (estado.dias[i] && estado.dias[i].fin) c++; return c; }
  function minutosHechos() {
    var c = 0; for (var k in estado.dias) c += (estado.dias[k].m || []).filter(Boolean).length; return c;
  }
  function siguienteDia() {
    for (var i = 1; i <= 31; i++) if (!(estado.dias[i] && estado.dias[i].fin)) return i;
    return 31;
  }
  function racha() {
    var fechas = {}; for (var k in estado.dias) if (estado.dias[k].fin) fechas[estado.dias[k].fin] = 1;
    var c = 0, d = new Date();
    if (!fechas[hoyISO()]) d.setDate(d.getDate() - 1);
    while (true) {
      var s = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      if (fechas[s]) { c++; d.setDate(d.getDate() - 1); } else break;
    }
    return c;
  }

  /* ---------------- servidor (modo libro) ---------------- */
  function api(datos) { return window.M5_API(datos); }   // la central de pagos MIELSY, a través de la página del Aula
  function idDispositivo() {
    var k = 'mielsy365.device', id = null;
    try { id = localStorage.getItem(k); } catch (e) {}
    if (!id || !/^[a-zA-Z0-9_-]{16,64}$/.test(id)) {
      var a = new Uint8Array(24); crypto.getRandomValues(a);
      id = 'd' + Array.from(a, function (x) { return x.toString(36).padStart(2, '0'); }).join('').slice(0, 40);
      try { localStorage.setItem(k, id); } catch (e) {}
    }
    return id;
  }
  function nombreDispositivo() {
    var u = navigator.userAgent;
    var so = /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Otro';
    var nav = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : /Firefox\//.test(u) ? 'Firefox' : 'Navegador';
    return so + ' · ' + nav;
  }

  /* Caché local de páginas (IndexedDB) para que abran al instante la segunda vez */
  var idb = null;
  function abrirIDB() {
    if (idb) return idb;
    idb = new Promise(function (res) {
      try {
        var r = indexedDB.open('m5m_paginas', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('p'); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
    return idb;
  }
  function idbGet(k) {
    return abrirIDB().then(function (db) {
      if (!db) return null;
      return new Promise(function (res) {
        try { var q = db.transaction('p').objectStore('p').get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }
        catch (e) { res(null); }
      });
    });
  }
  function idbSet(k, v) {
    return abrirIDB().then(function (db) {
      if (!db) return;
      try { db.transaction('p', 'readwrite').objectStore('p').put(v, k); } catch (e) {}
    });
  }
  function b64aBlob(b64, mime) {
    var bin = atob(b64), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: mime || 'image/jpeg' });
  }
  var pendientes = {};
  function urlPagina(p) {
    if (urlsImg[p]) return Promise.resolve(urlsImg[p]);
    if (MODO === 'completo') {
      urlsImg[p] = IMGS[p];
      return Promise.resolve(urlsImg[p]);
    }
    if (MODO === 'muestra') {
      if (!paginaDisponible(p)) return Promise.resolve(null);
      urlsImg[p] = (CFG.rutaMuestra || 'paginas/') + 'p' + ('0' + p).slice(-2) + '.' + (CFG.extensiones && CFG.extensiones[p] || 'jpg');
      return Promise.resolve(urlsImg[p]);
    }
    if (pendientes[p]) return pendientes[p];
    var clave = (sesion ? sesion.email : '') + '|' + (DATA.version || 1) + '|' + p;
    pendientes[p] = idbGet(clave).then(function (blob) {
      if (blob) return blob;
      return api({ accion: 'pagina', token: sesion.token, n: p }).then(function (r) {
        if (!r || !r.ok) throw new Error((r && r.error) || 'No se pudo cargar la página');
        var b = b64aBlob(r.datos, r.mime);
        idbSet(clave, b);
        return b;
      });
    }).then(function (blob) {
      urlsImg[p] = URL.createObjectURL(blob);
      delete pendientes[p];
      return urlsImg[p];
    }, function (e) { delete pendientes[p]; throw e; });
    return pendientes[p];
  }
  function precargar(p) { if (p >= 1 && p <= DATA.paginas.length && paginaDisponible(p)) urlPagina(p).catch(function () {}); }

  /* ---------------- estructura ---------------- */
  var VISTAS = [
    { id: 'inicio', t: 'Inicio', i: '🏠' },
    { id: 'libro', t: 'Libro', i: '📖' },
    { id: 'recorrido', t: 'Mis 31 días', i: '🗓️' },
    { id: 'recursos', t: 'Mis recursos', i: '⭐' }
  ];
  function montar() {
    document.body.classList.add('protegido');
    app = $('#app');
    app.innerHTML = '';
    var cab = h('header', { class: 'cab' }, h('div', { class: 'cab-in' }, [
      h('img', { class: 'cab-logo', src: CFG.logo || 'logo.png', alt: 'MIELSY' }),
      h('div', { class: 'cab-tit' }, ['Mis 5 Minutos MIELSY®', h('small', null, '31 días · 155 microactividades')]),
      h('nav', { class: 'nav', id: 'nav' }, VISTAS.map(function (v) {
        return h('button', { 'data-v': v.id, onclick: function () { ir(v.id); } }, v.t);
      })),
      MODO === 'libro' ? h('div', { class: 'cab-usuario', id: 'usuario', title: sesion.email }, sesion.email) : null,
      h('a', { class: 'cab-aula', href: CFG.AULA_URL || 'https://aula.mielsy.org/', target: '_top', title: 'Volver al Aula MIELSY' }, '← Aula')
    ]));
    app.appendChild(cab);
    if (MODO === 'muestra') {
      app.appendChild(h('div', { class: 'banda-muestra', html: 'Estás en la <b>muestra gratuita</b>: los días 1 y 2 completos. Libro completo: US$4.99 · con IEBI-M13 y plan de 30 días: US$12.99. <a href="' + esc(CFG.TIENDA_URL || '#') + '">Desbloquear los 31 días →</a> · <a href="' + esc(CFG.ENTRAR_URL || '?entrar=1') + '">Ya lo compré: entrar</a>' }));
    }
    app.appendChild(h('main', { id: 'vista' }));
    app.appendChild(h('nav', { class: 'nav-movil', id: 'navm' }, VISTAS.map(function (v) {
      return h('button', { 'data-v': v.id, onclick: function () { ir(v.id); } }, [h('span', null, v.i), v.t]);
    })));
    app.appendChild(h('div', { class: 'pie', html: '© 2026 Miday Columbié Pileta · Editorial MIELSY. Todos los derechos reservados.' +
      (MODO === 'libro' ? '<br>Licencia personal de ' + esc(sesion.email) + ' · <span id="sync"></span> · <a href="#" id="salir">Salir</a>' : '') +
      '<br>Este libro tiene fines educativos y de promoción del bienestar preventivo; no sustituye evaluación ni atención profesional.' }));
    var s = $('#salir'); if (s) s.addEventListener('click', function (e) { e.preventDefault(); salir(); });
    document.addEventListener('copy', function (e) {
      var t = e.target; if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) return;
      e.preventDefault();
    });
    document.addEventListener('contextmenu', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
    document.addEventListener('dragstart', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
    window.addEventListener('hashchange', enrutar);
    document.addEventListener('visibilitychange', function () { if (document.hidden && MODO === 'libro') { clearTimeout(syncT); sincronizar(); } });
    enrutar();
    revisarRecordatorio();
  }
  function ir(v) { location.hash = '#' + v; }
  function marcarNav(v) {
    [].forEach.call(document.querySelectorAll('[data-v]'), function (b) { b.classList.toggle('act', b.getAttribute('data-v') === v); });
  }
  function enrutar() {
    var hsh = (location.hash || '#inicio').slice(1).split('/');
    var v = hsh[0] || 'inicio', arg = parseInt(hsh[1], 10);
    var cont = $('#vista'); cont.innerHTML = '';
    window.scrollTo(0, 0);
    if (v === 'dia' && arg >= 1 && arg <= 31) { marcarNav('recorrido'); vistaDia(cont, arg); }
    else if (v === 'libro') { marcarNav('libro'); vistaLibro(cont, arg || estado.pagina || 1); }
    else if (v === 'recorrido') { marcarNav('recorrido'); vistaRecorrido(cont); }
    else if (v === 'recursos') { marcarNav('recursos'); vistaRecursos(cont); }
    else if (v === 'compromiso') { marcarNav('inicio'); vistaCompromiso(cont); }
    else if (v === 'despues') { marcarNav('recursos'); vistaDespues(cont); }
    else if (v === 'ajustes') { marcarNav('inicio'); vistaAjustes(cont); }
    else { marcarNav('inicio'); vistaInicio(cont); }
  }

  /* ---------------- Inicio ---------------- */
  function anillo(pct, tam, col) {
    var r = tam / 2 - 7, c = 2 * Math.PI * r;
    return '<svg width="' + tam + '" height="' + tam + '" viewBox="0 0 ' + tam + ' ' + tam + '"><circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" fill="none" stroke="#ece6f6" stroke-width="10"/>' +
      '<circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" fill="none" stroke="' + (col || '#5b3a91') + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - pct)) + '" transform="rotate(-90 ' + tam / 2 + ' ' + tam / 2 + ')"/>' +
      '<text x="50%" y="54%" text-anchor="middle" font-size="' + (tam / 4.2) + '" font-weight="900" fill="#12306b" font-family="Arial">' + Math.round(pct * 100) + '%</text></svg>';
  }
  function vistaInicio(c) {
    var sig = siguienteDia(), dc = diasCompletos(), sd = diaData(sig);
    var portada = h('img', { class: 'hero-img', alt: 'Portada de Mis 5 Minutos MIELSY' });
    urlPagina(1).then(function (u) { if (u) portada.src = u; });
    var hecho31 = dc >= 31;
    var nombre = sesion && sesion.nombre ? sesion.nombre.split(' ')[0] : '';
    c.appendChild(h('section', { class: 'hero' }, [
      portada,
      h('div', null, [
        h('h1', null, nombre ? 'Hola, ' + nombre + '. Este es tu momento.' : 'Un momento para ti.'),
        h('p', { class: 'lema' }, 'Pequeño en tiempo, grande en impacto.'),
        h('div', { class: 'anillo', html: anillo(dc / 31, 96, faseDe(sig).col) + '<div><b>' + dc + ' de 31 días</b><br><span class="sub">' + minutosHechos() + ' de 155 microactividades' + (racha() > 1 ? ' · racha de ' + racha() + ' días 🔥' : '') + '</span></div>' }),
        h('div', { class: 'tarjeta', style: 'border-left:6px solid ' + faseDe(sig).col }, [
          h('div', { class: 'chip', style: 'background:' + faseDe(sig).col + '22;color:' + faseDe(sig).col }, hecho31 ? 'Recorrido completo' : (dc ? 'Tu siguiente día' : 'Empieza aquí')),
          h('h3', { style: 'margin-top:8px' }, hecho31 ? '¡Completaste los 31 días!' : 'Día ' + sig + ' · ' + sd.titulo),
          h('p', { class: 'sub', style: 'margin:0 0 10px' }, hecho31 ? 'Ahora tienes tu propio repertorio de recursos para volver a ti.' : sd.lema),
          h('div', { class: 'acciones' }, hecho31 ? [
            h('button', { class: 'btn lav', onclick: function () { ir('recursos'); } }, 'Ver mi plan de regreso'),
            h('button', { class: 'btn claro', onclick: function () { ir('despues'); } }, 'Después del día 31')
          ] : [
            diaDisponible(sig) ? h('button', { class: 'btn oro', onclick: function () { guiado(sig); } }, '▶ Empezar mis 5 minutos') : h('a', { class: 'btn oro', href: CFG.TIENDA_URL || '#' }, '🔓 Desbloquear el día ' + sig),
            h('button', { class: 'btn claro', onclick: function () { ir('dia/' + sig); } }, 'Ver el día')
          ])
        ])
      ])
    ]));
    c.appendChild(h('h2', null, 'Tu recorrido en cuatro etapas'));
    c.appendChild(h('div', { class: 'fases' }, FASES.map(function (f) {
      return h('div', { class: 'fase', style: 'background:' + f.col }, [h('b', null, 'DÍAS ' + f.d[0] + '–' + f.d[1]), f.nom]);
    })));
    c.appendChild(h('h2', null, 'En este libro'));
    var accesos = [
      ['✍️', 'Antes de empezar', 'Escribe tu compromiso de cinco minutos.', 'compromiso'],
      ['📖', 'Leer el libro', 'Las 44 páginas ilustradas, con zoom en alta calidad.', 'libro'],
      ['🗓️', 'Mis 31 días', 'Tu calendario, tu ánimo y tu avance.', 'recorrido'],
      ['⭐', 'Mis recursos', 'Las prácticas que te funcionan y tu plan de regreso.', 'recursos'],
      ['⏰', 'Mi recordatorio', 'Elige tu hora y agrégala a tu calendario.', 'ajustes'],
      ['🖨️', 'Mi cuaderno', 'Imprime o guarda en PDF todo lo que escribiste.', null]
    ];
    c.appendChild(h('div', { class: 'rejilla g3' }, accesos.map(function (a) {
      return h('div', { class: 'tarjeta mini clic', onclick: function () { a[3] ? ir(a[3]) : imprimirCuaderno(); } }, [
        h('div', { class: 'ico' }, a[0]), h('div', null, [h('h3', null, a[1]), h('p', null, a[2])])
      ]);
    })));
    c.appendChild(h('div', { style: 'height:16px' }));
    c.appendChild(tarjetaIEBI('inicio'));
  }
  function tarjetaIEBI(lugar) {
    var dc = diasCompletos();
    if (MODO === 'muestra') {
      return h('div', { class: 'iebi' }, [
        h('div', { style: 'font-size:34px' }, '🧭'),
        h('div', { style: 'flex:1;min-width:220px' }, [h('h3', null, 'Tu evaluación IEBI-M13'), h('p', null, 'Con el paquete Libro + IEBI-M13 (US$12.99) recibes también tu evaluación de las 13 dimensiones del bienestar, un plan personal de 30 días y tu reevaluación al final, para ver tu antes y después. O empieza solo con el libro, por US$4.99.')]),
        h('a', { class: 'btn oro', href: CFG.TIENDA_URL || '#' }, 'Ver las dos opciones')
      ]);
    }
    if (CFG.IEBI_INCLUIDO) {   // compró el paquete: el IEBI-M13 está incluido
      var url = CFG.IEBI_INCLUIDO + (CFG.IEBI_INCLUIDO.indexOf('?') < 0 ? '?' : '&') + 'canal=mis5minutos' + (sesion ? '&email=' + encodeURIComponent(sesion.email) : '');
      var txt = dc >= 30 ? 'Ya casi cierras tu mes: haz tu reevaluación IEBI-M13 y compara tu antes y después.'
        : (CFG.PLAN === 'paquete' ? 'Incluido en tu paquete' : 'Ya incluido en tu cuenta MIELSY') + ': tu evaluación IEBI-M13, tu plan personal de 30 días y la reevaluación al final, para ver tu antes y después.';
      var hasta = '';
      if (CFG.IEBI_HASTA) { try { hasta = new Date(CFG.IEBI_HASTA).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { hasta = ''; } }
      var nota = 'Entra con este mismo correo' + (sesion ? ' (' + sesion.email + ')' : '') + ': así el sistema reconoce que ya está pagado.' + (hasta ? ' Disponible hasta el ' + hasta + '.' : '');
      return h('div', { class: 'iebi' }, [
        h('div', { style: 'font-size:34px' }, '🧭'),
        h('div', { style: 'flex:1;min-width:220px' }, [h('h3', null, 'Tu evaluación IEBI-M13'), h('p', null, txt), h('p', { class: 'nota' }, nota)]),
        h('a', { class: 'btn oro', href: url, target: '_blank', rel: 'noopener' }, dc >= 30 ? 'Hacer mi reevaluación' : 'Hacer mi evaluación')
      ]);
    }
    // Compró solo el libro: la invitación al IEBI-M13 aparece al final del recorrido
    if (!(lugar === 'despues' || (lugar === 'inicio' && dc >= 31))) return h('div', { hidden: true });
    return h('div', { class: 'iebi' }, [
      h('div', { style: 'font-size:34px' }, '🧭'),
      h('div', { style: 'flex:1;min-width:220px' }, [
        h('h3', null, '¿Y ahora, cómo estás?'),
        h('p', null, 'Al terminar tus 31 días, da el siguiente paso: con el IEBI-M13 conoces cómo está tu bienestar en 13 dimensiones y recibes un plan personalizado de 30 días para seguir cuidándote, con una evaluación final para ver tu cambio.'),
        h('p', { class: 'nota' }, 'El IEBI-M13 es una evaluación de bienestar, no un diagnóstico médico.')
      ]),
      h('div', { style: 'text-align:center' }, [h('div', { class: 'precio' }, 'US$9.99 · Q78'),
        h('a', { class: 'btn oro', href: CFG.BIENESTAR_URL || 'https://aula.mielsy.org/#bienestar', target: '_top', style: 'margin-top:8px' }, 'Evaluar mi bienestar')])
    ]);
  }

  /* ---------------- Libro (visor de páginas) ---------------- */
  function vistaLibro(c, p) {
    var total = DATA.paginas.length;
    p = Math.max(1, Math.min(total, p));
    estado.pagina = p; guardarPronto();
    var info = DATA.paginas[p - 1];
    var lienzo = h('div', { class: 'lienzo' });
    var visor = h('div', { class: 'visor' }, [lienzo]);
    function pintar() {
      lienzo.innerHTML = '';
      if (!paginaDisponible(p)) {
        lienzo.appendChild(h('div', { class: 'bloqueo' }, [
          h('div', { class: 'cand' }, '🔒'), h('h3', null, info.titulo),
          h('p', { class: 'sub', style: 'margin:0' }, 'Esta página es parte del libro completo.'),
          h('a', { class: 'btn oro', href: CFG.TIENDA_URL || '#' }, 'Desbloquear los 31 días')
        ]));
        return;
      }
      lienzo.appendChild(h('div', { class: 'cargando' }, [h('div', { class: 'spin' }), 'Cargando página en alta calidad…']));
      urlPagina(p).then(function (u) {
        lienzo.innerHTML = '';
        var img = h('img', { class: 'pag', src: u, alt: info.titulo, draggable: 'false', onclick: function () { lupa(u); } });
        lienzo.appendChild(img);
        if (MODO === 'libro') lienzo.appendChild(marcaAgua());
      }).catch(function (e) {
        lienzo.innerHTML = '';
        lienzo.appendChild(h('div', { class: 'cargando' }, ['No se pudo cargar la página. ', h('button', { class: 'btn peq', onclick: pintar }, 'Reintentar')]));
      });
      precargar(p + 1); precargar(p + 2); precargar(p - 1);
    }
    var barra = h('div', { class: 'visor-barra' }, [
      h('button', { class: 'flecha', disabled: p <= 1, onclick: function () { ir('libro/' + (p - 1)); }, 'aria-label': 'Página anterior' }, '‹'),
      h('div', { class: 'cnt' }, 'Página ' + p + ' de ' + total),
      h('button', { class: 'flecha', disabled: p >= total, onclick: function () { ir('libro/' + (p + 1)); }, 'aria-label': 'Página siguiente' }, '›'),
      h('div', { class: 'tit' }, info.titulo),
      info.dia ? h('button', { class: 'btn lav peq', onclick: function () { ir('dia/' + info.dia); } }, '✨ Practicar el día ' + info.dia) : null,
      info.enlace ? h('button', { class: 'btn lav peq', onclick: function () { ir(info.enlace); } }, info.enlaceT) : null,
      paginaDisponible(p) ? h('button', { class: 'btn claro peq', onclick: function () { urlPagina(p).then(lupa); } }, '🔍 Ampliar') : null
    ]);
    visor.appendChild(barra);
    c.appendChild(visor);
    pintar();
    // gestos
    var x0 = null;
    lienzo.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lienzo.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 60) ir('libro/' + Math.max(1, Math.min(total, p + (dx < 0 ? 1 : -1))));
    });
    teclas = function (e) {
      if (/INPUT|TEXTAREA/.test((e.target || {}).tagName)) return;
      if (e.key === 'ArrowRight' && p < total) ir('libro/' + (p + 1));
      if (e.key === 'ArrowLeft' && p > 1) ir('libro/' + (p - 1));
    };
    c.appendChild(h('h2', null, 'Índice'));
    c.appendChild(h('ul', { class: 'indice' }, DATA.paginas.map(function (pg, i) {
      return h('li', { class: paginaDisponible(i + 1) ? '' : 'bloq', onclick: function () { ir('libro/' + (i + 1)); } }, [
        h('span', { class: 'n' }, String(i + 1)), h('span', null, pg.titulo + (paginaDisponible(i + 1) ? '' : ' 🔒'))
      ]);
    })));
  }
  var teclas = null;
  document.addEventListener('keydown', function (e) { if (teclas && /^#libro/.test(location.hash)) teclas(e); });
  function marcaAgua() {
    var m = h('div', { class: 'marca', 'aria-hidden': 'true' });
    for (var i = 0; i < 24; i++) m.appendChild(h('span', null, sesion.email));
    return m;
  }

  /* Lupa: zoom con rueda, pellizco, doble toque y botones */
  function lupa(u) {
    if (!u) return;
    var s = 1, tx = 0, ty = 0, img = h('img', { src: u, alt: '', draggable: 'false' });
    var cap = h('div', { class: 'lupa' }, [
      img,
      h('button', { class: 'cerrar', onclick: cerrar }, '✕ Cerrar'),
      h('div', { class: 'zbtn' }, [h('button', { onclick: function () { zoom(1.4); } }, '+'), h('button', { onclick: function () { zoom(1 / 1.4); } }, '−')]),
      h('div', { class: 'ayuda' }, 'Pellizca, usa la rueda o toca dos veces para acercar · arrastra para moverte')
    ]);
    if (MODO === 'libro') cap.appendChild(marcaAgua());
    document.body.appendChild(cap);
    function aplicar() { img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')'; }
    function centrar() {
      var r = cap.getBoundingClientRect(), w = img.offsetWidth, hh = img.offsetHeight;
      tx = (r.width - w * s) / 2; ty = (r.height - hh * s) / 2; aplicar();
    }
    img.style.position = 'absolute'; img.style.left = '0'; img.style.top = '0';
    if (img.complete) centrar(); else img.onload = centrar;
    function zoom(f, cx, cy) {
      var r = cap.getBoundingClientRect();
      cx = cx == null ? r.width / 2 : cx; cy = cy == null ? r.height / 2 : cy;
      var ns = Math.max(1, Math.min(6, s * f)); f = ns / s;
      tx = cx - (cx - tx) * f; ty = cy - (cy - ty) * f; s = ns;
      if (s === 1) centrar(); else aplicar();
    }
    cap.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
    var arr = null, dist = null, ultTap = 0;
    cap.addEventListener('pointerdown', function (e) { if (e.target === img || e.target === cap) { arr = { x: e.clientX - tx, y: e.clientY - ty }; } });
    cap.addEventListener('pointermove', function (e) { if (arr && !dist && s > 1) { tx = e.clientX - arr.x; ty = e.clientY - arr.y; aplicar(); } });
    cap.addEventListener('pointerup', function () { arr = null; });
    cap.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) { dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }
      else if (e.touches.length === 1) {
        var ahora = Date.now();
        if (ahora - ultTap < 300) { zoom(s > 1.5 ? 1 / s : 2.5, e.touches[0].clientX, e.touches[0].clientY); }
        ultTap = ahora;
      }
    }, { passive: true });
    cap.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && dist) {
        var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        zoom(d / dist, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); dist = d;
      }
    }, { passive: true });
    cap.addEventListener('touchend', function (e) { if (e.touches.length < 2) dist = null; });
    cap.addEventListener('dblclick', function (e) { zoom(s > 1.5 ? 1 / s : 2.5, e.clientX, e.clientY); });
    function tecla(e) { if (e.key === 'Escape') cerrar(); }
    document.addEventListener('keydown', tecla);
    function cerrar() { document.removeEventListener('keydown', tecla); cap.remove(); }
  }

  /* ---------------- Día ---------------- */
  var RE_ESCRIBIR = /Escrib|Complet|Anot|Pon en papel|Formula|Inventa|Reescrib|Diseña|Nombra|Decide|Define|Elige/;
  function vistaDia(c, n) {
    var d = diaData(n), f = faseDe(n), e = ed(n), disp = diaDisponible(n);
    c.appendChild(h('div', { class: 'dia-cab' }, [
      h('div', { class: 'dia-num', style: 'background:' + f.col }, [h('small', null, 'DÍA'), ('0' + n).slice(-2)]),
      h('div', null, [h('div', { class: 'chip', style: 'background:' + f.col + '1f;color:' + f.col }, f.nom), h('h1', null, d.titulo), h('p', { class: 'lema' }, d.lema)]),
      h('div', { class: 'dia-nav' }, [
        h('button', { class: 'flecha', disabled: n <= 1, onclick: function () { ir('dia/' + (n - 1)); }, 'aria-label': 'Día anterior' }, '‹'),
        h('button', { class: 'flecha', disabled: n >= 31, onclick: function () { ir('dia/' + (n + 1)); }, 'aria-label': 'Día siguiente' }, '›')
      ])
    ]));
    if (!disp) {
      c.appendChild(h('div', { class: 'tarjeta', style: 'text-align:center;padding:36px' }, [
        h('div', { style: 'font-size:44px' }, '🔒'), h('h2', { style: 'margin-top:6px' }, 'Este día es parte del libro completo'),
        h('p', { class: 'sub' }, 'En la muestra gratuita puedes vivir completos los días 1 y 2. Desbloquea los 31 días y las 155 microactividades por US$4.99, o elige el paquete con tu evaluación IEBI-M13 y tu plan de 30 días por US$12.99.'),
        h('a', { class: 'btn oro', href: CFG.TIENDA_URL || '#' }, 'Ver las dos opciones')
      ]));
      return;
    }
    // Página ilustrada
    var lienzo = h('div', { class: 'lienzo' }, h('div', { class: 'cargando' }, [h('div', { class: 'spin' }), 'Cargando la lámina del día…']));
    var pg = paginaDeDia(n);
    urlPagina(pg).then(function (u) {
      lienzo.innerHTML = '';
      lienzo.appendChild(h('img', { class: 'pag', src: u, alt: 'Lámina del día ' + n, draggable: 'false', onclick: function () { lupa(u); } }));
      if (MODO === 'libro') lienzo.appendChild(marcaAgua());
    }).catch(function () { lienzo.innerHTML = '<div class="cargando">No se pudo cargar la lámina.</div>'; });
    precargar(pg + 1);
    c.appendChild(h('div', { class: 'visor' }, [lienzo, h('div', { class: 'visor-barra' }, [
      h('div', { class: 'tit' }, 'Toca la lámina para verla en grande.'),
      h('button', { class: 'btn oro', onclick: function () { guiado(n); } }, '▶ Empezar mis 5 minutos guiados')
    ])]));

    // Ánimo antes
    c.appendChild(h('h2', null, 'Antes de empezar: ¿cómo te sientes?'));
    c.appendChild(selectorAnimo(e.aa, function (v) { e.aa = v; guardar(); }));

    // Las 5 microactividades
    c.appendChild(h('h2', null, 'Tus cinco microactividades'));
    var grid = h('div', { class: 'minutos' });
    d.minutos.forEach(function (m, i) {
      var tarjeta = h('div', { class: 'min' + (e.m[i] ? ' hecho' : '') });
      var area = h('textarea', { placeholder: 'Mi respuesta (opcional)…', rows: 3, oninput: function () { e.resp[i] = this.value; guardarPronto(); } });
      area.value = e.resp[i] || '';
      var mostrar = !!(e.resp[i]) || RE_ESCRIBIR.test(m.d);
      var bloqueResp = h('div', { class: mostrar ? '' : 'oculto' }, area);
      var chk = h('button', { class: 'chk' + (e.m[i] ? ' on' : ''), onclick: function () {
        e.m[i] = e.m[i] ? 0 : 1; chk.classList.toggle('on', !!e.m[i]); chk.textContent = e.m[i] ? '✓ Hecho' : '○ Hecho';
        tarjeta.classList.toggle('hecho', !!e.m[i]); revisarCierre(n); guardar();
      } }, e.m[i] ? '✓ Hecho' : '○ Hecho');
      var est = h('button', { class: 'estrella' + (e.fav[i] ? ' on' : ''), title: 'Guardar en Mis recursos', onclick: function () {
        e.fav[i] = e.fav[i] ? 0 : 1; est.classList.toggle('on', !!e.fav[i]); est.textContent = e.fav[i] ? '★ Me sirve' : '☆ Me sirve';
        guardar(); toast(e.fav[i] ? 'Guardado en Mis recursos' : 'Quitado de Mis recursos');
      } }, e.fav[i] ? '★ Me sirve' : '☆ Me sirve');
      [h('div', { class: 'mcab' }, [h('div', { class: 'mn', style: 'background:' + COL_MIN[i] }, String(i + 1)), h('div', { class: 'ml' }, 'MINUTO ' + (i + 1))]),
        h('h3', null, m.t), h('p', null, m.d), bloqueResp,
        h('div', { class: 'mpie' }, [chk, est, mostrar ? null : h('button', { class: 'resp-btn', onclick: function () { bloqueResp.classList.remove('oculto'); this.remove(); area.focus(); } }, '+ Escribir')])
      ].forEach(function (x) { tarjeta.appendChild(x); });
      grid.appendChild(tarjeta);
    });
    c.appendChild(grid);

    // Ánimo después y notas
    c.appendChild(h('h2', null, 'Al terminar: ¿cómo te sientes ahora?'));
    c.appendChild(selectorAnimo(e.ad, function (v) { e.ad = v; revisarCierre(n); guardar(); }));
    c.appendChild(h('h2', null, 'Lo que noté hoy'));
    var nota = h('textarea', { rows: 4, placeholder: '¿Qué práctica te ayudó más? ¿Qué cambió en tu cuerpo, tu mente o tu ánimo?', oninput: function () { e.nota = this.value; guardarPronto(); } });
    nota.value = e.nota || '';
    c.appendChild(nota);
    var est = h('div', { class: 'aviso ok' + (e.fin ? '' : ' oculto'), id: 'cierre' }, '✓ Día completado el ' + (e.fin || '') + '. ¡Cinco minutos también pueden ser hogar!');
    c.appendChild(est);
    var pie = h('div', { class: 'acciones', style: 'margin-top:14px' }, [
      e.fin ? null : h('button', { class: 'btn verde', onclick: function () { e.m = [1, 1, 1, 1, 1]; cerrarDia(n, true); enrutar(); } }, '✓ Marcar el día como completado'),
      n < 31 ? h('button', { class: 'btn claro', onclick: function () { ir('dia/' + (n + 1)); } }, 'Ir al día ' + (n + 1) + ' →') : h('button', { class: 'btn lav', onclick: function () { ir('despues'); } }, 'Después del día 31 →'),
      h('button', { class: 'btn claro', onclick: function () { ir('libro/' + pg); } }, '📖 Ver en el libro')
    ]);
    c.appendChild(pie);
    if (n === 31) c.appendChild(h('div', { class: 'aviso', style: 'margin-top:14px' }, 'Lo que escribas hoy en los minutos 1 a 4 se convierte en tu «Plan de regreso a mí», que encontrarás en Mis recursos.'));
  }
  function selectorAnimo(val, cb) {
    var cont = h('div');
    var fila = h('div', { class: 'animo' });
    for (var i = 1; i <= 10; i++) (function (v) {
      fila.appendChild(h('button', { class: val === v ? 'on' : '', style: 'background:' + ANIMO_COL[v - 1], title: 'Ánimo ' + v + ' de 10', onclick: function () {
        [].forEach.call(fila.children, function (b) { b.classList.remove('on'); }); this.classList.add('on'); cb(v);
      } }, String(v)));
    })(i);
    cont.appendChild(fila);
    cont.appendChild(h('div', { class: 'animo-et' }, [h('span', null, '1 · Muy bajo'), h('span', null, '10 · Muy bien')]));
    return cont;
  }
  function revisarCierre(n) {
    var e = ed(n);
    if (!e.fin && e.m.every(Boolean)) cerrarDia(n, false);
  }
  function cerrarDia(n, silencio) {
    var e = ed(n); if (e.fin) return;
    e.fin = hoyISO(); guardar();
    var a = $('#cierre'); if (a) { a.textContent = '✓ Día completado el ' + e.fin + '. ¡Cinco minutos también pueden ser hogar!'; a.classList.remove('oculto'); }
    confeti();
    if (!silencio) toast('Día ' + n + ' completado');
    if (n === 7 || n === 15 || n === 23) toast('¡Cerraste una etapa completa!');
  }
  function confeti() {
    var cont = h('div', { class: 'celebra' }), cols = ['#5b3a91', '#C8A96E', '#2D6A4F', '#1f5aa6', '#d9cdef'];
    for (var i = 0; i < 60; i++) cont.appendChild(h('i', { style: 'left:' + (Math.random() * 100) + 'vw;background:' + cols[i % 5] + ';animation-delay:' + (Math.random() * .8) + 's' }));
    document.body.appendChild(cont); setTimeout(function () { cont.remove(); }, 3600);
  }

  /* ---------------- Modo guiado (5 minutos) ---------------- */
  var actx = null;
  function campana(fin) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      [0, fin ? .22 : null, fin ? .44 : null].forEach(function (t, k) {
        if (t == null) return;
        var o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + t;
        o.type = 'sine'; o.frequency.value = [660, 784, 988][k];
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + .02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
        o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 1.5);
      });
    } catch (e) {}
  }
  function hablar(t) {
    if (!estado.voz || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = .95; speechSynthesis.speak(u); } catch (e) {}
  }
  function guiado(n) {
    if (!diaDisponible(n)) { ir('dia/' + n); return; }
    var d = diaData(n), e = ed(n), f = faseDe(n);
    var i = 0, seg = 60, corriendo = false, timer = null;
    var R = 84, C = 2 * Math.PI * R;
    var cap = h('div', { class: 'guia' });
    var top = h('div', { class: 'guia-top' }, [
      h('div', { class: 'd' }, 'Día ' + n + ' · ' + d.titulo),
      h('button', { class: 'btn claro peq x', onclick: function () { salirGuia(); } }, '✕ Salir')
    ]);
    var puntos = h('div', { class: 'puntos' });
    var paso = h('div', { class: 'guia-paso' });
    var tit = h('h2'), ins = h('p', { class: 'ins' });
    var reloj = h('div', { class: 'reloj', html: '<svg width="190" height="190" viewBox="0 0 190 190"><circle cx="95" cy="95" r="' + R + '" fill="none" stroke="#e7def3" stroke-width="12"/><circle id="arco" cx="95" cy="95" r="' + R + '" fill="none" stroke="' + f.col + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="0"/></svg><div class="t">1:00</div>' });
    var cuerpo = h('div', { class: 'guia-cuerpo' }, [puntos, paso, tit, ins, reloj]);
    var bAnt = h('button', { class: 'btn claro', onclick: function () { mover(-1); } }, '‹ Anterior');
    var bPlay = h('button', { class: 'btn oro', onclick: alternar }, '▶ Comenzar');
    var bSig = h('button', { class: 'btn claro', onclick: function () { e.m[i] = 1; mover(1); } }, 'Siguiente ›');
    var bVoz = h('button', { class: 'btn claro peq', onclick: function () { estado.voz = !estado.voz; guardar(); bVoz.textContent = estado.voz ? '🔊 Voz activada' : '🔈 Leer en voz alta'; if (estado.voz) hablar(d.minutos[i].t + '. ' + d.minutos[i].d); else if (window.speechSynthesis) speechSynthesis.cancel(); } }, estado.voz ? '🔊 Voz activada' : '🔈 Leer en voz alta');
    var ctl = h('div', { class: 'guia-ctl' }, [bAnt, bPlay, bSig, bVoz]);
    [top, cuerpo, ctl].forEach(function (x) { cap.appendChild(x); });
    document.body.appendChild(cap);
    var arco = cap.querySelector('#arco'), tt = cap.querySelector('.t');
    function pintar() {
      puntos.innerHTML = '';
      for (var k = 0; k < 5; k++) puntos.appendChild(h('i', { class: k === i ? 'on' : (e.m[k] ? 'ya' : '') }));
      paso.textContent = 'MINUTO ' + (i + 1) + ' DE 5'; paso.style.color = COL_MIN[i];
      tit.textContent = d.minutos[i].t; ins.textContent = d.minutos[i].d;
      reloj1();
      bAnt.disabled = i === 0;
      bSig.textContent = i === 4 ? 'Terminar ✓' : 'Siguiente ›';
    }
    function reloj1() {
      tt.textContent = Math.floor(seg / 60) + ':' + ('0' + (seg % 60)).slice(-2);
      arco.setAttribute('stroke-dashoffset', String(C * (1 - seg / 60)));
    }
    function alternar() {
      if (corriendo) { corriendo = false; clearInterval(timer); bPlay.textContent = '▶ Continuar'; return; }
      corriendo = true; bPlay.textContent = '❚❚ Pausa';
      if (seg === 60) { campana(false); hablar(d.minutos[i].t + '. ' + d.minutos[i].d); }
      timer = setInterval(function () {
        seg--; reloj1();
        if (seg <= 0) {
          clearInterval(timer); corriendo = false;
          e.m[i] = 1; guardar();
          if (i < 4) { i++; seg = 60; pintar(); alternar(); }
          else terminar();
        }
      }, 1000);
    }
    function mover(dlt) {
      clearInterval(timer); corriendo = false; bPlay.textContent = '▶ Comenzar';
      if (i + dlt > 4) { guardar(); terminar(); return; }
      i = Math.max(0, Math.min(4, i + dlt)); seg = 60; pintar();
      if (window.speechSynthesis) speechSynthesis.cancel();
    }
    function terminar() {
      clearInterval(timer); campana(true);
      if (window.speechSynthesis) speechSynthesis.cancel();
      guardar();
      cuerpo.innerHTML = '';
      ctl.innerHTML = '';
      cuerpo.appendChild(h('div', { style: 'font-size:54px' }, '🌿'));
      cuerpo.appendChild(h('h2', null, 'Lo hiciste: cinco minutos para ti.'));
      cuerpo.appendChild(h('p', { class: 'ins' }, '¿Cómo te sientes ahora?'));
      cuerpo.appendChild(selectorAnimo(e.ad, function (v) { e.ad = v; guardar(); }));
      ctl.appendChild(h('button', { class: 'btn verde', onclick: function () { revisarCierre(n); salirGuia(); } }, 'Guardar y cerrar'));
      hablar('Lo hiciste. Cinco minutos para ti.');
    }
    function salirGuia() {
      clearInterval(timer); if (window.speechSynthesis) speechSynthesis.cancel();
      cap.remove(); revisarCierre(n);
      if (location.hash === '#dia/' + n) enrutar(); else ir('dia/' + n);
    }
    pintar();
  }

  /* ---------------- Recorrido ---------------- */
  function vistaRecorrido(c) {
    var sig = siguienteDia();
    c.appendChild(h('h1', null, 'Mis 31 días'));
    c.appendChild(h('p', { class: 'sub' }, 'Cada día tiene cinco microactividades de un minuto. Toca un día para practicarlo.'));
    c.appendChild(h('div', { class: 'cifras' }, [
      ['' + diasCompletos(), 'días completados'], ['' + minutosHechos(), 'de 155 microactividades'], [String(racha()), 'días seguidos'], [String(contarFavs()), 'recursos guardados']
    ].map(function (x) { return h('div', { class: 'cifra' }, [h('b', null, x[0]), h('span', null, x[1])]); })));
    FASES.forEach(function (f) {
      c.appendChild(h('h2', { style: 'color:' + f.col }, 'Días ' + f.d[0] + '–' + f.d[1] + ' · ' + f.nom));
      var g = h('div', { class: 'dias' });
      for (var n = f.d[0]; n <= f.d[1]; n++) (function (n) {
        var e = estado.dias[n], hecho = e && e.fin, disp = diaDisponible(n);
        var pts = h('div', { class: 'pts' });
        for (var k = 0; k < 5; k++) pts.appendChild(h('i', { class: e && e.m[k] ? 'on' : '' }));
        g.appendChild(h('button', {
          class: 'dia-c' + (hecho ? ' hecho' : '') + (disp ? '' : ' bloq') + (n === sig && !hecho ? ' hoy' : ''),
          style: hecho ? 'background:' + f.col + ';border-color:' + f.col : 'border-color:' + f.col + '33',
          onclick: function () { ir('dia/' + n); }
        }, [h('span', { class: 'num', style: hecho ? '' : 'color:' + f.col }, String(n)), h('span', { class: 'tt' }, diaData(n).titulo), hecho ? h('span', { class: 'ok' }, '✓') : (disp ? null : h('span', { class: 'ok' }, '🔒')), pts]));
      })(n);
      c.appendChild(g);
    });
    c.appendChild(h('h2', null, 'Mi ánimo antes y después'));
    c.appendChild(h('div', { class: 'tarjeta grafico', html: graficoAnimo() }));
  }
  function graficoAnimo() {
    var W = 900, H = 260, L = 34, B = 30, T = 14, R = 10;
    var x = function (d) { return L + (d - 1) * (W - L - R) / 30; }, y = function (v) { return T + (10 - v) * (H - T - B) / 9; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Ánimo antes y después por día">';
    for (var v = 1; v <= 10; v += 3) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#eee8dc"/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="#8a8f99">' + v + '</text>';
    for (var d = 1; d <= 31; d += (d === 1 ? 4 : 5)) s += '<text x="' + x(d) + '" y="' + (H - 8) + '" font-size="11" text-anchor="middle" fill="#8a8f99">Día ' + d + '</text>';
    var serie = function (k, col) {
      var pts = [];
      for (var d = 1; d <= 31; d++) { var e = estado.dias[d]; if (e && e[k]) pts.push([x(d), y(e[k])]); }
      if (!pts.length) return '';
      var out = pts.length > 1 ? '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>' : '';
      return out + pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="' + col + '"/>'; }).join('');
    };
    s += serie('aa', '#b9a7d6') + serie('ad', '#2D6A4F') + '</svg>';
    var hay = false; for (var k in estado.dias) if (estado.dias[k].aa || estado.dias[k].ad) hay = true;
    return s + '<div class="ley"><span><i style="background:#b9a7d6"></i>Antes de empezar</span><span><i style="background:#2D6A4F"></i>Al terminar</span>' + (hay ? '' : '<span>· Aún no hay registros: marca tu ánimo al empezar y al terminar cada día.</span>') + '</div>';
  }
  function contarFavs() { var c = 0; for (var k in estado.dias) c += (estado.dias[k].fav || []).filter(Boolean).length; return c; }

  /* ---------------- Recursos y plan ---------------- */
  function vistaRecursos(c) {
    c.appendChild(h('h1', null, 'Mis recursos'));
    c.appendChild(h('p', { class: 'sub' }, 'Las prácticas que marcaste con ☆ «Me sirve» y tu plan para volver a ti cuando lo necesites.'));
    var cols = h('div', { class: 'rejilla g2' });
    var favs = h('div', { class: 'tarjeta' }, h('h2', { style: 'margin-top:0' }, '⭐ Lo que me funciona'));
    var hay = false;
    for (var n = 1; n <= 31; n++) {
      var e = estado.dias[n]; if (!e) continue;
      e.fav.forEach(function (on, i) {
        if (!on || !diaDisponible(n)) return; hay = true;
        var m = diaData(n).minutos[i], col = faseDe(n).col, dd = n;
        favs.appendChild(h('div', { class: 'fav' }, [
          h('div', { class: 'dd', style: 'background:' + col }, String(n)),
          h('div', null, [h('h3', null, m.t), h('p', null, m.d), h('button', { class: 'resp-btn', onclick: function () { ir('dia/' + dd); } }, 'Ir al día ' + dd + ' →')])
        ]));
      });
    }
    if (!hay) favs.appendChild(h('p', { class: 'vacio' }, 'Todavía no has guardado prácticas. En cada día, toca «☆ Me sirve» en las que te ayuden.'));
    cols.appendChild(favs);
    var plan = h('div', { class: 'tarjeta', style: 'border-top:6px solid #b8913f' }, h('h2', { style: 'margin-top:0' }, '🧭 Mi plan de regreso a mí'));
    var e31 = estado.dias[31] || { resp: [] };
    var filas = [['Mis cinco herramientas', e31.resp[0]], ['Mi señal de regreso', e31.resp[1]], ['Mi combinación de emergencia', e31.resp[2]], ['Mi compromiso realista', e31.resp[3]]];
    var algo = filas.some(function (f) { return f[1]; });
    if (algo) filas.forEach(function (f) { plan.appendChild(h('h3', { style: 'margin-top:12px' }, f[0])); plan.appendChild(h('p', { style: 'margin:0;white-space:pre-wrap' }, f[1] || '—')); });
    else plan.appendChild(h('p', { class: 'vacio' }, 'Tu plan se arma el día 31, con lo que escribas en sus minutos 1 a 4.'));
    plan.appendChild(h('div', { class: 'acciones', style: 'margin-top:14px' }, [
      h('button', { class: 'btn lav peq', onclick: function () { ir('dia/31'); } }, 'Ir al día 31'),
      h('button', { class: 'btn claro peq', onclick: function () { ir('despues'); } }, 'Después del día 31'),
      h('button', { class: 'btn claro peq', onclick: imprimirCuaderno }, '🖨️ Imprimir mi cuaderno')
    ]));
    cols.appendChild(plan);
    c.appendChild(cols);
    c.appendChild(h('div', { style: 'height:16px' }));
    c.appendChild(tarjetaIEBI('recursos'));
  }

  var PREG_COMPROMISO = [['intencion', 'Mi intención para estos 31 días'], ['mas', 'Quiero sentir más'], ['soltar', 'Quiero soltar un poco de'], ['momento', 'El momento del día que intentaré proteger'], ['fecha', 'Fecha de inicio', 'date'], ['firma', 'Nombre / firma', 'text']];
  var PREG_DESPUES = ['¿Qué práctica te ayudó más cuando estabas bajo presión?', '¿Qué señal de tu cuerpo aprendiste a reconocer con mayor claridad?', '¿Qué ejercicio quieres convertir en rutina semanal?', '¿Qué límite, decisión o pequeño cambio deseas conservar?', '¿Qué significa hoy para ti «Mi Equilibrio Lo Siento Ya»?'];
  function formulario(c, titulo, sub, preguntas, obj) {
    c.appendChild(h('h1', null, titulo));
    c.appendChild(h('p', { class: 'sub' }, sub));
    var t = h('div', { class: 'tarjeta' });
    preguntas.forEach(function (p) {
      t.appendChild(h('label', { class: 'et' }, p[1]));
      var campo = p[2] ? h('input', { type: p[2] }) : h('textarea', { rows: 2 });
      campo.value = obj[p[0]] || (p[2] === 'date' && !obj[p[0]] ? '' : '');
      campo.addEventListener('input', function () { obj[p[0]] = campo.value; guardarPronto(); var g = $('#gd'); if (g) g.textContent = 'Guardado ✓'; });
      t.appendChild(campo);
    });
    t.appendChild(h('div', { class: 'guardado', id: 'gd' }));
    c.appendChild(t);
  }
  function vistaCompromiso(c) {
    formulario(c, 'Antes de empezar', 'Me regalo cinco minutos al día para cuidarme de forma posible y realista. No necesito hacerlo perfecto. Solo necesito volver.', PREG_COMPROMISO, estado.compromiso);
    c.appendChild(h('div', { class: 'acciones', style: 'margin-top:16px' }, [
      h('button', { class: 'btn oro', onclick: function () { if (!estado.compromiso.fecha) { estado.compromiso.fecha = hoyISO(); guardar(); } guiado(siguienteDia()); } }, '▶ Empezar el día ' + siguienteDia()),
      h('button', { class: 'btn claro', onclick: function () { ir('ajustes'); } }, '⏰ Elegir mi recordatorio')
    ]));
  }
  function vistaDespues(c) {
    var obj = estado.despues, preg = PREG_DESPUES.map(function (p, i) { return ['q' + (i + 1), (i + 1) + '. ' + p]; });
    formulario(c, 'Después del día 31', 'No cierres el libro sin llevarte tus propios recursos. Tu equilibrio no es un destino; es una decisión diaria.', preg, obj);
    c.appendChild(h('div', { class: 'acciones', style: 'margin-top:16px' }, [
      h('button', { class: 'btn lav', onclick: imprimirCuaderno }, '🖨️ Imprimir o guardar mi cuaderno en PDF'),
      h('button', { class: 'btn claro', onclick: function () { ir('recursos'); } }, 'Ver mi plan de regreso')
    ]));
    c.appendChild(h('div', { style: 'height:16px' }));
    c.appendChild(tarjetaIEBI('despues'));
  }

  /* ---------------- Recordatorio ---------------- */
  function vistaAjustes(c) {
    var r = estado.recordatorio;
    c.appendChild(h('h1', null, 'Mi recordatorio diario'));
    c.appendChild(h('p', { class: 'sub' }, 'Elige el momento que quieres proteger. Lo ideal: al iniciar tu día, antes de una reunión o estudio, en momentos de estrés o antes de dormir.'));
    var hora = h('input', { type: 'time', value: r.hora || '07:30' });
    var t = h('div', { class: 'tarjeta' }, [
      h('label', { class: 'et' }, 'Hora de mis 5 minutos'), hora,
      h('div', { class: 'acciones', style: 'margin-top:14px' }, [
        h('button', { class: 'btn', onclick: function () { r.hora = hora.value; guardar(); descargarICS(hora.value); } }, '📅 Agregar a mi calendario (31 días)'),
        h('button', { class: 'btn claro', onclick: function () { r.hora = hora.value; activarAvisos(); } }, '🔔 Avisarme en este navegador')
      ]),
      h('p', { class: 'sub', style: 'margin:12px 0 0;font-size:13.5px' }, 'El calendario (Google, Apple u Outlook) te avisará aunque el libro esté cerrado. El aviso del navegador solo aparece mientras el libro está abierto.')
    ]);
    c.appendChild(t);
    c.appendChild(h('h2', null, 'Lectura en voz alta'));
    var bv = h('button', { class: 'btn claro', onclick: function () { estado.voz = !estado.voz; guardar(); bv.textContent = estado.voz ? '🔊 Activada en el modo guiado' : '🔈 Desactivada'; } }, estado.voz ? '🔊 Activada en el modo guiado' : '🔈 Desactivada');
    c.appendChild(h('div', { class: 'tarjeta' }, [h('p', { style: 'margin-top:0' }, 'En el modo guiado, cada minuto puede leerse en voz alta para que practiques con los ojos cerrados.'), bv]));
  }
  function descargarICS(hora) {
    var p = (hora || '07:30').split(':'), d = new Date(); d.setDate(d.getDate() + 1);
    var f = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + 'T' + ('0' + p[0]).slice(-2) + ('0' + p[1]).slice(-2) + '00';
    var url = CFG.LIBRO_URL || location.href.split('#')[0];
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Editorial MIELSY//Mis 5 Minutos//ES', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:m5m-' + Date.now() + '@mielsy.org', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
      'DTSTART:' + f, 'DURATION:PT5M', 'RRULE:FREQ=DAILY;COUNT=31', 'SUMMARY:Mis 5 Minutos MIELSY',
      'DESCRIPTION:Cinco minutos para ti. Abre tu libro: ' + url, 'URL:' + url,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Mis 5 Minutos MIELSY', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = h('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'Mis_5_Minutos_MIELSY_recordatorio.ics' });
    document.body.appendChild(a); a.click(); a.remove();
    toast('Abre el archivo descargado para agregarlo a tu calendario');
  }
  function activarAvisos() {
    guardar();
    if (!('Notification' in window)) { toast('Este navegador no permite avisos'); return; }
    Notification.requestPermission().then(function (p) { toast(p === 'granted' ? 'Listo: te avisaré a las ' + estado.recordatorio.hora : 'Permiso no concedido'); revisarRecordatorio(); });
  }
  function revisarRecordatorio() {
    clearInterval(window._m5aviso);
    window._m5aviso = setInterval(function () {
      var r = estado.recordatorio; if (!r.hora || !('Notification' in window) || Notification.permission !== 'granted') return;
      var d = new Date(), hhmm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      if (hhmm === r.hora && r.ultimoAviso !== hoyISO()) {
        r.ultimoAviso = hoyISO(); guardar();
        try { new Notification('Mis 5 Minutos MIELSY', { body: 'Cinco minutos para ti: día ' + siguienteDia() + '.' }); } catch (e) {}
      }
    }, 30000);
  }

  /* ---------------- Cuaderno imprimible ---------------- */
  function imprimirCuaderno() {
    var cu = $('#cuaderno'); if (!cu) { cu = h('div', { id: 'cuaderno' }); document.body.appendChild(cu); }
    var o = '<h1>Mi cuaderno · Mis 5 Minutos MIELSY®</h1>';
    if (sesion) o += '<p>' + esc(sesion.nombre || '') + ' · ' + esc(sesion.email) + '</p>';
    o += '<h2>Antes de empezar</h2>';
    PREG_COMPROMISO.forEach(function (p) { o += '<div class="bq"><b>' + esc(p[1]) + ':</b><div class="r">' + esc(estado.compromiso[p[0]] || '') + '</div></div>'; });
    for (var n = 1; n <= 31; n++) {
      var e = estado.dias[n]; if (!e || !diaDisponible(n)) continue;
      var d = diaData(n), algo = e.fin || e.nota || e.resp.some(Boolean) || e.aa || e.ad;
      if (!algo) continue;
      o += '<h2>Día ' + n + ' · ' + esc(d.titulo) + (e.fin ? ' ✓' : '') + '</h2>';
      if (e.aa || e.ad) o += '<p>Ánimo: antes ' + (e.aa || '—') + ' · después ' + (e.ad || '—') + '</p>';
      d.minutos.forEach(function (m, i) {
        if (e.resp[i] || e.fav[i]) o += '<div class="bq"><b>' + (i + 1) + '. ' + esc(m.t) + (e.fav[i] ? ' ★' : '') + '</b>' + (e.resp[i] ? '<div class="r">' + esc(e.resp[i]) + '</div>' : '') + '</div>';
      });
      if (e.nota) o += '<div class="bq"><b>Lo que noté:</b><div class="r">' + esc(e.nota) + '</div></div>';
    }
    o += '<h2>Después del día 31</h2>';
    PREG_DESPUES.forEach(function (p, i) { o += '<div class="bq"><b>' + (i + 1) + '. ' + esc(p) + '</b><div class="r">' + esc(estado.despues['q' + (i + 1)] || '') + '</div></div>'; });
    o += '<p style="margin-top:18pt;font-style:italic">Tu equilibrio no es un destino. Es una decisión diaria. — Dra. C. Miday Columbié Pileta · Editorial MIELSY</p>';
    cu.innerHTML = o;
    document.body.classList.add('imprimiendo');
    setTimeout(function () { window.print(); document.body.classList.remove('imprimiendo'); }, 100);
  }

  /* ---------------- Acceso (modo libro) ---------------- */
  function pantallaAcceso(msg) {
    app = $('#app'); app.innerHTML = '';
    var correo = h('input', { type: 'email', placeholder: 'tu@correo.com', autocomplete: 'email' });
    var codigo = h('input', { type: 'text', inputmode: 'numeric', maxlength: 6, class: 'codigo-in', placeholder: '······', autocomplete: 'one-time-code' });
    var avisos = h('div');
    var paso2 = h('div', { class: 'oculto' }, [
      h('label', { class: 'et' }, 'Código de 6 números que enviamos a tu correo'), codigo,
      h('button', { class: 'btn oro', style: 'width:100%;margin-top:14px', onclick: entrar }, 'Entrar a mi libro'),
      h('button', { class: 'resp-btn', style: 'margin-top:8px', onclick: function () { paso2.classList.add('oculto'); paso1.classList.remove('oculto'); } }, '← Usar otro correo o pedir un código nuevo')
    ]);
    var bEnviar = h('button', { class: 'btn', style: 'width:100%;margin-top:14px', onclick: pedir }, 'Enviarme el código');
    var paso1 = h('div', null, [h('label', { class: 'et' }, 'Correo con el que compraste'), correo, bEnviar]);
    app.appendChild(h('div', { class: 'acceso' }, [
      h('div', { style: 'text-align:center;margin-bottom:14px' }, h('img', { src: CFG.logo || 'logo.png', alt: 'MIELSY', style: 'height:56px' })),
      h('div', { class: 'tarjeta' }, [
        h('h1', { style: 'text-align:center;font-size:24px' }, 'Mis 5 Minutos MIELSY®'),
        h('p', { class: 'sub', style: 'text-align:center' }, 'Entra con tu correo. Te enviaremos un código de acceso.'),
        avisos, paso1, paso2
      ]),
      h('p', { class: 'pie' , html: '¿Aún no tienes el libro? <a href="' + esc(CFG.TIENDA_URL || '#') + '">Ver planes</a> · <a href="' + esc(CFG.MUESTRA_URL || '#') + '">Probar la muestra gratis</a><br>¿Ayuda? Escríbenos a <a href="mailto:direccion@mielsy.org">direccion@mielsy.org</a>' })
    ]));
    if (msg) avisos.appendChild(h('div', { class: 'aviso' + (msg.tipo ? ' ' + msg.tipo : '') }, msg.t));
    var prev = ''; try { prev = localStorage.getItem('m5m_correo') || ''; } catch (e) {}
    correo.value = (new URLSearchParams(location.search)).get('email') || prev;
    function aviso(t, tipo) { avisos.innerHTML = ''; avisos.appendChild(h('div', { class: 'aviso ' + (tipo || '') }, t)); }
    function pedir() {
      var em = correo.value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { aviso('Escribe un correo válido.', 'err'); return; }
      bEnviar.disabled = true; bEnviar.textContent = 'Enviando…';
      api({ accion: 'solicitarCodigo', email: em }).then(function (r) {
        bEnviar.disabled = false; bEnviar.textContent = 'Enviarme el código';
        if (r.ok) { try { localStorage.setItem('m5m_correo', em); } catch (e) {} aviso(r.mensaje || 'Si ese correo tiene una licencia activa, te llegará un código en un minuto. Revisa también «Spam» o «Promociones».', 'ok'); paso1.classList.add('oculto'); paso2.classList.remove('oculto'); codigo.focus(); }
        else aviso(r.error || 'No se pudo enviar el código.', 'err');
      }).catch(function () { bEnviar.disabled = false; bEnviar.textContent = 'Enviarme el código'; aviso('Sin conexión. Inténtalo de nuevo.', 'err'); });
    }
    function entrar() {
      var em = correo.value.trim().toLowerCase(), cd = codigo.value.replace(/\D/g, '');
      if (cd.length !== 6) { aviso('El código tiene 6 números.', 'err'); return; }
      aviso('Verificando…');
      api({ accion: 'entrar', email: em, codigo: cd, dispositivo: idDispositivo(), nombreDispositivo: nombreDispositivo() }).then(function (r) {
        if (!r.ok) { aviso(r.error || 'Código incorrecto.', 'err'); return; }
        try { localStorage.setItem('mielsy365.session', r.token); } catch (e) {}
        iniciarSesion(r);
      }).catch(function () { aviso('Sin conexión. Inténtalo de nuevo.', 'err'); });
    }
    codigo.addEventListener('keydown', function (e) { if (e.key === 'Enter') entrar(); });
    correo.addEventListener('keydown', function (e) { if (e.key === 'Enter') pedir(); });
  }
  function iniciarSesion(r) {
    sesion = { token: r.token, email: r.email, nombre: r.nombre, plan: r.plan };
    DATA = r.contenido;
    claveLocal = 'm5m_libro_' + r.email;
    var remoto = null; try { remoto = r.progreso ? JSON.parse(r.progreso) : null; } catch (e) {}
    var local = cargarLocal();
    estado = elegirMasReciente(remoto, local) || estadoVacio();
    // Si probó la muestra en este navegador, se lleva lo que escribió en los días 1 y 2
    try {
      var m = JSON.parse(localStorage.getItem('m5m_muestra') || 'null');
      if (m && !estado.importoMuestra) {
        [1, 2].forEach(function (d) { if (m.dias && m.dias[d] && !estado.dias[d]) estado.dias[d] = m.dias[d]; });
        if (m.compromiso && !Object.keys(estado.compromiso).length) estado.compromiso = m.compromiso;
        estado.importoMuestra = true;
      }
    } catch (e) {}
    guardar();
    montar();
  }
  function elegirMasReciente(a, b) {
    if (!a) return b; if (!b) return a;
    return (a.actualizado || '') >= (b.actualizado || '') ? a : b;
  }
  function salir() {
    if (!confirm('¿Cerrar la sesión en este dispositivo? Tu avance queda guardado en tu cuenta.')) return;
    clearTimeout(syncT);
    var tk = sesion.token;
    var fin = function () { try { localStorage.removeItem('mielsy365.session'); } catch (e) {} location.reload(); };
    api({ accion: 'guardar', token: tk, progreso: JSON.stringify(estado) }).then(function () { return api({ accion: 'salir', token: tk }); }).then(fin, fin);
  }

  /* ---------------- Arranque ---------------- */
  function arrancar() {
    if (MODO === 'libro') {
      var tk = null; try { tk = localStorage.getItem('mielsy365.session'); } catch (e) {}
      if (!tk) { pantallaAcceso(); return; }
      $('#app').innerHTML = '<div class="acceso"><div class="cargando" style="padding:60px 0"><div class="spin"></div>Abriendo tu libro…</div></div>';
      api({ accion: 'sesion', token: tk, dispositivo: idDispositivo() }).then(function (r) {
        if (r.ok) iniciarSesion(r);
        else { try { localStorage.removeItem('mielsy365.session'); } catch (e) {} pantallaAcceso({ t: r.error || 'Tu sesión terminó. Entra de nuevo.', tipo: '' }); }
      }).catch(function () { pantallaAcceso({ t: 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.', tipo: 'err' }); });
      return;
    }
    estado = cargarLocal() || estadoVacio();
    montar();
  }
  window.M5 = { ir: ir };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
