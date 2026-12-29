/* Biblioteca de Investigación en Salud · Laboratorio interactivo MIELSY®
   Actividades didácticas: juegos para comprender y calculadoras para aplicar. Todas son gratuitas y funcionan sin conexión al servidor. */
(function () {
'use strict';
const B = window.BIB, h = B.h, S = B.est;
const rc = (el, ...k) => el.replaceChildren(...k.flat(9).filter(x => x != null && x !== false));

/* ---------- piezas reutilizables ---------- */
const fenix = txt => h('div', { class: 'fenix' }, h('div', { class: 'ave', 'aria-hidden': 'true' }, '🔎'), h('div', { class: 'globo' }, txt));
const resultado = () => h('div', { class: 'resultado', role: 'status', 'aria-live': 'polite' });
const area = (val, filas = 4, ph = '') => h('textarea', { rows: filas, placeholder: ph, spellcheck: 'false' }, val);
const campo = (etq, inp) => h('label', { class: 'campo' }, h('span', {}, etq), inp);
const numero = (v, o = {}) => h('input', Object.assign({ type: 'number', value: v, step: 'any' }, o));
const fila = (...k) => h('div', { class: 'fila' }, ...k);
const tabla = (cab, filas) => h('table', { class: 'tabla' }, h('thead', {}, h('tr', {}, cab.map(c => h('th', {}, c)))), h('tbody', {}, filas.map(f => h('tr', {}, f.map(c => h('td', {}, c))))));
const mezclar = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/* Juego de clasificación: tarjetas que se ubican en categorías (tocar tarjeta → tocar categoría) */
function juegoClasificar(el, { intro, categorias, tarjetas, cierre }) {
  let ronda = mezclar(tarjetas), i = 0, ok = 0;
  const marcador = h('p', { class: 'marcador' }), carta = h('div', { class: 'carta' }), fb = resultado(), botones = h('div', { class: 'opciones' });
  const pintar = () => {
    marcador.textContent = `Tarjeta ${Math.min(i + 1, ronda.length)} de ${ronda.length} · Aciertos: ${ok}`;
    if (i >= ronda.length) { rc(carta, h('b', {}, ok === ronda.length ? '¡Perfecto! ' : 'Terminaste. '), `${ok} de ${ronda.length} aciertos. `, cierre || '');
      rc(botones, h('button', { class: 'btn azul', type: 'button', onclick: () => { ronda = mezclar(tarjetas); i = ok = 0; fb.textContent = ''; pintar(); } }, 'Jugar otra vez'));
      if (ok >= ronda.length * .8) { B.confeti(el); B.campana(880); } return; }
    rc(carta, ronda[i].t);
    rc(botones, ...categorias.map(c => h('button', { class: 'btn claro', type: 'button', onclick: () => elegir(c) }, c)));
  };
  const elegir = c => { const t = ronda[i]; B.vibrar();
    if (c === t.c) { ok++; fb.className = 'resultado bien'; rc(fb, h('b', {}, '✓ Correcto. '), t.p || ''); B.campana(784); }
    else { fb.className = 'resultado mal'; rc(fb, h('b', {}, '✗ Era «' + t.c + '». '), t.p || ''); }
    i++; pintar(); };
  el.append(fenix(intro), marcador, carta, botones, fb); pintar();
}

/* Cuestionario de opción múltiple con explicación */
function juegoPreguntas(el, { intro, preguntas }) {
  let i = 0, ok = 0; const caja = h('div'), fb = resultado(), lista = mezclar(preguntas);
  const pintar = () => {
    if (i >= lista.length) { rc(caja, h('p', { class: 'marcador' }, `Resultado: ${ok} de ${lista.length}`), h('button', { class: 'btn azul', type: 'button', onclick: () => { i = ok = 0; fb.textContent = ''; pintar(); } }, 'Repetir'));
      if (ok >= lista.length * .8) { B.confeti(el); B.campana(880); } return; }
    const q = lista[i];
    rc(caja, h('p', { class: 'marcador' }, `Situación ${i + 1} de ${lista.length}`), h('div', { class: 'carta izq' }, q.q),
      h('div', { class: 'opciones col' }, mezclar(q.o).map(o => h('button', { class: 'btn claro', type: 'button', onclick: () => {
        const bien = o === q.o[0]; if (bien) { ok++; B.campana(784); } B.vibrar();
        fb.className = 'resultado ' + (bien ? 'bien' : 'mal'); rc(fb, h('b', {}, bien ? '✓ Correcto. ' : '✗ La mejor respuesta: «' + q.o[0] + '». '), q.p);
        i++; pintar(); } }, o))));
  };
  el.append(fenix(intro), caja, fb); pintar();
}

/* ====================================================================== */
const A = B.ACTIVIDADES = [];

/* ---------- 1 · Investigar para Transformar la Salud ---------- */
A.push({ id: 'diseno', libro: 'investigar', icono: '🧭', tipo: 'Juego', titulo: '¿Qué diseño es?',
  desc: 'Lee un caso real de Atención Primaria y elige el diseño de investigación que corresponde.',
  run: el => juegoPreguntas(el, { intro: 'Antes de recolectar un solo dato, pregúntate: ¿observo o intervengo? ¿parto de la exposición o del efecto? ¿miro un momento o sigo en el tiempo?',
    preguntas: [
      { q: 'En un consultorio se mide, en una sola visita, la presión arterial y el consumo de sal de 300 adultos.', o: ['Estudio transversal (de corte)', 'Estudio de cohorte', 'Ensayo clínico', 'Casos y controles'], p: 'Exposición y efecto se miden a la vez, en un solo momento.' },
      { q: 'Se comparan 80 mujeres con cáncer de mama y 160 sin cáncer, y se indaga cuántas usaron anticonceptivos orales en el pasado.', o: ['Casos y controles', 'Estudio de cohorte', 'Estudio transversal (de corte)', 'Estudio ecológico'], p: 'Se parte del efecto (enfermas y no enfermas) y se mira hacia atrás la exposición.' },
      { q: 'Se sigue durante 5 años a fumadores y no fumadores sin enfermedad para ver quiénes desarrollan EPOC.', o: ['Estudio de cohorte', 'Casos y controles', 'Ensayo comunitario', 'Serie de casos'], p: 'Se parte de la exposición y se observa hacia adelante la aparición del efecto.' },
      { q: 'El equipo asigna al azar a pacientes diabéticos a un programa educativo o a la atención habitual y compara la hemoglobina glucosilada.', o: ['Ensayo clínico controlado aleatorizado', 'Estudio cuasiexperimental', 'Estudio de cohorte', 'Estudio transversal (de corte)'], p: 'El investigador interviene y asigna al azar: es experimental.' },
      { q: 'Se comparan las tasas de mortalidad por suicidio de 20 provincias con su tasa de desempleo.', o: ['Estudio ecológico', 'Estudio de cohorte', 'Casos y controles', 'Ensayo clínico'], p: 'La unidad de análisis es el grupo (provincia), no la persona.' },
      { q: 'Se aplica un programa de actividad física en un policlínico y se compara con otro policlínico sin programa, sin asignación al azar.', o: ['Estudio cuasiexperimental', 'Ensayo clínico controlado aleatorizado', 'Estudio ecológico', 'Estudio transversal (de corte)'], p: 'Hay intervención, pero los grupos no se formaron al azar.' },
      { q: 'Se realizan grupos focales con cuidadoras de adultos mayores para comprender cómo viven la sobrecarga.', o: ['Investigación cualitativa', 'Estudio transversal (de corte)', 'Casos y controles', 'Estudio ecológico'], p: 'Busca comprender significados y vivencias, no medir frecuencias.' },
      { q: 'Se describen las características clínicas de 12 pacientes con una reacción adversa poco frecuente.', o: ['Serie de casos', 'Estudio de cohorte', 'Casos y controles', 'Ensayo comunitario'], p: 'Describe un grupo de casos sin grupo de comparación.' }
    ] }) });

A.push({ id: 'muestra', libro: 'investigar', icono: '🎯', tipo: 'Calculadora', titulo: 'Tamaño de muestra',
  desc: 'Calcula cuántas personas necesitas para estimar una proporción o una media, con corrección para población finita.',
  run: el => {
    const tipo = h('select', {}, h('option', { value: 'p' }, 'Estimar una proporción (%)'), h('option', { value: 'm' }, 'Estimar una media'));
    const conf = h('select', {}, h('option', { value: '.90' }, '90 %'), h('option', { value: '.95', selected: true }, '95 %'), h('option', { value: '.99' }, '99 %'));
    const p = numero(50, { min: 1, max: 99 }), d = numero(5, { min: .1 }), de = numero(10, { min: 0 }), N = numero('', { min: 1, placeholder: 'opcional' }), perd = numero(10, { min: 0, max: 60 });
    const fp = h('div', {}, campo('Proporción esperada (%) · si no la conoces, usa 50', p), campo('Precisión o error máximo aceptable (± puntos %)', d));
    const fm = h('div', { class: 'oculto' }, campo('Desviación estándar esperada', de), campo('Precisión (± en las unidades de la variable)', numero(2)));
    const res = resultado();
    const calc = () => {
      const z = S.normInv(1 - (1 - Number(conf.value)) / 2); let n0;
      if (tipo.value === 'p') { const pp = Number(p.value) / 100, dd = Number(d.value) / 100; n0 = z * z * pp * (1 - pp) / (dd * dd); }
      else { const s = Number(de.value), dd = Number(fm.querySelectorAll('input')[1].value); n0 = z * z * s * s / (dd * dd); }
      let n = n0; const Nv = Number(N.value); if (Nv > 0) n = n0 / (1 + (n0 - 1) / Nv);
      const nf = Math.ceil(n / (1 - Number(perd.value) / 100));
      if (!isFinite(n) || n <= 0) { res.className = 'resultado mal'; res.textContent = 'Revisa los datos: la precisión debe ser mayor que cero.'; return; }
      res.className = 'resultado bien';
      rc(res, h('p', { class: 'grande' }, Math.ceil(n).toLocaleString('es'), h('small', {}, ' personas')),
        h('p', {}, `Con pérdidas previstas de ${perd.value} %: `, h('b', {}, nf.toLocaleString('es') + ' personas'), ' a invitar.'),
        h('p', { class: 'nota' }, `z = ${B.num(z, 3)} · n sin corregir = ${B.num(n0, 1)}` + (Nv > 0 ? ` · corrección para población finita (N = ${Nv.toLocaleString('es')})` : '')),
        h('p', { class: 'nota' }, 'Cómo redactarlo en el protocolo: «El tamaño muestral se calculó para estimar ' + (tipo.value === 'p' ? 'una proporción esperada de ' + p.value + ' %' : 'una media con desviación estándar de ' + de.value) + ', con un nivel de confianza de ' + Math.round(conf.value * 100) + ' % y una precisión de ±' + (tipo.value === 'p' ? d.value + ' %' : fm.querySelectorAll('input')[1].value) + (Nv > 0 ? ', en una población de ' + Nv.toLocaleString('es') : '') + '. Se previeron ' + perd.value + ' % de pérdidas; n = ' + nf + '.»'));
    };
    tipo.onchange = () => { fp.classList.toggle('oculto', tipo.value !== 'p'); fm.classList.toggle('oculto', tipo.value === 'p'); calc(); };
    el.append(fenix('La muestra no se elige «a ojo»: depende de cuánta seguridad quieres, cuánto error aceptas y cuánto varía lo que mides.'),
      fila(campo('¿Qué quieres estimar?', tipo), campo('Nivel de confianza', conf)), fp, fm, fila(campo('Tamaño de la población (N)', N), campo('Pérdidas previstas (%)', perd)), res);
    el.querySelectorAll('input,select').forEach(x => x.addEventListener('input', calc)); calc();
  } });

A.push({ id: 'perfil', libro: 'investigar', icono: '📝', tipo: 'Guía', titulo: 'Constructor del perfil de proyecto',
  desc: 'Responde seis preguntas y obtén el perfil de tu proyecto, listo para copiar o imprimir (Anexo 1 del libro).',
  run: el => {
    const K = 'mielsy.bib.perfil', g = B.LS.get(K, {});
    const verbos = ['Determinar', 'Describir', 'Identificar', 'Caracterizar', 'Comparar', 'Evaluar', 'Estimar', 'Explicar', 'Diseñar'];
    const campos = [
      ['titulo', 'Título provisional', 'Ej.: Factores asociados al control de la hipertensión arterial en el Consultorio 12, 2027'],
      ['problema', '¿Qué problema de salud observas y por qué importa? (2 o 3 oraciones)', 'Describe la situación, a quién afecta, dónde y cuándo.'],
      ['pregunta', 'Pregunta científica', '¿Qué factores se asocian al control de la hipertensión arterial en…?'],
      ['variables', 'Variables principales (una por línea)', 'Edad\nSexo\nAdherencia al tratamiento\nControl de la presión arterial'],
      ['poblacion', 'Universo y muestra', 'Universo: pacientes hipertensos dispensarizados… Muestra: …'],
      ['metodo', 'Tipo de estudio y técnicas', 'Estudio transversal analítico. Encuesta, revisión de historias clínicas…']];
    const verbo = h('select', {}, verbos.map(v => h('option', { selected: g.verbo === v }, v))), obj = h('input', { type: 'text', value: g.obj || '', placeholder: 'los factores asociados al control de la hipertensión arterial en…' });
    const inps = campos.map(([k, t, ph]) => { const i = k === 'titulo' || k === 'pregunta' ? h('input', { type: 'text', value: g[k] || '', placeholder: ph }) : area(g[k] || '', k === 'variables' ? 4 : 3, ph); i.dataset.k = k; return [k, t, i]; });
    const salida = h('div', { class: 'documento' }), guardar = () => { const o = { verbo: verbo.value, obj: obj.value }; inps.forEach(([k, , i]) => o[k] = i.value); B.LS.set(K, o); pintar(o); };
    const pintar = o => {
      const vars = (o.variables || '').split('\n').filter(Boolean);
      rc(salida, h('h3', {}, o.titulo || 'Título del proyecto'),
        h('p', {}, h('b', {}, 'Problema. '), o.problema || '…'), h('p', {}, h('b', {}, 'Pregunta científica. '), o.pregunta || '…'),
        h('p', {}, h('b', {}, 'Objetivo general. '), (o.verbo || 'Determinar') + ' ' + (o.obj || '…') + '.'),
        h('p', {}, h('b', {}, 'Variables. ')), h('ul', {}, vars.length ? vars.map(v => h('li', {}, v)) : h('li', {}, '…')),
        h('p', {}, h('b', {}, 'Universo y muestra. '), o.poblacion || '…'), h('p', {}, h('b', {}, 'Tipo de estudio y técnicas. '), o.metodo || '…'));
      const faltan = []; if (!o.problema) faltan.push('el problema'); if (!o.pregunta) faltan.push('la pregunta'); if (!o.obj) faltan.push('el objetivo');
      if (o.pregunta && !/\?\s*$/.test(o.pregunta.trim())) faltan.push('cerrar la pregunta con «?»');
      consejo.textContent = faltan.length ? 'Te falta: ' + faltan.join(', ') + '.' : '✓ Perfil completo. Revisa que el objetivo responda exactamente a la pregunta.';
      consejo.className = 'resultado ' + (faltan.length ? '' : 'bien');
    };
    const consejo = resultado();
    el.append(fenix('Un buen proyecto cabe en una página: problema, pregunta, objetivo, variables, población y método. Lo que escribas se guarda en este dispositivo.'),
      ...inps.slice(0, 3).map(([, t, i]) => campo(t, i)), h('label', { class: 'campo' }, h('span', {}, 'Objetivo general: verbo en infinitivo + qué + en quién + dónde + cuándo'), h('div', { class: 'fila ajustada' }, verbo, obj)),
      ...inps.slice(3).map(([, t, i]) => campo(t, i)), consejo, h('h4', {}, 'Vista previa'), salida,
      h('div', { class: 'fila' }, h('button', { class: 'btn azul', type: 'button', onclick: () => { navigator.clipboard?.writeText(salida.innerText).then(() => { consejo.className = 'resultado bien'; consejo.textContent = 'Copiado. Pégalo en tu documento.'; }); } }, 'Copiar el perfil'),
        h('button', { class: 'btn claro', type: 'button', onclick: () => { const w = window.open('', '_blank'); if (!w) return; w.document.write('<meta charset="utf-8"><title>Perfil de proyecto</title><body style="font:16px Georgia,serif;max-width:720px;margin:40px auto;line-height:1.5">' + salida.innerHTML + '<p style="font-size:12px;color:#777">Elaborado con el Laboratorio MIELSY · Biblioteca de Investigación en Salud</p></body>'); w.document.close(); w.print(); } }, 'Imprimir')));
    el.addEventListener('input', guardar); verbo.onchange = guardar; guardar();
  } });

/* ---------- 2 · Estadística descriptiva y metodología (APS) ---------- */
A.push({ id: 'variables', libro: 'descriptiva', icono: '🏷️', tipo: 'Juego', titulo: 'Clasifica la variable',
  desc: 'Cada tarjeta es una variable de una historia clínica. ¿Qué tipo es? Clasificar bien decide qué tabla, gráfico y medida usarás.',
  run: el => juegoClasificar(el, { intro: 'Pregunta clave: ¿la respuesta es una cualidad o un número? Si es cualidad, ¿tiene orden? Si es número, ¿se cuenta o se mide?',
    categorias: ['Cualitativa nominal', 'Cualitativa ordinal', 'Cuantitativa discreta', 'Cuantitativa continua'],
    tarjetas: [
      { t: 'Grupo sanguíneo', c: 'Cualitativa nominal', p: 'A, B, AB u O: categorías sin orden.' },
      { t: 'Estadio del cáncer (I, II, III, IV)', c: 'Cualitativa ordinal', p: 'Categorías con un orden natural.' },
      { t: 'Número de hijos', c: 'Cuantitativa discreta', p: 'Se cuenta: 0, 1, 2… sin valores intermedios.' },
      { t: 'Hemoglobina (g/L)', c: 'Cuantitativa continua', p: 'Se mide y admite cualquier valor dentro de un intervalo.' },
      { t: 'Sexo', c: 'Cualitativa nominal', p: 'Categorías sin orden.' },
      { t: 'Nivel de escolaridad', c: 'Cualitativa ordinal', p: 'Primaria < secundaria < universitaria.' },
      { t: 'Número de consultas en el año', c: 'Cuantitativa discreta', p: 'Es un conteo.' },
      { t: 'Peso al nacer (g)', c: 'Cuantitativa continua', p: 'Se mide con una balanza.' },
      { t: 'Estado civil', c: 'Cualitativa nominal', p: 'Sin orden entre categorías.' },
      { t: 'Grado de satisfacción (poco, regular, mucho)', c: 'Cualitativa ordinal', p: 'Escala con orden.' },
      { t: 'Edad en años cumplidos', c: 'Cuantitativa continua', p: 'La edad es continua, aunque se registre en años enteros.' },
      { t: 'Número de dientes cariados', c: 'Cuantitativa discreta', p: 'Se cuenta.' }
    ], cierre: 'Recuerda: cualitativas → porcentajes y razones; cuantitativas → media, mediana y desviación estándar.' }) });

A.push({ id: 'descriptiva', libro: 'descriptiva', icono: '📊', tipo: 'Calculadora', titulo: 'Resumen descriptivo instantáneo',
  desc: 'Pega tus datos y obtén media, mediana, moda, desviación estándar, cuartiles, tabla de frecuencias e histograma.',
  run: el => {
    const t = area('72 65 80 91 68 77 85 70 74 88 95 62 79 83 71 76 90 69 73 81', 4, 'Pega números separados por espacios, comas o saltos de línea');
    const res = resultado(), cv = B.lienzo(720, 300), tab = h('div');
    const calc = () => {
      const a = B.leerNumeros(t.value); if (a.length < 2) { res.className = 'resultado mal'; res.textContent = 'Escribe al menos dos números.'; rc(tab, ); return; }
      const m = S.media(a), s = S.de(a), me = S.mediana(a), mo = S.moda(a), q1 = S.cuantil(a, .25), q3 = S.cuantil(a, .75), mn = Math.min(...a), mx = Math.max(...a), cvv = s / m * 100;
      res.className = 'resultado bien';
      rc(res, h('div', { class: 'tarjetas' }, [['n', a.length], ['Media', B.num(m)], ['Mediana', B.num(me)], ['Moda', mo.length ? mo.map(x => B.num(x)).join(' · ') : 'no hay'], ['Desv. estándar', B.num(s)], ['Coef. variación', B.num(cvv, 1) + ' %'], ['Mín – Máx', B.num(mn) + ' – ' + B.num(mx)], ['Q1 – Q3', B.num(q1) + ' – ' + B.num(q3)]].map(([k, v]) => h('div', {}, h('small', {}, k), h('b', {}, v)))),
        h('p', {}, cvv < 20 ? 'Los datos son bastante homogéneos (CV < 20 %): la media representa bien al grupo.' : 'Los datos son heterogéneos (CV ≥ 20 %): informa también la mediana y el rango intercuartílico.'),
        h('p', { class: 'nota' }, Math.abs(m - me) > .1 * s ? (m > me ? 'La media supera a la mediana: la distribución se alarga hacia valores altos (asimetría positiva).' : 'La media es menor que la mediana: la distribución se alarga hacia valores bajos (asimetría negativa).') : 'Media y mediana están próximas: distribución aproximadamente simétrica.'));
      const k = Math.max(3, Math.round(1 + 3.322 * Math.log10(a.length))), w = (mx - mn) / k || 1, cls = Array.from({ length: k }, (_, i) => ({ a: mn + i * w, b: mn + (i + 1) * w, f: 0 }));
      a.forEach(v => cls[Math.min(k - 1, Math.floor((v - mn) / w))].f++);
      let acum = 0; rc(tab, tabla(['Clase', 'Frecuencia', '%', '% acumulado'], cls.map(c => { acum += c.f; return [B.num(c.a, 1) + ' – ' + B.num(c.b, 1), c.f, B.num(c.f / a.length * 100, 1), B.num(acum / a.length * 100, 1)]; })));
      const fm = Math.max(...cls.map(c => c.f)), g = B.ejes(cv, [mn, mx], [0, fm * 1.15], { tx: 'Valores', ty: 'Frecuencia' });
      cls.forEach(c => { g.x.fillStyle = 'rgba(63,116,179,.75)'; g.x.fillRect(g.X(c.a) + 1, g.Y(c.f), g.X(c.b) - g.X(c.a) - 2, g.Y(0) - g.Y(c.f)); });
      g.x.strokeStyle = '#c4473f'; g.x.setLineDash([6, 4]); g.x.beginPath(); g.x.moveTo(g.X(m), g.Y(0)); g.x.lineTo(g.X(m), g.Y(fm * 1.12)); g.x.stroke(); g.x.setLineDash([]);
      g.x.fillStyle = '#c4473f'; g.x.fillText('media', g.X(m) + 4, g.Y(fm * 1.08));
    };
    t.oninput = calc;
    el.append(fenix('Primero describe, después analiza. Pega aquí los valores de una variable cuantitativa (por ejemplo, la tensión arterial diastólica de tus pacientes).'), t, res, cv, tab); calc();
  } });

/* ---------- 3 · Estadísticas sanitarias ---------- */
A.push({ id: 'tasas', libro: 'sanitarias', icono: '🧮', tipo: 'Calculadora', titulo: 'Calculadora de indicadores de salud',
  desc: 'Tasas de mortalidad, natalidad, incidencia, prevalencia, letalidad y mortalidad infantil, con su interpretación.',
  run: el => {
    const IND = {
      tbm: { n: 'Tasa bruta de mortalidad', num: 'Defunciones en el año', den: 'Población media del año', base: 1000, txt: (v, b) => `Por cada ${b.toLocaleString('es')} habitantes murieron ${B.num(v)} personas en el año.` },
      tmi: { n: 'Tasa de mortalidad infantil', num: 'Defunciones de menores de 1 año', den: 'Nacidos vivos del año', base: 1000, txt: (v, b) => `Por cada ${b.toLocaleString('es')} nacidos vivos murieron ${B.num(v)} niños antes de cumplir un año.` },
      tbn: { n: 'Tasa bruta de natalidad', num: 'Nacidos vivos del año', den: 'Población media del año', base: 1000, txt: (v, b) => `Nacieron ${B.num(v)} niños por cada ${b.toLocaleString('es')} habitantes.` },
      inc: { n: 'Tasa de incidencia', num: 'Casos nuevos en el período', den: 'Población expuesta al riesgo', base: 100000, txt: (v, b) => `Aparecieron ${B.num(v)} casos nuevos por cada ${b.toLocaleString('es')} personas en riesgo.` },
      pre: { n: 'Prevalencia', num: 'Casos existentes (nuevos y antiguos)', den: 'Población total', base: 100, txt: (v, b) => `${B.num(v)} de cada ${b.toLocaleString('es')} personas tienen la enfermedad en ese momento.` },
      let: { n: 'Letalidad', num: 'Defunciones por la enfermedad', den: 'Enfermos de esa enfermedad', base: 100, txt: (v, b) => `De cada ${b.toLocaleString('es')} enfermos murieron ${B.num(v)}: mide la gravedad de la enfermedad.` },
      mmat: { n: 'Razón de mortalidad materna', num: 'Defunciones maternas', den: 'Nacidos vivos', base: 100000, txt: (v, b) => `${B.num(v)} muertes maternas por cada ${b.toLocaleString('es')} nacidos vivos.` }
    };
    const sel = h('select', {}, Object.entries(IND).map(([k, v]) => h('option', { value: k }, v.n))), num = numero(124), den = numero(15800), base = h('select', {}, [100, 1000, 10000, 100000].map(b => h('option', { value: b }, '× ' + b.toLocaleString('es'))));
    const lNum = h('span'), lDen = h('span'), res = resultado(), formula = h('p', { class: 'formula' });
    const calc = () => { const I = IND[sel.value], v = Number(num.value) / Number(den.value) * Number(base.value);
      lNum.textContent = I.num; lDen.textContent = I.den; rc(formula, h('span', { class: 'frac' }, h('span', {}, I.num), h('span', {}, I.den)), ' × ' + Number(base.value).toLocaleString('es'));
      if (!(Number(den.value) > 0)) { res.className = 'resultado mal'; res.textContent = 'El denominador debe ser mayor que cero.'; return; }
      res.className = 'resultado bien'; rc(res, h('p', { class: 'grande' }, B.num(v), h('small', {}, ' por ' + Number(base.value).toLocaleString('es'))), h('p', {}, I.txt(v, Number(base.value))),
        Number(num.value) > Number(den.value) ? h('p', { class: 'aviso mal' }, 'Atención: el numerador es mayor que el denominador. Revisa que el numerador esté contenido en el denominador.') : null); };
    sel.onchange = () => { base.value = IND[sel.value].base; calc(); };
    el.append(fenix('Una tasa responde siempre a la misma pregunta: ¿cuántas veces ocurrió algo en relación con quienes podían vivirlo? El numerador debe salir del denominador.'),
      campo('Indicador', sel), fila(h('label', { class: 'campo' }, lNum, num), h('label', { class: 'campo' }, lDen, den), campo('Base', base)), formula, res);
    [num, den].forEach(x => x.oninput = calc); base.onchange = calc; sel.onchange();
  } });

A.push({ id: 'piramide', libro: 'sanitarias', icono: '🏛️', tipo: 'Calculadora', titulo: 'Pirámide de población',
  desc: 'Escribe la población por grupos de edad y sexo: se dibuja la pirámide y se calculan los índices de dependencia y envejecimiento.',
  run: el => {
    const grupos = ['0-14', '15-29', '30-44', '45-59', '60-74', '75 y +'];
    const ejemplos = { joven: [[320, 310], [260, 255], [180, 185], [110, 115], [60, 70], [20, 30]], envejecida: [[150, 142], [170, 165], [190, 195], [205, 215], [160, 185], [80, 120]] };
    const tabIn = h('div', { class: 'tabla-in' }), cv = B.lienzo(720, 340), res = resultado();
    const ins = grupos.map((g, i) => [numero(ejemplos.envejecida[i][0], { min: 0 }), numero(ejemplos.envejecida[i][1], { min: 0 })]);
    tabIn.append(h('div', { class: 'cab' }, h('b', {}, 'Edad'), h('b', {}, 'Hombres'), h('b', {}, 'Mujeres')), ...grupos.map((g, i) => h('div', {}, h('span', {}, g), ins[i][0], ins[i][1])));
    const calc = () => {
      const v = ins.map(([a, b]) => [Number(a.value) || 0, Number(b.value) || 0]), tot = S.suma(v.map(x => x[0] + x[1])); if (!tot) return;
      const x = cv.getContext('2d'), W = cv._w, H = cv._h, cx = W / 2, mx = Math.max(...v.flat()) / tot * 100, esc = (W / 2 - 70) / (mx || 1), alto = (H - 50) / grupos.length;
      x.clearRect(0, 0, W, H); x.fillStyle = '#fffdf7'; x.fillRect(0, 0, W, H); x.font = '12px system-ui,sans-serif';
      v.forEach(([hm, mj], i) => { const y = H - 30 - (i + 1) * alto + 3, ph = hm / tot * 100, pm = mj / tot * 100;
        x.fillStyle = '#3f74b3'; x.fillRect(cx - 26 - ph * esc, y, ph * esc, alto - 6); x.fillStyle = '#c4708a'; x.fillRect(cx + 26, y, pm * esc, alto - 6);
        x.fillStyle = '#3a2a14'; x.textAlign = 'center'; x.fillText(grupos[i], cx, y + alto / 2); x.textAlign = 'right'; x.fillText(B.num(ph, 1) + ' %', cx - 30 - ph * esc, y + alto / 2); x.textAlign = 'left'; x.fillText(B.num(pm, 1) + ' %', cx + 30 + pm * esc, y + alto / 2); });
      x.textAlign = 'center'; x.fillStyle = '#3f74b3'; x.fillText('Hombres', cx - W / 4, H - 8); x.fillStyle = '#c4708a'; x.fillText('Mujeres', cx + W / 4, H - 8);
      const j = v[0][0] + v[0][1], ad = v.slice(1, 4).reduce((s, g) => s + g[0] + g[1], 0), vie = v.slice(4).reduce((s, g) => s + g[0] + g[1], 0), hom = S.suma(v.map(g => g[0])), muj = S.suma(v.map(g => g[1]));
      const env = vie / j * 100;
      res.className = 'resultado bien';
      rc(res, h('div', { class: 'tarjetas' }, [['Población total', tot.toLocaleString('es')], ['% de 60 años y más', B.num(vie / tot * 100, 1) + ' %'], ['Índice de dependencia', B.num((j + vie) / ad * 100, 1)], ['Índice de envejecimiento', B.num(env, 1)], ['Razón de masculinidad', B.num(hom / muj * 100, 1)]].map(([k, val]) => h('div', {}, h('small', {}, k), h('b', {}, val)))),
        h('p', {}, vie / tot >= .12 ? 'Población envejecida: 12 % o más tiene 60 años o más. Planifica servicios para enfermedades crónicas, cuidados y rehabilitación.' : j / tot > .30 ? 'Población joven: base ancha. Prioridades típicas: salud materno-infantil, vacunación y salud escolar.' : 'Población en transición: la base se estrecha y crecen las edades adultas.'),
        h('p', { class: 'nota' }, 'Dependencia = (0-14 + 60 y más) / (15-59) × 100 · Envejecimiento = (60 y más) / (0-14) × 100 · Masculinidad = hombres / mujeres × 100.'));
    };
    el.append(fenix('La pirámide es la fotografía de una población. Su forma anticipa qué servicios de salud se van a necesitar.'),
      h('div', { class: 'fila' }, h('button', { class: 'btn claro chico', type: 'button', onclick: () => { ins.forEach(([a, b], i) => { a.value = ejemplos.joven[i][0]; b.value = ejemplos.joven[i][1]; }); calc(); } }, 'Ejemplo: población joven'),
        h('button', { class: 'btn claro chico', type: 'button', onclick: () => { ins.forEach(([a, b], i) => { a.value = ejemplos.envejecida[i][0]; b.value = ejemplos.envejecida[i][1]; }); calc(); } }, 'Ejemplo: población envejecida')),
      h('div', { class: 'dos' }, tabIn, cv), res);
    tabIn.addEventListener('input', calc); calc();
  } });

/* ---------- 4 · Métodos paramétricos y no paramétricos ---------- */
A.push({ id: 'brujula', libro: 'parametricos', icono: '🧭', tipo: 'Guía', titulo: 'Brújula de pruebas estadísticas',
  desc: 'Responde de dos a cuatro preguntas y descubre qué prueba usar: paramétrica o no paramétrica.',
  run: el => {
    const arbol = {
      q: '¿Qué quieres hacer?', o: [
        ['Comparar grupos en una variable cuantitativa', { q: '¿Cuántos grupos comparas?', o: [
          ['Dos grupos', { q: '¿Son las mismas personas medidas dos veces (antes y después, pareados)?', o: [
            ['Sí, pareados', { q: '¿Las diferencias siguen una distribución normal (o n ≥ 30)?', o: [['Sí', 'r:t de Student para muestras pareadas'], ['No / no sé / escala ordinal', 'r:Prueba de rangos con signo de Wilcoxon']] }],
            ['No, grupos independientes', { q: '¿Los datos son normales en cada grupo (o n ≥ 30 por grupo)?', o: [['Sí', 'r:t de Student para muestras independientes (con prueba de Levene para varianzas)'], ['No / no sé / escala ordinal', 'r:U de Mann-Whitney']] }]] }],
          ['Tres o más grupos', { q: '¿Son las mismas personas medidas varias veces?', o: [
            ['Sí, medidas repetidas', { q: '¿Normalidad y esfericidad razonables?', o: [['Sí', 'r:ANOVA de medidas repetidas'], ['No / escala ordinal', 'r:Prueba de Friedman']] }],
            ['No, grupos independientes', { q: '¿Normalidad en cada grupo y varianzas homogéneas?', o: [['Sí', 'r:ANOVA de un factor (y comparaciones múltiples, p. ej., Tukey)'], ['No / escala ordinal', 'r:Prueba de Kruskal-Wallis']] }]] }]] }],
        ['Comparar proporciones (variable cualitativa)', { q: '¿Los grupos son independientes?', o: [
          ['Sí', { q: '¿Alguna frecuencia esperada es menor que 5?', o: [['No', 'r:Ji cuadrado de independencia (Pearson)'], ['Sí, en tabla 2 × 2', 'r:Prueba exacta de Fisher']] }],
          ['No, son pareados (antes y después)', 'r:Prueba de McNemar']] }],
        ['Relacionar dos variables cuantitativas', { q: '¿Ambas son normales y la relación es lineal?', o: [['Sí', 'r:Correlación de Pearson y regresión lineal simple (libro de Correlación y Regresión)'], ['No / ordinales / hay valores extremos', 'r:Correlación de Spearman']] }],
        ['Comparar con un valor de referencia', { q: '¿La variable es normal (o n ≥ 30)?', o: [['Sí', 'r:t de Student para una muestra'], ['No', 'r:Prueba de los signos o Wilcoxon para una muestra']] }]] };
    const camino = h('ol', { class: 'camino' }), caja = h('div');
    const ir = (nodo, pasos) => {
      rc(camino, ...pasos.map(p => h('li', {}, p)));
      if (typeof nodo === 'string') { const r = nodo.slice(2), np = /Wilcoxon|Mann|Kruskal|Friedman|Spearman|signos|Fisher|McNemar/.test(r);
        rc(caja, h('div', { class: 'resultado bien' }, h('p', { class: 'dim' }, np ? 'Prueba no paramétrica' : /Ji|Fisher|McNemar/.test(r) ? 'Prueba para frecuencias' : 'Prueba paramétrica'), h('p', { class: 'grande' }, r),
          h('p', { class: 'nota' }, 'Busca esta prueba en el buscador del libro para ver el procedimiento paso a paso y un ejemplo resuelto.')),
          h('button', { class: 'btn azul', type: 'button', onclick: () => ir(arbol, []) }, 'Empezar de nuevo')); B.campana(784); return; }
      rc(caja, h('div', { class: 'carta izq' }, nodo.q), h('div', { class: 'opciones col' }, nodo.o.map(([t, sig]) => h('button', { class: 'btn claro', type: 'button', onclick: () => { B.vibrar(); ir(sig, [...pasos, t]); } }, t))));
    };
    el.append(fenix('No memorices pruebas: hazte siempre las mismas preguntas. ¿Qué tipo de variable? ¿Cuántos grupos? ¿Independientes o pareados? ¿Se cumple la normalidad?'), camino, caja); ir(arbol, []);
  } });

A.push({ id: 'dosgrupos', libro: 'parametricos', icono: '⚖️', tipo: 'Calculadora', titulo: 'Compara dos grupos: t de Student y U de Mann-Whitney',
  desc: 'Pega los valores de dos grupos independientes y compara la prueba paramétrica con la no paramétrica.',
  run: el => {
    const g1 = area('5.2 6.1 5.8 7.0 6.4 5.9 6.6 7.2 6.0 5.5 6.8 6.3', 2), g2 = area('6.9 7.4 8.1 7.7 6.8 8.4 7.9 7.2 8.8 7.5 8.0 7.1', 2), res = resultado(), cv = B.lienzo(720, 220);
    const calc = () => {
      const a = B.leerNumeros(g1.value), b = B.leerNumeros(g2.value); if (a.length < 3 || b.length < 3) { res.className = 'resultado mal'; res.textContent = 'Cada grupo necesita al menos 3 valores.'; return; }
      const ma = S.media(a), mb = S.media(b), va = S.varianza(a), vb = S.varianza(b), se = Math.sqrt(va / a.length + vb / b.length), t = (ma - mb) / se;
      const gl = (va / a.length + vb / b.length) ** 2 / ((va / a.length) ** 2 / (a.length - 1) + (vb / b.length) ** 2 / (b.length - 1)), pt = S.tP2(t, gl);
      const todos = [...a, ...b], { r, ties } = S.rangos(todos), Ra = S.suma(r.slice(0, a.length)), n1 = a.length, n2 = b.length, N = n1 + n2;
      const U1 = Ra - n1 * (n1 + 1) / 2, U = Math.min(U1, n1 * n2 - U1), sU = Math.sqrt(n1 * n2 / 12 * ((N + 1) - ties / (N * (N - 1)))), z = (U - n1 * n2 / 2 + .5) / sU, pu = Math.min(1, 2 * S.normCDF(z));
      const fp = p => p < .001 ? '< 0,001' : B.num(p, 3), sig = p => p < .05 ? h('b', { class: 'si' }, 'diferencia significativa (p < 0,05)') : h('b', { class: 'no' }, 'sin diferencia significativa (p ≥ 0,05)');
      res.className = 'resultado bien';
      rc(res, tabla(['', 'Grupo 1', 'Grupo 2'], [['n', n1, n2], ['Media ± DE', B.num(ma) + ' ± ' + B.num(Math.sqrt(va)), B.num(mb) + ' ± ' + B.num(Math.sqrt(vb))], ['Mediana', B.num(S.mediana(a)), B.num(S.mediana(b))]]),
        h('div', { class: 'dos' }, h('div', { class: 'tarjeta' }, h('p', { class: 'dim' }, 'Paramétrica'), h('h4', {}, 't de Student (Welch)'), h('p', {}, `t = ${B.num(t, 3)} · gl = ${B.num(gl, 1)} · p = ${fp(pt)}`), sig(pt)),
          h('div', { class: 'tarjeta' }, h('p', { class: 'dim' }, 'No paramétrica'), h('h4', {}, 'U de Mann-Whitney'), h('p', {}, `U = ${B.num(U, 1)} · z = ${B.num(z, 3)} · p = ${fp(pu)}`), sig(pu))),
        h('p', { class: 'nota' }, 'Si los datos son normales, ambas pruebas suelen coincidir y la t tiene más potencia. Con muestras pequeñas, datos asimétricos o valores extremos, confía en Mann-Whitney. El valor p de U usa la aproximación normal con corrección por empates y continuidad.'));
      const rg = B.rango(todos), g = B.ejes(cv, rg, [0, 3], { tx: 'Valores' });
      [[a, 2, '#3f74b3', 'Grupo 1'], [b, 1, '#c4473f', 'Grupo 2']].forEach(([d, y, c, n]) => { g.x.fillStyle = c; d.forEach((v, i) => { g.x.beginPath(); g.x.arc(g.X(v), g.Y(y) + ((i % 5) - 2) * 4, 5, 0, 7); g.x.globalAlpha = .7; g.x.fill(); });
        g.x.globalAlpha = 1; g.x.fillRect(g.X(S.media(d)) - 1.5, g.Y(y + .45), 3, g.Y(y - .45) - g.Y(y + .45)); g.x.textAlign = 'left'; g.x.fillText(n, g.X(rg[0]) + 6, g.Y(y + .55)); });
    };
    g1.oninput = g2.oninput = calc;
    el.append(fenix('Ejemplo: colesterol (mmol/L) en dos grupos de pacientes. Cambia los números y observa cuándo las dos pruebas dejan de coincidir.'), fila(campo('Grupo 1', g1), campo('Grupo 2', g2)), cv, res); calc();
  } });

/* ---------- 5 · Correlación y regresión lineal simple ---------- */
A.push({ id: 'adivinar', libro: 'regresion', icono: '🎲', tipo: 'Juego', titulo: 'Adivina la correlación',
  desc: 'Mira la nube de puntos y estima el coeficiente r de Pearson. Entrena el ojo antes de calcular.',
  run: el => {
    const cv = B.lienzo(560, 360), sl = h('input', { type: 'range', min: -1, max: 1, step: .05, value: 0 }), val = h('b', {}, '0'), fb = resultado(), marc = h('p', { class: 'marcador' });
    let r0 = 0, pts = [], ronda = 0, puntos = 0;
    const nueva = () => { ronda++; const rr = (Math.random() * 2 - 1) * .98, n = 40; const x = Array.from({ length: n }, () => S.normInv(Math.random() * .98 + .01)), e = Array.from({ length: n }, () => S.normInv(Math.random() * .98 + .01));
      const y = x.map((v, i) => rr * v + Math.sqrt(1 - rr * rr) * e[i]); pts = x.map((v, i) => [50 + v * 10, 100 + y[i] * 15]); r0 = S.pearson(pts.map(p => p[0]), pts.map(p => p[1])).r;
      const g = B.ejes(cv, B.rango(pts.map(p => p[0])), B.rango(pts.map(p => p[1])), { tx: 'Variable X', ty: 'Variable Y' }); g.x.fillStyle = 'rgba(123,90,166,.75)'; pts.forEach(([a, b]) => { g.x.beginPath(); g.x.arc(g.X(a), g.Y(b), 4.5, 0, 7); g.x.fill(); });
      fb.textContent = ''; fb.className = 'resultado'; boton.textContent = 'Comprobar'; boton.onclick = comprobar; marc.textContent = `Ronda ${ronda} · Puntos: ${puntos}`; };
    const comprobar = () => { const e = Math.abs(Number(sl.value) - r0), p = e < .1 ? 3 : e < .2 ? 2 : e < .35 ? 1 : 0; puntos += p; B.vibrar();
      fb.className = 'resultado ' + (p ? 'bien' : 'mal'); rc(fb, h('b', {}, `r real = ${B.num(r0, 2)} · tu estimación = ${B.num(Number(sl.value), 2)} · +${p} puntos. `),
        Math.abs(r0) >= .7 ? 'Correlación fuerte.' : Math.abs(r0) >= .4 ? 'Correlación moderada.' : Math.abs(r0) >= .2 ? 'Correlación débil.' : 'Prácticamente sin correlación lineal.', ' ', r0 > 0 ? 'Directa: cuando X aumenta, Y tiende a aumentar.' : 'Inversa: cuando X aumenta, Y tiende a disminuir.');
      if (p === 3) B.campana(880); marc.textContent = `Ronda ${ronda} · Puntos: ${puntos}`; boton.textContent = 'Otra nube'; boton.onclick = nueva; };
    const boton = h('button', { class: 'btn azul', type: 'button' }, 'Comprobar');
    sl.oninput = () => val.textContent = B.num(Number(sl.value), 2);
    el.append(fenix('Fíjate en dos cosas: la dirección (sube o baja) y qué tan apretados están los puntos alrededor de una recta imaginaria.'), marc, cv,
      h('label', { class: 'campo' }, h('span', {}, 'Tu estimación de r: ', val), sl), boton, fb); nueva();
  } });

A.push({ id: 'recta', libro: 'regresion', icono: '📈', tipo: 'Calculadora', titulo: 'Ajusta la recta de regresión',
  desc: 'Pega pares de datos X–Y, intenta trazar la mejor recta con los controles y compárala con la de mínimos cuadrados.',
  run: el => {
    const t = area('18 108\n22 112\n25 115\n30 118\n35 121\n40 128\n45 130\n50 136\n55 139\n60 145\n65 148\n70 152', 5, 'Una pareja X Y por línea');
    const cv = B.lienzo(720, 380), a = h('input', { type: 'range', step: 'any' }), b = h('input', { type: 'range', step: 'any' }), res = resultado(), pred = numero(48), predR = h('b');
    let X = [], Y = [], R = null;
    const leer = () => { X = []; Y = []; t.value.split('\n').forEach(l => { const v = B.leerNumeros(l); if (v.length >= 2) { X.push(v[0]); Y.push(v[1]); } });
      if (X.length < 3) { res.className = 'resultado mal'; res.textContent = 'Necesitas al menos 3 parejas de datos.'; R = null; return; }
      R = S.pearson(X, Y); const sb = Math.abs(R.b) * 3 + 1; b.min = R.b - sb; b.max = R.b + sb; b.value = 0; const ry = B.rango(Y); a.min = ry[0] - (ry[1] - ry[0]) * 2; a.max = ry[1] + (ry[1] - ry[0]); a.value = S.media(Y); dibujar(); };
    const ssr = (aa, bb) => S.suma(X.map((x, i) => (Y[i] - (aa + bb * x)) ** 2));
    const dibujar = () => { if (!R) return;
      const xr = B.rango(X), yr = B.rango(Y, .2), g = B.ejes(cv, xr, yr, { tx: 'X', ty: 'Y' }), ua = Number(a.value) - Number(b.value) * S.media(X), ub = Number(b.value);
      g.x.save(); g.x.beginPath(); g.x.rect(g.m.l, g.m.t, g.W - g.m.l - g.m.r, g.H - g.m.t - g.m.b); g.x.clip();
      X.forEach((x, i) => { g.x.strokeStyle = 'rgba(196,71,63,.35)'; g.x.beginPath(); g.x.moveTo(g.X(x), g.Y(Y[i])); g.x.lineTo(g.X(x), g.Y(ua + ub * x)); g.x.stroke(); });
      g.x.lineWidth = 2.5; g.x.strokeStyle = '#cf9e4a'; g.x.beginPath(); g.x.moveTo(g.X(xr[0]), g.Y(ua + ub * xr[0])); g.x.lineTo(g.X(xr[1]), g.Y(ua + ub * xr[1])); g.x.stroke();
      if (mostrar.checked) { g.x.setLineDash([7, 5]); g.x.strokeStyle = '#09275d'; g.x.beginPath(); g.x.moveTo(g.X(xr[0]), g.Y(R.a + R.b * xr[0])); g.x.lineTo(g.X(xr[1]), g.Y(R.a + R.b * xr[1])); g.x.stroke(); g.x.setLineDash([]); }
      g.x.restore(); g.x.fillStyle = '#3f74b3'; X.forEach((x, i) => { g.x.beginPath(); g.x.arc(g.X(x), g.Y(Y[i]), 5, 0, 7); g.x.fill(); });
      const tuya = ssr(ua, ub), opt = ssr(R.a, R.b), cal = Math.max(0, Math.min(100, opt / tuya * 100)), n = X.length, tt = R.r * Math.sqrt((n - 2) / (1 - R.r2)), p = S.tP2(tt, n - 2);
      res.className = 'resultado ' + (cal > 97 ? 'bien' : '');
      rc(res, h('p', {}, h('b', {}, `Tu recta: Ŷ = ${B.num(ua)} ${ub < 0 ? '−' : '+'} ${B.num(Math.abs(ub), 3)}·X`), ` · suma de cuadrados de los residuos = ${B.num(tuya, 1)} · ajuste: `, h('b', {}, B.num(cal, 0) + ' %'), cal > 97 ? ' ¡Excelente!' : ' (mueve los controles para acercarte al 100 %)'),
        mostrar.checked ? h('div', {}, h('p', {}, h('b', {}, `Mínimos cuadrados: Ŷ = ${B.num(R.a)} ${R.b < 0 ? '−' : '+'} ${B.num(Math.abs(R.b), 3)}·X`)),
          h('div', { class: 'tarjetas' }, [['r de Pearson', B.num(R.r, 3)], ['R² (determinación)', B.num(R.r2 * 100, 1) + ' %'], ['Pendiente b', B.num(R.b, 3)], ['p (H₀: β = 0)', p < .001 ? '< 0,001' : B.num(p, 3)]].map(([k, v]) => h('div', {}, h('small', {}, k), h('b', {}, v)))),
          h('p', {}, `Por cada unidad que aumenta X, Y cambia en promedio ${B.num(R.b, 3)} unidades. X explica el ${B.num(R.r2 * 100, 1)} % de la variación de Y.`),
          h('p', {}, 'Predicción: si X = ', pred, ' → Ŷ = ', predR), h('p', { class: 'nota' }, 'Evita predecir fuera del intervalo de X observado (extrapolación).')) : null);
      predR.textContent = B.num(R.a + R.b * Number(pred.value)); };
    const mostrar = h('input', { type: 'checkbox' }); pred.oninput = dibujar;
    t.oninput = leer; a.oninput = b.oninput = dibujar; mostrar.onchange = dibujar;
    el.append(fenix('Ejemplo: edad (X) y presión arterial sistólica (Y). La mejor recta es la que hace más pequeños los cuadrados de las líneas rojas (los residuos).'), t, cv,
      fila(campo('Altura de la recta (en la media de X)', a), campo('Inclinación (pendiente)', b)), h('label', { class: 'check' }, mostrar, ' Mostrar la recta de mínimos cuadrados y los resultados'), res); leer();
  } });

/* ---------- 6 · Series temporales ---------- */
A.push({ id: 'componente', libro: 'series', icono: '🌊', tipo: 'Juego', titulo: '¿Qué componente domina?',
  desc: 'Observa la serie y decide qué componente domina: tendencia, estacionalidad, ciclo o variación irregular.',
  run: el => {
    const cv = B.lienzo(720, 280), opciones = h('div', { class: 'opciones' }), fb = resultado(), marc = h('p', { class: 'marcador' });
    const C = { 'Tendencia': 'Movimiento sostenido de largo plazo, hacia arriba o hacia abajo.', 'Estacionalidad': 'Patrón que se repite cada año en los mismos meses (p. ej., más casos de dengue en la temporada de lluvias).', 'Ciclo': 'Oscilaciones de varios años, más largas e irregulares que la estacionalidad.', 'Variación irregular': 'Movimientos aleatorios sin patrón, que quedan tras quitar los demás componentes.' };
    let ok = 0, n = 0, actual;
    const nueva = () => { const tipos = Object.keys(C); actual = tipos[Math.floor(Math.random() * 4)]; const N = 72, y = [];
      for (let t = 0; t < N; t++) { const ruido = (Math.random() - .5) * (actual === 'Variación irregular' ? 30 : 6);
        y.push(50 + (actual === 'Tendencia' ? t * .6 : 0) + (actual === 'Estacionalidad' ? 14 * Math.sin(2 * Math.PI * t / 12) : 0) + (actual === 'Ciclo' ? 16 * Math.sin(2 * Math.PI * t / 40 + 1) : 0) + ruido); }
      const g = B.ejes(cv, [0, N - 1], B.rango(y), { tx: 'Meses', ty: 'Casos' }); g.x.strokeStyle = '#09275d'; g.x.lineWidth = 2; g.x.beginPath(); y.forEach((v, t) => t ? g.x.lineTo(g.X(t), g.Y(v)) : g.x.moveTo(g.X(t), g.Y(v))); g.x.stroke();
      rc(opciones, ...tipos.map(c => h('button', { class: 'btn claro', type: 'button', onclick: () => { n++; const bien = c === actual; if (bien) { ok++; B.campana(); }
        fb.className = 'resultado ' + (bien ? 'bien' : 'mal'); rc(fb, h('b', {}, bien ? '✓ ' + actual + '. ' : '✗ Domina: ' + actual + '. '), C[actual]); marc.textContent = `Aciertos: ${ok} de ${n}`;
        rc(opciones, h('button', { class: 'btn azul', type: 'button', onclick: nueva }, 'Otra serie')); } }, c))); fb.textContent = ''; fb.className = 'resultado'; };
    el.append(fenix('Antes de elegir un método de pronóstico, mira el gráfico de la serie. Lo que ves decide el modelo.'), marc, cv, opciones, fb); nueva();
  } });

A.push({ id: 'pronostico', libro: 'series', icono: '🔮', tipo: 'Calculadora', titulo: 'Sala de pronóstico: medias móviles y alisamiento exponencial',
  desc: 'Pega una serie, mueve la constante α y compara el error de pronóstico de cada método.',
  run: el => {
    const t = area('42 38 45 51 63 72 80 77 66 55 48 44 46 41 49 56 68 79 88 83 70 60 52 47', 3, 'Valores en orden cronológico');
    const al = h('input', { type: 'range', min: .05, max: .95, step: .05, value: .3 }), alv = h('b', {}, '0,3'), k = h('select', {}, [3, 4, 5, 6, 12].map(v => h('option', { value: v, selected: v === 3 }, v + ' períodos')));
    const cv = B.lienzo(720, 320), res = resultado();
    const calc = () => { const y = B.leerNumeros(t.value), a = Number(al.value), m = Number(k.value); alv.textContent = B.num(a, 2);
      if (y.length < m + 2) { res.className = 'resultado mal'; res.textContent = 'Escribe más valores que el número de períodos de la media móvil.'; return; }
      const mm = y.map((_, i) => i >= m ? S.media(y.slice(i - m, i)) : null), ae = [y[0]]; for (let i = 1; i <= y.length; i++) ae.push(a * y[i - 1] + (1 - a) * ae[i - 1]);
      const err = f => { const e = []; y.forEach((v, i) => { if (f[i] != null && i > 0) e.push(v - f[i]); }); return { emc: S.media(e.map(x => x * x)), eam: S.media(e.map(Math.abs)), eapm: S.media(e.map((x, i) => Math.abs(x) / Math.abs(y[y.length - e.length + i]) * 100)) }; };
      const eM = err(mm), eA = err(ae), sigMM = S.media(y.slice(-m)), sigAE = ae[y.length];
      const g = B.ejes(cv, [0, y.length], B.rango([...y, sigMM, sigAE]), { tx: 'Período', ty: 'Valor' });
      const linea = (arr, c, dash) => { g.x.strokeStyle = c; g.x.lineWidth = 2; g.x.setLineDash(dash || []); g.x.beginPath(); let ini = false; arr.forEach((v, i) => { if (v == null) return; ini ? g.x.lineTo(g.X(i), g.Y(v)) : (g.x.moveTo(g.X(i), g.Y(v)), ini = true); }); g.x.stroke(); g.x.setLineDash([]); };
      linea(y, '#09275d'); linea([...mm, sigMM], '#5e7f37', [6, 4]); linea(ae, '#c4473f', [2, 3]);
      [[sigMM, '#5e7f37'], [sigAE, '#c4473f']].forEach(([v, c]) => { g.x.fillStyle = c; g.x.beginPath(); g.x.arc(g.X(y.length), g.Y(v), 6, 0, 7); g.x.fill(); });
      const mejor = eA.emc < eM.emc ? 'alisamiento exponencial' : 'media móvil';
      res.className = 'resultado bien';
      rc(res, h('p', { class: 'leyenda' }, h('i', { style: 'background:#09275d' }), 'Serie observada ', h('i', { style: 'background:#5e7f37' }), 'Media móvil ', h('i', { style: 'background:#c4473f' }), 'Alisamiento exponencial'),
        tabla(['Método', 'Pronóstico del próximo período', 'Error medio absoluto', 'Error cuadrático medio', 'Error % absoluto medio'],
          [['Media móvil de ' + m, h('b', {}, B.num(sigMM)), B.num(eM.eam), B.num(eM.emc), B.num(eM.eapm, 1) + ' %'], ['Alisamiento exponencial (α = ' + B.num(a, 2) + ')', h('b', {}, B.num(sigAE)), B.num(eA.eam), B.num(eA.emc), B.num(eA.eapm, 1) + ' %']]),
        h('p', {}, 'Con estos datos se equivoca menos el ', h('b', {}, mejor), '. Un α alto sigue de cerca los últimos valores; un α bajo suaviza más.'),
        h('p', { class: 'nota' }, 'Estos métodos no captan la estacionalidad. Si la serie se repite cada 12 meses, el libro explica la descomposición estacional y los modelos SARIMA.'));
    };
    t.oninput = al.oninput = calc; k.onchange = calc;
    el.append(fenix('Pronosticar es aprender del pasado reciente. Ejemplo: atenciones mensuales por enfermedad diarreica aguda en un área de salud.'), t,
      fila(h('label', { class: 'campo' }, h('span', {}, 'Constante de alisamiento α = ', alv), al), campo('Media móvil de', k)), cv, res); calc();
  } });

/* ---------- 7 · Construcción y validación de instrumentos ---------- */
A.push({ id: 'items', libro: 'instrumentos', icono: '🩺', tipo: 'Juego', titulo: 'Clínica de ítems',
  desc: 'Diagnostica cada ítem de un cuestionario: ¿está bien redactado o tiene un defecto?',
  run: el => juegoClasificar(el, { intro: 'Un ítem mal redactado mide mal aunque el análisis sea perfecto. Diagnostica cada uno.',
    categorias: ['Bien redactado', 'Pregunta doble', 'Induce la respuesta', 'Ambiguo o vago', 'Doble negación'],
    tarjetas: [
      { t: '«¿Fuma usted y consume bebidas alcohólicas?»', c: 'Pregunta doble', p: 'Pregunta dos cosas a la vez: sepáralas en dos ítems.' },
      { t: '«¿No está usted de acuerdo en que el ejercicio es beneficioso?»', c: 'Induce la respuesta', p: 'Sugiere la respuesta «correcta».' },
      { t: '«¿Hace ejercicio con frecuencia?»', c: 'Ambiguo o vago', p: '«Frecuencia» significa cosas distintas para cada persona: especifica «días por semana».' },
      { t: '«En los últimos 7 días, ¿cuántos días caminó al menos 30 minutos seguidos?»', c: 'Bien redactado', p: 'Período, conducta y criterio concretos.' },
      { t: '«No es cierto que nunca olvido tomar mis medicamentos.»', c: 'Doble negación', p: 'Dos negaciones confunden: «A veces olvido tomar mis medicamentos».' },
      { t: '«¿Está satisfecho con la atención y con la limpieza del consultorio?»', c: 'Pregunta doble', p: 'Atención y limpieza son dos dimensiones distintas.' },
      { t: '«La mayoría de los médicos recomiendan la vacuna. ¿Se vacunará usted?»', c: 'Induce la respuesta', p: 'La introducción presiona hacia el «sí».' },
      { t: '«¿Cuántas horas duerme, en promedio, una noche entre semana?»', c: 'Bien redactado', p: 'Claro, concreto y con referencia temporal.' },
      { t: '«¿Usa el celular demasiado?»', c: 'Ambiguo o vago', p: '«Demasiado» es un juicio, no una medida.' },
      { t: '«Me siento nervioso si no tengo el celular cerca.» (Nunca · A veces · Casi siempre · Siempre)', c: 'Bien redactado', p: 'Una idea, lenguaje sencillo y escala ordinal clara.' }
    ], cierre: 'Una idea por ítem, lenguaje del encuestado, tiempo de referencia y sin sugerir respuestas.' }) });

A.push({ id: 'alfa', libro: 'instrumentos', icono: 'α', tipo: 'Calculadora', titulo: 'Alfa de Cronbach y análisis de ítems',
  desc: 'Pega las respuestas (una persona por fila, un ítem por columna) y obtén la confiabilidad por consistencia interna.',
  run: el => {
    const ej = '4 4 3 4 2\n3 3 3 2 3\n5 4 5 5 2\n2 2 1 2 4\n4 5 4 4 3\n3 3 2 3 2\n5 5 5 4 1\n2 1 2 2 3\n4 4 4 5 2\n3 2 3 3 4';
    const t = area(ej, 7, 'Una persona por fila; un ítem por columna'), res = resultado();
    const calc = () => { const filas = t.value.trim().split('\n').map(l => B.leerNumeros(l)).filter(f => f.length);
      const k = filas[0]?.length; if (!k || k < 2 || filas.length < 3 || filas.some(f => f.length !== k)) { res.className = 'resultado mal'; res.textContent = 'Todas las filas deben tener el mismo número de ítems (al menos 2 ítems y 3 personas).'; return; }
      const r = S.cronbach(filas), nivel = r.alfa >= .9 ? 'excelente' : r.alfa >= .8 ? 'buena' : r.alfa >= .7 ? 'aceptable' : r.alfa >= .6 ? 'cuestionable' : 'insuficiente';
      res.className = 'resultado ' + (r.alfa >= .7 ? 'bien' : 'mal');
      rc(res, h('p', { class: 'grande' }, 'α = ' + B.num(r.alfa, 3)), h('p', {}, `Consistencia interna ${nivel} · ${r.k} ítems · ${r.n} personas.`),
        tabla(['Ítem', 'Correlación ítem-total corregida', 'α si se elimina el ítem', 'Sugerencia'], r.rit.map((c, j) => [j + 1, B.num(c, 3), B.num(r.sinItem[j], 3),
          c < .3 || r.sinItem[j] > r.alfa + .02 ? h('b', { class: 'no' }, 'Revisar: ' + (c < 0 ? '¿ítem invertido?' : 'aporta poco')) : '✓'])),
        h('p', { class: 'nota' }, 'Valores orientativos: ≥ 0,70 aceptable para investigación; ≥ 0,90 para decisiones clínicas individuales. Un α muy alto (> 0,95) puede indicar ítems redundantes. La confiabilidad no garantiza la validez.'));
    };
    t.oninput = calc;
    el.append(fenix('En el ejemplo, el ítem 5 está redactado en sentido inverso. Fíjate en su correlación negativa: hay que invertir sus puntajes antes de calcular. Prueba a cambiarlo.'), t,
      h('button', { class: 'btn claro chico', type: 'button', onclick: () => { t.value = t.value.split('\n').map(l => { const v = B.leerNumeros(l); if (v.length) v[v.length - 1] = 6 - v[v.length - 1]; return v.join(' '); }).join('\n'); calc(); } }, 'Invertir el último ítem (escala 1-5)'), res); calc();
  } });

A.push({ id: 'validez', libro: 'instrumentos', icono: '🎯', tipo: 'Juego', titulo: 'Confiabilidad o validez',
  desc: 'Cada situación describe un procedimiento de validación. ¿Qué propiedad del instrumento se está evaluando?',
  run: el => juegoClasificar(el, { intro: 'Confiable es medir siempre igual; válido es medir lo que se quiere medir. Un reloj adelantado 10 minutos es confiable, pero no válido.',
    categorias: ['Confiabilidad', 'Validez de contenido', 'Validez de criterio', 'Validez de constructo'],
    tarjetas: [
      { t: 'Se aplica el mismo test a los mismos pacientes con dos semanas de diferencia y se correlacionan los puntajes.', c: 'Confiabilidad', p: 'Técnica de la repetición del test (estabilidad).' },
      { t: 'Siete expertos juzgan si los ítems cubren todas las facetas del estrés académico.', c: 'Validez de contenido', p: 'Juicio de expertos sobre la representatividad de los ítems.' },
      { t: 'Los puntajes de una nueva escala de depresión se comparan con el diagnóstico del psiquiatra.', c: 'Validez de criterio', p: 'Se contrasta con un criterio externo de referencia (regla de oro).' },
      { t: 'Un análisis factorial muestra que los ítems se agrupan en las tres dimensiones teóricas previstas.', c: 'Validez de constructo', p: 'Comprueba la estructura teórica del concepto.' },
      { t: 'Se calcula el alfa de Cronbach de los 20 ítems de un cuestionario.', c: 'Confiabilidad', p: 'Consistencia interna.' },
      { t: 'Dos observadores aplican la misma guía al mismo paciente y se calcula el índice kappa.', c: 'Confiabilidad', p: 'Concordancia entre observadores.' },
      { t: 'La escala de calidad de vida puntúa más bajo en pacientes hospitalizados que en ambulatorios, como predice la teoría.', c: 'Validez de constructo', p: 'Comparación de grupos conocidos (validez discriminante).' },
      { t: 'La escala predice qué estudiantes abandonarán la carrera al año siguiente.', c: 'Validez de criterio', p: 'Validez predictiva: el criterio se observa en el futuro.' }
    ], cierre: 'Primero la confiabilidad; después, la validez. Sin confiabilidad no puede haber validez.' }) });

/* ---------- 8 · Diagnosticar, ensayar, sobrevivir ---------- */
A.push({ id: 'diagnostica', libro: 'diagnosticar', icono: '🩺', tipo: 'Calculadora', titulo: 'Calculadora de pruebas diagnósticas',
  desc: 'Escribe la tabla 2 × 2 de tu prueba frente a la regla de oro y obtén sensibilidad, especificidad, valores predictivos y razones de verosimilitud. Mueve la prevalencia y mira cómo cambian los valores predictivos.',
  run: el => {
    const a = numero(90, { min: 0 }), b = numero(30, { min: 0 }), c = numero(10, { min: 0 }), d = numero(270, { min: 0 });
    const prev = h('input', { type: 'range', min: 1, max: 60, step: 1, value: 25, 'aria-label': 'Prevalencia' }), etqP = h('b'), res = resultado(), res2 = resultado();
    const pc = x => isFinite(x) ? B.num(x * 100, 1) + ' %' : '—';
    const calc = () => {
      const [A1, B1, C1, D1] = [a, b, c, d].map(x => Math.max(0, +x.value || 0)), n = A1 + B1 + C1 + D1;
      if (!n || !(A1 + C1) || !(B1 + D1)) { res.className = 'resultado mal'; res.textContent = 'Necesitas enfermos (VP + FN) y sanos (FP + VN) para calcular.'; rc(res2); return; }
      const se = A1 / (A1 + C1), es = D1 / (B1 + D1), vpp = A1 / (A1 + B1), vpn = D1 / (C1 + D1), p0 = (A1 + C1) / n;
      const rvp = se / (1 - es), rvn = (1 - se) / es, ex = (A1 + D1) / n, you = se + es - 1;
      res.className = 'resultado bien';
      rc(res, tabla(['Indicador', 'Valor', 'Qué significa'], [
        ['Sensibilidad', pc(se), 'De cada 100 enfermos, cuántos detecta la prueba (VP / enfermos).'],
        ['Especificidad', pc(es), 'De cada 100 sanos, cuántos salen negativos (VN / sanos).'],
        ['Valor predictivo positivo', pc(vpp), 'Si la prueba sale positiva, probabilidad de estar enfermo.'],
        ['Valor predictivo negativo', pc(vpn), 'Si sale negativa, probabilidad de estar sano.'],
        ['Razón de verosimilitud +', isFinite(rvp) ? B.num(rvp, 2) : '∞', rvp >= 10 ? 'Muy útil para confirmar (≥ 10).' : rvp >= 5 ? 'Útil para confirmar.' : 'Poco útil para confirmar.'],
        ['Razón de verosimilitud −', B.num(rvn, 2), rvn <= .1 ? 'Muy útil para descartar (≤ 0,1).' : rvn <= .2 ? 'Útil para descartar.' : 'Poco útil para descartar.'],
        ['Exactitud global', pc(ex), 'Proporción de resultados correctos. Depende de la prevalencia: úsala con cuidado.'],
        ['Índice de Youden', B.num(you, 3), 'Sensibilidad + especificidad − 1 (de 0 a 1).'],
        ['Prevalencia en tu tabla', pc(p0), 'Los valores predictivos de arriba valen solo para esta prevalencia.']]));
      const P = +prev.value / 100; etqP.textContent = prev.value + ' %';
      const vppP = se * P / (se * P + (1 - es) * (1 - P)), vpnP = es * (1 - P) / (es * (1 - P) + (1 - se) * P);
      res2.className = 'resultado'; rc(res2, h('p', {}, 'Con una prevalencia de ', h('b', {}, prev.value + ' %'), ', la misma prueba tendría ', h('b', {}, 'VPP = ' + pc(vppP)), ' y ', h('b', {}, 'VPN = ' + pc(vpnP)), '.'),
        h('p', { class: 'nota' }, 'La sensibilidad y la especificidad no cambian con la prevalencia; los valores predictivos sí. Por eso una buena prueba usada en población de baja prevalencia da muchos falsos positivos (teorema de Bayes).'));
    };
    [a, b, c, d].forEach(x => x.oninput = calc); prev.oninput = calc;
    el.append(fenix('La regla de oro dice quién está enfermo de verdad. Compara contra ella: verdaderos positivos (VP), falsos positivos (FP), falsos negativos (FN) y verdaderos negativos (VN).'),
      h('table', { class: 'tabla' }, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Enfermos (regla de oro +)'), h('th', {}, 'Sanos (regla de oro −)'))),
        h('tbody', {}, h('tr', {}, h('th', {}, 'Prueba +'), h('td', {}, campo('VP', a)), h('td', {}, campo('FP', b))), h('tr', {}, h('th', {}, 'Prueba −'), h('td', {}, campo('FN', c)), h('td', {}, campo('VN', d))))),
      res, h('p', { style: 'margin-top:14px' }, 'Prevalencia en otra población: ', etqP), prev, res2);
    calc();
  } });

A.push({ id: 'fases', libro: 'diagnosticar', icono: '💊', tipo: 'Juego', titulo: '¿En qué fase está el ensayo?',
  desc: 'Cada tarjeta describe un estudio con un medicamento nuevo. Ubícalo en su fase del desarrollo clínico.',
  run: el => juegoClasificar(el, { intro: 'Fase I: ¿es seguro y cómo se comporta en el cuerpo? Fase II: ¿tiene efecto y a qué dosis? Fase III: ¿es mejor que lo que ya existe? Fase IV: ¿qué pasa cuando lo usa toda la población?',
    categorias: ['Fase I', 'Fase II', 'Fase III', 'Fase IV'],
    tarjetas: [
      { t: '24 voluntarios sanos reciben dosis crecientes para estudiar la tolerancia y la farmacocinética.', c: 'Fase I', p: 'Primeros estudios en humanos: seguridad, tolerancia y farmacocinética, casi siempre en pocos voluntarios.' },
      { t: '120 pacientes con hipertensión prueban tres dosis distintas para encontrar la más eficaz y segura.', c: 'Fase II', p: 'Exploración de la eficacia y búsqueda de la dosis en un grupo pequeño de pacientes.' },
      { t: '3 000 pacientes de 40 hospitales se asignan al azar al fármaco nuevo o al tratamiento estándar.', c: 'Fase III', p: 'Ensayo confirmatorio, grande, comparativo y aleatorizado: base para el registro del medicamento.' },
      { t: 'Después de su comercialización, se vigilan las reacciones adversas raras en millones de usuarios.', c: 'Fase IV', p: 'Farmacovigilancia y estudios poscomercialización en condiciones reales.' },
      { t: 'Se determina la dosis máxima tolerada de un citostático en pacientes con cáncer avanzado.', c: 'Fase I', p: 'En oncología la fase I suele hacerse en pacientes, pero su objetivo sigue siendo la seguridad y la dosis.' },
      { t: 'Un estudio piloto de 60 pacientes busca señales de eficacia antes de invertir en un ensayo grande.', c: 'Fase II', p: 'Fase exploratoria: decide si vale la pena pasar a la fase III.' },
      { t: 'Un ensayo multicéntrico de no inferioridad compara una vacuna nueva con la vacuna en uso.', c: 'Fase III', p: 'Comparación confirmatoria con el estándar, aquí con diseño de no inferioridad.' },
      { t: 'Se estudia el efecto del medicamento ya aprobado en adultos mayores con varias enfermedades.', c: 'Fase IV', p: 'Uso en poblaciones y condiciones que no estaban en los ensayos previos.' }
    ], cierre: 'Cada fase responde una pregunta distinta y prepara la siguiente.' }) });

A.push({ id: 'ciego', libro: 'diagnosticar', icono: '🙈', tipo: 'Juego', titulo: '¿Quién no sabe qué?',
  desc: 'El enmascaramiento evita sesgos. Lee quién conoce el tratamiento asignado y elige el tipo de ensayo.',
  run: el => juegoClasificar(el, { intro: 'Abierto: todos saben. Simple ciego: el participante no sabe. Doble ciego: ni el participante ni quien lo atiende y evalúa. Triple ciego: además, quien analiza los datos.',
    categorias: ['Abierto', 'Simple ciego', 'Doble ciego', 'Triple ciego'],
    tarjetas: [
      { t: 'Se compara una cirugía con la fisioterapia; pacientes y médicos saben qué recibe cada uno.', c: 'Abierto', p: 'Cuando la intervención no se puede ocultar, se habla de ensayo abierto; conviene que el evaluador sea ciego.' },
      { t: 'Los pacientes reciben tabletas idénticas; ni ellos ni los médicos que los evalúan saben si es el fármaco o el placebo.', c: 'Doble ciego', p: 'Participante y equipo clínico enmascarados: el diseño clásico con placebo.' },
      { t: 'Solo los participantes ignoran si reciben acupuntura real o simulada; el terapeuta lo sabe.', c: 'Simple ciego', p: 'Únicamente el participante está enmascarado.' },
      { t: 'Ni pacientes, ni médicos, ni el estadístico que analiza conocen qué grupo es A y cuál es B hasta cerrar el análisis.', c: 'Triple ciego', p: 'También se enmascara a quien analiza los datos.' },
      { t: 'Ambos grupos reciben inyecciones de igual aspecto preparadas por farmacia; enfermeras y pacientes desconocen el contenido.', c: 'Doble ciego', p: 'Participantes y personal que administra y evalúa no saben la asignación.' },
      { t: 'Se compara una dieta con la atención habitual y todos conocen el grupo; no hubo forma de ocultarlo.', c: 'Abierto', p: 'Ensayo abierto: el riesgo de sesgo de realización y de detección es mayor.' }
    ], cierre: 'No se debe confundir el enmascaramiento con el ocultamiento de la secuencia de aleatorización: son dos garantías distintas.' }) });

A.push({ id: 'kaplan', libro: 'diagnosticar', icono: '⏳', tipo: 'Calculadora', titulo: 'Kaplan-Meier y log-rank',
  desc: 'Escribe los tiempos de seguimiento de dos grupos (agrega + a los censurados) y dibuja las curvas de supervivencia; la prueba de log-rank las compara.',
  run: el => {
    const tA = area('6 6 6 7 10 13 16 22 23 6+ 9+ 10+ 11+ 17+ 19+ 20+ 25+ 32+ 32+ 34+ 35+', 2, 'Grupo A: tiempos; agregue + a los censurados'),
      tB = area('1 1 2 2 3 4 4 5 5 8 8 8 8 11 11 12 12 15 17 22 23', 2, 'Grupo B'), res = resultado(), cv = B.lienzo(720, 340);
    const leer = t => String(t.value || '').replace(/,/g, '.').split(/[\s;]+/).filter(Boolean).map(x => ({ t: parseFloat(x), c: /\+$/.test(x) })).filter(o => isFinite(o.t) && o.t >= 0);
    const km = d => { const ts = [...new Set(d.filter(o => !o.c).map(o => o.t))].sort((x, y) => x - y); let S = 1; const pasos = [[0, 1]];
      ts.forEach(t => { const n = d.filter(o => o.t >= t).length, e = d.filter(o => o.t === t && !o.c).length; S *= 1 - e / n; pasos.push([t, S]); }); return pasos; };
    const mediana = p => { const x = p.find(q => q[1] <= .5); return x ? x[0] : null; };
    const calc = () => {
      const A1 = leer(tA), B1 = leer(tB);
      if (A1.length < 2 || B1.length < 2) { res.className = 'resultado mal'; res.textContent = 'Escribe al menos dos tiempos en cada grupo.'; return; }
      const kA = km(A1), kB = km(B1), tmax = Math.max(...A1.map(o => o.t), ...B1.map(o => o.t));
      const g = B.ejes(cv, [0, tmax], [0, 1], { tx: 'Tiempo de seguimiento', ty: 'Supervivencia S(t)' });
      [[kA, A1, '#3f74b3'], [kB, B1, '#c4473f']].forEach(([k, dat, col]) => { const x = g.x; x.strokeStyle = col; x.lineWidth = 2.4; x.beginPath(); x.moveTo(g.X(0), g.Y(1));
        k.forEach(([t, s], i) => { if (i) { x.lineTo(g.X(t), g.Y(k[i - 1][1])); x.lineTo(g.X(t), g.Y(s)); } }); x.lineTo(g.X(tmax), g.Y(k[k.length - 1][1])); x.stroke();
        x.fillStyle = col; dat.filter(o => o.c).forEach(o => { let s = 1; k.forEach(([t, v]) => { if (t <= o.t) s = v; }); x.fillRect(g.X(o.t) - 1, g.Y(s) - 6, 2, 12); }); });
      // log-rank
      const todos = [...new Set([...A1, ...B1].filter(o => !o.c).map(o => o.t))].sort((x, y) => x - y); let O = 0, E = 0, V = 0;
      todos.forEach(t => { const nA = A1.filter(o => o.t >= t).length, nB = B1.filter(o => o.t >= t).length, n = nA + nB;
        const dA = A1.filter(o => o.t === t && !o.c).length, dd = dA + B1.filter(o => o.t === t && !o.c).length; if (n < 2) return;
        O += dA; E += dd * nA / n; V += dd * (nA / n) * (1 - nA / n) * (n - dd) / (n - 1); });
      const chi = V > 0 ? (O - E) ** 2 / V : 0, p = 2 * (1 - S.normCDF(Math.sqrt(chi))), mA = mediana(kA), mB = mediana(kB);
      res.className = 'resultado ' + (p < .05 ? 'bien' : '');
      rc(res, h('p', {}, h('b', { style: 'color:#3f74b3' }, '— Grupo A'), ': ' + A1.length + ' sujetos, ' + A1.filter(o => !o.c).length + ' eventos · mediana de supervivencia: ' + (mA != null ? B.num(mA, 1) : 'no alcanzada')),
        h('p', {}, h('b', { style: 'color:#c4473f' }, '— Grupo B'), ': ' + B1.length + ' sujetos, ' + B1.filter(o => !o.c).length + ' eventos · mediana: ' + (mB != null ? B.num(mB, 1) : 'no alcanzada')),
        h('p', { class: 'grande' }, 'Log-rank: χ² = ' + B.num(chi, 2) + ' · p = ' + (p < .001 ? '< 0,001' : B.num(p, 3))),
        h('p', { class: 'nota' }, p < .05 ? 'Las curvas difieren de manera significativa (α = 0,05).' : 'No hay evidencia suficiente de que las curvas difieran (α = 0,05).', ' Las marcas verticales son los censurados: se cuentan mientras están en riesgo y luego salen sin evento.'));
    };
    tA.oninput = tB.oninput = calc;
    el.append(fenix('Censurar no es perder al paciente: es saber que sobrevivió al menos hasta ese tiempo. El ejemplo es el clásico de Freireich (leucemia): A con tratamiento, B con placebo.'),
      campo('Grupo A', tA), campo('Grupo B', tB), cv, res); calc();
  } });

B.actividadesDe = id => A.filter(a => a.libro === id);
B.actividad = id => A.find(a => a.id === id);
})();
