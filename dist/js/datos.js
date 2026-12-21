/* STUDIO NODENDA · textos y contacto. Es el único archivo para editar el contenido.
   Precios publicados: solo los packs de lanzamiento (landing y web institucional).
   Branding, tiendas y contenido para redes siguen cotizándose a medida. */
window.DATOS = {
  /* ---- CONTACTO ---- */
  contacto: {
    whatsapp: "5492644635321",   // con código de país, sin + ni espacios
    email: "studionodenda@gmail.com",
    instagram: "studio.nodenda",
    destinoFormulario: "whatsapp"   // "whatsapp" o "email"
  },

  /* ---- INTERRUPTORES ---- */
  mostrarPanel: false,          // el panel de autogestión no se ofrece en el sitio
  mostrarEspaciosVacios: false, // sin espacios de reseñas vacíos
  validez: "30 días corridos",  // validez de cada presupuesto

  /* ---- PRIMERA PANTALLA ---- */
  portada: {
    etiqueta: "Estudio de diseño digital",
    titulo: ["Ideas que", "toman"],      // la palabra final ("forma.") va aparte, en Fraunces y fucsia
    final: "forma.",
    bajada: "Branding, sitios web, tiendas online y contenido para redes, diseñados como un solo sistema para que tu marca se vea, se entienda y venda.",
    boton1: "Ver packs con precio",
    boton2: "Ver servicios",
    piezas: ["web", "branding", "tienda", "redes"],
    globo: "¡Hola! Soy Nodo. ¿Qué idea tenés?",
    sello: "Presupuesto a medida · válido 30 días corridos"
  },

  /* ---- PACKS DE LANZAMIENTO (precio cerrado, se piden desde packs.html) ----
     Para cambiar un precio, cambiá solo el número. "plazo" y "cambios" son la propuesta inicial: confirmalos. */
  packs: {
    rotulo: "Packs de lanzamiento",
    titulo: ["Tu web,", "con precio cerrado."],
    bajada: "Elegí tu pack, completá el formulario y en 48 horas te escribimos para coordinar el pago y arrancar. Sin presupuestos ni vueltas.",
    lista: [
      { id: "landing", nombre: "Landing page", precio: 190000, color: "rosa",
        para: "Una sola página pensada para que te escriban o te compren.",
        incluye: ["Una página con tus secciones: quién sos, qué ofrecés y cómo contactarte", "Diseño con tu marca, adaptado a celular y computadora", "Botón directo a WhatsApp y a tus redes", "Dominio y hosting incluidos el primer año"],
        plazo: "7 días hábiles", cambios: "1 ronda de cambios" },
      { id: "web", nombre: "Web institucional", precio: 330000, color: "menta", destacado: "La más completa",
        para: "Varias páginas para presentar tu negocio con todo el detalle.",
        incluye: ["Hasta 5 páginas: inicio, nosotros, servicios, galería y contacto", "Diseño con tu marca, adaptado a celular y computadora", "Formulario de contacto, WhatsApp y redes", "Dominio y hosting incluidos el primer año"],
        plazo: "15 días hábiles", cambios: "2 rondas de cambios" }
    ],
    pago: "Pago único. Lo coordinamos por WhatsApp cuando confirmás.",
    renovacion: "Desde el segundo año, la renovación del dominio y el hosting se paga aparte. Te avisamos el valor antes de que venza.",
    regla: "Armamos tu página solo con lo que pongas en el formulario. Lo que no esté ahí no se suma, así que si querés algo, anotalo.",
    pasos: [
      ["Completás el formulario", "Contanos tu negocio, qué querés y pasanos referencias, fotos y tu Instagram o tu web actual."],
      ["Te escribimos en 48 horas", "Por WhatsApp, para confirmar que seguís con ganas y aclarar cualquier duda."],
      ["Pagás y arrancamos", "Coordinamos el pago único y empezamos a diseñar con lo que nos mandaste."]
    ],
    extra: { id: "creativos", nombre: "5 creativos para Instagram", precio: 25000,
      titulo: "¡Esperá! ¿Querés sumar creativos?",
      texto: "Te diseñamos 5 piezas para Instagram con la misma estética de tu página, así el día que sale ya tenés con qué mostrarla.",
      si: "Sí, sumalos", no: "No, enviar así" },
    masServicios: { titulo: "¿Necesitás algo más?", bajada: "Seguimos haciendo todo lo demás, a medida.", ids: ["branding", "tienda", "redes"] }
  },

  flotantes: "Marca + web + tienda + redes",
  intro: { titulo: "Tu negocio, en todas las pantallas.", texto: "Conectamos tu marca con su presencia digital: la identidad, la web, la tienda y las piezas para redes, con una misma dirección de principio a fin." },

  elegir: { titulo: "¿Qué necesita tu negocio?", opciones: [
    { frase: "Crear o renovar mi marca", servicio: "Branding", img: "branding" },
    { frase: "Presentar lo que hago", servicio: "Sitios web", img: "web" },
    { frase: "Vender online", servicio: "Tiendas online", img: "tienda" },
    { frase: "Moverme en redes", servicio: "Contenido para redes", img: "redes" }
  ] },

  /* ---- LOS 4 SERVICIOS ----
     Cada uno: qué es, qué resuelve, qué incluye, qué no incluye y cómo se personaliza. */
  servicios: [
    { id: "branding", numero: "01", nombre: "Branding", pagina: "branding.html", img: "branding", color: "lima",
      muestras: ["v:identidad", "v:branding", "lanzamiento/identidad"],
      frase: "El sistema integral de identidad visual y verbal que define cómo se ve, cómo habla y cómo se reconoce tu marca en todos sus puntos de contacto.",
      resuelve: "Elimina la imagen improvisada o genérica, ordena la comunicación y construye confianza visual para que tu negocio deje de competir solo por precio.",
      incluye: [
        "Propuesta de naming (si la marca aún no tiene nombre)",
        "Logotipo principal y sus variantes (negativa, monocromática e isotipo)",
        "Paleta cromática y reglas de combinación",
        "Sistema tipográfico y jerarquías",
        "Recursos gráficos y dirección de arte (y mascota o sello editorial si el proyecto lo requiere)",
        "Aplicaciones iniciales de muestra (redes, papelería o packaging)",
        "Manual de uso en PDF y tus archivos listos para usar: PNG, SVG y plantillas editables en Canva"
      ],
      resumen: ["Naming si hace falta", "Logo y variantes", "Paleta y tipografías", "Manual de uso"],
      noIncluye: [
        "Impresión física o fabricación de packaging",
        "Registro legal de marca ante organismos oficiales",
        "Compra de licencias tipográficas pagas de terceros"
      ],
      personaliza: "Este es el alcance completo de referencia. Podemos sumar o quitar piezas según lo que tu marca necesite hoy, o combinarlo en un combo con Sitio Web, Tienda Online o Contenido para Redes. Escribinos y te armamos un presupuesto adaptado a tu proyecto." },

    { id: "web", numero: "02", nombre: "Sitios web", pagina: "sitios-web.html", img: "web", color: "acero",
      muestras: ["v:web", "v:banners", "v:historia"],
      frase: "Diseño y desarrollo desde cero de tu sitio web institucional, landing page o plataforma multipágina, optimizado para celular y computadora.",
      resuelve: "Resuelve la falta de un espacio propio y profesional donde explicar qué hacés, mostrar tu propuesta con claridad y convertir visitas en consultas directas.",
      incluye: [
        "Arquitectura de contenido y diseño visual 100 % alineado a tu marca",
        "Desarrollo responsivo desde cero con transiciones suaves, micro-interacciones y jerarquía clara de lectura",
        "Integración de formularios de contacto y botones directos a WhatsApp y redes",
        "Optimización básica de velocidad, estructura SEO inicial y publicación con hosting incluido, en un subdominio de nodenda.shop o en tu dominio propio"
      ],
      resumen: ["Diseño a medida de tu marca", "Celular y computadora", "WhatsApp y formularios", "Hosting incluido"],
      noIncluye: [
        "Pago del dominio propio, si querés uno (va a nombre del cliente)",
        "Redacción integral de textos largos desde cero (salvo que se agregue como extra)",
        "Pasarelas de pago o carrito de compras (para eso corresponde Tienda Online)"
      ],
      personaliza: "Podés pedir desde una landing page puntual hasta un sitio multipágina con animaciones a medida. Sumamos o quitamos secciones según tu objetivo, o lo integramos en un combo con Branding o Contenido para Redes con presupuesto personalizado." },

    { id: "tienda", numero: "03", nombre: "Tiendas online", pagina: "tiendas.html", img: "tienda", color: "manteca",
      muestras: ["v:banners", "v:tienda", "v:carrusel"],
      frase: "Diseño o rediseño de tu tienda online en Tienda Negocio, Tiendanube o Shopify, para que se vea profesional y venda las 24 horas.",
      resuelve: "Resuelve la tienda que se ve improvisada o genérica: ordenamos cómo se muestran tus productos y la vestimos con tu marca para que comprar sea claro y confiable, sin depender del mensaje privado.",
      incluye: [
        "Diseño o rediseño sobre tu tienda en Tienda Negocio, Tiendanube o Shopify: estructura, categorías y menú",
        "Diseño visual de portada, banners y fichas de producto alineadas a la identidad de tu marca",
        "Configuración de medios de pago y envíos según lo que necesites, y carga de productos hasta el límite de tu plan",
        "Revisión del diseño en celular y computadora antes de publicar los cambios"
      ],
      resumen: ["Tienda Negocio, Tiendanube o Shopify", "Portada, banners y fichas", "Pagos y envíos", "Carga de productos"],
      noIncluye: [
        "Suscripción mensual ni comisiones propias de Tienda Negocio, Tiendanube o Shopify",
        "Fotografía de producto",
        "Creación de la cuenta de la tienda (la cuenta y la suscripción son tuyas)",
        "Carga de productos por encima del límite de tu plan"
      ],
      nota: "Studio Nodenda diseña sobre estas plataformas sin atribuirse estatus de partner oficial.",
      personaliza: "Adaptamos la cantidad de banners, fichas y secciones a lo que tu tienda necesite, ya sea un diseño nuevo o un rediseño. Podés combinarlo en un combo con Branding o Contenido para Redes y te cotizamos exactamente lo que vas a usar." },

    { id: "redes", numero: "04", nombre: "Contenido para redes", pagina: "contenido.html", img: "redes", color: "rosa",
      muestras: ["v:historia", "v:redes", "v:carrusel", "v:publicacion"],
      frase: "Sistema mensual de piezas gráficas y audiovisuales pensadas para Instagram y TikTok, listas para publicar con coherencia visual y criterio comercial.",
      resuelve: "Resuelve el feed desordenado, la falta de tiempo para diseñar y la inconsistencia visual, manteniendo tu marca activa y profesional frente a potenciales clientes.",
      incluye: [
        "Grilla mensual de piezas estáticas y carruseles diseñados a medida en alta definición",
        "Edición de videos verticales (Reels / TikToks) con títulos dinámicos, subtítulos limpios y ritmo visual",
        "Copys y estructura de publicación listos para subir"
      ],
      resumen: ["Grilla mensual a medida", "Reels y TikToks editados", "Copys listos para subir"],
      noIncluye: [
        "Community management (respuesta de mensajes o comentarios)",
        "Programación o publicación diaria en las cuentas",
        "Gestión de pauta publicitaria (Meta Ads o TikTok Ads)",
        "Rodaje presencial"
      ],
      personaliza: "Definimos juntos la cantidad exacta de placas, carruseles o videos que necesitás por mes. También podés sumarlo como primer mes de lanzamiento dentro de un combo con Branding, Sitio Web o Tienda Online." }
  ],

  /* ---- TEXTOS DE CADA PÁGINA DE SERVICIO ---- */
  paginas: {
    branding: { frase: ["Tu negocio ya es bueno.", "Ahora tiene que parecerlo."], boton: "Pedir presupuesto de branding", wa: "Hola, quiero un presupuesto de branding para mi marca.", cierre: ["Que te reconozcan", "empieza por cómo te ves."],
      paraQuien: { titulo: ["Para negocios que quieren", "verse como lo que son."], items: ["Emprendimientos que recién arrancan y quieren salir bien desde el día uno.", "Negocios que venden bien pero todavía se ven improvisados.", "Marcas que van a dar un salto: local nuevo, producto nuevo, mercado nuevo.", "Logos que ya no representan lo que hoy es tu negocio."] },
      escena: { titulo: ["Así nace", "una marca."], pasos: ["Boceto", "Logotipo", "Paleta", "Tipografía", "Aplicaciones"] },
      proceso: [["Charla inicial", "Una charla por mensaje o por llamada para conocer tu negocio, tu público y a dónde querés llegar."], ["Referencias", "Armamos un moodboard con estilos e inspiraciones y lo definimos juntos."], ["Concepto", "La idea detrás de tu marca: personalidad, tono y lo que promete."], ["Identidad visual", "Logo, paleta, tipografías y recursos gráficos."], ["Manual y entrega", "Aplicaciones de muestra, el manual en PDF y tus archivos en PNG, SVG y Canva."]] },
    web: { frase: ["Cada web, pensada", "para lo que tiene que hacer."], boton: "Pedir presupuesto de sitio web", wa: "Hola, quiero un presupuesto para un sitio web.", cierre: ["Nos contás tu idea.", "Del resto nos encargamos nosotros."],
      paraQuien: { titulo: ["Para que tu negocio tenga", "un lugar propio."], items: ["Negocios que hoy dependen solo de Instagram para que los encuentren.", "Profesionales que necesitan explicar bien qué hacen y recibir turnos o consultas.", "Proyectos que lanzan algo puntual y necesitan una landing page.", "Webs viejas que ya no se ven bien en el celular."] },
      escena: { titulo: ["De la idea", "a la primera consulta."], pasos: ["Boceto", "Diseño", "Celular", "Consulta"] },
      proceso: [["Charla y objetivo", "Qué tiene que lograr tu web: consultas, turnos, ventas o mostrar tu trabajo."], ["Arquitectura", "Ordenamos el contenido: qué secciones van y en qué orden se leen."], ["Diseño", "Diseñamos cada pantalla alineada a tu marca, para celular y compu."], ["Desarrollo", "La construimos desde cero, con transiciones suaves y micro-interacciones."], ["Publicación", "La subimos con hosting incluido, en un subdominio o en tu dominio propio."]] },
    tienda: { frase: ["Tu tienda abierta", "las 24 horas."], boton: "Pedir presupuesto de tienda", wa: "Hola, quiero un presupuesto para diseñar o rediseñar mi tienda online.", cierre: ["Vender por mensaje privado", "ya no tiene que ser la única forma."],
      paraQuien: { titulo: ["Para dejar de vender", "solo por mensaje privado."], items: ["Emprendimientos que venden por Instagram y responden precios todo el día.", "Marcas que ya tienen su tienda creada y quieren que se vea profesional.", "Negocios con local que quieren sumar ventas online.", "Tiendas que ya existen pero no se ven confiables."] },
      escena: { titulo: ["Mirá una venta", "mientras dormís."], pasos: ["Elige", "Agrega", "Paga", "Vos dormís"] },
      plataformas: { titulo: "¿En qué plataforma está tu tienda?", lista: ["Tienda Negocio", "Tiendanube", "Shopify"], nota: "La tienda y su suscripción son tuyas: nosotros la diseñamos o rediseñamos. Studio Nodenda no es partner oficial de estas plataformas." },
      
      proceso: [["Charla", "Qué vendés, cómo se ve tu tienda hoy y qué querés lograr."], ["Tu tienda hoy", "Revisamos tu tienda en Tienda Negocio, Tiendanube o Shopify y qué cambiar."], ["Diseño", "Portada, banners y fichas de producto alineadas a tu marca."], ["Aplicación y configuración", "Llevamos el diseño a tu tienda, configuramos pagos y envíos y cargamos tus productos."], ["Revisión final", "Revisamos cada pantalla en celular y compu antes de publicar."]] },
    redes: { frase: ["Tus redes con contenido", "que se ve de marca."], boton: "Pedir presupuesto de contenido", wa: "Hola, quiero un presupuesto de contenido para redes.", cierre: ["Tu marca activa", "sin que tengas que diseñar."],
      paraQuien: { titulo: ["Para marcas que quieren", "estar activas sin diseñar."], items: ["Emprendedores que no tienen tiempo de diseñar cada posteo.", "Negocios con un feed que no se parece a su marca.", "Marcas que lanzan un producto y necesitan contenido para ese mes.", "Cuentas que publican seguido pero sin coherencia visual."] },
      escena: { titulo: ["Tu mes,", "ya resuelto."], pasos: ["Plan", "Placas", "Carruseles", "Reels", "Listo"] },
      proceso: [["Charla", "Tu negocio, tu público y qué querés comunicar este mes."], ["Plan del mes", "Armamos la grilla: qué se publica y qué día."], ["Diseño y edición", "Placas, carruseles y reels con títulos dinámicos y subtítulos."], ["Copys", "Textos y estructura de publicación listos para subir."], ["Entrega", "Te pasamos todo ordenado para que solo publiques."]] }
  },

  /* ---- COMBOS ---- */
  combos: {
    titulo: "Combos a medida",
    bajada: "Cuando un proyecto necesita más de una solución al mismo tiempo, armamos combos a medida donde todo conversa visual y estratégicamente bajo una misma dirección, ajustando qué entra y qué sale antes de pasar el valor final.",
    lista: [
      { nombre: "Marca + Web", servicios: ["branding", "web"], texto: "Branding + Sitio Web para salir con identidad y presencia propia unificada." },
      { nombre: "Marca + Tienda", servicios: ["branding", "tienda"], texto: "Branding + diseño de tu Tienda Online para que tu marca de productos se vea igual de bien en todos lados." },
      { nombre: "Presencia + Redes", servicios: ["web", "redes"], texto: "Sitio Web o Tienda Online + pack inicial de Contenido para Redes para activar tráfico y lanzamientos." },
      { nombre: "Lanzamiento Completo", servicios: ["branding", "web", "redes"], texto: "Branding + Sitio Web o Tienda Online + Contenido para Redes inicial, todo diseñado en conjunto." }
    ]
  },

  /* ---- OTROS PROYECTOS Y CONSULTAS A MEDIDA ---- */
  otros: {
    rotulo: "Otros proyectos y consultas a medida",
    titulo: "¿Necesitás algo distinto o un proyecto puntual?",
    texto: "Si lo que buscás no entra en ningún servicio, escribinos igual. Evaluamos tu pedido, vemos cómo adaptarnos a lo que estás buscando y te confirmamos si podemos hacerlo junto con un presupuesto personalizado.",
    ejemplos: ["Mini apps", "Piezas editoriales", "Proyectos puntuales"],
    boton: "Consultar un pedido puntual",
    wa: "Hola, tengo un proyecto distinto y quiero consultarlo."
  },

  /* ---- CÓMO SE PIDE UN PRESUPUESTO ---- */
  flujo: {
    titulo: "Cómo pedís tu presupuesto",
    pasos: [
      ["Leés qué hace cada servicio", "Cada servicio muestra qué es, qué resuelve, qué incluye y qué no incluye, para que sepas qué pedir."],
      ["Nos escribís", "Nos contás qué necesitás por WhatsApp, por mail o desde el formulario. Si no sabés cuál te conviene, te ayudamos a elegir."],
      ["Te armamos un presupuesto personalizado", "Servicio suelto, con extras o en combo, con alcance cerrado, rondas de revisión claras y validez de 30 días corridos."]
    ]
  },

  frase: "Hacemos tu web {a} y también {b} la presentamos {c} para que se vea.",
  fraseCelu: [ { texto: "Hacemos tu web", img: "web" }, { texto: "y también la presentamos", img: "lanzamiento/historia" }, { texto: "para que se vea.", img: "redes" } ],
  lanzamiento: { titulo: "El día que sale, ya tiene con qué mostrarse.", piezas: [
    { nombre: "Video de tu web", video: "web", texto: "Un recorrido por tu página en el celular, para compartir el día del lanzamiento." },
    { nombre: "Historias", video: "historia", texto: "Formato vertical, con link a tu web o a tu tienda." },
    { nombre: "Publicaciones", video: "publicacion", texto: "Para el feed de Instagram y TikTok, con tu estilo." },
    { nombre: "Carruseles", video: "carrusel", texto: "Varias láminas que cuentan una idea, una por una." },
    { nombre: "Banners", video: "banners", texto: "Para la portada de tu web o de tu tienda." },
    { nombre: "Identidad de marca", video: "identidad", texto: "Logo, colores y tipografía para que todo combine." }
  ] },
  entrada: ["Branding", "Sitios web", "Tiendas online", "Contenido para redes"],

  pasos: [
    { titulo: "Contar tu [idea]", texto: "Nos escribís y nos contás qué hacés, qué querés lograr y para cuándo. Miramos tu marca, tus redes y lo que ya tenés para entender por dónde empezar.", sale: ["Charla por WhatsApp o mail", "Revisión de lo que ya tenés"] },
    { titulo: "Recibir tu [presupuesto] personalizado", texto: "Te pasamos por escrito qué incluye, qué no, las rondas de revisión, el plazo y el valor. Puede ser un servicio suelto, con extras o un combo, y el presupuesto vale 30 días corridos.", sale: ["Alcance cerrado por escrito", "Validez de 30 días corridos"] },
    { titulo: "[Diseñar] y desarrollar tu proyecto", texto: "Con el anticipo y tu material empiezan a correr los plazos. Armamos la estructura, el diseño con tu identidad y las piezas acordadas.", sale: ["Diseño con tu identidad", "Desarrollo de lo acordado"] },
    { titulo: "[Revisar] juntos cada detalle", texto: "Te mostramos el avance para que lo veas en tu celular y ajustamos lo que haga falta dentro de las rondas de revisión acordadas.", sale: ["Vista previa en tu celular", "Rondas de revisión acordadas"] },
    { titulo: "Entregar tu [proyecto listo]", texto: "Con el saldo, te lo entregamos listo para usar: online o en archivos, con una explicación de cómo manejarlo.", sale: ["Proyecto entregado", "Archivos y cómo usarlo"] }
  ],

  preguntas: [
    ["¿Tienen precios fijos?", "Sí, para las webs: la landing page sale $190.000 y la web institucional $330.000, en un solo pago y con dominio y hosting el primer año. Las pedís desde la página Packs. Branding, tiendas online y contenido para redes se cotizan a medida con un presupuesto personalizado."],
    ["¿Cuánto vale el presupuesto?", "Te lo pasamos por escrito, con alcance cerrado y rondas de revisión claras, y vale 30 días corridos."],
    ["¿Cómo se paga?", "Los packs de landing y web institucional se pagan en un solo pago, que coordinamos por WhatsApp. Los demás servicios, 50% de anticipo y 50% al entregar."],
    ["¿Cuánto tarda?", "Depende del servicio y del alcance. El plazo queda escrito en tu presupuesto y corre desde que llegan el anticipo y tu material."],
    ["¿Puedo pedir cambios?", "Sí. Las rondas de revisión quedan definidas en tu presupuesto. Los cambios que las superen, o que cambien lo acordado, se cotizan aparte."],
    ["¿Mi web sale con dominio?", "En los packs de landing y web institucional, el dominio y el hosting del primer año están incluidos; desde el segundo año la renovación se paga aparte. En los sitios a medida, tu web puede salir con un subdominio como tunegocio.nodenda.shop o con tu propio dominio, que se paga aparte y va a nombre del cliente."],
    ["¿La suscripción de la tienda está incluida?", "No. La suscripción mensual de Tienda Negocio, Tiendanube o Shopify y sus comisiones las paga cada cliente."],
    ["¿Hacen otras cosas además de los 4 servicios?", "Contanos tu idea: mini apps, piezas editoriales u otro proyecto puntual. Evaluamos tu pedido y te confirmamos si podemos hacerlo junto con un presupuesto personalizado."]
  ],

  resenas: [
    { servicio: "Sitio web", estrellas: 5, texto: "Antes tenía todo disperso en Instagram y perdía consultas. Con Studio Nodenda armamos la página en 10 días, quedó súper clara desde el celular y ahora la gente me escribe directo por WhatsApp sabiendo qué ofrezco.", autor: "Camila R.", ciudad: "Mendoza" },
    { servicio: "Branding", estrellas: 5, texto: "Sentía que mi logo anterior no representaba la calidad de lo que vendo. Definimos paleta, tipografía y guía de marca paso a paso, y desde que renovamos la imagen el perfil y el packaging se ven mucho más profesionales.", autor: "Valentina M.", ciudad: "Córdoba" },
    { servicio: "Tienda online", estrellas: 5, texto: "Quería vender con pagos y envíos automáticos pero no sabía por dónde empezar. Dejaron la tienda configurada con mi estética, me explicaron cómo cargar productos y pude salir a vender sin trabarme con lo técnico.", autor: "Sofía P.", ciudad: "Buenos Aires" },
    { servicio: "Contenido para redes", estrellas: 5, texto: "No tenía tiempo de diseñar y mi feed se veía desordenado. Con el pack de piezas e historias logramos una línea visual pareja y lista para publicar todas las semanas.", autor: "Martina D.", ciudad: "San Juan" }
  ],

  hosting: {
    titulo: "Tu sitio, con su dirección propia.",
    rubros: ["tunegocio", "barberia", "estetica", "indumentaria", "cafeteria", "panaderia", "veterinaria", "gimnasio", "floreria"],
    puntos: [
      ["Subdominio", "Tu sitio sale online con hosting incluido y un subdominio sin costo, como tunegocio.nodenda.shop."],
      ["Dominio propio", "Si ya tenés tu dominio, o querés uno, lo conectamos. El hosting sigue incluido y el dominio se paga aparte, a nombre del cliente."]
    ]
  },

  /* ---- NODO, el asistente guiado ---- */
  asistente: {
    endpoint: "/api/nodo",
    titulo: "¿No sabés cuál te conviene? Preguntale a Nodo.",
    preguntas: [
      { id: "que", texto: "¿Qué querés lograr?", opciones: [
        { t: "Crear o renovar mi marca", v: "branding" },
        { t: "Presentar mi marca o mi servicio en una web", v: "web" },
        { t: "Vender online y cobrar con tarjeta", v: "tienda" },
        { t: "Tener contenido para redes todos los meses", v: "redes" },
        { t: "Otra cosa: una mini app o algo puntual", v: "otros" }
      ] },
      { id: "mas", texto: "¿Necesitás algo más al mismo tiempo?", opciones: [
        { t: "No, solo eso", v: "no" },
        { t: "Sí, también la marca", v: "branding" },
        { t: "Sí, también una web o una tienda", v: "web" },
        { t: "Sí, también contenido para redes", v: "redes" }
      ] }
    ],
    pasos: ["Escribinos por WhatsApp con lo que elegiste.", "Te armamos un presupuesto personalizado, con alcance cerrado y válido 30 días corridos.", "Con el anticipo y tu material, arrancamos."],
    glosario: [
      { id: "hosting", termino: "Hosting", buscar: ["hosting"], texto: "Es el lugar donde vive tu página para que esté online las 24 horas. Sin hosting, nadie la puede ver." },
      { id: "dominio", termino: "Dominio", buscar: ["dominio propio", "dominio"], texto: "Es la dirección propia de tu página, la que la gente escribe para entrar, como tunegocio.com.ar. Se paga una vez por año y va a nombre del cliente." },
      { id: "subdominio", termino: "Subdominio", buscar: ["subdominio"], texto: "Es una dirección que cuelga de la nuestra, como tunegocio.nodenda.shop. Te sirve para salir online sin comprar un dominio." },
      { id: "seo", termino: "SEO inicial", buscar: ["estructura SEO inicial", "SEO"], texto: "Es preparar tu página para que Google la entienda y la muestre cuando alguien busca lo que hacés. No asegura el primer lugar, pero ayuda a que te encuentren." },
      { id: "landing", termino: "Landing page", buscar: ["landing page", "landing"], texto: "Es una página única pensada para un solo objetivo, por ejemplo que te escriban o que te compren." },
      { id: "naming", termino: "Naming", buscar: ["naming"], texto: "Es crear el nombre de tu marca: que suene bien, que se recuerde y que esté disponible para usar." },
      { id: "isotipo", termino: "Isotipo", buscar: ["isotipo"], texto: "Es el símbolo de tu marca sin el nombre, el que se reconoce solo, por ejemplo en el perfil de Instagram." },
      { id: "paleta", termino: "Paleta cromática", buscar: ["paleta cromática", "paleta"], texto: "Son los colores de tu marca, siempre los mismos, para que la gente te reconozca al toque." },
      { id: "manual", termino: "Manual de uso", buscar: ["manual de uso", "manual"], texto: "Es una guía que explica cómo usar tu logo, tus colores y tus letras, para que siempre se vea igual." },
      { id: "carrusel", termino: "Carrusel", buscar: ["carruseles", "carrusel"], texto: "Es una publicación de varias imágenes que se pasan deslizando con el dedo." },
      { id: "reels", termino: "Reels y TikToks", buscar: ["Reels / TikToks", "reels", "tiktoks"], texto: "Son videos cortos y verticales. Son los que más alcance suelen tener." },
      { id: "copys", termino: "Copys", buscar: ["copys"], texto: "Son los textos que acompañan cada publicación." },
      { id: "plataforma", termino: "Tienda Negocio, Tiendanube y Shopify", buscar: ["Tienda Negocio, Tiendanube o Shopify", "Tienda Negocio", "Tiendanube", "Shopify"], texto: "Son plataformas para tener una tienda online y cobrar con tarjeta. Cobran una suscripción mensual que pagás directo a ellas." },
      { id: "branding", termino: "Branding", buscar: ["branding"], texto: "Es todo lo que hace que tu marca se reconozca: el nombre, el logo, los colores, las letras y la forma de hablar." },
      { id: "identidad", termino: "Identidad visual", buscar: ["identidad visual"], texto: "Es la parte que se ve de tu marca: logo, colores, tipografías y el estilo de las imágenes, siempre igual en todos lados." },
      { id: "logotipo", termino: "Logotipo", buscar: ["logotipo"], texto: "Es el nombre de tu marca escrito con una letra y un diseño propio. Si va acompañado del símbolo, se lo suele llamar logo completo." },
      { id: "tipografia", termino: "Tipografía", buscar: ["tipografías", "tipografía"], texto: "Es el tipo de letra que usa tu marca. Elegirla bien hace que todo se lea claro y que tenga la misma personalidad." },
      { id: "moodboard", termino: "Moodboard", buscar: ["moodboard"], texto: "Es un tablero de referencias, con imágenes, colores y estilos, que usamos al principio para ponernos de acuerdo en hacia dónde va el diseño." },
      { id: "packaging", termino: "Packaging", buscar: ["packaging"], texto: "Es el envase o envoltorio de tu producto: cajas, bolsas, etiquetas o stickers. Nosotros lo diseñamos; la impresión la hace una imprenta." },
      { id: "papeleria", termino: "Papelería", buscar: ["papelería"], texto: "Son las piezas impresas o digitales de todos los días con tu marca, como tarjetas personales, hojas membretadas o facturas." },
      { id: "aplicaciones", termino: "Aplicaciones de marca", buscar: ["aplicaciones iniciales", "aplicaciones de marca"], texto: "Son ejemplos de tu marca ya puesta en uso, por ejemplo en un posteo, una tarjeta o un envase, para ver cómo queda en la vida real." },
      { id: "formatos", termino: "PNG, SVG y Canva", buscar: ["PNG", "SVG", "Canva"], texto: "PNG es una imagen lista para usar, con fondo transparente. SVG es un archivo que se puede agrandar sin perder calidad, ideal para imprimir. Canva es una herramienta online donde vas a poder editar tus plantillas vos mismo." },
      { id: "checkout", termino: "Checkout", buscar: ["checkout"], texto: "Es el último paso de la compra en una tienda online, donde la persona pone sus datos, elige el envío y paga." },
      { id: "pasarela", termino: "Medios de pago", buscar: ["pasarela de pago", "pasarela", "medios de pago"], texto: "Son los servicios que cobran por vos en la tienda, como Mercado Pago, con tarjeta, transferencia o efectivo." },
      { id: "variantes", termino: "Variantes", buscar: ["variantes"], texto: "Son las versiones de un mismo producto, como talles, colores o sabores, cada una con su propio stock." },
      { id: "feed", termino: "Feed", buscar: ["feed"], texto: "Es la grilla de publicaciones que se ve cuando alguien entra a tu perfil de Instagram o TikTok." },
      { id: "grilla", termino: "Grilla mensual", buscar: ["grilla mensual", "grilla"], texto: "Es el plan del mes: qué se publica, en qué formato y qué día, todo armado antes de empezar." },
      { id: "placa", termino: "Placa", buscar: ["placas", "placa"], texto: "Es una publicación de una sola imagen con diseño, por ejemplo un anuncio, una frase o una promo." },
      { id: "community", termino: "Community manager", buscar: ["community management", "community manager"], texto: "Es la persona que responde mensajes y comentarios y publica todos los días. Ese servicio no está incluido en nuestros packs de contenido." },
      { id: "pauta", termino: "Pauta publicitaria", buscar: ["pauta publicitaria", "pauta", "Meta Ads", "TikTok Ads"], texto: "Es pagar anuncios en Instagram, Facebook o TikTok para llegar a más gente. La gestión de anuncios no está incluida en nuestros packs de contenido." },
      { id: "cta", termino: "Llamado a la acción", buscar: ["llamado a la acción", "CTA"], texto: "Es el botón o la frase que invita a hacer algo, como escribir por WhatsApp o comprar." },
      { id: "responsive", termino: "Adaptado a celular", buscar: ["responsive", "adaptado a celular"], texto: "Quiere decir que tu página se acomoda sola a cualquier pantalla: celular, tablet o computadora." },
      { id: "anticipo", termino: "Anticipo", buscar: ["anticipo"], texto: "Es la parte del pago que se hace al aprobar el presupuesto para reservar el lugar y empezar a trabajar. El resto se paga al entregar." },
      { id: "rondas", termino: "Rondas de revisión", buscar: ["rondas de revisión"], texto: "Son las veces que podés pedirnos cambios mientras trabajamos, antes de la entrega final. Quedan escritas en tu presupuesto." }
    ]
  },

  node: {
    hola: "¡Hola! Soy Nodo. ¿Qué idea tenés?",
    elegir: "¿No sabés por dónde empezar? Elegí una opción.",
    servicios: "Cada servicio dice qué incluye y qué no.",
    combos: "¿Más de un servicio? Lo armamos en combo.",
    otros: "¿Algo distinto? Contámelo.",
    proceso: "Cinco pasos y todo por escrito.",
    alcance: "Esto es lo que incluye y lo que no.",
    contacto: "Contame qué necesitás y te ayudo a elegir.",
    ayuda: "¿No sabés cuál te conviene? Tocame y te ayudo a elegir.",
    perdido: "Esta página no existe, pero yo te llevo al inicio."
  },
  cinta: ["Branding", "Sitios web", "Tiendas online", "Contenido para redes", "Combos a medida", "Ideas que toman forma."],
  cierre: { titulo: "Tu próximo proyecto puede empezar acá.", boton: "Contanos qué necesitás" },
  ayuda: "¿No sabés qué servicio te conviene? Escribinos y te ayudamos a elegir.",

  /* Textos legales. Conviene que los revise un profesional. */
  legales: {
    datos: { actualizado: "21 de diciembre de 2026" },
    privacidad: { titulo: "Política de privacidad", bajada: "Qué datos usamos cuando nos escribís y para qué.", secciones: [
      ["Quién es responsable", "Studio Nodenda es responsable de los datos que nos das. Nos podés escribir a {email} o por WhatsApp al {telefono}."],
      ["Qué datos usamos", "Solo los que vos nos mandás cuando nos escribís por el formulario, WhatsApp o correo: tu nombre, tu forma de contacto, el servicio que te interesa y lo que nos contás de tu negocio. Si contratás un servicio, también los datos que hagan falta para el presupuesto, la factura y el trabajo."],
      ["Para qué los usamos", "Para responder tu consulta, armar tu presupuesto, hacer el trabajo que contrataste y avisarte cosas del servicio. No vendemos ni prestamos tus datos."],
      ["Con quién se comparten", "Solo con los servicios que usamos para trabajar, como WhatsApp, el correo, el alojamiento de las páginas o la plataforma de tu tienda, y únicamente lo necesario. También si una autoridad lo pide por ley."],
      ["Cuánto tiempo los guardamos", "Mientras dure la consulta o el servicio, y después el tiempo que pidan las normas impositivas y contables."],
      ["Tus derechos", "Podés pedirnos ver, corregir, actualizar o borrar tus datos escribiendo a {email}. Según la Ley 25.326 de Protección de Datos Personales, podés pedir acceso gratis cada seis meses, salvo que tengas un interés legítimo para hacerlo antes. La Agencia de Acceso a la Información Pública es el órgano de control de la ley y recibe denuncias y reclamos."],
      ["Este sitio", "El sitio no usa cookies de publicidad ni te pide registrarte. El formulario de Packs guarda en nuestro servidor lo que nos mandás (incluidas las fotos y los enlaces) para preparar tu página; el de Contacto abre WhatsApp o tu correo para que nos escribas vos."],
      ["Cambios", "Si cambiamos esta política, la actualizamos en esta página. Última actualización: {actualizado}."] ] },
    terminos: { titulo: "Términos y condiciones", bajada: "Las reglas claras de cómo trabajamos con vos.", secciones: [
      ["Quiénes somos", "Studio Nodenda diseña branding, sitios web, tiendas online y contenido para redes. Contacto: {email} y WhatsApp {telefono}."],
      ["Packs con precio", "La landing page y la web institucional tienen precio cerrado y se pagan en un solo pago. Incluyen lo que figura en la página Packs y se arman solo con lo que el cliente pone en el formulario; lo que no está ahí no se suma. El dominio y el hosting del primer año están incluidos y desde el segundo año la renovación se paga aparte. Los plazos corren desde que recibimos el pago y tu material."],
      ["Presupuesto", "Fuera de los packs, cada proyecto se cotiza a medida. Antes de empezar te pasamos por escrito qué incluye, qué no incluye, las rondas de revisión, el plazo y el valor. El presupuesto vale 30 días corridos. Los valores están en pesos argentinos."],
      ["Pagos", "En los servicios a medida, para empezar se paga un anticipo del 50% y el 50% restante al entregar. Los plazos empiezan a correr cuando recibimos el anticipo y el material que nos tenés que mandar."],
      ["Revisiones", "Las rondas de revisión quedan definidas en el presupuesto. Los cambios que superen esas rondas, o que cambien lo que se acordó, se presupuestan aparte."],
      ["Lo que nos mandás", "Sos responsable de los textos, fotos, logos y datos que nos das, y de tener permiso para usarlos."],
      ["Hosting, dominio y plataformas", "En los sitios web el hosting está incluido. El dominio propio, si lo querés, se paga aparte y va a nombre del cliente. Las tiendas en Tienda Negocio, Tiendanube o Shopify tienen su propia suscripción y comisiones, a cargo del cliente."],
      ["Propiedad del trabajo", "Cuando el trabajo está pagado completo, el diseño final es tuyo. No mostramos tu proyecto ni el nombre de tu negocio sin tu permiso."],
      ["Arrepentimiento", "Si contratás a distancia, podés revocar la aceptación dentro de los 10 días corridos, según la Ley 24.240 de Defensa del Consumidor. Para hacerlo, escribinos a {email} o por WhatsApp al {telefono}."],
      ["Ley y jurisdicción", "Rigen las leyes de la República Argentina. Ante cualquier conflicto intervienen los tribunales competentes de la República Argentina. Última actualización: {actualizado}."] ] }
  }
};
