/* Trece Puertas: Fábulas MIELSY® — la Actividad MIELSY de cada volumen.
   Cada dimensión tiene una actividad distinta (sensorial y narrativa). Lo que la persona hace se guarda en este dispositivo. */
(function () {
'use strict';
const C = window.COL13, h = C.h;

const ACT = {
  1: { tipo: 'respira', titulo: 'El orbe que respira', intro: 'Fénix MIELSY te invita a escuchar tu cuerpo. Sigue el orbe: inhala cuando crece, sostén, y suelta despacio cuando se encoge. Tres ciclos bastan para que el cuerpo recuerde que puede descansar.',
    zonas: ['Mandíbula', 'Cuello y hombros', 'Pecho', 'Estómago', 'Espalda baja', 'Manos', 'Piernas', 'Pies'], cierre: '¿Dónde sentiste que el cuerpo se aflojó?' },
  2: { tipo: 'memoria', titulo: 'Memoria de pensamientos amables', intro: 'Encuentra las parejas: cada pensamiento que pesa tiene un pensamiento que lo acompaña. Al voltear las cartas, lee las dos frases en voz baja.',
    pares: [['Tengo que hacerlo todo hoy', 'Hoy hago lo importante, un paso a la vez'], ['No puedo concentrarme', 'Mi mente descansa y luego vuelve'], ['Siempre me equivoco', 'Me equivoco y aprendo'],
      ['Mi cabeza no para', 'Puedo pausar y respirar'], ['No soy suficiente', 'Estoy aprendiendo'], ['Todo es urgente', 'Elijo una prioridad']] },
  3: { tipo: 'elige', titulo: 'La rueda de mis emociones', intro: 'Ponle nombre a lo que sientes: lo que se nombra se puede cuidar. Elige la emoción que más te acompaña hoy, mide su intensidad y escucha qué necesita.',
    opciones: [['Alegría', '#f2b134'], ['Calma', '#7fb6a4'], ['Tristeza', '#5d7fb4'], ['Enojo', '#c4473f'], ['Miedo', '#7b5aa6'], ['Ansiedad', '#d07a3a'], ['Ternura', '#e58fb0'], ['Cansancio', '#8d8a7d'], ['Esperanza', '#6fae5a'], ['Culpa', '#9b6f4a'], ['Gratitud', '#d4a72c'], ['Soledad', '#6f7fa1']],
    multiple: false, intensidad: true, preguntas: ['¿En qué parte del cuerpo la sientes?', '¿Qué necesita esta emoción de ti hoy?'] },
  4: { tipo: 'frasco', titulo: 'El frasco de la gratitud', intro: 'Escribe tres cosas pequeñas que hoy agradeces. Cada una cae al frasco como una luz. Cuando el día pese, vuelve a abrirlo.', minimo: 3, placeholder: 'Hoy agradezco…' },
  5: { tipo: 'lienzo', titulo: 'Mandala de la imaginación', intro: 'Dibuja libremente: cada trazo se multiplica en un círculo, como un mandala. No hay errores, solo formas nuevas. Pon el sonido ambiente y deja que la mano juegue.' },
  6: { tipo: 'prioriza', titulo: 'Mi brújula de prioridades', intro: 'Toca una tarea y luego el cuadrante donde va. Agrega las tuyas. Lo importante no siempre es lo urgente: dale espacio a lo que te hace crecer.',
    cuadrantes: [['Importante y urgente', 'Hazlo hoy'], ['Importante, no urgente', 'Planéalo'], ['Urgente, no importante', 'Pide ayuda'], ['Ni urgente ni importante', 'Suéltalo']],
    items: ['Entregar el informe', 'Estudiar para crecer', 'Responder todos los mensajes', 'Revisar redes sociales', 'Descansar después del trabajo', 'Hablar con mi jefe sobre mis metas'] },
  7: { tipo: 'clasifica', titulo: 'La alcancía consciente', intro: 'Antes de gastar, pregúntate: ¿es una necesidad o un deseo? Toca cada tarjeta y elige su lugar. Ningún deseo es malo: se trata de elegir con calma.',
    grupos: [['Necesidad', '#5e7f37'], ['Deseo', '#cf9e4a']],
    items: [['Pagar la luz y el agua', 0], ['Unos zapatos de marca', 1], ['Medicinas', 0], ['Salir a comer cada fin de semana', 1], ['Útiles escolares', 0], ['El teléfono más nuevo', 1], ['Transporte al trabajo', 0], ['Una suscripción más', 1]], retro: true },
  8: { tipo: 'arbol', titulo: 'El árbol de fortalezas de mi familia', intro: 'Cada persona de tu familia aporta algo. Escribe su nombre y una fortaleza: aparecerá como una hoja en el árbol. Las familias no son perfectas, pero pueden florecer.' },
  9: { tipo: 'clasifica', titulo: 'El semáforo del amor que cuida', intro: 'El amor sano también se aprende. Toca cada gesto y decide: ¿cuida (verde), merece atención (amarillo) o daña (rojo)?',
    grupos: [['Cuida', '#5e7f37'], ['Atención', '#d6a21e'], ['Daña', '#b23b3b']],
    items: [['Escucharnos sin interrumpir', 0], ['Revisar el teléfono del otro', 2], ['Pedir perdón y reparar', 0], ['Callar para evitar discusiones', 1], ['Respetar los tiempos de cada uno', 0], ['Celos constantes', 2], ['Decidir todo por la pareja', 2], ['Hablar de lo que molesta con calma', 0], ['Dejar de ver a mis amistades', 1]], retro: true },
  10: { tipo: 'red', titulo: 'Mi red de apoyo', intro: 'Dibuja tu red: en el centro estás tú. Pon cerca a quienes te sostienen siempre y más afuera a quienes acompañan de vez en cuando. Una red se teje con pequeños gestos.',
    anillos: ['Me sostienen siempre', 'Me acompañan a menudo', 'Están de vez en cuando'] },
  11: { tipo: 'elige', titulo: 'La maleta de mis raíces', intro: 'Si tuvieras que llevar tu cultura en una maleta, ¿qué guardarías? Elige lo que quieres conservar y escribe una tradición que deseas compartir con alguien.',
    opciones: [['Una receta de familia', '#c46a3a'], ['Una canción', '#7b5aa6'], ['Una palabra de mi lengua', '#3b6b93'], ['Una celebración', '#d4a72c'], ['Un tejido o artesanía', '#b23b3b'], ['Una historia de los abuelos', '#5e7f37'], ['Una oración o creencia', '#6f7fa1'], ['Un juego de infancia', '#e58fb0'], ['Un lugar sagrado', '#7fb6a4'], ['Un refrán', '#9b6f4a']],
    multiple: true, preguntas: ['Una tradición que quiero compartir:', '¿Con quién la compartiré esta semana?'] },
  12: { tipo: 'reto', titulo: '30 días por la Tierra', intro: 'Pequeñas acciones, grandes transformaciones. Marca cada día que cuides la Tierra. Toca un día para ver su acción sugerida.',
    acciones: ['Cerrar la llave mientras me cepillo', 'Llevar mi propia bolsa', 'Separar los residuos', 'Regar una planta', 'Apagar luces que no uso', 'Caminar un trayecto corto', 'Agradecer a la naturaleza', 'Comer algo de temporada', 'Reparar algo en vez de tirarlo', 'Usar mi botella reutilizable'] },
  13: { tipo: 'pausa', titulo: 'La pausa que apaga el ruido', intro: 'Regálate 5 minutos sin pantallas. Pon el teléfono boca abajo, enciende el sonido ambiente y observa tu respiración hasta que suene la campana.',
    habitos: ['Sin pantallas en la primera hora del día', 'Silencié notificaciones que no necesito', 'Comí sin el teléfono', 'Hablé con alguien cara a cara', 'Apagué pantallas una hora antes de dormir'] }
};
C.ACTIVIDADES = ACT;

/* Guardado local por volumen y actividad */
const clave = n => 'mielsy.col13.act.v' + String(n).padStart(2, '0');
const leer = n => C.LS.get(clave(n), {});
const escribir = (n, o) => C.LS.set(clave(n), o);
const listo = (cont, txt) => { C.sonido.campana(880); C.vibrar(20); const p = cont.querySelector('.act-listo'); if (p) { p.textContent = txt; p.classList.remove('oculto'); } };

C.actividad = function (n, cont) {
  const a = ACT[n]; if (!a) return;
  const st = leer(n), guardar = () => escribir(n, st);
  cont.replaceChildren(
    h('div', { class: 'fenix' }, h('div', { class: 'ave', 'aria-hidden': 'true' }, h('img', { src: './fenix-mielsy-ave.webp', alt: '' })), h('p', { class: 'globo' }, a.intro)),
    h('div', { class: 'act-zona' }),
    h('p', { class: 'aviso bien act-listo oculto', role: 'status' }));
  const z = cont.querySelector('.act-zona');
  (TIPOS[a.tipo] || (() => {}))(z, a, st, guardar, cont);
};

const TIPOS = {
  respira(z, a, st, guardar, cont) {
    const orbe = h('div', { class: 'orbe' }), txt = h('p', { class: 'orbe-txt serif' }, 'Pulsa «Empezar» y sigue el orbe');
    const b = h('button', { class: 'btn verde', type: 'button' }, 'Empezar 3 ciclos');
    let corriendo = false;
    b.onclick = async () => {
      if (corriendo) return; corriendo = true; b.disabled = true;
      const fases = [['Inhala…', 4000, 'crece'], ['Sostén…', 4000, 'quieto'], ['Suelta despacio…', 6000, 'baja']];
      for (let c = 1; c <= 3; c++) for (const [t, ms, cls] of fases) { txt.textContent = `${t}  (${c}/3)`; orbe.className = 'orbe ' + cls; orbe.style.transitionDuration = ms + 'ms'; await new Promise(r => setTimeout(r, ms)); }
      orbe.className = 'orbe'; txt.textContent = 'Bien hecho. Tu cuerpo te lo agradece.'; corriendo = false; b.disabled = false; b.textContent = 'Repetir';
      st.ciclos = (st.ciclos || 0) + 3; guardar(); listo(cont, 'Llevas ' + st.ciclos + ' ciclos de respiración consciente en este dispositivo.');
    };
    const zonas = h('div', { class: 'chips' }, a.zonas.map(zn => { const on = (st.zonas || []).includes(zn);
      const c = h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': String(on) }, zn);
      c.onclick = () => { st.zonas = st.zonas || []; const i = st.zonas.indexOf(zn); i > -1 ? st.zonas.splice(i, 1) : st.zonas.push(zn); c.classList.toggle('on'); c.setAttribute('aria-pressed', String(i < 0)); guardar(); C.vibrar(); };
      return c; }));
    const nota = h('textarea', { placeholder: 'Escribe aquí…' }, st.nota || ''); nota.oninput = () => { st.nota = nota.value; guardar(); };
    z.append(h('div', { class: 'orbe-caja' }, orbe, txt), h('div', { style: 'text-align:center;margin:10px 0 18px' }, b),
      h('h3', {}, '¿Dónde guarda tensión tu cuerpo hoy?'), zonas, h('label', {}, a.cierre), nota);
  },

  memoria(z, a, st, guardar, cont) {
    const cartas = [];
    a.pares.forEach((p, i) => { cartas.push({ i, t: p[0], tipo: 'pesa' }, { i, t: p[1], tipo: 'cuida' }); });
    for (let k = cartas.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [cartas[k], cartas[j]] = [cartas[j], cartas[k]]; }
    let abiertas = [], hechas = 0, bloqueo = false;
    const tablero = h('div', { class: 'memoria' });
    cartas.forEach(c => {
      const el = h('button', { type: 'button', class: 'carta', 'aria-label': 'Carta' }, h('span', { class: 'cara dorso' }, '✦'), h('span', { class: 'cara frente ' + c.tipo }, c.t));
      el.onclick = () => {
        if (bloqueo || el.classList.contains('vuelta')) return; C.vibrar(); el.classList.add('vuelta'); el.setAttribute('aria-label', c.t); abiertas.push([el, c]);
        if (abiertas.length === 2) {
          const [[e1, c1], [e2, c2]] = abiertas; abiertas = [];
          if (c1.i === c2.i) { e1.classList.add('par'); e2.classList.add('par'); hechas++; C.sonido.campana(660 + hechas * 40);
            if (hechas === a.pares.length) { st.veces = (st.veces || 0) + 1; guardar(); listo(cont, '¡Completaste la memoria! Lee en voz alta el pensamiento que más necesitas hoy.'); } }
          else { bloqueo = true; setTimeout(() => { e1.classList.remove('vuelta'); e2.classList.remove('vuelta'); bloqueo = false; }, 1100); }
        }
      };
      tablero.append(el);
    });
    z.append(tablero, h('p', { class: 'nota-peq' }, 'Las cartas doradas pesan; las verdes cuidan. Encuentra a cada una su compañera.'));
  },

  elige(z, a, st, guardar, cont) {
    st.sel = st.sel || [];
    const rueda = h('div', { class: 'rueda' + (a.multiple ? ' maleta' : '') }, a.opciones.map(([t, col]) => {
      const on = st.sel.includes(t), c = h('button', { type: 'button', class: 'pieza' + (on ? ' on' : ''), style: '--c:' + col, 'aria-pressed': String(on) }, t);
      c.onclick = () => {
        C.vibrar();
        if (a.multiple) { const i = st.sel.indexOf(t); i > -1 ? st.sel.splice(i, 1) : st.sel.push(t); }
        else st.sel = st.sel[0] === t ? [] : [t];
        rueda.querySelectorAll('.pieza').forEach(p => { const v = st.sel.includes(p.textContent); p.classList.toggle('on', v); p.setAttribute('aria-pressed', String(v)); });
        guardar(); revisar();
      };
      return c; }));
    const kids = [rueda];
    let rango = null;
    if (a.intensidad) {
      const val = h('b', {}, String(st.int || 5));
      rango = h('input', { type: 'range', min: '1', max: '10', value: String(st.int || 5), 'aria-label': 'Intensidad' });
      rango.oninput = () => { st.int = Number(rango.value); val.textContent = rango.value; guardar(); };
      kids.push(h('label', {}, 'Intensidad: ', val, ' de 10'), rango);
    }
    a.preguntas.forEach((q, i) => { const t = h('textarea', { placeholder: 'Escribe aquí…' }, (st.r || [])[i] || ''); t.oninput = () => { st.r = st.r || []; st.r[i] = t.value; guardar(); revisar(); }; kids.push(h('label', {}, q), t); });
    const revisar = () => { if (st.sel.length && (st.r || []).some(x => x && x.trim().length > 3)) listo(cont, a.multiple ? 'Tu maleta está lista. Lo que se comparte, permanece.' : 'Nombraste lo que sientes y lo que necesitas. Eso ya es cuidarte.'); };
    z.append(...kids);
  },

  frasco(z, a, st, guardar, cont) {
    st.notas = st.notas || [];
    const vidrio = h('div', { class: 'frasco', 'aria-live': 'polite' }), lista = () => { vidrio.replaceChildren(...st.notas.slice(-24).map((t, i) => h('span', { class: 'luz', title: t, style: `--x:${(i * 37) % 80 + 6}%;--y:${88 - Math.floor(i / 5) * 13}%;--d:${(i % 5) * .15}s` }, '✦'))); };
    const inp = h('input', { type: 'text', maxlength: '140', placeholder: a.placeholder });
    const b = h('button', { class: 'btn', type: 'button' }, 'Guardar en el frasco');
    const ul = h('ol', { class: 'gratitudes' });
    const pintar = () => { lista(); ul.replaceChildren(...st.notas.slice().reverse().slice(0, 12).map(t => h('li', {}, t))); };
    b.onclick = () => { const t = inp.value.trim(); if (t.length < 2) return inp.focus(); st.notas.push(t); inp.value = ''; guardar(); pintar(); C.sonido.campana(988); C.vibrar(15);
      if (st.notas.length >= a.minimo) listo(cont, 'Tu frasco tiene ' + st.notas.length + ' luces. Ábrelo cuando lo necesites.'); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); b.click(); } };
    pintar();
    z.append(h('div', { class: 'frasco-caja' }, vidrio), h('div', { class: 'fila' }, inp, b), ul);
  },

  lienzo(z, a, st, guardar, cont) {
    const cv = h('canvas', { class: 'mandala', width: '900', height: '900', 'aria-label': 'Lienzo para dibujar un mandala' }), ctx = cv.getContext('2d');
    const colores = ['#3b2a6b', '#c4473f', '#e9a23b', '#5e7f37', '#3b6b93', '#e58fb0', '#7b5aa6', '#2b8c8c'];
    let color = colores[0], grosor = 6, sim = 8, dibujando = false, prev = null;
    const fondo = () => { ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, 900, 900); ctx.strokeStyle = 'rgba(184,134,46,.18)'; ctx.lineWidth = 1; for (let r = 80; r < 450; r += 80) { ctx.beginPath(); ctx.arc(450, 450, r, 0, 7); ctx.stroke(); } };
    fondo(); if (st.img) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, 900, 900); im.src = st.img; }
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 900 / r.width - 450, (e.clientY - r.top) * 900 / r.height - 450]; };
    const trazo = (p, q) => { ctx.strokeStyle = color; ctx.lineWidth = grosor; ctx.lineCap = 'round';
      for (let k = 0; k < sim; k++) { const ang = k * 2 * Math.PI / sim; for (const esp of [1, -1]) { ctx.save(); ctx.translate(450, 450); ctx.rotate(ang); ctx.scale(1, esp); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore(); } } };
    cv.onpointerdown = e => { dibujando = true; prev = pos(e); cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (!dibujando) return; const q = pos(e); trazo(prev, q); prev = q; };
    const fin = () => { if (!dibujando) return; dibujando = false; try { st.img = cv.toDataURL('image/webp', .7); guardar(); } catch (e) {} st.trazos = (st.trazos || 0) + 1; if (st.trazos === 12) listo(cont, 'Tu mandala está tomando forma. Puedes descargarlo cuando quieras.'); };
    cv.onpointerup = fin; cv.onpointercancel = fin;
    const paleta = h('div', { class: 'paleta' }, colores.map(c => { const b = h('button', { type: 'button', class: 'color' + (c === color ? ' on' : ''), style: 'background:' + c, 'aria-label': 'Color' }); b.onclick = () => { color = c; paleta.querySelectorAll('.color').forEach(x => x.classList.remove('on')); b.classList.add('on'); }; return b; }));
    const gr = h('input', { type: 'range', min: '2', max: '22', value: '6', 'aria-label': 'Grosor' }); gr.oninput = () => grosor = Number(gr.value);
    const si = h('select', { 'aria-label': 'Simetría' }, [6, 8, 12].map(n => h('option', { value: n, selected: n === 8 }, n + ' pétalos'))); si.onchange = () => sim = Number(si.value);
    const borrar = h('button', { class: 'btn claro chico', type: 'button' }, 'Empezar de nuevo'); borrar.onclick = () => { fondo(); st.img = ''; guardar(); };
    const bajar = h('button', { class: 'btn chico', type: 'button' }, 'Descargar mi mandala'); bajar.onclick = () => { const l = h('a', { href: cv.toDataURL('image/png'), download: 'mi-mandala-mielsy.png' }); document.body.append(l); l.click(); l.remove(); };
    z.append(paleta, h('div', { class: 'fila' }, h('label', {}, 'Grosor ', gr), si, borrar, bajar), cv);
  },

  prioriza(z, a, st, guardar, cont) {
    st.pos = st.pos || {}; st.extra = st.extra || [];
    let elegido = null;
    const todos = () => a.items.concat(st.extra);
    const banco = h('div', { class: 'chips banco' });
    const cuads = a.cuadrantes.map(([t, s], qi) => { const c = h('div', { class: 'cuad q' + qi, role: 'button', tabindex: '0' }, h('b', {}, t), h('small', {}, s), h('div', { class: 'chips' }));
      const poner = () => { if (!elegido) return; st.pos[elegido] = qi; elegido = null; guardar(); pintar(); C.vibrar(); if (todos().every(x => st.pos[x] != null)) listo(cont, 'Tu brújula está lista: empieza por lo importante.'); };
      c.onclick = poner; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poner(); } }; return c; });
    const chip = t => { const b = h('button', { type: 'button', class: 'chip' + (elegido === t ? ' on' : '') }, t);
      b.onclick = ev => { ev.stopPropagation(); elegido = elegido === t ? null : t; pintar(); }; return b; };
    const pintar = () => { banco.replaceChildren(...todos().filter(t => st.pos[t] == null).map(chip));
      cuads.forEach((c, qi) => c.querySelector('.chips').replaceChildren(...todos().filter(t => st.pos[t] === qi).map(chip))); };
    const inp = h('input', { type: 'text', maxlength: '60', placeholder: 'Agrega una tarea tuya…' }), add = h('button', { class: 'btn chico', type: 'button' }, 'Agregar');
    add.onclick = () => { const t = inp.value.trim(); if (t && !todos().includes(t)) { st.extra.push(t); inp.value = ''; guardar(); pintar(); } };
    pintar();
    z.append(h('p', { class: 'nota-peq' }, 'Tareas por ubicar:'), banco, h('div', { class: 'fila' }, inp, add), h('div', { class: 'matriz' }, cuads));
  },

  clasifica(z, a, st, guardar, cont) {
    st.r = st.r || {};
    const caja = h('div', { class: 'clasifica' });
    const pintar = () => caja.replaceChildren(...a.items.map(([t, ok]) => {
      const fila = h('div', { class: 'tarjeta-c' }, h('span', {}, t), h('div', { class: 'botones' }, a.grupos.map(([g, col], gi) => {
        const on = st.r[t] === gi, b = h('button', { type: 'button', class: 'mini' + (on ? ' on' : ''), style: '--c:' + col, 'aria-pressed': String(on) }, g);
        b.onclick = () => { st.r[t] = gi; guardar(); pintar(); C.vibrar(); revisar(); }; return b; })));
      if (a.retro && st.r[t] != null) fila.append(h('small', { class: st.r[t] === ok ? 'ok' : 'piensa' }, st.r[t] === ok ? '✓ Así lo vemos en MIELSY' : '↺ Míralo otra vez: en MIELSY lo leemos como «' + a.grupos[ok][0] + '»'));
      return fila; }));
    const revisar = () => { if (a.items.every(([t]) => st.r[t] != null)) { const bien = a.items.filter(([t, ok]) => st.r[t] === ok).length; listo(cont, `Revisaste los ${a.items.length} casos (${bien} coinciden con la mirada MIELSY). Lo importante es lo que descubriste.`); } };
    pintar();
    z.append(caja);
  },

  arbol(z, a, st, guardar, cont) {
    st.hojas = st.hojas || [];
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 600 520'); svg.setAttribute('class', 'arbol'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Árbol de fortalezas');
    svg.innerHTML = '<defs><radialGradient id="copa" cx="50%" cy="45%"><stop offset="0" stop-color="#dfeccb"/><stop offset="1" stop-color="#a7c47e" stop-opacity=".35"/></radialGradient></defs>' +
      '<ellipse cx="300" cy="200" rx="250" ry="170" fill="url(#copa)"/><path d="M285 500 C290 400 280 330 250 270 M315 500 C312 400 325 330 360 270 M300 420 C300 350 300 300 300 240 M300 330 C260 300 220 290 180 250 M302 320 C350 300 390 280 430 240" stroke="#7a4f2a" stroke-width="18" fill="none" stroke-linecap="round"/>' +
      '<g class="hojas"></g>';
    const g = svg.querySelector('.hojas');
    const pintar = () => { g.innerHTML = ''; st.hojas.forEach((x, i) => { const ang = i * 2.399, r = 40 + 26 * Math.sqrt(i + 1) * 3.2, cx = 300 + Math.cos(ang) * Math.min(r, 220), cy = 190 + Math.sin(ang) * Math.min(r * .62, 140);
      const el = document.createElementNS(svgNS, 'g'); el.innerHTML = `<ellipse cx="${cx}" cy="${cy}" rx="46" ry="22" fill="hsl(${90 + (i * 23) % 60},45%,${48 + (i % 3) * 6}%)" transform="rotate(${(i * 37) % 50 - 25} ${cx} ${cy})"/>` +
        `<text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${esc(x.q).slice(0, 14)}</text><text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="10.5" fill="#f4ffe8">${esc(x.f).slice(0, 18)}</text>`; g.append(el); }); };
    const q = h('input', { type: 'text', maxlength: '30', placeholder: 'Nombre (mamá, Luis, abuela…)' }), f = h('input', { type: 'text', maxlength: '40', placeholder: 'Su fortaleza (paciencia, humor…)' });
    const b = h('button', { class: 'btn verde', type: 'button' }, 'Agregar hoja');
    b.onclick = () => { if (!q.value.trim() || !f.value.trim()) return; st.hojas.push({ q: q.value.trim(), f: f.value.trim() }); q.value = f.value = ''; guardar(); pintar(); C.sonido.campana(740); if (st.hojas.length >= 3) listo(cont, 'Tu árbol ya tiene ' + st.hojas.length + ' hojas. Compártelo en la próxima comida en familia.'); };
    const quitar = h('button', { class: 'btn claro chico', type: 'button' }, 'Quitar la última'); quitar.onclick = () => { st.hojas.pop(); guardar(); pintar(); };
    pintar();
    z.append(svg, h('div', { class: 'fila' }, q, f), h('div', { class: 'fila' }, b, quitar));
  },

  red(z, a, st, guardar, cont) {
    st.p = st.p || [];
    const svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 560 560'); svg.setAttribute('class', 'red'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Mi red de apoyo');
    const pintar = () => {
      let s = [230, 160, 90].map((r, i) => `<circle cx="280" cy="280" r="${r}" fill="${['#eef5e6', '#e3efd6', '#d5e7c2'][i]}" stroke="#a9c98b" stroke-dasharray="4 6"/>`).join('') + '<circle cx="280" cy="280" r="38" fill="#cf9e4a"/><text x="280" y="286" text-anchor="middle" font-weight="700" fill="#2a1a04">Yo</text>';
      [0, 1, 2].forEach(k => { const L = st.p.filter(x => x.a === k), r = [125, 195, 262][k] - 12;
        L.forEach((x, i) => { const ang = -Math.PI / 2 + i * 2 * Math.PI / Math.max(L.length, 1) + k * .4, cx = 280 + Math.cos(ang) * r, cy = 280 + Math.sin(ang) * r;
          s += `<line x1="280" y1="280" x2="${cx}" y2="${cy}" stroke="#5e7f37" stroke-opacity=".35"/><circle cx="${cx}" cy="${cy}" r="24" fill="${['#5e7f37', '#3b6b93', '#7b5aa6'][k]}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${esc(x.n).slice(0, 9)}</text>`; }); });
      svg.innerHTML = s; };
    const n = h('input', { type: 'text', maxlength: '24', placeholder: 'Nombre' });
    const sel = h('select', { 'aria-label': 'Cercanía' }, a.anillos.map((t, i) => h('option', { value: i }, t)));
    const b = h('button', { class: 'btn verde', type: 'button' }, 'Agregar a mi red');
    b.onclick = () => { if (!n.value.trim()) return n.focus(); st.p.push({ n: n.value.trim(), a: Number(sel.value) }); n.value = ''; guardar(); pintar(); C.vibrar(12); if (st.p.length >= 4) listo(cont, 'Tu red tiene ' + st.p.length + ' personas. Escribe hoy a una de ellas.'); };
    const quitar = h('button', { class: 'btn claro chico', type: 'button' }, 'Quitar la última'); quitar.onclick = () => { st.p.pop(); guardar(); pintar(); };
    pintar(); z.append(svg, h('div', { class: 'fila' }, n, sel, b, quitar));
  },

  reto(z, a, st, guardar, cont) {
    st.dias = st.dias || {};
    const info = h('p', { class: 'serif reto-info' }, 'Toca un día.');
    const grid = h('div', { class: 'calendario' });
    for (let d = 1; d <= 30; d++) {
      const accion = a.acciones[(d - 1) % a.acciones.length], b = h('button', { type: 'button', class: 'dia' + (st.dias[d] ? ' on' : ''), 'aria-pressed': String(!!st.dias[d]), 'aria-label': 'Día ' + d + ': ' + accion }, String(d));
      b.onclick = () => { st.dias[d] = !st.dias[d]; b.classList.toggle('on', !!st.dias[d]); b.setAttribute('aria-pressed', String(!!st.dias[d])); guardar(); C.vibrar();
        info.textContent = 'Día ' + d + ': ' + accion + (st.dias[d] ? ' 🌱' : ''); const t = Object.values(st.dias).filter(Boolean).length;
        if (st.dias[d]) C.sonido.campana(600 + t * 10); if (t === 7 || t === 15 || t === 30) listo(cont, t + ' días cuidando la Tierra. Cuando cuido la Tierra, también cuido mi bienestar.'); };
      grid.append(b);
    }
    z.append(grid, info);
  },

  pausa(z, a, st, guardar, cont) {
    const reloj = h('div', { class: 'reloj serif' }, '5:00');
    const b = h('button', { class: 'btn azul', type: 'button' }, 'Empezar mi pausa');
    let t = null;
    b.onclick = async () => {
      if (t) { clearInterval(t); t = null; b.textContent = 'Empezar mi pausa'; reloj.textContent = '5:00'; return; }
      if (!C.sonido.activo) await C.sonido.alternar(document.querySelector('.sonido'));
      let s = 300; b.textContent = 'Detener'; C.vibrar(20);
      t = setInterval(() => { s--; reloj.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
        if (s <= 0) { clearInterval(t); t = null; C.sonido.campana(523); setTimeout(() => C.sonido.campana(784), 600); b.textContent = 'Otra pausa'; reloj.textContent = '✓';
          st.pausas = (st.pausas || 0) + 1; guardar(); listo(cont, 'Pausa completa. Llevas ' + st.pausas + ' pausas sin pantallas.'); } }, 1000);
    };
    st.h = st.h || {};
    const lista = h('div', { class: 'chips' }, a.habitos.map(x => { const c = h('button', { type: 'button', class: 'chip' + (st.h[x] ? ' on' : ''), 'aria-pressed': String(!!st.h[x]) }, x);
      c.onclick = () => { st.h[x] = !st.h[x]; c.classList.toggle('on', !!st.h[x]); c.setAttribute('aria-pressed', String(!!st.h[x])); guardar(); C.vibrar(); }; return c; }));
    z.append(h('div', { class: 'pausa-caja' }, reloj, b), h('h3', {}, 'Hoy ya logré:'), lista);
  }
};
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* Estilos de las actividades */
const css = `
.orbe-caja{display:grid;place-items:center;min-height:300px}
.orbe{width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#bfe3c8 40%,#5e9f7a 80%);box-shadow:0 0 60px 10px rgba(110,180,140,.45);transition-property:transform;transition-timing-function:ease-in-out}
.orbe.crece{transform:scale(2)}.orbe.quieto{transform:scale(2)}.orbe.baja{transform:scale(1)}
.orbe-txt{font-size:1.25rem;font-style:italic;margin-top:24px;text-align:center}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.chip{border:1px solid #cdb68a;background:#fffaf0;border-radius:999px;padding:8px 14px;font:600 14px var(--sans);cursor:pointer;color:#3a2a14}
.chip.on{background:#5e7f37;border-color:#5e7f37;color:#fff}
.nota-peq{font-size:14px;color:#6b5636}
.memoria{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
.carta{position:relative;height:120px;border:0;background:none;perspective:700px;cursor:pointer;padding:0}
.carta .cara{position:absolute;inset:0;display:grid;place-items:center;padding:10px;border-radius:14px;backface-visibility:hidden;transition:transform .5s;font:600 14px/1.25 var(--sans);text-align:center}
.carta .dorso{background:linear-gradient(135deg,#3b2a6b,#09275d);color:#e9c27a;font-size:30px;box-shadow:inset 0 0 0 3px rgba(233,194,122,.5)}
.carta .frente{transform:rotateY(180deg);background:#fffaf0;border:2px solid #cf9e4a;color:#3a2a14}
.carta .frente.cuida{border-color:#5e7f37;background:#f0f7e8}
.carta.vuelta .dorso{transform:rotateY(180deg)}.carta.vuelta .frente{transform:rotateY(360deg)}
.carta.par .frente{box-shadow:0 0 0 4px rgba(94,127,55,.35)}
.rueda{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin:10px 0}
.pieza{--c:#999;border:0;border-radius:16px;padding:16px 10px;font:700 15px var(--sans);color:#fff;cursor:pointer;background:var(--c);opacity:.6;filter:saturate(.7);transition:.2s;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}
.pieza.on{opacity:1;filter:none;transform:scale(1.06);box-shadow:0 0 0 4px #fffaf0,0 0 0 7px var(--c)}
.frasco-caja{display:grid;place-items:center;margin:8px 0 14px}
.frasco{position:relative;width:200px;height:250px;border-radius:30px 30px 46px 46px;border:4px solid rgba(160,200,220,.9);background:linear-gradient(90deg,rgba(255,255,255,.55),rgba(210,235,250,.35),rgba(255,255,255,.6));box-shadow:inset 0 -20px 40px rgba(200,170,90,.25),0 14px 30px -14px rgba(40,60,90,.6)}
.frasco::before{content:"";position:absolute;left:30px;right:30px;top:-22px;height:22px;border-radius:8px;background:linear-gradient(#c9a05a,#8e6a2a)}
.luz{position:absolute;left:var(--x);top:var(--y);color:#f5c84b;font-size:22px;text-shadow:0 0 12px #ffd76a;animation:cae .9s var(--d) ease-out both}
@keyframes cae{from{transform:translateY(-200px);opacity:0}to{transform:none;opacity:1}}
.gratitudes{font-family:var(--serif);font-style:italic}
.fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.fila input[type=text]{flex:1 1 200px;width:auto}
.paleta{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}
.color{width:34px;height:34px;border-radius:50%;border:3px solid #fffaf0;box-shadow:0 0 0 1px #cdb68a;cursor:pointer}.color.on{box-shadow:0 0 0 3px #3a2a14}
.mandala{width:100%;max-width:560px;aspect-ratio:1;border-radius:50%;margin:10px auto;display:block;touch-action:none;box-shadow:0 0 0 6px #fffaf0,0 0 0 8px #cf9e4a,0 18px 40px -20px rgba(60,40,10,.7);cursor:crosshair;background:#fffaf0}
.matriz{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.cuad{border-radius:14px;padding:12px;min-height:120px;cursor:pointer;border:2px dashed rgba(0,0,0,.15)}
.cuad b{display:block}.cuad small{color:#5b4630}
.q0{background:#fde7e3}.q1{background:#e9f3dd}.q2{background:#fff3d6}.q3{background:#eceaf3}
.banco{min-height:44px;padding:8px;border-radius:12px;background:rgba(255,250,240,.7)}
.clasifica{display:grid;gap:10px}
.tarjeta-c{background:#fffaf0;border:1px solid #e2cd9c;border-radius:14px;padding:12px 14px;display:grid;gap:8px}
.tarjeta-c > span{font-weight:700}
.botones{display:flex;gap:6px;flex-wrap:wrap}
.mini{--c:#888;border:2px solid var(--c);background:#fff;color:var(--c);border-radius:999px;padding:6px 12px;font:700 13px var(--sans);cursor:pointer}
.mini.on{background:var(--c);color:#fff}
.tarjeta-c .ok{color:#2f4d14}.tarjeta-c .piensa{color:#8a5a00}
.arbol,.red{width:100%;max-width:600px;display:block;margin:0 auto}
.calendario{display:grid;grid-template-columns:repeat(auto-fill,minmax(48px,1fr));gap:8px}
.dia{height:48px;border-radius:12px;border:1px solid #a9c98b;background:#f6fbef;font:700 16px var(--sans);cursor:pointer;color:#2f4d14}
.dia.on{background:radial-gradient(circle at 30% 30%,#9bd06a,#4e7d23);color:#fff;border-color:#4e7d23}
.reto-info{font-style:italic;min-height:1.6em}
.pausa-caja{display:grid;place-items:center;gap:14px;padding:20px;border-radius:20px;background:radial-gradient(circle,#eaf3ff,#cfe0f5)}
.reloj{font-size:64px;color:#09275d}
.act-listo{margin-top:16px}
@media (max-width:560px){.matriz{grid-template-columns:1fr}}`;
document.head.append(h('style', {}, css));
})();
