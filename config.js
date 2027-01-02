/* Aula Mielsy® — configuración. Es el único archivo que se edita para agregar libros o publicaciones.
   API_URL es la MISMA dirección del servidor de la tienda de 365 Fábulas (no se cambia nada de los pagos). */
window.AULA_MIELSY = {
  CENTRAL_API_URL: 'https://script.google.com/macros/s/AKfycby2aHTFEx3BG7csPexzW5NVwz3Tx2Zuj8kMgnrF6YHk-_S8EYxJcY14oEw_WRi00UZE/exec', // dirección /exec de la CENTRAL DE PAGOS (se pega cuando esté instalada). Sirve a comprar.html
  API_URL: 'https://script.google.com/macros/s/AKfycby2aHTFEx3BG7csPexzW5NVwz3Tx2Zuj8kMgnrF6YHk-_S8EYxJcY14oEw_WRi00UZE/exec?producto=FABULAS365',
  TIENDA_URL: 'fabulas365/index.html',
  LECTOR_URL: 'fabulas365/app.html',
  IEBI_URL: 'https://ecosistema-mielsy.github.io/app/iebi.html',
  IEBI_LECTORES_URL: 'https://ecosistema-mielsy.github.io/app/iebi.html?org=ORG365F', // canal «365 Fábulas» en MIELSY Clínico
  SOPORTE: 'direccion@mielsy.org',
  HOJA_ADMIN_URL: '', // opcional: enlace de la hoja de la tienda (solo si la hoja NO está compartida con nadie más)

  /* Libros del catálogo. usaPreciosTienda: los precios se leen en vivo de la hoja de la tienda. */
  /* Cada libro tiene su enlace directo: https://aula.mielsy.org/#libro-<id>
     Botones: «Probar gratis» (muestra) · «Comprar» · «Ya lo tengo: entrar».
     - 365 Fábulas: usaPreciosTienda (sigue vendiéndose en su tienda actual).
     - Libros nuevos: producto = código de la hoja «Productos» de la central; precios y compra salen de la central. */
  /* Espacios del catálogo. Cada ficha lleva espacio ('infantil', 'general', 'empresarial', 'investigacion'
     o varios: ['infantil', 'general']) y tipo ('libro', 'curso', 'diplomado', 'juego', 'programa').
     Un espacio aparece como botón cuando tiene al menos MIN_POR_ESPACIO fichas.
     Enlaces directos: …/aula-mielsy/#infantil · #general · #empresarial · #investigacion · #libro-<id>
     Otros campos: sinVenta: true (gratis, sin precios ni «Comprar») · pagina: 'bienestar' (lleva a una sección del Aula). */
  MIN_POR_ESPACIO: 2,
  LIBROS: [
    {
      id: 'fabulas365',
      titulo: '365 Fábulas MIELSY®',
      etiqueta: 'Libro digital',
      descripcion: '¿Y si cada día empezara con una pequeña historia que te deja pensando? Una fábula ilustrada para cada día del año, con actividades que respondes en la pantalla y un diario personal donde guardas lo que descubres. Cuida tus 13 dimensiones del bienestar a solas, en familia o en el aula.',
      isbn: '978-9929-8423-2-8',
      portada: 'portada-365-fabulas.webp',
      muestra: 'fabulas365/app.html?demo',
      usaPreciosTienda: true,
      espacio: 'general', tipo: 'libro'
    },
       {
      id: 'coleccion13',
      titulo: 'Trece Puertas: Fábulas MIELSY®',
      etiqueta: 'Colección · 13 volúmenes · US$2 cada uno',
      descripcion: 'Trece puertas, trece dimensiones de tu vida. ¿Cuál necesitas abrir primero? Haz gratis el IEBI-M13 y tu resultado te lo dirá. Cada volumen une fábulas ilustradas con actividades interactivas, y es tuyo para siempre.',
      isbn: '',
      portada: 'portada-coleccion13.webp',
      muestra: 'coleccion.html',
      lector: 'coleccion.html#estante',
      producto: 'COL13',
      espacio: 'general', tipo: 'libro'
    },
    {
      id: 'bienestar30',
      titulo: 'Bienestar integral · 30 días',
      etiqueta: 'Programa',
      descripcion: '¿Sabes cuál de las 13 dimensiones de tu vida necesita más atención hoy? Descúbrelo con el IEBI-M13 y recibe un plan de 30 días hecho para ti, con 5 minutos diarios. Tu plan te acompaña en el teléfono: marcas lo que hiciste, anotas cómo te sentiste y ves crecer tu avance. Al día 30 vuelves a medirte y ves cuánto avanzaste.',
      pagina: 'bienestar', boton: 'Conocer el programa ›', precio: 9.99, notaPrecio: 'Incluye la evaluación inicial, el plan de 30 días y la reevaluación del día 30.',
      espacio: 'general', tipo: 'programa'
    }
    ,{
      id: 'fab13',
      titulo: 'Las 13 Fábulas del Bienestar MIELSY®',
      etiqueta: 'Libro digital gratuito',
      descripcion: 'Trece personajes te esperan, cada uno con una lección sobre una dimensión de tu vida. Estas fábulas no solo se leen: respiras con una guía, haces una pausa, reflexionas y terminas con un juego interactivo. Completo y gratis, para empezar hoy.',
      isbn: '',
      portada: 'portada-fab13.webp',
      muestra: 'libros/fab13/',
      lector: 'libros/fab13/',
      sinVenta: true,
      espacio: 'general', tipo: 'libro'
    }
    ,{
      id: 'dnaph',
      titulo: 'Diplomado en Neurociencia Aplicada al Potencial Humano',
      etiqueta: 'Diplomado · 60 horas',
      descripcion: 'La inteligencia artificial cambia el trabajo; lo que te hace insustituible es lo más humano que tienes. Comprende cómo funciona tu cerebro y potencia tu comunicación, tu pensamiento crítico, tu manejo de las emociones y tu liderazgo. Aprendes con conferencias, cómics, juegos, retos y lecturas que puedes escuchar: 60 horas a tu ritmo, con evaluación de tu bienestar antes y después, plan de 30 días y certificado verificable. El módulo 0 es gratis: empieza hoy.',
      isbn: '',
      portada: 'libros/dnaph/portada-dnaph.webp',
      muestra: 'libros/dnaph/#/registro',
      lector: 'libros/dnaph/',
      producto: 'DNAPH', palabra: 'dnaph', accionPrecios: 'dnaphPrecios',
      espacio: ['general', 'empresarial'], tipo: 'diplomado'
    },
    {
      id: 'fpc',
      titulo: 'Laboratorio de Epistemología · Formar para cuidar',
      etiqueta: 'Laboratorio interactivo · para tu investigación',
      descripcion: '¿Desde dónde miras tu investigación, y sabrías defenderlo frente a un tribunal? En este laboratorio no estudias la epistemología: la aplicas a tu propia tesis. Recorres cuatro estaciones con juegos, ruletas, retos y tarjetas que se voltean, y cada respuesta que escribes se convierte en la matriz epistemológica de tu investigación, lista para imprimir. Terminas con una evaluación integradora y tu certificado. La introducción y la estación 1 son gratis: empieza hoy.',
      isbn: '',
      portada: 'libros/fpc/portada-fpc.webp',
      muestra: 'libros/fpc/#inicio',
      lector: 'libros/fpc/',
      producto: 'FPC', palabra: 'fpc',
      espacio: 'investigacion', tipo: 'curso'
    },
    {
      id: 'tesis',
      titulo: 'Tesis con Propósito',
      etiqueta: 'Plataforma de tesis · protocolo, tesis y artículo',
      descripcion: '¿Y si llegaras a tu defensa habiendo defendido ya cada parte de tu tesis? Aquí construyes tu protocolo, tu tesis y tu artículo paso a paso, con la norma de tu universidad o de tu revista. Buscas en bases científicas reales lo publicado en los últimos cinco años, ordenado por pertinencia. Tú eliges cómo usar la IA: escribes tú y te cuestiona, o redacta contigo desde tus ideas, en español científico. En cada estación, un tribunal simulado te pregunta, por escrito o de viva voz, y te califica. Descargas cada parte, o todo, en Word o en PDF. La idea, el problema y la pregunta son gratis: empieza hoy.',
      isbn: '',
      portada: 'libros/tesis/portada-tesis.webp',
      muestra: 'libros/tesis/#inicio',
      lector: 'libros/tesis/',
      producto: 'TCP', palabra: 'tcp',
      espacio: 'investigacion', tipo: 'curso'
    }
    ,{
      id: 'amorguerra',
      titulo: 'Entre el amor y la guerra',
      etiqueta: 'Libro digital · memorias',
      descripcion: 'Una joven médica cubana deja a su hija de cuatro años para reunirse con su esposo, piloto de combate, en la Angola en guerra de 1987. Rosaida Leyva Ramírez cuenta en primera persona el deber, la distancia, el miedo y el regreso. En cada capítulo la lectura se detiene en el momento en que su vida se decide, y tú escribes qué habrías hecho. La introducción y el capítulo 1 son gratis.',
      isbn: '',
      portada: 'libros/amor-guerra/portada-amor-guerra.webp',
      muestra: 'libros/amor-guerra/#intro',
      lector: 'libros/amor-guerra/',
      producto: 'EAYG', palabra: 'eayg',
      espacio: 'general', tipo: 'libro'
    }
    ,{
      id: 'm5m',
      titulo: 'Mis 5 Minutos MIELSY®',
      etiqueta: 'Libro digital interactivo · 31 días',
      descripcion: '¿Tienes cinco minutos? Es todo lo que necesitas para volver a ti. Durante 31 días, cada día trae cinco microactividades de un minuto: respirar, soltar tensión, ordenar la mente, cuidar tus vínculos, elegir. El libro te guía con reloj y campana, te pregunta cómo llegas y cómo te vas, y guarda las prácticas que te sirven. Los días 1 y 2 son gratis. Libro completo: US$4.99; con tu evaluación IEBI-M13 y tu plan de 30 días: US$12.99.',
      isbn: '',
      portada: 'libros/m5m/portada-m5m.webp',
      muestra: 'libros/m5m/',
      lector: 'libros/m5m/',
      producto: 'M5M', palabra: 'm5m',
      espacio: 'general', tipo: 'libro'
    }
    ,{
      id: 'respira',
      titulo: 'Respira, siente y organiza',
      etiqueta: 'Guía interactiva · Respiración, emociones y tiempo',
      descripcion: 'Aprende a respirar según lo que estás viviendo: siete técnicas guiadas, con un círculo que respira contigo, y qué hacer tras un susto, antes de un examen o al terminar la jornada. La guía completa añade tres secciones: Siente, con el termómetro de 32 emociones, la rueda de emociones, los pasos PARA y el diario emocional; Organiza, con la matriz de tareas, los bloques de estudio y el planificador de semana, mes y año; y Juegos, con cinco juegos para practicar. Inicio y Respira son gratis. Guía completa: US$5.99; con el libro Mis 5 Minutos MIELSY®: US$8.99.',
      portada: 'libros/respira/portada-respira.webp',
      muestra: 'libros/respira/',
      lector: 'libros/respira/',
      producto: 'RSP', palabra: 'rsp',
      espacio: 'general', tipo: 'programa'
    }
    ,{
      id: 'mujeres',
      titulo: 'MUJERES: ¿Cómo crecerse y empoderarse en una sociedad competitiva?',
      etiqueta: 'Libro digital · Miday Columbié Pileta y María Aurelia Lazo Pérez',
      descripcion: 'Crecerse no es endurecerse. Un libro para volver a elegirse: seis capítulos y un epílogo sobre autoestima, liderazgo, familia, competencia y reinvención, con más de 200 preguntas para responder en la página, un mapa de poder personal, el mapa de tu vida real, tu declaración personal y una carta sellada a la mujer que serás. La introducción y el capítulo 1 son gratis. Libro: US$9.99; también en paquetes con el IEBI-M13, Mis 5 Minutos MIELSY® y 365 Fábulas MIELSY®, y en Edición Facilitadora para círculos de lectura.',
      portada: 'libros/mujeres/portada-mujeres.webp',
      muestra: 'libros/mujeres/',
      lector: 'libros/mujeres/',
      producto: 'MUJ', palabra: 'muj',
      espacio: 'general', tipo: 'libro'
    }
    ,{
      id: 'biblioteca',
      titulo: 'Biblioteca de Investigación en Salud',
      etiqueta: 'Colección de 8 libros · Bayarre Vea y Columbié Pileta, editores',
      descripcion: 'Investigar es más fácil cuando sabes por dónde empezar. Ocho libros de metodología, bioestadística y epidemiología aplicadas a la salud: del protocolo y la estadística descriptiva a las pruebas paramétricas, la regresión, las series temporales, la validación de instrumentos, las pruebas diagnósticas, los ensayos clínicos y el análisis de supervivencia. Con una brújula que te lleva a la página exacta, un buscador en todos los libros y 20 actividades interactivas. Gratis: la muestra de cada libro, el buscador, la brújula y el laboratorio. Biblioteca completa: US$39.99.',
      portada: 'libros/biblioteca/portada-biblioteca.webp',
      muestra: 'libros/biblioteca/',
      lector: 'libros/biblioteca/',
      producto: 'BIB', palabra: 'bib',
      espacio: 'investigacion', tipo: 'libro'
    }
    ,{
      id: 'ddato',
      titulo: 'Del Dato a la Evidencia',
      etiqueta: 'Diplomado · 310 horas · 11 módulos · certificado verificable',
      descripcion: '¿Tienes los datos, pero no sabes cómo convertirlos en evidencia que se publique? En 11 módulos recorres todo el camino: del problema al protocolo, la ética, la estadística descriptiva, el muestreo y la validación de instrumentos, las pruebas paramétricas y no paramétricas, la regresión, las pruebas diagnósticas, los ensayos y la supervivencia, la revisión sistemática y la publicación. Con 21 calculadoras «Hazlo con tus datos», laboratorios interactivos, examen final, trabajo final integrador y certificado verificable. Incluye la Biblioteca de Investigación en Salud (8 libros). Gratis: los módulos 0 y 1, el diagnóstico inicial y la calculadora de tamaño de muestra. Diplomado: US$89. Paquete Del Dato al Bienestar (con IEBI-M13, Mis 5 Minutos y Respira): US$99.',
      portada: 'libros/ddato/portada-ddato.webp',
      muestra: 'libros/ddato/',
      lector: 'libros/ddato/',
      producto: 'DDATO', palabra: 'ddato',
      espacio: ['investigacion', 'empresarial'], tipo: 'diplomado'
    }
    ,{
      id: 'metas',
      titulo: 'Metas con Propósito',
      etiqueta: 'Diplomado gratuito · 40 horas · certificado',
      descripcion: '¿Sabes a dónde quieres llegar, pero te cuesta sostener el camino? En ocho módulos conviertes las ideas más útiles de la superación personal en rutinas que sí se sostienen: hábitos, mañanas con energía, tu relación con el dinero, soltar emociones, el poder de la palabra y tu propósito. Cada idea viene contrastada con la ciencia, con ejercicios que se guardan en tu cuenta y un plan final de 66 días. Gratis y completo, con certificado verificable.',
      portada: 'libros/metas/portada-metas.webp',
      muestra: 'libros/metas/',
      sinVenta: true, notaVenta: 'Gratis y completo, con certificado. Solo necesitas tu correo para guardar tu avance.',
      espacio: 'general', tipo: 'diplomado'
    }
    ,{
      id: 'fe',
      titulo: 'El Poder del Hombre con Fe Inamovible',
      etiqueta: 'Libro digital interactivo · 28 historias',
      descripcion: '¿De dónde saca la gente la fuerza para seguir cuando no hay ninguna garantía? Veintiocho historias de fe, perseverancia y propósito, de los héroes de Hebreos 11 a una matemática que calculó el camino a la Luna y un preso político que salió sin odio. No es un libro que se lee: se trabaja. Respondes las preguntas de cada capítulo, juegas a recordar quién sostuvo cada fe, haces el Test de los 4 patrones y terminas escribiendo tu propio capítulo 29. El prólogo, la introducción y el capítulo 1 son gratis. Libro completo: US$9.99; con tu evaluación IEBI-M13 y tu plan de 30 días: US$16.99.',
      isbn: '',
      portada: 'libros/fe/portada-fe.webp',
      muestra: 'libros/fe/#/leer/prologo',
      lector: 'libros/fe/',
      producto: 'FIN', palabra: 'fin',
      espacio: 'general', tipo: 'libro'
    }
    ,{
      id: 'aventuras',
      titulo: 'Aventuras Científicas MIELSY®',
      etiqueta: 'Libro digital interactivo · niños de 9 a 12 años · para la familia y el docente',
      descripcion: '¿Y si la ciencia se aprendiera atravesando puertas mágicas? Amira, Tomás y Leo entran al Laboratorio MIELSY para investigar emociones, respiración, plantas, luz, sonido, empatía y bienestar. Diez aventuras ilustradas con narración en voz alta, juegos, misiones, un pasaporte de sellos, un diploma por cada misión cumplida y el certificado final. Con guía para la familia y, en el plan Docente, 10 planes de clase, glosario y rúbrica. En el Plan Aula cada estudiante entra con el código de su clase, sin comprar, y su avance le llega al docente, que imprime los diplomas de toda la clase. La Aventura 1 es gratis. Familia: US$9.99 · Docente: US$29 · Aula (35 estudiantes, 12 meses): US$99 · con 365 Fábulas: US$17.99. Colegios: cotización a direccion@mielsy.org.',
      portada: 'libros/aventuras/portada-aventuras.webp',
      muestra: 'libros/aventuras/muestra/',
      lector: 'libros/aventuras/',
      producto: 'AVENTURAS', palabra: 'aventuras',
      espacio: 'infantil', tipo: 'libro'
    }
    ,{
      id: 'laboratorio',
      titulo: 'El Laboratorio del Corazón',
      etiqueta: 'Libro infantil interactivo · 10 aventuras · gratis',
      descripcion: '¿Por qué late más rápido el corazón cuando corremos? ¿Por qué una planta pliega sus hojas de noche? ¿Qué vive dentro de una gota de agua? Diez aventuras ilustradas para que niñas y niños descubran la ciencia del cuerpo y de la naturaleza sin separar la razón de la sensibilidad. Cada aventura trae una historia completa, una ventana científica, un experimento interactivo en pantalla, preguntas, su bitácora y una pluma del Fénix MIELSY. Y al terminarla, ¡su propio certificado verificable! Gratis y completo, para leer en casa o en la escuela.',
      isbn: '',
      portada: 'libros/laboratorio/portada-laboratorio.webp',
      muestra: 'libros/laboratorio/',
      sinVenta: true, notaVenta: 'Gratis y completo. Cada aventura termina con un certificado para el niño o la niña.',
      espacio: 'infantil', tipo: 'libro'
    }
    ,{
      id: 'ipp',
      titulo: 'Investigar y Publicar con Propósito',
      etiqueta: 'Diplomado · 60 horas · 2 cursos · 3 certificados verificables',
      descripcion: '¿Tienes una idea de investigación, pero se te escapa el tiempo, se te queda la hoja en blanco o no sabes a qué revista enviarla? En este diplomado recorres todo el camino, de la primera chispa al artículo publicado, en dos cursos unidos como dos orillas por un puente. En el curso Investigar con propósito aprendes a sostener la investigación: tu porqué, metas SMART, hábitos, creatividad, el bloqueo del escritor, la motivación, tu red y la inteligencia artificial usada con criterio. En el curso Publicar con propósito conviertes tu trabajo en un artículo publicable: estructura, redacción clara, ética, envío y revisión por pares, elección de revista, acceso abierto, visibilidad, métricas y las normas de 2026 sobre IA. Más de 50 juegos y talleres que no se repiten, tu avance guardado en tu cuenta y 3 certificados verificables: uno por cada curso y el del diplomado. Gratis: el módulo 1. Diplomado completo: US$39.',
      isbn: '',
      portada: 'libros/ipp/portada-ipp.webp',
      muestra: 'libros/ipp/#modulo-1',
      lector: 'libros/ipp/',
      producto: 'IPP', palabra: 'ipp',
      espacio: 'investigacion', tipo: 'diplomado'
    }
    /* MODELO para un libro nuevo: copie desde la coma, quite estas dos líneas de comentario y complete los datos.
    ,{
      id: 'aventuras',
      titulo: 'Aventuras Científicas MIELSY®',
      etiqueta: 'Libro digital · niños de 9 a 12 años',
      descripcion: 'Diez aventuras ilustradas con juegos y guías para la familia y el docente.',
      isbn: '',
      portada: 'portada-aventuras.webp',
      muestra: 'https://ecosistema-mielsy.github.io/aventuras/?muestra',
      lector: 'https://ecosistema-mielsy.github.io/aventuras/',
      producto: 'AVENTURAS',
      espacio: 'infantil', tipo: 'libro'
    }
    */
  ],
  PROXIMOS: [], // por ejemplo: 'Aventuras Científicas MIELSY®' (aparece en «Próximas incorporaciones»)

  /* Base científica: lista de respaldo. Con la central conectada, las publicaciones se leen de su hoja «Publicaciones» */
  PUBLICACIONES: [
    { year: 2025, category: 'Bienestar integral', title: 'Redefiniendo el equilibrio dinámico entre trece dimensiones vitales del Bienestar Integral Mielsy', journal: 'Revista Conexiones Científicas, Neuroarte y Bienestar', url: 'https://editorial.mielsy.org/index.php/RCCNB/article/view/e0002' },
    { year: 2025, category: 'Bienestar integral', title: 'Análisis sobre la influencia del estrés en las dimensiones del Bienestar Integral MIELSY y Método de Neuroterapia Sensorial Integrativa MIELSY para su equilibrio', journal: 'Revista Conexiones Científicas, Neuroarte y Bienestar', url: 'https://editorial.mielsy.org/index.php/RCCNB/article/view/e0013' },
    { year: 2026, category: 'Evaluación', title: 'Propiedades psicométricas del Instrumento de Evaluación del Bienestar Integral MIELSY de 13 dimensiones', journal: 'Revista Conexiones Científicas, Neuroarte y Bienestar', url: 'https://editorial.mielsy.org/index.php/RCCNB/article/view/e0028' },
    { year: 2026, category: 'Neurodiseño', title: 'Evolución conceptual de Neuroterapia Sensorial Integrativa Mielsy hacia Neurodiseño Mielsy', journal: 'Ciencia Latina Revista Científica Multidisciplinar', url: 'https://doi.org/10.37811/cl_rcm.v10i1.22469' },
    { year: 2026, category: 'Neurodiseño', title: 'Uso y efectividad de las terapias sensoriales para el bienestar: un estudio bibliométrico', journal: 'Revista Conexiones Científicas, Neuroarte y Bienestar', url: 'https://editorial.mielsy.org/index.php/RCCNB/article/view/e0017' },
    { year: 2026, category: 'Neurodiseño', title: 'Uso y efectividad de las terapias narrativas para el bienestar integral: un estudio bibliométrico', journal: 'Revista Conexiones Científicas, Neuroarte y Bienestar', url: 'https://editorial.mielsy.org/index.php/RCCNB/article/view/e0018' },
    { year: 2025, category: 'Educación', title: 'Neuroeducación en la era digital desde el prisma de la literatura científica en Web of Sciences', journal: 'Revista Conexiones Científicas, Neuroarte y Bienestar', url: 'https://editorial.mielsy.org/index.php/RCCNB/article/view/e0004' },
    { year: 2025, category: 'Neurodiseño', title: 'Definición de Neuroterapia Sensorial Integrativa como innovación terapéutica para el bienestar integral', journal: 'Revista de Ciencias Médicas y de la Vida', url: 'https://editorial.udv.edu.gt/index.php/RCMV/article/view/590' },
    { year: 2025, category: 'Neurodiseño', title: 'Enfoque socrático MIELSY y la neuroterapia sensorial integrativa, un aporte a la atención primaria de salud', journal: 'Revista Chilena de Atención Primaria y Salud Familiar', url: 'https://doi.org/10.5354/2735-7805.2025.82057' },
    { year: 2026, category: 'Educación', title: 'Definición de Estrategia Neuroeducativa para la enseñanza de la Investigación', journal: 'Revista de Ciencias Médicas y de la Vida', url: 'https://editorial.udv.edu.gt/index.php/RCMV/article/view/708' },
    { year: 2026, category: 'Memorias científicas', title: 'Memorias de la Jornada Científica Internacional de Neurodiseño del Bienestar Integral 2026', journal: 'Editorial MIELSY · compilación', url: 'https://editorial.mielsy.org/index.php/EM/article/view/memorias_jcnbi_2026' }
  ]
};
