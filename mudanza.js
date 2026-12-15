/* MIELSY · Mudanza a aula.mielsy.org
   1) En las direcciones antiguas de GitHub (ecosistema-mielsy.github.io/aula-mielsy/… y /fabulas365/…)
      lleva a la persona a la misma página en aula.mielsy.org, con su sesión y su dispositivo:
      así no vuelve a pedir código ni gasta un dispositivo más.
   2) En aula.mielsy.org recibe esos datos (solo si la persona todavía no tiene sesión aquí)
      y limpia la dirección.
   Va al principio de <head>, antes de cualquier otro script. */
(function () {
  var NUEVO = 'https://aula.mielsy.org';
  var CLAVES = ['mielsy365.device', 'mielsy365.session', 'mielsy365.email', 'mielsy365.v1', 'mielsy365.v1.migrado'];
  var L = window.location, ls = null;
  try { ls = window.localStorage; } catch (e) {}

  // 1) Dirección antigua → nueva
  if (/(^|\.)ecosistema-mielsy\.github\.io$/.test(L.hostname)) {
    var m = L.pathname.match(/^\/(aula-mielsy|fabulas365)(\/.*)?$/);
    if (!m) return;
    var resto = m[2] || '/', destino = NUEVO + (m[1] === 'fabulas365' ? '/fabulas365' : '') + resto + L.search;
    var datos = {};
    if (ls) CLAVES.forEach(function (k) { try { var v = ls.getItem(k); if (v != null && v.length < 60000) datos[k] = v; } catch (e) {} });
    var h = L.hash ? L.hash.slice(1) : '';
    var lleva = Object.keys(datos).length ? 'mz=' + encodeURIComponent(JSON.stringify(datos)) + '&h=' + encodeURIComponent(h) : h;
    L.replace(destino + (lleva ? '#' + lleva : ''));
    return;
  }

  // 2) Llegada al dominio nuevo con datos
  if (L.hash.indexOf('#mz=') === 0) {
    var p = {}, partes = L.hash.slice(1).split('&');
    partes.forEach(function (x) { var i = x.indexOf('='); if (i > 0) p[x.slice(0, i)] = x.slice(i + 1); });
    try {
      var d = JSON.parse(decodeURIComponent(p.mz || ''));
      if (ls && d && typeof d === 'object') {
        var yaTiene = !!ls.getItem('mielsy365.session');
        CLAVES.forEach(function (k) {
          if (typeof d[k] !== 'string') return;
          if (k === 'mielsy365.session' || k === 'mielsy365.device' || k === 'mielsy365.email') { if (!yaTiene) ls.setItem(k, d[k]); }
          else if (!ls.getItem(k)) ls.setItem(k, d[k]);
        });
      }
    } catch (e) {}
    var original = p.h ? decodeURIComponent(p.h) : '';
    try { history.replaceState(null, '', L.pathname + L.search + (original ? '#' + original : '')); } catch (e) { L.hash = original; }
  }
})();
