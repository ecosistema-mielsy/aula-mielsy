/* MIELSY · App instalable (PWA)
   - Registra el service worker (sw.js) en aula.mielsy.org y en …pages.dev.
   - Muestra el botón «Instalar MIELSY» cuando el navegador lo permite (Android, computadora)
     y unas instrucciones breves en iPhone/iPad (Safari → Compartir → Agregar a inicio).
   - No aparece dentro del iframe de WordPress ni si la app ya está instalada. */
(function () {
  var enMarco = (function () { try { return window.top !== window.self; } catch (e) { return true; } })();
  var enGitHub = /github\.io$/.test(location.hostname);
  if (enGitHub || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
  if (enMarco) return;
  var instalada = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (instalada) return;
  var oculto = false; try { oculto = localStorage.getItem('mielsy.pwa.oculto') === '1'; } catch (e) {}
  if (oculto) return;

  var css = '.pwa-btn{position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;align-items:center;gap:8px;font:700 15px/1.2 Arial,sans-serif;' +
    'color:#fff;background:linear-gradient(180deg,#1d4f9c,#0d2a5c);border:2px solid #f3b523;border-radius:999px;padding:11px 16px 11px 12px;box-shadow:0 8px 22px #0d2a5c55;cursor:pointer}' +
    '.pwa-btn img{width:26px;height:26px;border-radius:50%;background:#fff}.pwa-x{margin-left:6px;background:none;border:0;color:#fff;font-size:18px;cursor:pointer;opacity:.8}' +
    '.pwa-ios{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#fff;color:#0d2a5c;border-radius:16px;padding:16px 18px;box-shadow:0 10px 30px #0006;font:15px/1.45 Arial,sans-serif;border-top:5px solid #f3b523}' +
    '.pwa-ios b{color:#0d2a5c}.pwa-ios button{float:right;background:none;border:0;font-size:20px;color:#5d6672;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function cerrar(el) { el.remove(); try { localStorage.setItem('mielsy.pwa.oculto', '1'); } catch (e) {} }

  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        var d = document.createElement('div'); d.className = 'pwa-ios'; d.setAttribute('role', 'dialog');
        d.innerHTML = '<button aria-label="Cerrar">×</button><b>Instala MIELSY en tu iPhone</b><br>En Safari pulsa <b>Compartir</b> (el cuadro con la flecha hacia arriba) y luego <b>Agregar a inicio</b>.';
        d.querySelector('button').onclick = function () { cerrar(d); };
        document.body.appendChild(d);
      }, 2500);
    });
    return;
  }
  var aviso = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); aviso = e;
    if (document.querySelector('.pwa-btn')) return;
    var b = document.createElement('div'); b.className = 'pwa-btn'; b.setAttribute('role', 'button'); b.tabIndex = 0;
    b.innerHTML = '<img src="/iconos/icono-192.png" alt="">Instalar MIELSY<button class="pwa-x" aria-label="No mostrar más">×</button>';
    b.onclick = function (ev) {
      if (ev.target.classList.contains('pwa-x')) { ev.stopPropagation(); cerrar(b); return; }
      if (!aviso) return; aviso.prompt(); aviso.userChoice.finally(function () { b.remove(); aviso = null; });
    };
    document.body.appendChild(b);
  });
  window.addEventListener('appinstalled', function () { var b = document.querySelector('.pwa-btn'); if (b) b.remove(); });
})();
