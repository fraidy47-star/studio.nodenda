/* STUDIO NODENDA · textos y contacto. Es el único archivo para editar el contenido.
   Los precios de los planes viven solo en "ofertas" (más abajo). */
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
    boton1: "Pedí tu presupuesto",
    boton2: "Ver servicios",
    piezas: ["web", "branding", "tienda", "redes"],
    globo: "¡Hola! Soy Nodo. ¿Qué idea tenés?",
    sello: "Presupuesto a medida · válido 30 días corridos"
  },

  /* ---- PLANES Y PRECIOS (único lugar donde se cargan; la web, el resumen, WhatsApp y el servidor salen de acá) ----
     Precios en pesos argentinos. "recomienda" es el adicional que se ofrece al elegir ese plan (id de un plan de "redes"). "plazo" es el tiempo estimado de entrega del servicio (vacío = no se muestra). "inicio" reemplaza los tildes de la tarjeta del inicio. "consulta" es un plan sin precio que se consulta por WhatsApp o el formulario. */
  ofertas: {
    web: { titulo: "Elegí tu sitio web", plazo: "5 a 15 días", nota: "Las funcionalidades especiales, integraciones adicionales y desarrollos fuera del alcance se cotizan por separado. A partir del segundo año, la renovación del dominio y el hosting se informa y se cobra por separado.",
      planes: [
        { id: "landing", nombre: "Landing page", precio: 210000, recomienda: "esencial", para: "Una sola página pensada para que te escriban o te compren.",
          incluye: ["Una página, hasta 6 secciones", "Diseño personalizado", "Adaptado a celular y computadora", "Integración con WhatsApp y redes", "Formulario de contacto", "SEO técnico básico", "Dominio y hosting el primer año"] },
        { id: "institucional", nombre: "Sitio web institucional", precio: 350000, recomienda: "integral", destacado: "Más completo", para: "Varias páginas para presentar tu negocio con todo el detalle.",
          incluye: ["Hasta 5 páginas principales", "Diseño personalizado", "Adaptado a celular y computadora", "Presentación del negocio y sus servicios", "Galería o portfolio", "Formularios de contacto", "Integración con WhatsApp y redes", "SEO básico", "Dominio y hosting el primer año"] }
      ] },
    redes: { titulo: "Elegí tu pack de contenido", inicio: ["Historias", "Publicaciones", "Carruseles", "Videos de hasta 20 segundos"], plazo: "3 a 7 días", nota: "Cada pack se paga una sola vez, no es una suscripción: si querés más contenido, sumás otro pack cuando lo necesites. Los videos de los packs los hacemos nosotros y duran hasta 20 segundos. No hacemos grabaciones presenciales: trabajamos con los videos que hacemos nosotros o con el material que nos mandás.",
      planes: [
        { id: "esencial", nombre: "Pack Esencial", precio: 78000, para: "8 piezas para mantener tu marca activa.", piezas: [[3, "historias"], [3, "publicaciones"], [1, "carrusel"], [1, "video de hasta 20 s"]],
          incluye: ["3 historias", "3 publicaciones individuales", "1 carrusel", "1 video de hasta 20 segundos"] },
        { id: "integral", nombre: "Pack Integral", precio: 135000, destacado: "Más completo", para: "14 piezas para que tu marca se destaque.", piezas: [[4, "historias"], [5, "publicaciones"], [3, "carruseles"], [2, "videos de hasta 20 s"]],
          incluye: ["4 historias", "5 publicaciones individuales", "3 carruseles", "2 videos de hasta 20 segundos"] }
      ],
      consulta: { id: "personalizado", nombre: "Pack Personalizado", para: "Armamos el pack a tu medida. También si ya tenés tus videos grabados y solo querés que los editemos.",
        incluye: ["Cantidad de piezas según lo que necesites", "Edición de tus videos, de hasta 20 segundos cada uno", "Combinación de historias, publicaciones, carruseles y videos"],
        whatsapp: "Hola, Nodenda. Quiero consultar por un Pack Personalizado de contenido." } },
    tienda: { titulo: "Elegí cómo arrancamos tu tienda", plazo: "5 a 15 días", nota: "Las suscripciones de Shopify o Tiendanube, las aplicaciones pagas, la fotografía, y las funcionalidades especiales se cotizan aparte. Si tenés más de 20 productos, cada 10 productos extra se suman $20.000.",
      planes: [
        { id: "diseno", nombre: "Diseño visual de tienda existente", precio: 150000, recomienda: "esencial", para: "Si ya tenés tu tienda creada y querés que se vea mejor.",
          incluye: ["Diseño visual con la identidad de tu marca", "Mejor experiencia de compra", "Adaptada a celular y computadora"], noIncluye: ["Configuración inicial de una tienda nueva"] },
        { id: "configurada", nombre: "Diseño + configuración inicial", precio: 340000, recomienda: "integral", destacado: "Más completo", para: "Te dejamos la tienda armada y lista para vender.",
          incluye: ["Diseño visual de la tienda", "Configuración inicial de la plataforma", "Organización de categorías", "Carga inicial de hasta 20 productos", "Adaptada a celular y computadora", "Personalización visual de la tienda", "Capacitación básica de administración, con un PDF con todas las explicaciones"], noIncluye: ["Productos extra: cada 10 productos más se suman $20.000"] }
      ] },
    branding: { titulo: "Tu identidad visual", plazo: "3 a 7 días", nota: "",
      planes: [
        { id: "identidad", nombre: "Identidad visual", precio: 150000, recomienda: "esencial", para: "Una imagen de marca coherente, reconocible y profesional.",
          incluye: ["Logotipo principal y sus variantes", "Paleta cromática y tipografías", "Recursos gráficos y dirección de arte", "Aplicaciones iniciales de muestra", "Manual de uso y archivos listos para usar"] }
      ] },
    recomendacion: { titulo: "¡Hacé que tu marca también se destaque en redes!", si: "Sumar al pedido", no: "No, gracias" },
    mensajeWa: { saludo: "Hola, Nodenda. Quiero solicitar un proyecto.", cierre: "Me gustaría recibir más información para comenzar con el proyecto." }
  },

  /* ---- PROPUESTA DE INICIO (se ve solo con ?propuesta en la dirección, para revisar antes de publicar) ---- */
  propuesta: {
    bajada: "Webs, tiendas, branding y contenido para redes con precio cerrado y entrega en días, no meses.",
    boton1: "Ver planes y precios", boton2: "Escribinos por WhatsApp",
    confianza: ["Precio cerrado, sin sorpresas", "Pago por transferencia", "Rondas de revisión incluidas", "Entrega en 3 a 15 días", "Te respondemos en 48 horas"],
    combos: { titulo: "Combiná y salí completo", bajada: "Sumá contenido para redes a tu proyecto y lanzalo con todo listo para publicar. El precio es la suma de los dos planes, sin letra chica.",
      lista: [["web", "landing", "esencial"], ["web", "institucional", "integral"], ["tienda", "diseno", "esencial"], ["tienda", "configurada", "integral"], ["branding", "identidad", "esencial"]] },
    pasos: { titulo: "Así de simple", lista: [
      ["Elegís tu plan", "Ves el precio y lo que incluye antes de escribirnos."],
      ["Pagás por transferencia", "El 50% en webs y tiendas, o el total en los packs de contenido. Con eso arrancamos y empieza a correr el plazo."],
      ["Diseñamos y vos revisás", "El plan más simple trae 1 ronda de revisión y el más completo, 2."],
      ["Aprobás y te lo entregamos", "En webs y tiendas pagás el otro 50% y te entregamos todo listo para usar."]] },
    trabajos: { titulo: "Trabajos reales", texto: "Acá van los proyectos de tus clientes, con su permiso: captura, rubro y qué se resolvió." },
    diagnostico: { rotulo: "Gratis · 1 minuto", titulo: "Diagnóstico gratis de tu marca", texto: "Dejanos tu Instagram y tu web, si tenés. Revisamos tu web, te damos 3 mejoras concretas, un creativo de regalo y el plan que más te conviene.",
      aviso: "Tu web la revisamos de verdad. Tu Instagram no lo podemos ver por dentro, así que usamos lo que nos contás. No guardamos estos datos.",
      dolores: [["vender", "Vender más"], ["encontrar", "Que me encuentren"], ["profesional", "Verme más profesional"], ["publicar", "Publicar seguido en redes"]] },
    nodo: { titulo: "Contale a Nodo tu emprendimiento", texto: "Nodo te dice qué podrías mejorar en tu marca, tu web o tus redes, y qué plan te conviene. Es gratis y sin compromiso.", boton: "Preguntarle a Nodo" },
    preguntas: [
      ["¿Qué pasa si no me gusta?", "Cada plan trae rondas de revisión: 1 en el plan más simple y 2 en el más completo. Ajustamos hasta que quede como lo aprobaste."],
      ["¿Cómo se paga?", "Por transferencia. En sitios web y tiendas: 50% para empezar y 50% cuando el trabajo está terminado. En los packs de contenido para redes se paga el total por adelantado."],
      ["¿Cuánto tarda?", "Contenido y branding, 3 a 7 días. Landing, sitios web y tiendas, 5 a 15 días."],
      ["¿Hacen otros proyectos?", "Sí: mini apps, piezas editoriales o proyectos puntuales. Escribinos y te pasamos un presupuesto personalizado."],
      ["¿Hay costos escondidos?", "No. Lo que no entra en el plan te lo cotizamos antes y por escrito. La renovación del dominio desde el segundo año se avisa antes."]]
  },

  /* ---- CARTEL DE SALIDA (una vez por visita) ---- */
  salida: {
    titulo: "¡Ey, todavía no te vayas!",
    texto: "Quizás todavía no encontraste lo que necesitás para tu marca. Podemos ayudarte a darle forma a tu próxima idea.",
    si: "Quiero asesorarme", no: "Seguir mirando",
    porPagina: {
      web: "¿Todavía estás pensando en renovar tu web? Hablemos de tu proyecto.",
      tienda: "¿Te gustaría empezar a vender por internet? Podemos ayudarte.",
      redes: "¡No dejes tus redes para después! Hagamos que tu marca se destaque.",
      branding: "Tu marca merece una identidad propia. ¿Empezamos a construirla?"
    }
  },

  /* ---- FORMULARIO DE SOLICITUD (contacto.html) ---- */
  solicitud: { gracias: "¡Recibimos tu solicitud! En Nodenda vamos a revisar la información y nos pondremos en contacto dentro de las próximas 48 horas para validar el alcance y coordinar los siguientes pasos.", fuera: "Las funcionalidades o elementos fuera del alcance contratado se cotizan por separado." },

  flotantes: "Marca + web + tienda + redes",
  intro: { titulo: "Tu negocio, en todas las pantallas.", texto: "Conectamos tu marca con su presencia digital: la identidad, la web, la tienda y las piezas para redes, con una misma dirección de principio a fin." },

  elegir: { titulo: "¿Qué necesita tu negocio?", opciones: [
    { frase: "Presentar lo que hago", servicio: "Sitios web", img: "web" },
    { frase: "Moverme en redes", servicio: "Contenido para redes", img: "redes" },
    { frase: "Vender online", servicio: "Tiendas online", img: "tienda" },
    { frase: "Crear o renovar mi marca", servicio: "Branding", img: "branding" }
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
        "Renovación del dominio y el hosting desde el segundo año",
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
        "Según el plan: configuración inicial de la plataforma, organización de categorías, carga de hasta 20 productos y capacitación básica con un PDF de explicaciones",
        "Revisión del diseño en celular y computadora antes de publicar los cambios"
      ],
      resumen: ["Tienda Negocio, Tiendanube o Shopify", "Portada, banners y fichas", "Configuración inicial", "Hasta 20 productos cargados"],
      noIncluye: [
        "Suscripción mensual ni comisiones propias de Tienda Negocio, Tiendanube o Shopify",
        "Fotografía de producto",
        "Creación de la cuenta de la tienda (la cuenta y la suscripción son tuyas)",
        "Productos por encima de los 20 incluidos (cada 10 extra se suman $20.000)",
        "Aplicaciones pagas de la plataforma"
      ],
      nota: "Somos partners oficiales de Tiendanube y Shopify.",
      personaliza: "Adaptamos la cantidad de banners, fichas y secciones a lo que tu tienda necesite, ya sea un diseño nuevo o un rediseño. Podés combinarlo en un combo con Branding o Contenido para Redes y te cotizamos exactamente lo que vas a usar." },

    { id: "redes", numero: "04", nombre: "Contenido para redes", pagina: "contenido.html", img: "redes", color: "rosa",
      muestras: ["v:historia", "v:redes", "v:carrusel", "v:publicacion"],
      frase: "Packs de piezas gráficas y audiovisuales pensadas para Instagram y TikTok, listas para publicar con coherencia visual y criterio comercial. Cada pack se paga una sola vez.",
      resuelve: "Resuelve el feed desordenado, la falta de tiempo para diseñar y la inconsistencia visual, manteniendo tu marca activa y profesional frente a potenciales clientes.",
      incluye: [
        "Historias, publicaciones y carruseles diseñados a medida en alta definición",
        "Videos verticales (Reels / TikToks) de hasta 20 segundos, con títulos dinámicos, subtítulos limpios y ritmo visual",
        "Copys y estructura de publicación listos para subir"
      ],
      resumen: ["Piezas a medida", "Reels y TikToks de hasta 20 s", "Copys listos para subir"],
      noIncluye: [
        "Community management (respuesta de mensajes o comentarios)",
        "Programación o publicación diaria en las cuentas",
        "Gestión de pauta publicitaria (Meta Ads o TikTok Ads)",
        "Grabaciones presenciales (trabajamos con videos propios o con el material que nos mandás)"
      ],
      personaliza: "Si necesitás otra cantidad de piezas o solo querés que editemos tus videos, pedí el Pack Personalizado. Cuando quieras más contenido, sumás otro pack. También podés sumarlo a tu Branding, Sitio Web o Tienda Online." }
  ],

  /* ---- TEXTOS DE CADA PÁGINA DE SERVICIO ---- */
  paginas: {
    branding: { frase: ["Tu negocio ya es bueno.", "Ahora tiene que parecerlo."], boton: "Consultar por WhatsApp", wa: "Hola, Nodenda. Quiero consultar por el plan de branding.", cierre: ["Que te reconozcan", "empieza por cómo te ves."],
      paraQuien: { titulo: ["Para negocios que quieren", "verse como lo que son."], items: ["Emprendimientos que recién arrancan y quieren salir bien desde el día uno.", "Negocios que venden bien pero todavía se ven improvisados.", "Marcas que van a dar un salto: local nuevo, producto nuevo, mercado nuevo.", "Logos que ya no representan lo que hoy es tu negocio."] },
      escena: { titulo: ["Así nace", "una marca."], pasos: ["Boceto", "Logotipo", "Paleta", "Tipografía", "Aplicaciones"] },
      proceso: [["Charla inicial", "Una charla por mensaje o por llamada para conocer tu negocio, tu público y a dónde querés llegar."], ["Referencias", "Armamos un moodboard con estilos e inspiraciones y lo definimos juntos."], ["Concepto", "La idea detrás de tu marca: personalidad, tono y lo que promete."], ["Identidad visual", "Logo, paleta, tipografías y recursos gráficos."], ["Manual y entrega", "Aplicaciones de muestra, el manual en PDF y tus archivos en PNG, SVG y Canva."]] },
    web: { frase: ["Cada web, pensada", "para lo que tiene que hacer."], boton: "Consultar por WhatsApp", wa: "Hola, Nodenda. Quiero consultar por los planes de sitio web.", cierre: ["Nos contás tu idea.", "Del resto nos encargamos nosotros."],
      paraQuien: { titulo: ["Para que tu negocio tenga", "un lugar propio."], items: ["Negocios que hoy dependen solo de Instagram para que los encuentren.", "Profesionales que necesitan explicar bien qué hacen y recibir turnos o consultas.", "Proyectos que lanzan algo puntual y necesitan una landing page.", "Webs viejas que ya no se ven bien en el celular."] },
      escena: { titulo: ["De la idea", "a la primera consulta."], pasos: ["Boceto", "Diseño", "Celular", "Consulta"] },
      proceso: [["Charla y objetivo", "Qué tiene que lograr tu web: consultas, turnos, ventas o mostrar tu trabajo."], ["Arquitectura", "Ordenamos el contenido: qué secciones van y en qué orden se leen."], ["Diseño", "Diseñamos cada pantalla alineada a tu marca, para celular y compu."], ["Desarrollo", "La construimos desde cero, con transiciones suaves y micro-interacciones."], ["Publicación", "La subimos con hosting incluido, en un subdominio o en tu dominio propio."]] },
    tienda: { frase: ["Tu tienda abierta", "las 24 horas."], boton: "Consultar por WhatsApp", wa: "Hola, Nodenda. Quiero consultar por los planes de tienda online.", cierre: ["Vender por mensaje privado", "ya no tiene que ser la única forma."],
      paraQuien: { titulo: ["Para dejar de vender", "solo por mensaje privado."], items: ["Emprendimientos que venden por Instagram y responden precios todo el día.", "Marcas que ya tienen su tienda creada y quieren que se vea profesional.", "Negocios con local que quieren sumar ventas online.", "Tiendas que ya existen pero no se ven confiables."] },
      escena: { titulo: ["Mirá una venta", "mientras dormís."], pasos: ["Elige", "Agrega", "Paga", "Vos dormís"] },
      plataformas: { titulo: "Trabajamos con Tienda Negocio, Tiendanube y Shopify", lista: ["Tienda Negocio", "Tiendanube · Partner oficial", "Shopify · Partner oficial"], nota: "Si ya tenés tu tienda, la diseñamos o rediseñamos ahí. Si todavía no tenés, te ayudamos a elegir la que más te conviene. La cuenta y su suscripción quedan a tu nombre." },
      
      proceso: [["Charla", "Qué vendés, cómo se ve tu tienda hoy y qué querés lograr."], ["Tu tienda hoy", "Revisamos tu tienda en Tienda Negocio, Tiendanube o Shopify y qué cambiar."], ["Diseño", "Portada, banners y fichas de producto alineadas a tu marca."], ["Aplicación y configuración", "Llevamos el diseño a tu tienda, configuramos pagos y envíos y cargamos tus productos."], ["Revisión final", "Revisamos cada pantalla en celular y compu antes de publicar."]] },
    redes: { frase: ["Tus redes con contenido", "que se ve de marca."], boton: "Consultar por WhatsApp", wa: "Hola, Nodenda. Quiero consultar por los packs de contenido.", cierre: ["Tu marca activa", "sin que tengas que diseñar."],
      paraQuien: { titulo: ["Para marcas que quieren", "estar activas sin diseñar."], items: ["Emprendedores que no tienen tiempo de diseñar cada posteo.", "Negocios con un feed que no se parece a su marca.", "Marcas que lanzan un producto y necesitan contenido para ese lanzamiento.", "Cuentas que publican seguido pero sin coherencia visual."] },
      escena: { titulo: ["Tu contenido,", "ya resuelto."], pasos: ["Plan", "Placas", "Carruseles", "Reels", "Listo"] },
      proceso: [["Charla", "Tu negocio, tu público y qué querés comunicar."], ["Plan del pack", "Armamos la grilla: qué se publica y en qué orden."], ["Diseño y edición", "Placas, carruseles y reels con títulos dinámicos y subtítulos."], ["Copys", "Textos y estructura de publicación listos para subir."], ["Entrega", "Te pasamos todo ordenado para que solo publiques."]] }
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
    titulo: "Cómo pedís tu proyecto",
    pasos: [
      ["Elegís tu plan", "Cada servicio muestra sus planes con precio cerrado, qué incluyen, qué no y en cuánto tiempo se entregan."],
      ["Nos escribís", "Nos mandás tu pedido por WhatsApp o desde el formulario. Si no sabés cuál te conviene, te ayudamos a elegir."],
      ["Confirmamos y arrancamos", "Validamos el alcance, pagás por transferencia (el 50% en webs y tiendas, el total en los packs de contenido) y empezamos. Si necesitás algo fuera del plan, te lo cotizamos antes por escrito."]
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
    { titulo: "Elegir tu [plan]", texto: "Elegís el plan con precio cerrado o un combo. Si necesitás algo que no entra en ningún plan, te pasamos por escrito qué incluye, el plazo y el valor, válido 30 días corridos.", sale: ["Precio cerrado", "Extras cotizados antes, por escrito"] },
    { titulo: "[Diseñar] y desarrollar tu proyecto", texto: "Con el pago por transferencia (50% en webs y tiendas, total en contenido) y tu material empiezan a correr los plazos. Armamos la estructura, el diseño con tu identidad y las piezas acordadas.", sale: ["Diseño con tu identidad", "Desarrollo de lo acordado"] },
    { titulo: "[Revisar] juntos cada detalle", texto: "Te mostramos el avance para que lo veas en tu celular y ajustamos lo que haga falta: el plan más simple trae 1 ronda de revisión y el más completo, 2.", sale: ["Vista previa en tu celular", "1 o 2 rondas de revisión"] },
    { titulo: "Entregar tu [proyecto listo]", texto: "Con el 50% restante (en webs y tiendas), te lo entregamos listo para usar: online o en archivos, con una explicación de cómo manejarlo.", sale: ["Proyecto entregado", "Archivos y cómo usarlo"] }
  ],

  preguntas: [
    ["¿Tienen precios fijos?", "Sí. Cada servicio tiene planes con precio cerrado en pesos argentinos: los ves en la página de cada servicio, con lo que incluye cada uno. Lo que quede fuera del plan, como funcionalidades especiales, se cotiza aparte."],
    ["¿Y si necesito algo que no está en los planes?", "Te pasamos un presupuesto por escrito, sin costo, con alcance cerrado y rondas de revisión claras. Vale 30 días corridos."],
    ["¿Cómo se paga?", "Por transferencia. En sitios web y tiendas: 50% para empezar y 50% cuando el trabajo está terminado. En los packs de contenido para redes se paga el total por adelantado."],
    ["¿Cuánto tarda?", "Los packs de contenido y el branding se entregan en 3 a 7 días. Las landing pages, los sitios web y las tiendas, en 5 a 15 días. El plazo corre desde que llegan el anticipo y tu material."],
    ["¿Puedo pedir cambios?", "Sí. El plan más simple de cada servicio incluye 1 ronda de revisión y el más completo, 2. Los cambios que superen esas rondas, o que cambien lo acordado, se cotizan aparte."],
    ["¿Mi web sale con dominio?", "Sí. En los planes de sitio web, el dominio y el hosting del primer año están incluidos. A partir del segundo año, la renovación se informa y se cobra por separado."],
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
      ["Dominio propio", "El primer año, el dominio y el hosting están incluidos en tu plan. Si ya tenés tu dominio, lo conectamos. Desde el segundo año, la renovación se informa y se cobra aparte."]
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
    pasos: ["Elegí tu plan en la página del servicio o escribinos por WhatsApp.", "Validamos el alcance y, si hace falta algo fuera del plan, te lo cotizamos antes.", "Con el pago por transferencia y tu material, arrancamos."],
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
      { id: "grilla", termino: "Grilla", buscar: ["grilla"], texto: "Es el plan del pack: qué se publica, en qué formato y en qué orden, todo armado antes de empezar." },
      { id: "placa", termino: "Placa", buscar: ["placas", "placa"], texto: "Es una publicación de una sola imagen con diseño, por ejemplo un anuncio, una frase o una promo." },
      { id: "community", termino: "Community manager", buscar: ["community management", "community manager"], texto: "Es la persona que responde mensajes y comentarios y publica todos los días. Ese servicio no está incluido en nuestros packs de contenido." },
      { id: "pauta", termino: "Pauta publicitaria", buscar: ["pauta publicitaria", "pauta", "Meta Ads", "TikTok Ads"], texto: "Es pagar anuncios en Instagram, Facebook o TikTok para llegar a más gente. La gestión de anuncios no está incluida en nuestros packs de contenido." },
      { id: "cta", termino: "Llamado a la acción", buscar: ["llamado a la acción", "CTA"], texto: "Es el botón o la frase que invita a hacer algo, como escribir por WhatsApp o comprar." },
      { id: "responsive", termino: "Adaptado a celular", buscar: ["responsive", "adaptado a celular"], texto: "Quiere decir que tu página se acomoda sola a cualquier pantalla: celular, tablet o computadora." },
      { id: "anticipo", termino: "Anticipo", buscar: ["anticipo"], texto: "Es el 50% que se paga por transferencia al confirmar tu plan, para reservar el lugar y empezar a trabajar. El otro 50% se paga cuando el trabajo está terminado. En los packs de contenido no hay anticipo: se paga el total por adelantado." },
      { id: "rondas", termino: "Rondas de revisión", buscar: ["rondas de revisión"], texto: "Son las veces que podés pedirnos cambios mientras trabajamos, antes de la entrega final. El plan más simple trae 1 y el más completo, 2." }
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
      ["Qué datos usamos", "Solo los que vos nos mandás cuando nos escribís por el formulario, WhatsApp o correo: tu nombre, tu forma de contacto, el servicio que te interesa y lo que nos contás de tu negocio. Si contratás un servicio, también los datos que hagan falta para el presupuesto y el trabajo. Si le escribís a Nodo, el asistente del sitio, usamos lo que le preguntes para responderte."],
      ["Para qué los usamos", "Para responder tu consulta, armar tu presupuesto, hacer el trabajo que contrataste y avisarte cosas del servicio. No vendemos ni prestamos tus datos."],
      ["Con quién se comparten", "Solo con los servicios que usamos para trabajar, como WhatsApp, el correo, el alojamiento de las páginas o la plataforma de tu tienda, y únicamente lo necesario. Las preguntas que le hacés a Nodo y los datos del diagnóstico gratis (que no guardamos) se procesan con un servicio externo de inteligencia artificial, que puede usarlas para mejorar sus servicios: no le escribas datos personales ni sensibles. También si una autoridad lo pide por ley."],
      ["Cuánto tiempo los guardamos", "Mientras dure la consulta o el servicio, y después el tiempo que pidan las normas impositivas y contables."],
      ["Tus derechos", "Podés pedirnos ver, corregir, actualizar o borrar tus datos escribiendo a {email}. Según la Ley 25.326 de Protección de Datos Personales, podés pedir acceso gratis cada seis meses, salvo que tengas un interés legítimo para hacerlo antes. La Agencia de Acceso a la Información Pública es el órgano de control de la ley y recibe denuncias y reclamos."],
      ["Este sitio", "El sitio no usa cookies de publicidad ni te pide registrarte. El formulario de solicitud guarda en nuestro servidor lo que nos mandás (incluidos los archivos y los enlaces) para preparar tu proyecto. Para saber qué servicios y planes interesan más, el sitio cuenta de forma anónima las visitas y los pasos del pedido, sin cookies ni datos personales."],
      ["Cambios", "Si cambiamos esta política, la actualizamos en esta página. Última actualización: {actualizado}."] ] },
    terminos: { titulo: "Términos y condiciones", bajada: "Las reglas claras de cómo trabajamos con vos.", secciones: [
      ["Quiénes somos", "Studio Nodenda diseña branding, sitios web, tiendas online y contenido para redes. Contacto: {email} y WhatsApp {telefono}."],
      ["Planes y precios", "Cada servicio tiene planes con precio cerrado que se ven en su página. El plan incluye lo que figura ahí; lo que quede fuera, como funcionalidades especiales, integraciones adicionales o desarrollos a medida, se cotiza por separado. En los sitios web, el dominio y el hosting del primer año están incluidos y a partir del segundo año la renovación se informa y se cobra por separado."],
      ["Presupuesto", "Lo que no entra en un plan se cotiza a medida. Antes de empezar te pasamos por escrito qué incluye, qué no incluye, las rondas de revisión, el plazo y el valor. El presupuesto vale 30 días corridos. Los valores están en pesos argentinos."],
      ["Pagos", "Se paga por transferencia. En sitios web, tiendas y branding: un anticipo del 50% para empezar y el 50% restante cuando el trabajo está terminado. En los packs de contenido para redes se paga el total por adelantado. Los plazos empiezan a correr cuando recibimos el anticipo y el material que nos tenés que mandar."],
      ["Revisiones", "El plan más simple de cada servicio incluye 1 ronda de revisión y el más completo, 2. En lo que se cotiza a medida, las rondas quedan definidas en el presupuesto. Los cambios que superen esas rondas, o que cambien lo que se acordó, se presupuestan aparte."],
      ["Lo que nos mandás", "Sos responsable de los textos, fotos, logos y datos que nos das, y de tener permiso para usarlos."],
      ["Hosting, dominio y plataformas", "En los planes de sitio web, el dominio y el hosting del primer año están incluidos; desde el segundo año la renovación se informa y se cobra aparte. El dominio queda a nombre del cliente. Las tiendas en Tienda Negocio, Tiendanube o Shopify tienen su propia suscripción y comisiones, a cargo del cliente."],
      ["Propiedad del trabajo", "Cuando el trabajo está pagado completo, el diseño final es tuyo. No mostramos tu proyecto ni el nombre de tu negocio sin tu permiso."],
      ["Arrepentimiento", "Si contratás a distancia, podés revocar la aceptación dentro de los 10 días corridos, según la Ley 24.240 de Defensa del Consumidor. Para hacerlo, escribinos a {email} o por WhatsApp al {telefono}."],
      ["Ley y jurisdicción", "Rigen las leyes de la República Argentina. Ante cualquier conflicto intervienen los tribunales competentes de la República Argentina. Última actualización: {actualizado}."] ] }
  }
};
