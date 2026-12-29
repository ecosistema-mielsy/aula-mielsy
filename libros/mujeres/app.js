/* MUJERES · libro web interactivo · Editorial MIELSY */
(function () {
"use strict";
const CFG = window.MJ_CONFIG || {};
const LIBRO = window.MJ_LIBRO;
const REV = !!window.MJ_REVISION;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ESCALERA = ["intro", "c1", "c2", "c3", "c4", "c5", "c6", "epilogo"];
const TEASER = {
  intro: "Qué significa crecerse sin endurecerse ni perder la sensibilidad.",
  c1: "Poder para elegir: dibuja el mapa de tu margen de decisión.",
  c2: "Autoaceptación, la voz del tribunal, la impostora y el arte de decir no.",
  c3: "Comunicar, decidir, negociar y ocupar tu lugar sin imitar modelos ajenos.",
  c4: "Carga mental, culpa, pareja y una vida propia además de los roles.",
  c5: "Competir sin destruirte, responder a la subestimación y negociar tu valor.",
  c6: "Resiliencia que no exige soportarlo todo y reinvención a cualquier edad.",
  epilogo: "Tu declaración personal y una carta sellada a la mujer que serás."
};

/* ---------------- Estado ---------------- */
const KEY = REV ? "mj_revision_v1" : "mj_lectora_v1";
let E;
try { E = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { E = {}; }
E.resp = E.resp || {}; E.frases = E.frases || []; E.leido = E.leido || {};
E.mapa = E.mapa || {}; E.vida = E.vida || {}; E.decl = E.decl || null; E.cartas = E.cartas || [];
E.tema = E.tema || "claro"; E.tam = E.tam || 1.12; E.moneda = E.moneda || (CFG.monedaInicial || "GTQ");
let guardarT;
function guardar() { clearTimeout(guardarT); guardarT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) {} }, 250); }

/* ---------------- Contenido y llaves ---------------- */
const SEC = {}; LIBRO.secciones.forEach(s => SEC[s.id] = s);
let ABIERTO = REV, TIPO = REV ? "G" : null, GUIA = REV ? LIBRO.guia : null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
let CUENTA = { email: "", plan: "", iebi: "", iebiHasta: "" };
function api(action, data) {
  return fetch(CFG.central, { method: "POST", body: JSON.stringify(Object.assign({ action }, data || {})) }).then(r => r.json()).catch(() => ({ ok: false, error: "RED" }));
}
function deviceId() {
  let d = LS.get("mielsy365.device");
  if (!d || !/^[a-zA-Z0-9_-]{16,64}$/.test(d)) { const a = new Uint8Array(24); crypto.getRandomValues(a); d = "d" + Array.from(a, x => x.toString(36).padStart(2, "0")).join("").slice(0, 40); LS.set("mielsy365.device", d); }
  return d;
}
async function usarLlaves(kLibro, kGuia) {
  const kl = await crypto.subtle.importKey("raw", b64(kLibro), "AES-GCM", false, ["decrypt"]);
  for (const s of LIBRO.secciones) { if (s.enc && !s.blocks) s.blocks = await abrir(kl, s.enc); }
  if (kGuia && LIBRO.guiaEnc) { const kg = await crypto.subtle.importKey("raw", b64(kGuia), "AES-GCM", false, ["decrypt"]); GUIA = await abrir(kg, LIBRO.guiaEnc); }
  ABIERTO = true; TIPO = GUIA ? "G" : "P";
}
/* La central reconoce la sesión del Aula (mielsy365.session) y entrega la llave solo a quien compró. */
async function desbloquearAula() {
  if (REV) return;
  const t = LS.get("mielsy365.session"); if (!t || !window.crypto || !crypto.subtle) return;
  const r = await api("sesion", { token: t, deviceId: deviceId() });
  if (r && r.error === "RED") {   // sin conexión: la última llave guardada sirve 30 días
    const k = LS.get("mielsy365.muj.k"), tt = +(LS.get("mielsy365.muj.t") || 0);
    if (k && Date.now() - tt < 30 * 864e5) { try { await usarLlaves(k, LS.get("mielsy365.muj.g") || ""); CUENTA.email = LS.get("mielsy365.muj.e") || ""; } catch (e) {} }
    return;
  }
  const cu = r && r.ok && r.cuenta; if (!cu) { LS.set("mielsy365.muj.k", ""); LS.set("mielsy365.muj.g", ""); return; }
  CUENTA.email = cu.email || "";
  if ([].concat(cu.incluye || []).indexOf("muj") < 0) { LS.set("mielsy365.muj.k", ""); LS.set("mielsy365.muj.g", ""); return; }
  const c = await api("mujClave", { token: t, deviceId: deviceId() });
  if (!c || !c.ok || !c.clave) return;
  Object.assign(CUENTA, { plan: c.plan || "", iebi: c.iebi || "", iebiHasta: c.iebiHasta || "" });
  await usarLlaves(c.clave, c.guia || "");
  LS.set("mielsy365.muj.k", c.clave); LS.set("mielsy365.muj.g", c.guia || ""); LS.set("mielsy365.muj.t", String(Date.now())); LS.set("mielsy365.muj.e", CUENTA.email);
}
const MSG = { RED: "Sin conexión. Inténtalo de nuevo.", EMAIL_INVALIDO: "Revisa el correo.", CODIGO_INCORRECTO: "El código no coincide.", CODIGO_VENCIDO: "El código venció. Pide uno nuevo.",
  SIN_LICENCIA: "Este correo aún no tiene el libro. Si acabas de comprar, espera un minuto y vuelve a intentarlo.", DEMASIADOS_INTENTOS: "Demasiados intentos. Espera unos minutos.",
  LIMITE_DISPOSITIVOS: "Tu libro ya está abierto en el máximo de dispositivos (3). Escríbenos a direccion@mielsy.org para liberar uno." };
function ventanaEntrar(otro) {
  const t = LS.get("mielsy365.session");
  if (t && CUENTA.email && !otro) {
    const m = modal(`<h3 style="font-family:var(--serif);font-size:2rem;margin:0;color:var(--vino)">Mi cuenta</h3><p>Entraste como <b>${esc(CUENTA.email)}</b>.</p>
      ${ABIERTO ? "" : `<p>Este correo todavía no tiene el libro MUJERES. Si lo compraste con otro correo, entra con ese.</p>`}
      <div class="fila">${ABIERTO ? `<a class="btn btn-vino" href="${esc(CFG.aula)}#cuenta" target="_top">Ir a mi cuenta del Aula</a>` : `<a class="btn btn-oro" href="#tienda" data-acc="ir-tienda">Ver ediciones</a><button class="btn btn-vino" data-otro>Entrar con otro correo</button>`}<button class="btn btn-borde" data-salir>Cerrar sesión en este dispositivo</button></div>`);
    m.el.querySelector("[data-salir]").onclick = () => api("cerrarSesion", { token: t }).then(() => { ["mielsy365.session", "mielsy365.muj.k", "mielsy365.muj.g"].forEach(k => LS.set(k, "")); location.reload(); });
    const o = m.el.querySelector("[data-otro]"); if (o) o.onclick = () => { m.cerrar(); ventanaEntrar(true); };
    const v = m.el.querySelector("[data-acc=ir-tienda]"); if (v) v.addEventListener("click", () => m.cerrar());
    return;
  }
  const m = modal(`<div style="text-align:center"><h3 style="font-family:var(--serif);font-size:2rem;margin:0;color:var(--vino)">Entrar con mi correo</h3>
    <p>Escribe el correo con el que compraste. Te enviaremos un código de 6 números.</p>
    <input id="en-email" type="email" autocomplete="email" class="in-m" placeholder="tucorreo@ejemplo.com">
    <div id="en-p2" class="oculto"><input id="en-cod" inputmode="numeric" maxlength="6" class="in-m" placeholder="Código de 6 números"></div>
    <button class="btn btn-vino" style="margin-top:1rem" id="en-ok">Enviar código</button><div class="msg" id="en-msg"></div></div>`);
  const q = s => m.el.querySelector(s), msg = x => { q("#en-msg").className = "msg err"; q("#en-msg").textContent = x || ""; };
  let paso = 1; q("#en-email").value = LS.get("mielsy365.email") || ""; q("#en-email").focus();
  const ok = async () => {
    const em = (q("#en-email").value || "").trim().toLowerCase();
    if (paso === 1) {
      q("#en-ok").disabled = true; const r = await api("enviarCodigo", { email: em }); q("#en-ok").disabled = false;
      if (!r || !r.ok) return msg(MSG[r && r.error] || "No se pudo enviar el código.");
      LS.set("mielsy365.email", em); paso = 2; q("#en-p2").classList.remove("oculto"); q("#en-ok").textContent = "Entrar"; msg(""); q("#en-cod").focus(); return;
    }
    const c = (q("#en-cod").value || "").replace(/\D/g, ""); if (c.length !== 6) return msg("Escribe los 6 números.");
    q("#en-ok").disabled = true;
    const r = await api("verificarCodigo", { email: em, code: c, deviceId: deviceId(), deviceName: "MUJERES · libro web" }); q("#en-ok").disabled = false;
    if (!r || !r.ok || !r.token) return msg(MSG[r && r.error] || "No se pudo entrar.");
    LS.set("mielsy365.session", r.token); location.reload();
  };
  q("#en-ok").onclick = ok; m.el.addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
}
async function abrir(k, enc) {
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(enc[0]) }, k, b64(enc[1]));
  return JSON.parse(new TextDecoder().decode(pt));
}
function disponible(s) { return !!(s && s.blocks); }

/* ---------------- Utilidades UI ---------------- */
function toast(t) {
  let el = $(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
  el.textContent = t; el.classList.add("v"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("v"), 3200);
}
function modal(html) {
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div class="velo on"></div><div class="caja-m"><button class="ib cerrar" aria-label="Cerrar" style="color:inherit">✕</button>${html}</div>`;
  document.body.appendChild(m);
  const cerrar = () => m.remove();
  m.querySelector(".velo").onclick = cerrar; m.querySelector(".cerrar").onclick = cerrar;
  return { el: m, cerrar };
}
function aplicarTema() {
  document.body.classList.remove("t-pergamino", "t-noche");
  if (E.tema !== "claro") document.body.classList.add("t-" + E.tema);
  document.documentElement.style.setProperty("--tam", E.tam + "rem");
}
const FLOR = `<svg class="florito" viewBox="0 0 200 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 12h64M132 12h64"/><path d="M100 3c-6 5-6 13 0 18 6-5 6-13 0-18z" fill="currentColor" fill-opacity=".25"/><path d="M76 12c8-8 16-8 22 0-6 8-14 8-22 0zM124 12c-8-8-16-8-22 0 6 8 14 8 22 0z"/><circle cx="72" cy="12" r="1.8" fill="currentColor"/><circle cx="128" cy="12" r="1.8" fill="currentColor"/></svg>`;
function marcaAgua() {}

/* ---------------- Barra superior ---------------- */
function barra(solida) {
  const n = Object.values(E.resp).filter(v => v && v.trim()).length;
  return `<header class="barra ${solida ? "solida" : ""}">
    <a class="aula-v" href="${esc(CFG.aula)}" target="_top" title="Volver al Aula MIELSY">← Aula</a>
    <a class="marca" href="#/">MUJERES</a>
    <button class="ib" data-acc="indice" title="Índice y ajustes" aria-label="Índice y ajustes">☰</button>
    <a class="ib" href="#/cuaderno" title="Mi cuaderno" aria-label="Mi cuaderno">✎${n ? `<span class="pt">${n}</span>` : ""}</a>
    <a class="ib" href="#/frases" title="Mis frases" aria-label="Mis frases">❦${E.frases.length ? `<span class="pt">${E.frases.length}</span>` : ""}</a>
    ${(TIPO === "G") ? `<a class="ib" href="#/circulo" title="Guía para círculos" aria-label="Guía para círculos">◎</a>` : ""}
  </header>`;
}
function panelIndice(actual) {
  const items = LIBRO.secciones.map(s => {
    const lk = disponible(s) ? "" : `<span class="lk">🔒</span>`;
    let sub = "";
    if (s.id === actual && disponible(s)) {
      sub = `<div class="sub-i">${s.blocks.map((b, i) => b.t === "h" && b.lvl === 2 ? `<a href="#/leer/${s.id}/h${i}">${esc(b.text)}</a>` : "").join("")}</div>`;
    }
    return `<a href="#/leer/${s.id}" class="${s.id === actual ? "on" : ""}"><small>${esc(s.kicker)}</small><span>${esc(s.title)}</span>${lk}</a>${sub}`;
  }).join("");
  return `<aside class="panel" id="panel"><div style="display:flex;align-items:center;justify-content:space-between"><span class="chip">Índice</span><button class="ib" data-acc="cerrar-panel" style="color:inherit">✕</button></div>
  <nav class="indice" style="margin-top:.8rem">${items}</nav>
  <div class="ajustes"><span class="chip">Lectura</span>
   <div class="fila-a">Tema: ${["claro", "pergamino", "noche"].map(t => `<button data-tema="${t}" class="${E.tema === t ? "on" : ""}">${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}</div>
   <div class="fila-a">Letra: <button data-tam="-">A−</button><button data-tam="+">A+</button></div>
   <div class="fila-a"><a href="#/cuaderno" class="btn btn-suave btn-sm">✎ Mi cuaderno</a><a href="#/frases" class="btn btn-suave btn-sm">❦ Mis frases</a></div>
   ${TIPO === "G" ? `<div class="fila-a"><a href="#/circulo" class="btn btn-suave btn-sm">◎ Guía para círculos de lectura</a></div>` : ""}
   <div class="fila-a"><button data-acc="entrar" class="btn btn-borde btn-sm">${CUENTA.email ? "Mi cuenta" : "Entrar con mi correo"}</button><a class="btn btn-suave btn-sm" href="${esc(CFG.aula)}" target="_top">← Aula MIELSY</a></div>
   ${ABIERTO && !REV ? `<p style="font-size:.78rem;color:var(--texto2)">Licencia personal de ${esc(CUENTA.email)}</p>` : ""}
  </div></aside><div class="velo" id="velo"></div>`;
}

/* ---------------- Portada ---------------- */
const CRECE = [
  "entra en una habitación en la que antes se habría sentido pequeña y recuerda que no necesita pedir perdón por estar allí.",
  "aprende algo nuevo después de haber pensado que ya era tarde.",
  "deja una relación que la empequeñece.",
  "acepta ayuda sin convertirla en una deuda moral.",
  "negocia un salario.",
  "reconoce que está cansada y cambia la forma en que venía viviendo.",
  "dice «no» por primera vez en una conversación."
];
const JUEGO = [
  ["Pedir ayuda cuando la necesito.", "c", "Pedir ayuda no elimina la capacidad de decidir.", "Introducción"],
  ["Demostrar que puedo con todo, sin descanso.", "e", "La mujer que «puede con todo» es una imagen que esconde otra forma de exigencia.", "Introducción"],
  ["Decir «no sé» y buscar información.", "c", "Una mujer empoderada puede decir «no sé» y cambiar de opinión ante mejores razones.", "Capítulo 1"],
  ["Medir mi valor comparándome con otras.", "e", "La comparación puede informar, pero no debería definir tu identidad.", "Capítulo 2 y 5"],
  ["Aceptar cada tarea para no incomodar a nadie.", "e", "Decir no sin culpa es una forma de construir confianza en una misma.", "Capítulo 2"],
  ["Presentar yo misma el trabajo que construí.", "c", "Ocupar tu espacio no desplaza a otros: evita que tu trabajo hable solo a través de otra persona.", "Capítulo 3"],
  ["Celebrar el logro de otra mujer.", "c", "Tu crecimiento no depende de mantener pequeñas a las demás.", "Capítulo 5"],
  ["Soportarlo todo porque «soy fuerte».", "e", "Resiliencia no significa soportarlo todo.", "Capítulo 6"],
  ["Comenzar de nuevo sin fingir que empiezo desde cero.", "c", "No empezamos desde cero: empezamos desde un lugar distinto.", "Capítulo 6"]
];
function planHTML(p) {
  const url = CFG.compra + "&plan=" + encodeURIComponent(p.codigo);
  return `<div class="plan ${p.dest ? "dest" : ""}">${p.cinta ? `<span class="cinta">${esc(p.cinta)}</span>` : ""}
    <span class="chip">${esc(p.chip)}</span><h3>${esc(p.nombre)}</h3>
    <div class="precio">US$${p.usd.toFixed(2)}</div><div class="precio-q">Q${p.gtq} · pago único</div>${p.ahorro ? `<div class="ahorro">${esc(p.ahorro)} frente a comprarlos por separado</div>` : ""}
    <ul>${p.incluye.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    <div class="pagos"><a class="btn ${p.dest ? "btn-oro" : "btn-vino"}" href="${esc(url)}" target="_top">Comprar</a></div></div>`;
}
function vistaPortada() {
  return `${barra(false)}${panelIndice("")}
  <section class="hero"><div class="marco"></div>
    <div class="hero-txt">
      <span class="chip" style="background:rgba(216,190,128,.18);color:#EBD7A6">Libro web interactivo · Editorial MIELSY</span>
      <h1>MUJERES</h1>
      <p class="sub">¿Cómo crecerse y empoderarse<br>en una sociedad competitiva?</p>
      <div class="orn">✦</div>
      <div class="autoras">Miday Columbié Pileta · María Aurelia Lazo Pérez</div>
      <div class="ctas">
        <a class="btn btn-oro" href="#/leer/intro">Leer la muestra gratis</a>
        <a class="btn btn-borde" href="#tienda">Ver ediciones</a>
        ${ABIERTO ? `<a class="btn btn-borde" href="#/leer/${continuar()}">Continuar leyendo</a>` : `<button class="btn btn-borde" data-acc="entrar">Ya lo compré: entrar</button>`}
      </div>
      <p class="crece">Una mujer se crece cuando <b id="crece"></b><span class="cursor"></span></p>
    </div>
    <div class="escena"><div class="brillo"></div>
      <div class="libro3d" id="libro3d" title="Toca para girar el libro">
        <div class="cara frente"><img src="${LIBRO.img.portada}" alt="Portada de MUJERES"></div>
        <div class="cara dorso"><img src="${LIBRO.img.contraportada}" alt="Contraportada de MUJERES"></div>
        <div class="lomo"><span>MUJERES · EDITORIAL MIELSY</span></div><div class="hojas"></div>
      </div><span class="pista-giro">↻ Toca el libro para leer la contraportada</span>
    </div>
  </section>

  <section class="sec aparece" id="escalera">
    <span class="chip">El recorrido</span>
    <h2 class="t">Una escalera dorada,<br>un peldaño a la vez</h2>
    <p class="lead">Como en la contraportada, cada capítulo es un peldaño. Al terminar de leerlo se ilumina. La introducción y el capítulo 1 están abiertos para ti.</p>
    <div class="escalera-wrap">
      <div class="escalera">${ESCALERA.map((id, i) => {
        const s = SEC[id]; const x = (i * 7.4) + "%"; 
        return `<button class="peldano ${disponible(s) ? "" : "bloq"} ${E.leido[id] >= .92 ? "leido" : ""}" style="--x:${x};--i:${i}" data-peldano="${id}"><small>${esc(s.kicker)}</small>${esc(s.title)}</button>`;
      }).join("")}</div>
      <div class="escalon-info" id="escalon-info"></div>
    </div>
  </section>

  <section class="sec centro aparece" style="background:linear-gradient(180deg,rgba(140,123,174,.12),transparent)">
    <span class="chip">Juego · 2 minutos</span>
    <h2 class="t">¿Crecerse o endurecerse?</h2>
    <p class="lead">Lee cada frase y decide, con honestidad, qué te provoca cuando la vives. No hay puntaje, solo pistas para tu lectura.</p>
    <div class="juego" id="juego"></div>
  </section>

  <section class="sec aparece">
    <div class="centro"><span class="chip">Un libro para leer y para usar</span>
    <h2 class="t">Lo que te espera dentro</h2></div>
    <div class="funciones">
      <div class="fn"><span class="i">✎</span><h4>Tu cuaderno privado</h4><p>Más de 200 preguntas y ejercicios para responder en la misma página. Tus respuestas se guardan solo en tu dispositivo.</p></div>
      <div class="fn"><span class="i">✿</span><h4>Mapa de poder personal</h4><p>Seis áreas de tu vida se convierten en una flor que muestra dónde decides y dónde necesitas recuperar margen.</p></div>
      <div class="fn"><span class="i">◐</span><h4>El mapa de tu vida real</h4><p>Observa qué te da energía y qué te la quita en trabajo, familia, pareja, descanso, tiempo y límites.</p></div>
      <div class="fn"><span class="i">❦</span><h4>Frases para llevarte</h4><p>Guarda las frases que te hablan y conviértelas en tarjetas bellas para compartir.</p></div>
      <div class="fn"><span class="i">✍</span><h4>Tu declaración personal</h4><p>Elige, edita y firma la declaración de una mujer que se crece. Imprímela o descárgala.</p></div>
      <div class="fn"><span class="i">✉</span><h4>Carta sellada a tu futuro</h4><p>Escribe a la mujer que serás, séllala con lacre y elige el día en que podrás abrirla.</p></div>
      <div class="fn"><span class="i">◎</span><h4>Círculos de lectura</h4><p>La Edición Facilitadora incluye una guía de ocho sesiones para grupos de mujeres, aulas y equipos.</p></div>
      <div class="fn"><span class="i">☾</span><h4>Lectura a tu medida</h4><p>Temas claro, pergamino y noche; tamaño de letra y avance guardado, en tu teléfono o tu computadora.</p></div>
    </div>
  </section>

  <section class="sec autoras-sec aparece">
    <div class="foto"><img src="${LIBRO.img.autoras}" alt="Las autoras"></div>
    <div><span class="chip">Las autoras</span><h2 class="t">Dos miradas,<br>una misma pregunta</h2>
      <p class="lead">¿Qué necesita una mujer para crecer en una sociedad que le exige demostrar, una y otra vez, que merece ocupar su lugar?</p>
      <div class="autora"><h4>Miday Columbié Pileta</h4><p>Doctora en Medicina, especialista de primer grado en Bioestadística, máster en Atención Primaria de Salud y doctora en Ciencias de la Educación Médica. Presidenta y fundadora del Ecosistema MIELSY y creadora del modelo de Neurodiseño del Bienestar Integral Preventivo.</p></div>
      <div class="autora"><h4>María Aurelia Lazo Pérez</h4><p>Licenciada en Educación, máster en Educación Avanzada y doctora en Ciencias Pedagógicas. Investigadora RENACYT, con más de 38 años de experiencia en docencia, investigación y gestión académica y más de 90 publicaciones. Coordinadora académica del Instituto MIELSY y editora de la Editorial MIELSY.</p></div>
    </div>
  </section>

  <section class="sec aparece" id="tienda">
    <div class="centro"><span class="chip">Ediciones y paquetes</span><h2 class="t">Elige cómo quieres leerlo</h2>
    <p class="lead">Pago seguro con tarjeta o PayPal en el Aula MIELSY. Después entras aquí con tu correo, sin contraseña.</p></div>
    <div class="planes">${CFG.planes.map(planHTML).join("")}</div>
  </section>

  <section class="sec aparece" id="codigo">
    <div class="codigo-box">
      ${ABIERTO ? `<h3 style="font-family:var(--serif);font-size:2rem;margin:0;color:var(--oro2);font-weight:500">Tu libro está abierto</h3><p>Continúa donde lo dejaste.</p><a class="btn btn-oro" href="#/leer/${continuar()}">Continuar leyendo</a>`
      : `<h3 style="font-family:var(--serif);font-size:2rem;margin:0;color:var(--oro2);font-weight:500">¿Ya lo compraste?</h3>
      <p style="margin:.3rem 0 1rem;opacity:.85">Entra con el correo de tu compra. Te enviaremos un código de 6 números.</p>
      <button class="btn btn-oro" data-acc="entrar">Entrar con mi correo</button>`}
    </div>
  </section>

  <section class="sec aparece" style="padding-top:2rem"><div class="centro"><span class="chip">Preguntas frecuentes</span></div>
    <div class="faq">
      <details><summary>¿Cómo entro después de comprar?</summary><p>Pulsa «Ya lo compré: entrar», escribe el correo con el que compraste y el código de 6 números que te llega. Si no lo ves en unos minutos, revisa la carpeta de spam o escríbenos${CFG.correo ? " a " + esc(CFG.correo) : ""}.</p></details>
      <details><summary>¿Dónde se guardan mis respuestas?</summary><p>Solo en tu dispositivo y en tu navegador. Nadie más las ve. Desde «Mi cuaderno» puedes descargarlas o imprimirlas cuando quieras.</p></details>
      <details><summary>¿Puedo leer en el teléfono y en la computadora?</summary><p>Sí, en hasta 3 dispositivos con el mismo correo. Ten en cuenta que las respuestas de tu cuaderno se guardan por separado en cada uno; descárgalo en PDF cuando quieras.</p></details>
      <details><summary>¿Qué incluyen los paquetes?</summary><p>Mis 5 Minutos MIELSY® y 365 Fábulas MIELSY® se abren en el Aula con el mismo correo. El IEBI-M13 es una evaluación de tu bienestar en 13 dimensiones, con un plan personal de 30 días y una reevaluación al final; lo haces con el mismo correo en los 3 meses siguientes a la compra. No es un diagnóstico médico.</p></details>
      <details><summary>¿Cómo funciona la Edición Facilitadora?</summary><p>Es para quien guía un grupo: incluye el libro completo y la guía de 8 sesiones para círculos de lectura. Cada participante lee con su propio libro.</p></details>
      <details><summary>¿Este libro sustituye una consulta profesional?</summary><p>No. Propone reflexión y desarrollo personal; no sustituye atención médica, psicológica, legal, financiera ni de otra especialidad cuando una situación lo requiera.</p></details>
    </div>
  </section>
  <footer class="pie"><div style="display:flex;gap:1.2rem;align-items:center"><img class="logo" src="${LIBRO.img.logo}" alt="Editorial MIELSY"><div><b style="font-family:var(--serif);font-size:1.3rem;color:#EBD7A6">Editorial MIELSY</b><small>MUJERES: ¿Cómo crecerse y empoderarse en una sociedad competitiva? © ${new Date().getFullYear()} Miday Columbié Pileta y María Aurelia Lazo Pérez. Todos los derechos reservados.</small>${CFG.correo ? `<small>${esc(CFG.correo)}</small>` : ""}${ABIERTO && !REV ? `<small>Licencia personal de ${esc(CUENTA.email)} · <a href="${esc(CFG.aula)}#cuenta" target="_top" style="color:inherit">Mi cuenta</a></small>` : ""}<small><a href="${esc(CFG.aula)}" target="_top" style="color:inherit">← Volver al Aula MIELSY</a></small></div></div>
  <div class="isbn">${CFG.isbn ? ean13(CFG.isbn) : ""}</div></footer>`;
}
function continuar() {
  const pend = ESCALERA.find(id => disponible(SEC[id]) && !(E.leido[id] >= .92));
  return E.ultimo && SEC[E.ultimo] ? E.ultimo : (pend || "intro");
}
function montarPortada() {
  // libro 3D
  const lb = $("#libro3d");
  lb.onclick = () => lb.classList.toggle("volteado");
  const hero = $(".hero");
  hero.onmousemove = ev => {
    if (lb.classList.contains("volteado")) return;
    const r = hero.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
    lb.style.transform = `rotateY(${-24 + x * 22}deg) rotateX(${6 - y * 10}deg)`;
  };
  hero.onmouseleave = () => { lb.style.transform = ""; };
  new MutationObserver(() => lb.style.transform = "").observe(lb, { attributes: true, attributeFilter: ["class"] });
  // máquina de escribir
  let i = 0, j = 0, borrando = false; const el = $("#crece");
  (function paso() {
    if (!document.body.contains(el)) return;
    const f = CRECE[i];
    if (!borrando) { j++; el.textContent = f.slice(0, j); if (j >= f.length) { borrando = true; return setTimeout(paso, 2600); } }
    else { j -= 3; el.textContent = f.slice(0, Math.max(0, j)); if (j <= 0) { borrando = false; i = (i + 1) % CRECE.length; } }
    setTimeout(paso, borrando ? 18 : 42);
  })();
  // escalera
  const info = $("#escalon-info");
  const mostrar = id => {
    const s = SEC[id];
    $$(".peldano").forEach(p => p.classList.toggle("activo", p.dataset.peldano === id));
    const pct = Math.round((E.leido[id] || 0) * 100);
    info.innerHTML = `<span class="chip">${esc(s.kicker)}</span><h3>${esc(s.title)}</h3><p class="sub">${esc(s.subtitle || "")}</p><p>${esc(TEASER[id] || "")}</p>
      ${pct ? `<p style="font-size:.85rem;color:var(--texto2)">Leído: ${pct}%</p>` : ""}
      ${disponible(s) ? `<a class="btn btn-vino" href="#/leer/${id}">Leer ${s.id === "intro" ? "la introducción" : "ahora"}</a>` : `<a class="btn btn-oro" href="#tienda">Ver ediciones</a> <button class="btn btn-suave" data-acc="entrar">Ya lo compré</button>`}`;
  };
  $$(".peldano").forEach(p => { p.onmouseenter = () => mostrar(p.dataset.peldano); p.onclick = () => { mostrar(p.dataset.peldano); if (disponible(SEC[p.dataset.peldano])) location.hash = "#/leer/" + p.dataset.peldano; }; });
  mostrar(continuar());
  juego();
  observarAparece();
}
function juego() {
  const cont = $("#juego"); let k = 0; const r = [];
  const dibujar = () => {
    if (k >= JUEGO.length) return fin();
    const it = JUEGO[k];
    cont.innerHTML = `<div class="barra-j">${JUEGO.map((_, i) => `<i class="${i < k ? (r[i] === JUEGO[i][1] ? "ok" : "no") : ""}"></i>`).join("")}</div>
    <div class="carta-juego" id="cj"><span class="num">${k + 1} / ${JUEGO.length}</span><div class="frase-j">${esc(it[0])}</div>
    <div class="opciones"><button class="op crece-b" data-r="c"><span class="ico">☼</span>Me hace crecer</button><button class="op endurece-b" data-r="e"><span class="ico">❄</span>Me endurece</button></div></div>`;
    $$(".op", cont).forEach(b => b.onclick = () => {
      r[k] = b.dataset.r; const coincide = r[k] === it[1];
      $("#cj").innerHTML = `<span class="num">${k + 1} / ${JUEGO.length}</span><div class="frase-j">${esc(it[0])}</div>
        <p class="resp">${coincide ? "<b>Coincides con el libro.</b>" : "<b>El libro lo mira de otra manera.</b>"} ${esc(it[2])}<br><small>Lo encontrarás en: ${esc(it[3])}</small></p>
        <button class="btn btn-vino btn-sm" style="margin-top:1rem" id="sig-j">${k + 1 < JUEGO.length ? "Siguiente →" : "Ver mi brújula"}</button>`;
      $("#sig-j").onclick = () => { $("#cj").classList.add("sale"); setTimeout(() => { k++; dibujar(); }, 380); };
    });
  };
  const fin = () => {
    const dist = JUEGO.map((it, i) => r[i] !== it[1] ? it : null).filter(Boolean);
    const caps = [...new Set(dist.map(d => d[3]))];
    cont.innerHTML = `<div class="resultado-j"><h3>Tu brújula de lectura</h3>
      <p>${dist.length === 0 ? "Tus respuestas coinciden con la mirada del libro. Aun así, saber algo y vivirlo son cosas distintas: el libro te propone ejercicios para llevarlo a tu día a día." : `Hubo ${dist.length} ${dist.length === 1 ? "frase" : "frases"} en las que tu experiencia y el libro miran distinto. Ahí puede haber un buen lugar para empezar:`}</p>
      ${caps.length ? `<ul>${caps.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
      <div class="fila"><a class="btn btn-oro" href="#/leer/intro">Empezar a leer gratis</a><button class="btn btn-borde" style="color:#F3E4CD" id="rep-j">Jugar otra vez</button></div></div>`;
    $("#rep-j").onclick = () => { k = 0; r.length = 0; dibujar(); };
  };
  dibujar();
}
function observarAparece() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { threshold: .12 });
  $$(".aparece").forEach(el => io.observe(el));
}

/* ---------------- Lector ---------------- */
function vistaLector(id, ancla) {
  const s = SEC[id] || SEC.intro; E.ultimo = s.id; guardar();
  const numero = s.id.startsWith("c") ? s.id.slice(1) : "";
  let cuerpo;
  if (!disponible(s)) {
    cuerpo = `<div class="cerrado"><div class="cand">🔒</div><h3>Este peldaño espera por ti</h3>
      <p>${esc(TEASER[s.id] || "")}</p><p>La muestra gratuita incluye la introducción y el capítulo 1. Para continuar, elige tu edición en el Aula MIELSY.</p>
      <div class="fila" style="justify-content:center"><a class="btn btn-oro" href="#tienda" data-acc="ir-tienda">Ver ediciones</a><button class="btn btn-vino" data-acc="entrar">Ya lo compré: entrar</button></div></div>`;
  } else {
    cuerpo = `<div class="texto">${bloques(s)}</div>${finCapitulo(s)}`;
  }
  return `<div class="progreso-top" id="prog"></div>${barra(true)}${panelIndice(s.id)}
  <main class="lector ${REV ? "" : "protegido"}">
    <div class="cap-head">${numero ? `<span class="num-grande">${numero}</span>` : ""}<span class="kick">${esc(s.kicker)}</span><h1>${esc(s.title)}</h1>${s.subtitle ? `<p class="subt">${esc(s.subtitle)}</p>` : ""}${FLOR}</div>
    ${cuerpo}
  </main>`;
}
function bloques(s) {
  let h = "", primero = true;
  s.blocks.forEach((b, i) => {
    const k = s.id + ":" + i;
    switch (b.t) {
      case "p": h += `<p class="${primero && !["creditos", "autoras"].includes(s.id) ? "primero" : ""}">${esc(b.text)}</p>`; primero = false; break;
      case "h": {
        const lv = b.lvl === 2 ? 2 : b.lvl === 3 ? 3 : 4;
        h += `<h${lv} id="h${i}" class="${b.pausa ? "pausa" : ""}">${esc(b.text)}</h${lv}>`; break;
      }
      case "kicker": h += `<div class="kicker">${esc(b.text)}</div>`; break;
      case "lead": h += `<p class="lead-p">${esc(b.text)}</p>`; break;
      case "firma": h += `<p class="firma">${esc(b.text)}</p>`; break;
      case "callout": h += `<div class="caja callout"><span class="lab">${esc(b.label)}</span>${esc(b.text)}</div>`; break;
      case "pregunta": h += `<div class="caja pregunta"><span class="lab">${esc(b.label)}</span>${esc(b.text)}${campo(k + ":0", b.text)}</div>`; break;
      case "ejercicio": h += `<div class="caja ejercicio"><span class="lab">Ejercicio</span><h4>${esc(b.title)}</h4>${esc(b.text)}</div>`; break;
      case "frase": h += fraseHTML(b.text); break;
      case "mapapoder": h += mapaPoder(b, k); break;
      case "list": h += lista(b, k, s); break;
    }
  });
  return h;
}
function campo(key, pregunta) {
  const v = E.resp[key] || "";
  return `<div class="escribir"><button class="toggle ${v.trim() ? "hecho" : ""}" data-campo="${key}">${v.trim() ? "✓ Mi respuesta" : "✎ Escribir mi respuesta"}</button>
    <div class="${v.trim() ? "" : "oculto"}"><textarea class="resp" data-k="${key}" data-q="${esc(pregunta)}" placeholder="Escribe con sinceridad; nadie más lo leerá.">${esc(v)}</textarea><span class="guardado">Guardado en tu dispositivo</span></div></div>`;
}
function lista(b, k, s) {
  if (b.widget === "declaracion") return declaracion(b);
  if (b.widget === "carta") return carta(b);
  if (b.widget === "vidareal") return vidaReal(b);
  const tag = b.kind === "num" ? "ol" : "ul";
  if (!b.write) return `<ul class="lista">${b.items.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  const hechas = b.items.filter((_, j) => (E.resp[k + ":" + j] || "").trim()).length;
  return `<${tag} class="lista" ${tag === "ol" ? 'style="padding-left:1.4em"' : ""}>${b.items.map((t, j) => `<li ${tag === "ol" ? 'style="padding-left:.3em"' : ""}>${esc(t)}${campo(k + ":" + j, t)}</li>`).join("").replace(/<li style="padding-left:.3em">/g, '<li style="padding-left:.3em;list-style:decimal">')}</${tag}>
    <p class="contador" data-cont="${k}">${hechas} de ${b.items.length} respondidas</p>`;
}
function fraseHTML(t) {
  const on = E.frases.includes(t);
  return `<figure class="frase"><q>${esc(t)}</q><div class="acc"><button data-frase="${esc(t)}" class="${on ? "on" : ""}">${on ? "♥ Guardada" : "♡ Guardar"}</button><button data-tarjeta="${esc(t)}">✦ Crear tarjeta</button></div></figure>`;
}
function finCapitulo(s) {
  const pos = ESCALERA.indexOf(s.id);
  const lista = LIBRO.secciones; const idx = lista.indexOf(s); const sig = lista[idx + 1];
  const esc8 = ESCALERA.map((id, i) => `<i style="height:${18 + i * 7}px" class="${E.leido[id] >= .92 || id === s.id ? "on" : ""} ${id === s.id ? "ahora" : ""}"></i>`).join("");
  let siguiente = "";
  if (sig) siguiente = disponible(sig) ? `<a class="btn btn-oro" href="#/leer/${sig.id}">Continuar: ${esc(sig.title)} →</a>` : `<a class="btn btn-oro" href="#/" data-acc="ir-tienda">Seguir leyendo: ${esc(sig.title)}</a> <button class="btn btn-borde" style="color:#F3E4CD" data-acc="entrar">Ya lo compré</button>`;
  return `<div class="fin-cap">${pos >= 0 ? `<span class="chip" style="color:#EBD7A6;background:rgba(216,190,128,.16)">Peldaño ${pos + 1} de 8</span><h3>Has subido un peldaño</h3><div class="mini-escalera">${esc8}</div>` : `<h3>${esc(s.title)}</h3>`}
    <div class="fila" style="justify-content:center">${siguiente}<a class="btn btn-borde" style="color:#F3E4CD" href="#/cuaderno">Ver mi cuaderno</a></div></div>${s.id === "epilogo" ? tarjetaIEBI() : ""}`;
}
function tarjetaIEBI() {
  if (REV) { const a = CUENTA.iebi; CUENTA.iebi = "https://ecosistema-mielsy.github.io/app/iebi.html?org=ORGMUJ"; CUENTA.plan = "paquete"; const t1 = tarjetaIEBI_(); CUENTA.iebi = ""; const t2 = tarjetaIEBI_(); CUENTA.iebi = a;
    return `<p class="rev-nota">Vista de revisión · así lo ve quien compró un paquete con el IEBI-M13:</p>${t1}<p class="rev-nota">… y así lo ve quien compró solo el libro:</p>${t2}`; }
  return tarjetaIEBI_();
}
function tarjetaIEBI_() {
  if (CUENTA.iebi) {
    const url = CUENTA.iebi + (CUENTA.iebi.indexOf("?") < 0 ? "?" : "&") + "canal=mujeres" + (CUENTA.email && !REV ? "&email=" + encodeURIComponent(CUENTA.email) : "");
    const hasta = CUENTA.iebiHasta ? new Date(CUENTA.iebiHasta).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }) : "";
    return `<aside class="iebi"><div class="iebi-ico">🧭</div><div class="iebi-txt"><h3>Tu evaluación IEBI-M13</h3>
      <p>${CUENTA.plan === "paquete" ? "Incluida en tu paquete" : "Ya incluida en tu cuenta MIELSY"}: tu evaluación de las 13 dimensiones del bienestar, tu plan personal de 30 días y la reevaluación al final, para ver tu antes y después.</p>
      <p class="nota">Entra con este mismo correo${CUENTA.email && !REV ? " (" + esc(CUENTA.email) + ")" : ""}: así el sistema reconoce que ya está pagada.${hasta ? " Disponible hasta el " + hasta + "." : ""}</p></div>
      <a class="btn btn-oro" href="${esc(url)}" target="_blank" rel="noopener">Hacer mi evaluación</a></aside>`;
  }
  return `<aside class="iebi"><div class="iebi-ico">🧭</div><div class="iebi-txt"><h3>¿Y tú, cómo estás?</h3>
    <p>Crecerse también pide saber dónde estás hoy. Con el IEBI-M13 conoces cómo está tu bienestar en 13 dimensiones y recibes un plan personal de 30 días para cuidarte, con una reevaluación al final para ver tu cambio.</p>
    <p class="nota"><b>US$9.99 · Q78</b> · evaluación inicial + plan de 30 días + reevaluación. El IEBI-M13 es una evaluación de bienestar, no un diagnóstico médico.</p></div>
    <a class="btn btn-vino" href="${esc(CFG.iebiCompra)}" target="_top">Evaluar mi bienestar</a></aside>`;
}
function montarLector(ancla) {
  const prog = $("#prog"); const id = E.ultimo;
  const onScroll = () => {
    const h = document.documentElement; const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    if (prog) prog.style.width = (p * 100) + "%";
    if (disponible(SEC[id]) && p > (E.leido[id] || 0)) { E.leido[id] = Math.min(1, p); guardar(); }
  };
  window.onscroll = onScroll;
  if (ancla) { const el = document.getElementById(ancla); if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 60); }
  else window.scrollTo(0, 0);
  montarWidgets();
}

/* ---------------- Widgets ---------------- */
const PODER = { si: ["Tengo capacidad de decisión", "#C9A752"], parcial: ["Mi capacidad es parcial", "#8C7BAE"], recuperar: ["Necesito recuperar margen", "#8B2A3D"] };
function mapaPoder(b) {
  return `<div class="widget" id="w-mapa"><h4>Mi mapa de poder personal</h4><p class="ayuda">Responde mirando cada área y marca dónde estás hoy. No es una calificación: es un mapa para ver dónde un pequeño cambio puede hacer una diferencia real.</p>
  <div class="mp-grid"><div>${b.rows.map(([a, q]) => {
    const v = E.mapa[a] || {};
    return `<div class="mp-area" data-area="${esc(a)}"><b>${esc(a)}</b><p>${esc(q)}</p><div class="estados">${Object.keys(PODER).map(k => `<button data-v="${k}" class="${v.e === k ? "on" : ""}">${PODER[k][0]}</button>`).join("")}</div>
      <input type="text" placeholder="Una nota para mí (opcional)" value="${esc(v.n || "")}"></div>`;
  }).join("")}</div><div class="flor"><div id="flor-svg"></div><div class="leyenda">${Object.values(PODER).map(p => `<span><i style="background:${p[1]}"></i>${p[0]}</span>`).join("")}</div><p id="flor-txt" style="font-size:.88rem;color:var(--texto2)"></p></div></div></div>`;
}
function dibujarFlor() {
  const w = $("#w-mapa"); if (!w) return;
  const areas = $$(".mp-area", w).map(a => a.dataset.area);
  const cx = 150, cy = 150; let pet = "";
  areas.forEach((a, i) => {
    const ang = (i / areas.length) * 360 - 90; const v = (E.mapa[a] || {}).e;
    const col = v ? PODER[v][1] : "rgba(150,130,110,.18)"; const largo = v === "si" ? 112 : v === "parcial" ? 92 : v === "recuperar" ? 74 : 84;
    pet += `<g transform="rotate(${ang + 90} ${cx} ${cy})"><path d="M${cx} ${cy} C ${cx - 38} ${cy - largo * .45}, ${cx - 26} ${cy - largo}, ${cx} ${cy - largo} C ${cx + 26} ${cy - largo}, ${cx + 38} ${cy - largo * .45}, ${cx} ${cy}" fill="${col}" fill-opacity=".88" stroke="#fff" stroke-width="2"/></g>`;
    const rx = cx + Math.cos(ang * Math.PI / 180) * 132, ry = cy + Math.sin(ang * Math.PI / 180) * 132;
    pet += `<text x="${rx}" y="${ry}" text-anchor="middle" dominant-baseline="middle" font-size="11" fill="currentColor" font-family="Jost,sans-serif">${esc(a.split(" ")[0])}</text>`;
  });
  $("#flor-svg").innerHTML = `<svg viewBox="0 0 300 300">${pet}<circle cx="${cx}" cy="${cy}" r="22" fill="#B8963E"/><circle cx="${cx}" cy="${cy}" r="14" fill="#F1DDA8"/></svg>`;
  const rec = areas.filter(a => (E.mapa[a] || {}).e === "recuperar"); const par = areas.filter(a => (E.mapa[a] || {}).e === "parcial");
  const n = areas.filter(a => (E.mapa[a] || {}).e).length;
  $("#flor-txt").textContent = n < areas.length ? `Has observado ${n} de ${areas.length} áreas.` :
    rec.length ? `Tu flor señala dónde recuperar margen: ${rec.join(", ")}. El siguiente ejercicio te ayuda a dar un paso pequeño.` :
    par.length ? `Tienes capacidad parcial en: ${par.join(", ")}. Ahí puede estar tu mayor margen de crecimiento.` : "Tu flor está en plenitud. Cuídala: el poder personal cambia con las circunstancias.";
}
const VIDA = ["Trabajo y proyecto profesional", "Familia y cuidados", "Pareja y vínculos", "Salud y descanso", "Proyecto personal", "Tiempo", "Dinero y autonomía", "Límites"];
function vidaReal(b) {
  return `<div class="widget" id="w-vida"><h4>El mapa de mi vida real</h4><p class="ayuda">Mueve cada barra según lo que esa área hace hoy con tu energía y escribe tu respuesta a la pregunta. El dibujo muestra cómo está distribuida tu energía.</p>
  <div class="mp-grid"><div>${b.items.map((t, j) => {
    const [area, ...resto] = t.split(":"); const v = E.vida[j] || {};
    return `<div class="vr-area" data-j="${j}"><b style="font-family:var(--serif);font-size:1.12rem">${esc(area)}</b><span class="q">${esc((q => q.charAt(0).toUpperCase() + q.slice(1))(resto.join(":").trim()))}</span>
      <input type="range" min="-2" max="2" step="1" value="${v.v ?? 0}"><div class="esc"><span>Me quita energía</span><span>Neutral</span><span>Me da energía</span></div>
      <input type="text" style="border:0;border-bottom:1px dashed var(--linea);background:transparent;color:var(--texto);padding:.3rem 0" placeholder="Mi respuesta…" value="${esc(v.n || "")}"></div>`;
  }).join("")}</div><div class="flor"><div id="vida-svg"></div><p style="font-size:.82rem;color:var(--texto2)">Dorado: te da energía · Vino: te la quita</p></div></div></div>`;
}
function dibujarVida() {
  const w = $("#w-vida"); if (!w) return;
  const n = 8, cx = 150, cy = 150; let pts = [], ej = "";
  for (let j = 0; j < n; j++) {
    const v = (E.vida[j] || {}).v ?? 0; const a = (j / n) * Math.PI * 2 - Math.PI / 2; const r = 40 + (v + 2) * 25;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, v]);
    ej += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * 140}" y2="${cy + Math.sin(a) * 140}" stroke="currentColor" stroke-opacity=".12"/>`;
    ej += `<text x="${cx + Math.cos(a) * 146}" y="${cy + Math.sin(a) * 146}" font-size="10" text-anchor="middle" dominant-baseline="middle" fill="currentColor" font-family="Jost,sans-serif">${esc(VIDA[j].split(" ")[0])}</text>`;
  }
  const anillo = [40, 90, 140].map(r => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".1"/>`).join("");
  $("#vida-svg").innerHTML = `<svg viewBox="-10 -10 320 320">${anillo}${ej}<polygon points="${pts.map(p => p[0] + "," + p[1]).join(" ")}" fill="rgba(184,150,62,.22)" stroke="#B8963E" stroke-width="2"/>${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${p[2] > 0 ? "#C9A752" : p[2] < 0 ? "#8B2A3D" : "#8C7BAE"}" stroke="#fff" stroke-width="2"/>`).join("")}</svg>`;
}
function declaracion(b) {
  const d = E.decl || { sel: b.items.map(() => true), txt: b.items.slice(), extra: [], nombre: "" };
  E.decl = d;
  return `<div class="widget" id="w-decl"><h4>Mi declaración</h4><p class="ayuda">Marca las afirmaciones que hoy haces tuyas. Puedes reescribir cualquiera tocándola, añadir las tuyas y firmar al final.</p>
  <div id="decl-items">${d.txt.map((t, j) => `<label class="decl-item"><input type="checkbox" data-j="${j}" ${d.sel[j] ? "checked" : ""}><span contenteditable="true" data-j="${j}">${esc(t)}</span></label>`).join("")}
  ${d.extra.map((t, j) => `<label class="decl-item"><input type="checkbox" checked disabled><span contenteditable="true" data-x="${j}">${esc(t)}</span></label>`).join("")}</div>
  <div class="fila"><input type="text" id="decl-nueva" placeholder="Añade tu propia afirmación…"><button class="btn btn-suave btn-sm" data-acc="decl-add">Añadir</button></div>
  <div class="fila"><input type="text" id="decl-nombre" placeholder="Tu nombre para firmar" value="${esc(d.nombre)}"><button class="btn btn-vino btn-sm" data-acc="decl-ver">Ver mi declaración firmada</button></div></div>`;
}
function carta(b) {
  const borrador = E.cartaBorrador || "";
  const hoy = new Date(); const def = new Date(hoy.getFullYear() + 1, hoy.getMonth(), hoy.getDate()).toISOString().slice(0, 10);
  return `<div class="widget" id="w-carta"><h4>Carta a la mujer que seré</h4><p class="ayuda">Toca una pregunta para llevarla a tu carta. Cuando termines, elige el día en que podrás abrirla y séllala. Quedará guardada en este dispositivo.</p>
  <div class="sugerencias">${b.items.map(q => `<button data-sug="${esc(q)}">${esc(q)}</button>`).join("")}</div>
  <div class="carta-papel"><textarea id="carta-txt" placeholder="Querida yo del futuro…">${esc(borrador)}</textarea></div>
  <div class="fila"><select id="carta-plazo"><option value="1">Abrir dentro de 1 año</option><option value="3">Dentro de 3 años</option><option value="5">Dentro de 5 años</option><option value="f">Elegir fecha</option></select><input type="date" id="carta-fecha" class="oculto" value="${def}"><button class="btn btn-vino" data-acc="carta-sellar">Sellar con lacre</button></div>
  <div class="sobres" id="sobres">${sobres()}</div></div>`;
}
function sobres() {
  return E.cartas.map((c, i) => {
    const falta = Math.ceil((new Date(c.abrir) - new Date()) / 864e5);
    return `<div class="sobre" data-carta="${i}"><span class="lacre">M</span><div style="position:relative;z-index:2">Escrita el ${new Date(c.fecha).toLocaleDateString("es")}<br><b>${falta > 0 ? `Se abre en ${falta} días` : "Ya puedes abrirla"}</b><br><button class="btn btn-sm btn-suave" style="margin-top:.4rem" data-abrir="${i}">${falta > 0 ? "Abrir antes" : "Abrir"}</button></div></div>`;
  }).join("");
}
function montarWidgets() { dibujarFlor(); dibujarVida(); }

/* ---------------- Tarjetas de frases ---------------- */
const FONDOS = {
  pergamino: { g: ["#FBF3E2", "#EAD7B0"], t: "#5A1A2A", o: "#B8963E", s: "#7A5B3A" },
  vino: { g: ["#7B2337", "#3B1830"], t: "#F6E9D2", o: "#D8BE80", s: "#E7CFA0" },
  indigo: { g: ["#2A3560", "#1A1E3A"], t: "#F1E2C0", o: "#D8BE80", s: "#C9BEDF" },
  lavanda: { g: ["#E7DFF2", "#B9A9D6"], t: "#1E2848", o: "#8C6D25", s: "#3E3463" }
};
async function tarjeta(frase) {
  let fondo = "vino";
  const m = modal(`<h3 style="font-family:var(--serif);font-size:1.8rem;margin:0 0 .4rem;color:var(--vino)">Tu tarjeta</h3><canvas class="lienzo-prev" width="1080" height="1350"></canvas>
    <div class="fondos">${Object.keys(FONDOS).map(k => `<button data-f="${k}" style="background:linear-gradient(135deg,${FONDOS[k].g[0]},${FONDOS[k].g[1]})" class="${k === fondo ? "on" : ""}" title="${k}"></button>`).join("")}</div>
    <div class="fila"><button class="btn btn-vino" data-dl>Descargar imagen</button>${navigator.share ? `<button class="btn btn-suave" data-sh>Compartir</button>` : ""}</div>`);
  const cv = m.el.querySelector("canvas"); const ctx = cv.getContext("2d");
  try { await document.fonts.load('500 60px "Cormorant Garamond"'); } catch (e) {}
  const pintar = () => {
    const f = FONDOS[fondo]; const W = 1080, H = 1350;
    const gr = ctx.createLinearGradient(0, 0, W, H); gr.addColorStop(0, f.g[0]); gr.addColorStop(1, f.g[1]);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 2200; i++) { ctx.fillStyle = `rgba(${Math.random() < .5 ? "255,255,255" : "0,0,0"},${Math.random() * .035})`; ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    ctx.strokeStyle = f.o; ctx.lineWidth = 3; ctx.strokeRect(54, 54, W - 108, H - 108); ctx.lineWidth = 1.2; ctx.strokeRect(70, 70, W - 140, H - 140);
    ctx.fillStyle = f.o; ctx.textAlign = "center"; ctx.font = '40px "Cormorant Garamond",Georgia,serif'; ctx.fillText("✦", W / 2, 210);
    ctx.fillRect(W / 2 - 170, 196, 120, 1.5); ctx.fillRect(W / 2 + 50, 196, 120, 1.5);
    let size = 76; let lines;
    const wrap = sz => { ctx.font = `500 ${sz}px "Cormorant Garamond",Georgia,serif`; const words = ("«" + frase + "»").split(" "); const out = []; let l = "";
      words.forEach(w => { const t = l ? l + " " + w : w; if (ctx.measureText(t).width > W - 260) { out.push(l); l = w; } else l = t; }); out.push(l); return out; };
    do { lines = wrap(size); size -= 4; } while (lines.length * size * 1.3 > 720 && size > 40);
    size += 4; ctx.fillStyle = f.t; const lh = size * 1.28; let y = H / 2 - (lines.length * lh) / 2 + size * .4;
    lines.forEach(l => { ctx.fillText(l, W / 2, y); y += lh; });
    ctx.fillStyle = f.o; ctx.font = '600 44px "Cormorant Garamond",Georgia,serif'; ctx.fillText("MUJERES", W / 2, H - 200);
    ctx.fillStyle = f.s; ctx.font = '26px "Jost",sans-serif'; ctx.fillText("Miday Columbié Pileta · María Aurelia Lazo Pérez", W / 2, H - 150);
    ctx.font = '22px "Jost",sans-serif'; ctx.fillText("EDITORIAL MIELSY", W / 2, H - 112);
  };
  pintar();
  m.el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { fondo = b.dataset.f; m.el.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("on", x === b)); pintar(); });
  m.el.querySelector("[data-dl]").onclick = () => { const a = document.createElement("a"); a.download = "Frase_MUJERES.png"; a.href = cv.toDataURL("image/png"); a.click(); };
  const sh = m.el.querySelector("[data-sh]");
  if (sh) sh.onclick = () => cv.toBlob(async bl => { try { await navigator.share({ files: [new File([bl], "Frase_MUJERES.png", { type: "image/png" })], text: frase }); } catch (e) {} });
}

/* ---------------- Cuaderno, frases, círculo ---------------- */
function respuestasPorSeccion() {
  const out = [];
  LIBRO.secciones.forEach(s => {
    if (!disponible(s)) return;
    const items = [];
    s.blocks.forEach((b, i) => {
      const k = s.id + ":" + i;
      if (b.t === "list" && b.write) b.items.forEach((t, j) => { const v = E.resp[k + ":" + j]; if (v && v.trim()) items.push([t, v]); });
      if (b.t === "pregunta") { const v = E.resp[k + ":0"]; if (v && v.trim()) items.push([b.text, v]); }
      if (b.t === "mapapoder") b.rows.forEach(([a]) => { const v = E.mapa[a]; if (v && (v.e || v.n)) items.push(["Mapa de poder · " + a, (v.e ? PODER[v.e][0] : "") + (v.n ? " — " + v.n : "")]); });
      if (b.t === "list" && b.widget === "vidareal") b.items.forEach((t, j) => { const v = E.vida[j]; if (v && (v.n || v.v)) items.push(["Mi vida real · " + t.split(":")[0], ["Me quita mucha energía", "Me quita energía", "Neutral", "Me da energía", "Me da mucha energía"][(v.v ?? 0) + 2] + (v.n ? " — " + v.n : "")]); });
    });
    if (items.length) out.push([s, items]);
  });
  return out;
}
function vistaCuaderno() {
  const g = respuestasPorSeccion(); const total = g.reduce((a, x) => a + x[1].length, 0);
  return `${barra(true)}${panelIndice("")}<main class="pagina"><span class="chip">Solo para ti</span><h1>Mi cuaderno</h1>
  <p class="lead" style="color:var(--texto2)">Aquí se reúne todo lo que has escrito en el libro: ${total} ${total === 1 ? "respuesta" : "respuestas"}. Se guarda únicamente en este dispositivo.</p>
  ${tarjetaIEBI()}
  <div class="fila"><button class="btn btn-vino" data-acc="cuad-descargar">Descargar mi cuaderno (PDF)</button><button class="btn btn-suave" data-acc="cuad-imprimir">Imprimir</button>${E.cartas.length ? `<a class="btn btn-borde" href="#/leer/epilogo">✉ ${E.cartas.length} ${E.cartas.length === 1 ? "carta sellada" : "cartas selladas"}</a>` : ""}</div>
  ${g.length ? g.map(([s, items]) => `<div class="cuad-sec"><h3>${esc(s.kicker)} · ${esc(s.title)}</h3>${items.map(([q, a]) => `<div class="cuad-item"><div class="q">${esc(q)}</div><div class="a">${esc(a)}</div></div>`).join("")}<a href="#/leer/${s.id}" style="font-size:.85rem">Volver al capítulo →</a></div>`).join("")
    : `<div class="vacio">Tu cuaderno está esperando tu primera respuesta.<br><a class="btn btn-oro" style="margin-top:1rem" href="#/leer/${continuar()}">Ir a la lectura</a></div>`}
  </main>`;
}
function htmlCuaderno() {
  const g = respuestasPorSeccion();
  return `<div style="font-family:Georgia,serif;color:#2B2023;max-width:720px;margin:auto"><h1 style="color:#6E1E2E;font-weight:normal">Mi cuaderno · MUJERES</h1><p style="color:#777">Editorial MIELSY · ${new Date().toLocaleDateString("es")}</p>
  ${g.map(([s, items]) => `<h2 style="color:#6E1E2E;font-weight:normal;border-bottom:1px solid #D8BE80">${esc(s.kicker)} · ${esc(s.title)}</h2>${items.map(([q, a]) => `<p style="color:#666;margin-bottom:2px"><i>${esc(q)}</i></p><p style="white-space:pre-wrap;margin-top:0">${esc(a)}</p>`).join("")}`).join("")}</div>`;
}
function imprimir(html) {
  let el = $("#imprimible"); if (!el) { el = document.createElement("div"); el.id = "imprimible"; document.body.appendChild(el); }
  el.innerHTML = html; document.body.classList.add("imprimir-propio");
  setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove("imprimir-propio"), 600); }, 80);
}
/* ---------------- PDF ---------------- */
function cargarLibrerias() {
  if (window.jspdf && window.html2canvas) return Promise.resolve();
  const una = src => new Promise((ok, mal) => { const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = () => mal(new Error("No se pudo preparar el PDF. Revisa tu conexión e inténtalo de nuevo.")); document.head.appendChild(sc); });
  return Promise.all([window.jspdf ? 0 : una("jspdf.umd.min.js"), window.html2canvas ? 0 : una("html2canvas.min.js")]);
}
const limpiarPDF = t => String(t || "").replace(/[✦❦◆✿✎✉★☼❄]/g, "•").replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, "");
async function conPDF(fn, nombre) {
  toast("Preparando tu PDF…");
  try { await cargarLibrerias(); await fn(); toast("PDF descargado: " + nombre); }
  catch (e) { console.error(e); toast(e.message || "No se pudo crear el PDF."); }
}
/* Un bloque visual (declaración) como página A4 exacta */
async function pdfVisual(html, archivo) {
  const caja = document.createElement("div");
  caja.style.cssText = "position:fixed;left:-10000px;top:0;width:794px;background:#fff;padding:48px";
  caja.innerHTML = html; document.body.appendChild(caja);
  try { await document.fonts.ready; } catch (e) {}
  const cv = await window.html2canvas(caja, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
  caja.remove();
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, m = 8; let w = W - m * 2, h = w * cv.height / cv.width;
  if (h > H - m * 2) { h = H - m * 2; w = h * cv.width / cv.height; }
  doc.addImage(cv.toDataURL("image/jpeg", .95), "JPEG", (W - w) / 2, (H - h) / 2, w, h);
  doc.save(archivo);
}
/* Documentos de texto con paginación (cuaderno, carta, guía) */
function pdfTexto(titulo, subtitulo, partes, archivo, opciones = {}) {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, M = 20, ancho = W - M * 2; let y = 0, pag = 1;
  const fondo = () => { if (opciones.pergamino) { doc.setFillColor(251, 244, 230); doc.rect(0, 0, W, H, "F"); } doc.setDrawColor(184, 150, 62); doc.setLineWidth(.4); doc.rect(8, 8, W - 16, H - 16); doc.setLineWidth(.15); doc.rect(10, 10, W - 20, H - 20); };
  const pie = () => { doc.setFont("times", "normal"); doc.setFontSize(8.5); doc.setTextColor(140, 109, 37); doc.text("MUJERES · Editorial MIELSY", M, H - 14); doc.text(String(pag), W - M, H - 14, { align: "right" }); };
  const nueva = () => { pie(); doc.addPage(); pag++; fondo(); y = M + 6; };
  const espacio = n => { if (y + n > H - 24) nueva(); };
  fondo();
  doc.setFont("times", "normal"); doc.setFontSize(9); doc.setTextColor(140, 109, 37); doc.text("EDITORIAL MIELSY  ·  MUJERES", W / 2, 26, { align: "center", charSpace: .8 });
  doc.setFont("times", "bold"); doc.setFontSize(24); doc.setTextColor(110, 30, 46);
  y = 38; doc.splitTextToSize(limpiarPDF(titulo), ancho).forEach(l => { doc.text(l, W / 2, y, { align: "center" }); y += 10; });
  if (subtitulo) { doc.setFont("times", "italic"); doc.setFontSize(11.5); doc.setTextColor(91, 76, 80); doc.text(limpiarPDF(subtitulo), W / 2, y, { align: "center" }); y += 6; }
  doc.setDrawColor(184, 150, 62); doc.setLineWidth(.3); doc.line(W / 2 - 25, y + 2, W / 2 + 25, y + 2); y += 12;
  partes.forEach(p => {
    if (p.h) { espacio(18); y += 3; doc.setFont("times", "bold"); doc.setFontSize(15); doc.setTextColor(110, 30, 46); doc.splitTextToSize(limpiarPDF(p.h), ancho).forEach(l => { doc.text(l, M, y); y += 7; }); doc.setDrawColor(216, 190, 128); doc.line(M, y - 4, W - M, y - 4); y += 2; }
    if (p.q) { doc.setFont("times", "italic"); doc.setFontSize(10.5); doc.setTextColor(91, 76, 80); doc.splitTextToSize(limpiarPDF(p.q), ancho).forEach(l => { espacio(6); doc.text(l, M, y); y += 5; }); y += 1; }
    if (p.a !== undefined) {
      doc.setFont("times", opciones.cursiva ? "italic" : "normal"); doc.setFontSize(opciones.grande ? 13.5 : 11.5); doc.setTextColor(43, 32, 35);
      const lh = opciones.grande ? 7.2 : 5.8;
      String(p.a).split("\n").forEach(par => { const ls = par.trim() ? doc.splitTextToSize(limpiarPDF(par), ancho) : [""]; ls.forEach(l => { espacio(lh); doc.text(l, M, y); y += lh; }); y += 1.8; });
      y += 4;
    }
    if (p.lista) { doc.setFont("times", "normal"); doc.setFontSize(11.5); doc.setTextColor(43, 32, 35); p.lista.forEach((it, i) => { const ls = doc.splitTextToSize(limpiarPDF(it), ancho - 7); espacio(6 * ls.length); doc.text((p.num ? (i + 1) + "." : "•"), M + 1, y); ls.forEach(l => { doc.text(l, M + 7, y); y += 5.8; }); }); y += 3; }
  });
  pie(); doc.save(archivo);
}
function partesCuaderno() {
  const out = [];
  respuestasPorSeccion().forEach(([s, items]) => { out.push({ h: s.kicker + " · " + s.title }); items.forEach(([q, a]) => out.push({ q, a })); });
  if (E.decl) { const d = E.decl; const l = d.txt.filter((_, j) => d.sel[j]).concat(d.extra.filter(x => x.trim())); if (l.length) out.push({ h: "Mi declaración personal" }, { lista: l }); }
  return out;
}
function vistaFrases() {
  return `${barra(true)}${panelIndice("")}<main class="pagina"><span class="chip">Tu colección</span><h1>Mis frases</h1>
  <p class="lead" style="color:var(--texto2)">Las frases que guardaste mientras leías. Conviértelas en tarjetas para tu teléfono o para regalar.</p>
  ${E.frases.length ? `<div class="frases-grid">${E.frases.map(fraseHTML).join("")}</div>` : `<div class="vacio">Aún no has guardado frases. Busca el botón «♡ Guardar» en las tarjetas doradas del libro.</div>`}</main>`;
}
function vistaCirculo() {
  if (TIPO !== "G" || !GUIA) return `${barra(true)}${panelIndice("")}<main class="pagina"><h1>Guía para círculos</h1><div class="cerrado"><div class="cand">◎</div><h3>Incluida en la Edición Facilitadora</h3><p>Ocho sesiones listas para facilitar con grupos de mujeres, aulas o equipos.</p><a class="btn btn-oro" href="#/" data-acc="ir-tienda">Ver ediciones</a></div></main>`;
  return `${barra(true)}${panelIndice("")}<main class="pagina"><span class="chip">Edición Facilitadora</span><h1>${esc(GUIA.titulo)}</h1>
  ${GUIA.intro.map(p => `<p class="lead" style="color:var(--texto2)">${esc(p)}</p>`).join("")}
  <div class="caja callout"><span class="lab">Acuerdos del círculo</span><ul class="lista">${GUIA.acuerdos.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div>
  ${GUIA.sesiones.map((s, i) => `<details class="sesion" ${i === 0 ? "open" : ""}><summary><span class="n">${i + 1}</span><div><small style="color:var(--texto2)">${esc(s.lectura)} · ${esc(s.duracion)}</small><h3>${esc(s.titulo)}</h3></div></summary>
    <div class="cuerpo"><div class="momento"><b>Propósito</b>${esc(s.proposito)}</div><div class="momento"><b>Apertura (10 min)</b>${esc(s.apertura)}</div>
    <div class="momento"><b>Conversación (35 min)</b><ol>${s.preguntas.map(q => `<li>${esc(q)}</li>`).join("")}</ol></div>
    <div class="momento"><b>Dinámica (20 min)</b>${esc(s.dinamica)}</div><div class="momento"><b>Cierre (10 min)</b>${esc(s.cierre)}</div>
    <div class="momento"><b>Para la próxima sesión</b>${esc(s.tarea)}</div></div></details>`).join("")}
  <div class="fila"><button class="btn btn-vino" data-acc="guia-pdf">Descargar la guía (PDF)</button><button class="btn btn-suave" data-acc="guia-imprimir">Imprimir</button></div></main>`;
}

/* ---------------- EAN-13 ---------------- */
function ean13(isbn) {
  const d = String(isbn).replace(/\D/g, ""); if (d.length !== 13) return "";
  const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  const G = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
  const R = L.map(x => x.replace(/./g, c => c === "0" ? "1" : "0"));
  const P = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
  let bits = "101"; const p = P[+d[0]];
  for (let i = 1; i <= 6; i++) bits += (p[i - 1] === "L" ? L : G)[+d[i]];
  bits += "01010"; for (let i = 7; i <= 12; i++) bits += R[+d[i]]; bits += "101";
  let r = ""; for (let i = 0; i < bits.length; i++) if (bits[i] === "1") { const g = i < 3 || (i >= 45 && i < 50) || i >= 92; r += `<rect x="${10 + i * 1.6}" y="4" width="1.6" height="${g ? 62 : 56}"/>`; }
  const isbnTxt = String(isbn);
  return `<svg width="176" height="92" viewBox="0 0 176 92"><text x="88" y="-2" font-size="0">.</text>${r}<text x="88" y="82" text-anchor="middle" font-size="11" font-family="monospace">ISBN ${esc(isbnTxt)}</text></svg>`;
}

/* ---------------- Eventos globales ---------------- */
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-acc],[data-tema],[data-tam],[data-moneda],[data-frase],[data-tarjeta],[data-campo],[data-sug],[data-abrir],[data-pago]");
  if (!t) return;
  if (t.dataset.tema) { E.tema = t.dataset.tema; guardar(); aplicarTema(); $$("[data-tema]").forEach(b => b.classList.toggle("on", b.dataset.tema === E.tema)); return; }
  if (t.dataset.tam) { E.tam = Math.min(1.5, Math.max(.95, E.tam + (t.dataset.tam === "+" ? .06 : -.06))); guardar(); aplicarTema(); return; }
  if (t.dataset.frase !== undefined) {
    const f = t.dataset.frase; const i = E.frases.indexOf(f);
    if (i >= 0) E.frases.splice(i, 1); else E.frases.push(f); guardar();
    $$(`[data-frase]`).filter(b => b.dataset.frase === f).forEach(b => { const on = E.frases.includes(f); b.classList.toggle("on", on); b.textContent = on ? "♥ Guardada" : "♡ Guardar"; });
    toast(E.frases.includes(f) ? "Frase guardada en «Mis frases»." : "Frase quitada de tu colección."); return;
  }
  if (t.dataset.tarjeta !== undefined) { tarjeta(t.dataset.tarjeta); return; }
  if (t.dataset.campo) { const box = t.nextElementSibling; box.classList.toggle("oculto"); if (!box.classList.contains("oculto")) box.querySelector("textarea").focus(); return; }
  if (t.dataset.sug) { const ta = $("#carta-txt"); ta.value += (ta.value ? "\n\n" : "") + t.dataset.sug + "\n"; ta.focus(); E.cartaBorrador = ta.value; guardar(); return; }
  if (t.dataset.abrir) {
    const c = E.cartas[+t.dataset.abrir]; const falta = new Date(c.abrir) > new Date();
    if (falta && !confirm("Esta carta todavía no llega a su fecha. ¿Quieres abrirla de todos modos?")) return;
    const m = modal(`<h3 style="font-family:var(--serif);font-size:1.8rem;margin:0;color:var(--vino)">Carta del ${new Date(c.fecha).toLocaleDateString("es")}</h3><div class="carta-papel" style="margin-top:1rem"><div style="font-family:'Caveat',cursive;font-size:1.4rem;white-space:pre-wrap;line-height:32px">${esc(c.texto)}</div></div><div class="fila"><button class="btn btn-suave" data-dlc>Descargar en PDF</button><button class="btn btn-borde" data-del>Eliminar carta</button></div>`);
    m.el.querySelector("[data-dlc]").onclick = () => conPDF(() => pdfTexto("Carta a la mujer que seré", "Escrita el " + new Date(c.fecha).toLocaleDateString("es") + " · para abrir el " + new Date(c.abrir).toLocaleDateString("es"), [{ a: c.texto }], "Carta_a_la_mujer_que_sere.pdf", { pergamino: true, cursiva: true, grande: true }), "Carta_a_la_mujer_que_sere.pdf");
    m.el.querySelector("[data-del]").onclick = () => { if (confirm("¿Eliminar esta carta?")) { E.cartas.splice(+t.dataset.abrir, 1); guardar(); m.cerrar(); $("#sobres").innerHTML = sobres(); } };
    return;
  }
  const a = t.dataset.acc;
  if (a === "indice") { $("#panel").classList.add("abierto"); $("#velo").classList.add("on"); }
  if (a === "cerrar-panel") cerrarPanel();
  if (a === "entrar" || a === "modal-codigo") ventanaEntrar();
  if (a === "ir-tienda") { ev.preventDefault(); location.hash = "#/"; setTimeout(() => { const s = $("#tienda"); if (s) s.scrollIntoView({ behavior: "smooth" }); }, 120); }
  if (a === "instalar") instalar();
  if (a === "cuad-descargar") conPDF(() => { const p = partesCuaderno(); if (!p.length) throw new Error("Tu cuaderno todavía está vacío."); pdfTexto("Mi cuaderno", "Respuestas escritas el " + new Date().toLocaleDateString("es"), p, "Mi_cuaderno_MUJERES.pdf"); }, "Mi_cuaderno_MUJERES.pdf");
  if (a === "cuad-imprimir") imprimir(htmlCuaderno());
  if (a === "guia-pdf") conPDF(() => {
    const p = [{ a: GUIA.intro.join("\n") }, { h: "Acuerdos del círculo" }, { lista: GUIA.acuerdos }];
    GUIA.sesiones.forEach((x, i) => p.push({ h: "Sesión " + (i + 1) + " · " + x.titulo }, { q: x.lectura + " · " + x.duracion }, { q: "Propósito", a: x.proposito }, { q: "Apertura (10 min)", a: x.apertura }, { q: "Conversación (35 min)" }, { lista: x.preguntas, num: true }, { q: "Dinámica (20 min)", a: x.dinamica }, { q: "Cierre (10 min)", a: x.cierre }, { q: "Para la próxima sesión", a: x.tarea }));
    pdfTexto(GUIA.titulo, "Edición Facilitadora · 8 sesiones", p, "Guia_circulos_MUJERES.pdf");
  }, "Guia_circulos_MUJERES.pdf");
  if (a === "guia-imprimir") imprimir(`<div style="font-family:Georgia">${$(".pagina").innerHTML}</div>`);
  if (a === "decl-add") { const v = $("#decl-nueva").value.trim(); if (!v) return; E.decl.extra.push(v); guardar(); const y = scrollY; render(); scrollTo(0, y); }
  if (a === "decl-ver") verDeclaracion();
  if (a === "carta-sellar") sellarCarta();
});
function cerrarPanel() { const p = $("#panel"); if (p) { p.classList.remove("abierto"); $("#velo").classList.remove("on"); } }
document.addEventListener("click", ev => { if (ev.target.id === "velo") cerrarPanel(); });
document.addEventListener("input", ev => {
  const t = ev.target;
  if (t.matches("textarea.resp")) {
    E.resp[t.dataset.k] = t.value; guardar();
    const g = t.nextElementSibling; g.classList.add("v"); clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove("v"), 1400);
    const tg = t.closest(".escribir").querySelector(".toggle"); const h = !!t.value.trim(); tg.classList.toggle("hecho", h); tg.textContent = h ? "✓ Mi respuesta" : "✎ Escribir mi respuesta";
    const pref = t.dataset.k.split(":").slice(0, 2).join(":"); const c = document.querySelector(`[data-cont="${pref}"]`);
    if (c) { const ol = c.previousElementSibling; const tot = $$("textarea.resp", ol).length; const hh = $$("textarea.resp", ol).filter(x => x.value.trim()).length; c.textContent = `${hh} de ${tot} respondidas`; }
  }
  if (t.closest(".mp-area") && t.type === "text") { const a = t.closest(".mp-area").dataset.area; E.mapa[a] = Object.assign(E.mapa[a] || {}, { n: t.value }); guardar(); }
  if (t.closest(".vr-area")) { const j = t.closest(".vr-area").dataset.j; const o = E.vida[j] || {}; if (t.type === "range") o.v = +t.value; else o.n = t.value; E.vida[j] = o; guardar(); dibujarVida(); }
  if (t.id === "carta-txt") { E.cartaBorrador = t.value; guardar(); }
  if (t.id === "decl-nombre") { E.decl.nombre = t.value; guardar(); }
  if (t.matches("#decl-items span[contenteditable]")) { if (t.dataset.j !== undefined) E.decl.txt[+t.dataset.j] = t.textContent; else E.decl.extra[+t.dataset.x] = t.textContent; guardar(); }
});
document.addEventListener("change", ev => {
  const t = ev.target;
  if (t.matches("#decl-items input[type=checkbox]")) { E.decl.sel[+t.dataset.j] = t.checked; guardar(); }
  if (t.id === "carta-plazo") $("#carta-fecha").classList.toggle("oculto", t.value !== "f");
});
document.addEventListener("click", ev => {
  const b = ev.target.closest(".estados button"); if (!b) return;
  const a = b.closest(".mp-area").dataset.area; E.mapa[a] = Object.assign(E.mapa[a] || {}, { e: b.dataset.v }); guardar();
  $$("button", b.parentElement).forEach(x => x.classList.toggle("on", x === b)); dibujarFlor();
});
function verDeclaracion() {
  const d = E.decl; const lineas = d.txt.filter((_, j) => d.sel[j]).concat(d.extra.filter(x => x.trim()));
  const html = `<div style="font-family:'Cormorant Garamond',Georgia,serif;background:#FBF3E2;color:#3B2A1E;padding:44px 48px;border:2px solid #B8963E;outline:1px solid #B8963E;outline-offset:-10px;text-align:center">
    <div style="letter-spacing:.3em;font-size:12px;color:#8c6d25;font-family:Jost,sans-serif">EDITORIAL MIELSY · MUJERES</div>
    <h2 style="font-weight:500;font-size:30px;color:#6E1E2E;margin:.4em 0">Declaración personal de una mujer que se crece</h2>
    <div style="text-align:left;font-size:19px;line-height:1.5;margin:1.2em auto;max-width:560px">${lineas.map(l => `<p style="margin:.35em 0">✦ ${esc(l)}</p>`).join("")}</div>
    <div style="margin-top:2em;font-size:26px;font-style:italic;color:#6E1E2E">${esc(d.nombre || "")}</div>
    <div style="border-top:1px solid #B8963E;width:260px;margin:.2em auto 0;font-size:13px;font-family:Jost,sans-serif;color:#7A5B3A;padding-top:4px">Firma · ${new Date().toLocaleDateString("es")}</div></div>`;
  const m = modal(`${html}<div class="fila"><button class="btn btn-vino" data-d>Descargar en PDF</button><button class="btn btn-suave" data-p>Imprimir</button></div>`);
  m.el.querySelector(".caja-m").style.maxWidth = "720px";
  m.el.querySelector("[data-p]").onclick = () => imprimir(html);
  m.el.querySelector("[data-d]").onclick = () => conPDF(() => pdfVisual(html, "Mi_declaracion_personal_MUJERES.pdf"), "Mi_declaracion_personal_MUJERES.pdf");
}
function sellarCarta() {
  const txt = ($("#carta-txt").value || "").trim(); if (txt.length < 20) { toast("Escribe un poco más antes de sellar tu carta."); return; }
  const pl = $("#carta-plazo").value; const hoy = new Date();
  const abrir = pl === "f" ? new Date($("#carta-fecha").value) : new Date(hoy.getFullYear() + (+pl), hoy.getMonth(), hoy.getDate());
  E.cartas.push({ texto: txt, fecha: hoy.toISOString(), abrir: abrir.toISOString() }); E.cartaBorrador = ""; guardar();
  $("#carta-txt").value = ""; const s = $("#sobres"); s.innerHTML = sobres(); s.lastElementChild.classList.add("sellando");
  toast("Tu carta quedó sellada. Te esperará en este dispositivo.");
}

/* ---------------- Protección ---------------- */
if (!REV) {
  const libre = el => el && el.closest && el.closest("textarea,input,[contenteditable],.carta-papel,.cuad-item");
  ["copy", "cut"].forEach(e => document.addEventListener(e, ev => { if (!libre(ev.target) && location.hash.startsWith("#/leer")) { ev.preventDefault(); toast("El texto del libro está protegido. Tus respuestas sí puedes copiarlas."); } }));
  document.addEventListener("contextmenu", ev => { if (!libre(ev.target) && ev.target.closest(".lector,.hero,.frase")) ev.preventDefault(); });
  document.addEventListener("dragstart", ev => { if (ev.target.tagName === "IMG") ev.preventDefault(); });
  document.addEventListener("keydown", ev => {
    const k = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && ["p", "s", "u"].includes(k)) { ev.preventDefault(); toast("Puedes imprimir tu cuaderno, tu declaración y tu carta desde sus botones."); }
    if ((ev.ctrlKey || ev.metaKey) && ["a", "c"].includes(k) && !libre(ev.target) && location.hash.startsWith("#/leer")) ev.preventDefault();
  });
}

/* ---------------- Instalación (PWA) ---------------- */
let promptInstalar = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); promptInstalar = e; });
function instalar() {
  if (promptInstalar) { promptInstalar.prompt(); promptInstalar = null; return; }
  modal(`<h3 style="font-family:var(--serif);font-size:1.8rem;margin:0;color:var(--vino)">Instalar MUJERES</h3>
    <p><b>iPhone o iPad (Safari):</b> toca el botón Compartir <span style="font-size:1.2em">⎋</span> y elige «Agregar a pantalla de inicio».</p>
    <p><b>Android (Chrome):</b> menú ⋮ → «Instalar aplicación» o «Agregar a la pantalla principal».</p>
    <p><b>Computadora (Chrome o Edge):</b> icono de instalar en la barra de direcciones, a la derecha.</p>`);
}


/* ---------------- Enrutador ---------------- */
function render() {
  cerrarPanel(); window.onscroll = null;
  const h = location.hash.replace(/^#\/?/, ""); const [ruta, a, b] = h.split("/");
  const app = $("#app");
  if (ruta === "leer") { app.innerHTML = vistaLector(a, b); montarLector(b); }
  else if (ruta === "cuaderno") { app.innerHTML = vistaCuaderno(); scrollTo(0, 0); }
  else if (ruta === "frases") { app.innerHTML = vistaFrases(); scrollTo(0, 0); }
  else if (ruta === "circulo") { app.innerHTML = vistaCirculo(); scrollTo(0, 0); }
  else {
    app.innerHTML = vistaPortada(); montarPortada();
    window.onscroll = () => { const br = $(".barra"); if (br) br.classList.toggle("solida", scrollY > 80); };
    if (h && !h.includes("/")) { const el = document.getElementById(h); if (el) setTimeout(() => el.scrollIntoView(), 50); }
  }
  marcaAgua();
}
window.addEventListener("hashchange", () => {
  const h = location.hash;
  if (["#tienda", "#codigo", "#escalera"].includes(h) && $(".hero")) { const el = $(h); if (el) el.scrollIntoView({ behavior: "smooth" }); return; }
  render();
});
aplicarTema();
(async () => {
  try { await desbloquearAula(); } catch (e) { console.error("acceso", e); }
  if (E.codigo) { delete E.codigo; guardar(); }
  render();
  if (REV) { const r = document.createElement("div"); r.className = "aviso-rev"; r.textContent = "VISTA DE REVISIÓN · todo desbloqueado · no publicar"; document.body.appendChild(r); }
})();
})();
