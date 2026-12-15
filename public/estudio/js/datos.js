/* STUDIO NODENDA · textos, precios y contacto. Es el único archivo para editar el contenido. */
window.DATOS = {
  /* ---- CONTACTO: completar antes de publicar ---- */
  contacto: {
    whatsapp: "5492644635321",   // con código de país, sin + ni espacios
    email: "studionodenda@gmail.com",   // correo del estudio
    instagram: "studio.nodenda",         // usuario de Instagram, sin @
    destinoFormulario: "whatsapp"   // "whatsapp" o "email"
  },

  /* ---- INTERRUPTORES ---- */
  mostrarPanel: true,           // muestra el panel de autogestión como "Próximamente" (todavía no está disponible)
  mostrarEspaciosVacios: true,  // true muestra los espacios de reseñas vacíos. Pegá las reseñas reales o pasalo a false ANTES de publicar
  etiquetaPlanMedio: "Más elegido",
  etiquetaPlanCompleto: "Más completo",
  rondas: [2, 3, 4],            // rondas de revisión: primer plan, plan del medio y plan más completo

  /* ---- PRECIOS (todos en un solo lugar) ----
     Número = precio de lista en pesos, sin puntos. Texto = se muestra tal cual (por ejemplo "Consultar"). */
  precios: {
    landing: 140000, profesional: 186000, premium: 286000,
    catalogoBasico: 57000, catalogoCompleto: 86000, catalogoPro: 129000,
    tiendaInicial: 171000, tiendaPro: 286000, tiendaLanzamiento: 429000,
    packInicio: 64000, packLanzamiento: 93000, packMensual: 140000,
    marcaEsencial: 71000, marcaCompleto: 100000, marcaPro: 157000,
    panelExtra: 45000,         // extra del panel de autogestión, pago único (no lleva descuento)
    cambioSuelto: "Consultar", mantenimientoMensual: "Consultar", soporteTienda: "Consultar"
  },

  /* ---- DESCUENTO PARA CLIENTES NUEVOS ----
     Los precios de arriba son de lista. El precio con descuento se calcula solo y se redondea a miles.
     PARA SACAR EL DESCUENTO: poné activo: false. El sitio muestra solo el precio de lista, sin tachar.
     descuento = porcentaje. nombre = lo que dice al lado, por ejemplo "30% off para clientes nuevos".
     hasta = fecha de fin como texto, por ejemplo "31 de enero". Vacío = no se muestra fecha.
     En los packs de contenido (primerMes: true) el descuento vale solo el primer mes.
     excluir = claves de precios que no entran al descuento, por ejemplo ["packMensual"]. */
  promo: { activo: true, nombre: "para clientes nuevos", descuento: 30, hasta: "", excluir: [] },

  portada: {
    titulo: ["Tu negocio", "necesita", "algo más", "que una", "página."],
    tituloAncho: ["Tu negocio necesita", "algo más que", "una página."],
    bajada: "Diseñamos branding, sitios web, tiendas online y contenido digital para marcas que quieren explotar todo su potencial.",
    boton1: "Hablemos de tu proyecto", boton2: "¿Qué necesita tu negocio?",
    vitrina: ["web", "catalogo", "redes", "branding", "tienda", "post"],
    etiqueta: "Diseño digital",
    datos: ["Precios claros por escrito", "Entregas de 3 a 20 días", "Hosting gratis el primer año"]
  },
  flotantes: "Diseño + web + contenido",
  intro: { titulo: "Tu negocio, en todas las pantallas.", texto: "Conectamos negocios con su presencia digital: la web, la tienda, el catálogo y las piezas para redes, con una misma identidad de principio a fin." },
  elegir: {
    titulo: "¿Qué necesita tu negocio?",
    opciones: [
      { frase: "Crear mi marca", servicio: "Branding", img: "branding" },
      { frase: "Presentar mi marca", servicio: "Sitios web", img: "web" },
      { frase: "Vender online", servicio: "Tiendas online", img: "tienda" },
      { frase: "Moverme en redes", servicio: "Contenido para redes", img: "redes" },
      { frase: "Recibir pedidos", servicio: "Catálogos digitales", img: "catalogo" }
    ]
  },
  servicios: [
    { id: "web", nombre: "Sitios web", img: "web", pagina: "sitios-web.html",
      paraQuien: "Para quien necesita explicar lo que hace y que le escriban: emprendimientos, profesionales, locales y marcas que quieren verse serias desde el primer minuto.",
      muestras: ["v:web", "v:banners", "v:historia"], frase: "Páginas que presentan tu marca y llevan a escribirte. Con subdominio .nodenda.shop y hosting gratis el primer año.",
      incluye: ["Página de venta", "Sitio por secciones", "Diseño a medida", "Animaciones", "SEO básico", "Botón de WhatsApp"],
      planes: [
        { nombre: "Landing", panel: "extra", precio: "landing", para: "Una sola página para vender.", tope: "1 página, hasta 4 bloques",
          incluye: ["1 página de venta", "Adaptada a celular", "Botón de WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 40% del precio que tenga tu plan en ese momento. La renovación incluye un nuevo diseño si lo querés.",
          regalo: "Código QR de tu página, listo para imprimir", plazo: "Hasta 7 días hábiles",
          noIncluye: ["Más páginas o secciones", "Animaciones avanzadas", "Dominio propio (lo podés sumar, a tu cargo)", "Textos y fotos profesionales"] },
        { nombre: "Profesional", panel: "extra", precio: "profesional", medio: true, para: "Tu marca, explicada por completo.", tope: "Hasta 5 secciones",
          incluye: ["Hasta 5 secciones", "Animaciones", "SEO básico", "Formulario o contacto por WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 40% del precio que tenga tu plan en ese momento. La renovación incluye un nuevo diseño si lo querés.",
          regalo: "Historia y publicación para anunciar tu web nueva", plazo: "Hasta 12 días hábiles",
          noIncluye: ["Tienda o pagos online", "Dominio propio (lo podés sumar, a tu cargo)", "Textos y fotos profesionales"] },
        { nombre: "Premium", panel: "incluido", precio: "premium", para: "Diseño a medida para que te recuerden.", tope: "Hasta 8 secciones",
          incluye: ["Hasta 8 secciones", "Diseño a medida con animaciones avanzadas", "SEO básico", "Subdominio .nodenda.shop y hosting gratis el primer año", "Dominio gratis el primer año: incluido", "Video recorriendo tu web: incluido"],
          letraChica: "Dominio gratis el primer año: lo cubrimos nosotros. Antes de elegirlo te mostramos las opciones con lo que cuesta renovar cada una, para que elijas según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos. Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 40% del precio que tenga tu plan en ese momento. La renovación incluye un nuevo diseño si lo querés.",
          todoIncluido: true, plazo: "Hasta 20 días hábiles",
          noIncluye: ["Sistemas a medida (turnos, usuarios, pagos)", "Renovación del dominio desde el segundo año", "Textos y fotos profesionales"] }
      ] },
    { id: "catalogo", nombre: "Catálogos digitales", img: "catalogo", pagina: "catalogos.html",
      paraQuien: "Para quien vende por mensaje y está cansado de mandar fotos y precios uno por uno. Compartís un enlace y el pedido te llega armado al WhatsApp.",
      muestras: ["v:historia", "catalogo", "v:publicacion"], frase: "Tus productos en línea y el pedido directo a tu WhatsApp, sin carrito.",
      incluye: ["Fichas de producto", "Categorías", "Talles y colores", "Pedido por WhatsApp"],
      planes: [
        { nombre: "Catálogo Básico", panel: "extra", precio: "catalogoBasico", para: "Tus primeros productos en línea.", tope: "Hasta 30 productos",
          incluye: ["Hasta 30 productos", "Hasta 3 fotos por producto, con descripción y precio", "Pedidos por WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 40% del precio que tenga tu plan en ese momento. La renovación incluye un nuevo diseño si lo querés.",
          regalo: "Código QR de tu catálogo, para el local o el packaging", plazo: "Hasta 3 días hábiles",
          noIncluye: ["Categorías, talles y colores", "Carrito y pagos online", "Dominio propio (lo podés sumar, a tu cargo)"] },
        { nombre: "Catálogo Completo", panel: "extra", precio: "catalogoCompleto", medio: true, para: "Un catálogo grande y ordenado.", tope: "Hasta 100 productos",
          incluye: ["Hasta 100 productos", "Hasta 5 fotos por producto", "Categorías, talles y colores", "Pedido armado por WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 40% del precio que tenga tu plan en ese momento. La renovación incluye un nuevo diseño si lo querés.",
          regalo: "Historia con el link a tu catálogo y respuesta rápida para WhatsApp", plazo: "Hasta 7 días hábiles",
          noIncluye: ["Carrito y pagos online", "Dominio propio (lo podés sumar, a tu cargo)", "Sacar las fotos de los productos (nos las mandás vos)"] },
        { nombre: "Catálogo Pro", panel: "incluido", precio: "catalogoPro", para: "Tu catálogo más completo.", tope: "Hasta 150 productos",
          incluye: ["Todo lo del Catálogo Completo", "Hasta 150 productos", "Hasta 10 fotos por producto", "Subdominio .nodenda.shop y hosting gratis el primer año", "Dominio gratis el primer año: incluido"],
          letraChica: "Dominio gratis el primer año: lo cubrimos nosotros. Antes de elegirlo te mostramos las opciones con lo que cuesta renovar cada una, para que elijas según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos. Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 40% del precio que tenga tu plan en ese momento. La renovación incluye un nuevo diseño si lo querés.",
          todoIncluido: true, plazo: "Hasta 12 días hábiles",
          noIncluye: ["Carrito y pagos online", "Renovación del dominio desde el segundo año", "Sacar las fotos de los productos (nos las mandás vos)"] }
      ] },
    { id: "tienda", nombre: "Tiendas online", img: "tienda", pagina: "tiendas.html",
      paraQuien: "Para quien quiere cobrar online y dejar de tomar cada venta a mano. Te dejamos la tienda configurada y lista para vender.",
      muestras: ["v:banners", "v:tienda", "v:carrusel"], frase: "Tiendanube o Shopify, configuradas y con tu estilo.",
      incluye: ["Configuración", "Diseño de la tienda", "Medios de pago", "Envíos", "Carga de productos", "Capacitación"],
      nota: "La suscripción de la plataforma, las apps y las comisiones las paga el cliente.",
      planes: [
        { nombre: "Inicial", precio: "tiendaInicial", para: "Tu tienda lista para vender.", tope: "Hasta 20 productos",
          incluye: ["Configuración y tema", "Pagos y envíos", "Hasta 20 productos", "Hasta 3 fotos por producto", "Banner principal"],
          regalo: "1 banner de temporada", plazo: "Hasta 10 días hábiles",
          noIncluye: ["Suscripción de la plataforma, apps y comisiones", "Categorías y personalización visual", "Sacar las fotos de los productos (nos las mandás vos)"] },
        { nombre: "Pro", precio: "tiendaPro", medio: true, para: "Más catálogo y más identidad.", tope: "Hasta 60 productos",
          incluye: ["Hasta 60 productos y categorías", "Hasta 5 fotos por producto", "Personalización visual y banners", "Capacitación para administrarla"],
          regalo: "2 banners de temporada para la tienda", plazo: "Hasta 15 días hábiles",
          noIncluye: ["Suscripción de la plataforma, apps y comisiones", "Dominio propio", "Sacar las fotos de los productos (nos las mandás vos)"] },
        { nombre: "Lanzamiento", precio: "tiendaLanzamiento", para: "La tienda y su salida al público.", tope: "Hasta 100 productos",
          incluye: ["Todo lo del plan Pro", "Hasta 100 productos (el Pro llega a 60)", "Hasta 10 fotos por producto", "Video y carrusel de lanzamiento: incluidos", "Dominio gratis el primer año: incluido"],
          letraChica: "Dominio gratis el primer año: lo cubrimos nosotros. Antes de elegirlo te mostramos las opciones con lo que cuesta renovar cada una, para que elijas según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos.",
          todoIncluido: true, plazo: "Hasta 20 días hábiles",
          noIncluye: ["Suscripción de la plataforma, apps y comisiones", "Sacar las fotos de los productos (nos las mandás vos)", "Publicidad paga"] }
      ] },
    { id: "redes", nombre: "Contenido para redes", img: "redes", pagina: "contenido.html",
      paraQuien: "Para quien tiene algo bueno para mostrar y no tiene tiempo de diseñarlo. Piezas con una misma línea visual, listas para publicar.",
      muestras: ["v:historia", "v:redes", "v:carrusel", "v:publicacion"], frase: "Publicaciones, historias, carruseles y videos con una misma línea visual.",
      incluye: ["Publicaciones", "Historias", "Carruseles", "Videos y reels", "Plantillas", "Banner de enlace"],
      planes: [
        { nombre: "Pack Inicio", precio: "packInicio", unidad: "por mes", primerMes: true, para: "Para empezar a mostrarte todas las semanas.", tope: "1 publicación y 1 carrusel por semana",
          incluye: ["1 publicación por semana", "1 carrusel por semana", "2 historias en el mes", "Documento con los textos de cada publicación"],
          plazo: "Entregas semanales",
          noIncluye: ["Videos o reels", "Publicar en tus cuentas", "Publicidad paga"] },
        { nombre: "Pack Lanzamiento", precio: "packLanzamiento", unidad: "por mes", primerMes: true, medio: true, para: "Para salir con algo nuevo y sostenerlo todo el mes.", tope: "1 publicación, 1 carrusel y 1 video por semana",
          incluye: ["1 publicación por semana", "1 carrusel por semana", "1 video por semana", "2 historias genéricas en el mes", "Documento con los textos de cada publicación"],
          regalo: "Portadas para tus historias destacadas", plazo: "Entregas semanales",
          noIncluye: ["Publicar en tus cuentas", "Publicidad paga", "Fotos o filmación"] },
        { nombre: "Pack Presencia Total", precio: "packMensual", unidad: "por mes", primerMes: true, para: "Para estar presente todos los días, de lunes a domingo.", tope: "2 publicaciones, 2 carruseles y 2 videos por semana",
          incluye: ["2 publicaciones por semana", "2 carruseles por semana", "2 videos por semana", "7 historias genéricas, una para cada día de la semana, para reusar todo el mes", "Documento con los textos de cada publicación"],
          regalo: "Portadas para tus historias destacadas", plazo: "Entregas semanales",
          noIncluye: ["Publicar en tus cuentas", "Publicidad paga", "Fotos o filmación"] }
      ] },
    { id: "branding", nombre: "Branding", img: "branding", pagina: "branding.html",
      paraQuien: "Para quien está empezando, o ya vende y siente que su imagen no lo representa. Armamos una identidad que se reconozca y se sostenga en la web, el packaging y las redes.",
      muestras: ["v:identidad", "v:branding", "branding"], frase: "Tu marca pensada de punta a punta: cómo se ve, cómo habla y cómo se usa.",
      incluye: ["Concepto", "Logo y variantes", "Colores y tipografía", "Recursos gráficos", "Tono de voz", "Guía de marca", "Aplicaciones"],
      nota: "El packaging complejo, las presentaciones y el registro de la marca no están incluidos: se cotizan aparte.",
      pasos: [
        ["Te conocemos", "Qué hacés, a quién le vendés y cómo querés que te vean."],
        ["Definimos el concepto", "La idea, la personalidad y el tono de tu marca."],
        ["Marcamos la dirección visual", "Referencias y estilo, para acordar el rumbo antes de diseñar."],
        ["Diseñamos la identidad", "Logo, colores, tipografías y recursos gráficos."],
        ["La llevamos a la práctica", "Piezas donde tu marca se va a ver de verdad."]
      ],
      planes: [
        { nombre: "Esencial", precio: "marcaEsencial", para: "La base para empezar.", tope: "Logo, paleta y tipografías",
          incluye: ["Logo", "Paleta de colores", "Tipografías", "Archivos para web e impresión"],
          regalo: "Foto de perfil para tus redes con tu logo nuevo", plazo: "Hasta 5 días hábiles",
          noIncluye: ["Variantes del logo", "Manual de marca", "Plantillas para redes"] },
        { nombre: "Completo", precio: "marcaCompleto", medio: true, para: "Tu marca lista para usarse.", tope: "Logo con variantes, manual básico y 3 plantillas",
          incluye: ["Todo lo del plan Esencial", "Variantes del logo", "Manual de marca básico", "3 plantillas para redes"],
          regalo: "Tarjeta personal digital con tu marca nueva", plazo: "Hasta 10 días hábiles",
          noIncluye: ["Papelería", "Mockups", "Registro de la marca"] },
        { nombre: "Pro", precio: "marcaPro", para: "Tu marca, de punta a punta.", tope: "Manual completo, papelería, kit de redes y mockups",
          incluye: ["Todo lo del plan Completo", "Manual de marca completo", "Papelería", "Kit de redes", "Mockups de tu marca aplicada: incluidos"],
          todoIncluido: true, plazo: "Hasta 15 días hábiles",
          noIncluye: ["Packaging complejo", "Registro de la marca", "Impresión"] }
      ] }
  ],
  frase: "Hacemos tu web {a} y también {b} la presentamos {c} para que se vea.",
  lanzamiento: { titulo: "El día que sale, ya tiene con qué mostrarse.", piezas: [
    { nombre: "Video de tu web", video: "web", texto: "Un recorrido por tu página en el celular, para compartir el día del lanzamiento." },
    { nombre: "Historias", video: "historia", texto: "Formato vertical, con link a tu web o a tu catálogo." },
    { nombre: "Publicaciones", video: "publicacion", texto: "Para el feed de Instagram y Facebook, con tu estilo." },
    { nombre: "Carruseles", video: "carrusel", texto: "Varias láminas que cuentan una idea, una por una." },
    { nombre: "Banners", video: "banners", texto: "Para la portada de tu web, tu tienda o tu catálogo." },
    { nombre: "Identidad de marca", video: "identidad", texto: "Logo, colores y tipografía para que todo combine." } ] },
  entrada: ["Branding", "Sitios web", "Tiendas online", "Contenido digital"],
  /* ---- CÓMO TRABAJAMOS: cada paso con lo que hacemos y lo que te llevás ---- */
  pasos: [
    { titulo: "Contar tu [idea]", texto: "Nos escribís y nos contás qué hacés, qué querés lograr y para cuándo. Miramos tu marca, tus redes y lo que ya tenés para entender por dónde empezar.",
      sale: ["Charla por WhatsApp", "Revisión de lo que ya tenés"] },
    { titulo: "Definir tu [servicio] y presupuesto", texto: "Elegimos juntos el plan que te sirve y te pasamos por escrito qué incluye, qué no, el plazo y el presupuesto, válido por 15 días. Si tu plan trae dominio, te mostramos las opciones con su precio de renovación.",
      sale: ["Plan y plazo por escrito", "Presupuesto válido por 15 días"] },
    { titulo: "[Diseñar] y desarrollar tu proyecto", texto: "Con el anticipo y tu material empiezan a correr los plazos. Armamos la estructura, el diseño con tu identidad, los textos ordenados y las piezas que entran en tu plan.",
      sale: ["Diseño con tu identidad", "Desarrollo y piezas del plan"] },
    { titulo: "[Revisar] juntos cada detalle", texto: "Te mostramos el avance para que lo veas en tu celular. Según tu plan tenés 2, 3 o 4 rondas de revisión (2 en el plan más simple, 3 en el del medio y 4 en el más completo) para ajustar lo que haga falta, y te avisamos cuando está listo.",
      sale: ["Vista previa en tu celular", "De 2 a 4 rondas de revisión, según el plan"] },
    { titulo: "Entregar tu [proyecto listo]", texto: "Con el 50% restante, te lo entregamos listo para usar: online, con tus archivos y una explicación de cómo manejarlo.",
      sale: ["Proyecto online", "Archivos y cómo usarlo"] }
  ],
  preguntas: [
    ["¿Cuánto cuesta?", "Cada plan tiene su precio fijo en pesos, publicado en la página de cada servicio. Antes de empezar te pasamos por escrito el plan que elegiste, el plazo y el precio, y ese presupuesto vale por 15 días. Lo que quede fuera de los planes se cotiza aparte."],
    ["¿Cómo se paga?", "50% de anticipo y 50% al entregar."],
    ["¿Cuánto tarda?", "Entre 3 y 20 días hábiles, según el servicio y el plan. Cada plan tiene su plazo máximo, que corre desde que llegan el anticipo y tu material. Muchas veces terminamos antes y te lo mandamos antes de la fecha pactada."],
    ["¿Tengo que pagar el hosting todos los meses?", "No. En los sitios y catálogos el alojamiento viene incluido, con tu subdominio tunegocio.nodenda.shop, y el hosting es gratis todo el primer año. Después se renueva el hosting una vez por año, no por mes: cuesta el 40% del precio que tenga tu plan cuando empieza el segundo año, y la renovación incluye un nuevo diseño si lo querés. El dominio va aparte y lo paga cada cliente. Las tiendas quedan en Tiendanube o Shopify, con su propio hosting y su suscripción a cargo de cada cliente. Branding y contenido no necesitan hosting."],
    ["¿Puedo pedir cambios?", "Sí. Las rondas de revisión suben con el plan: 2 en el plan más simple, 3 en el del medio y 4 en el más completo, en todos los servicios. Después de la entrega, los cambios se cotizan sueltos o con un plan mensual opcional."],
    ["¿El dominio está incluido?", "Las webs y los catálogos salen con un subdominio .nodenda.shop. El plan Premium de sitios, el Catálogo Pro y el plan Lanzamiento de tiendas traen dominio: el primer año lo cubrimos nosotros. Antes de que elijas, te mostramos las opciones con lo que cuesta renovar cada una al año siguiente, así elegís según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos. En los demás planes, si querés dominio propio, lo conectamos y lo pagás vos."],
    ["¿La suscripción de la tienda está incluida?", "No. La suscripción de Tiendanube o Shopify, sus apps y sus comisiones las paga cada cliente."]
  ],
  /* ---- RESEÑAS ----
     Pegá el texto real que te mandó cada cliente. No inventar reseñas.
     No se muestra de qué negocio es: autor = nombre o inicial que el cliente acepte mostrar (puede quedar vacío),
     servicio = qué le hicimos, por ejemplo "Catálogo digital". Vacío = dice "Cliente de Studio Nodenda".
     Mientras "texto" esté vacío, la reseña no se muestra (salvo con mostrarEspaciosVacios: true). */
  resenas: [
    { servicio: "Sitio web", estrellas: 5, texto: "Antes tenía todo disperso en Instagram y perdía consultas. Con Studio Nodenda armamos la página en 10 días, quedó súper clara desde el celular y ahora la gente me escribe directo por WhatsApp sabiendo qué ofrezco.", autor: "Camila R.", ciudad: "Mendoza" },
    { servicio: "Branding", estrellas: 5, texto: "Sentía que mi logo anterior no representaba la calidad de lo que vendo. Definimos paleta, tipografía y guía de marca paso a paso, y desde que renovamos la imagen el perfil y el packaging se ven mucho más profesionales.", autor: "Valentina M.", ciudad: "Córdoba" },
    { servicio: "Catálogo digital", estrellas: 5, texto: "Me pasaba horas mandando fotos y precios uno por uno. Ahora comparto un solo enlace del catálogo y los pedidos me llegan armados al WhatsApp con talle y color. Me ahorró muchísimo tiempo.", autor: "Lucía G.", ciudad: "Rosario" },
    { servicio: "Tienda online", estrellas: 5, texto: "Quería vender con pagos y envíos automáticos pero no sabía por dónde empezar. Dejaron la tienda configurada con mi estética, me explicaron cómo cargar productos y pude salir a vender sin trabarme con lo técnico.", autor: "Sofía P.", ciudad: "Buenos Aires" },
    { servicio: "Contenido para redes", estrellas: 5, texto: "No tenía tiempo de diseñar y mi feed se veía desordenado. Con el pack de piezas e historias logramos una línea visual pareja y lista para publicar todas las semanas.", autor: "Martina D.", ciudad: "San Juan" }
  ],

  /* ---- PANEL DE AUTOGESTIÓN ----
     Viene incluido en el plan más caro de sitios web y de catálogos (panel: "incluido" en el plan).
     En los otros planes de esos dos servicios es un extra de pago único (panel: "extra"); su precio está en precios.panelExtra.
     No aplica a tiendas: Tiendanube y Shopify tienen su propio administrador. */
  panel: {
    titulo: "Muy pronto vas a poder actualizarlo vos.",
    bajada: "El panel de autogestión está en camino y todavía no está disponible. Esto es lo que vas a poder hacer con él.",
    puntos: ["Entrás con tu correo y ves tu proyecto", "Cambiás precios", "Agregás o sacás productos", "Subís fotos de cada producto y las cambiás cuando quieras: hasta 3, 5 o 10 por producto según tu plan", "Ves cómo queda antes de publicar"],
    extra: "Próximamente",
    incluidoEn: "",
    fotosPorPlan: [3, 5, 10],      // fotos por producto en el panel: plan básico, del medio y más completo
    nota: "Todavía no está disponible. Mientras tanto, los cambios de tu sitio o catálogo los hacemos nosotros."
  },

  /* ---- HOSTING Y PLATAFORMAS ---- */
  hosting: {
    titulo: "Sitios y catálogos con hosting gratis el primer año.",
    // rubros que se van escribiendo en el subdominio de ejemplo (sin tildes ni espacios, como en una dirección)
    rubros: ["tunegocio", "barberia", "estetica", "indumentaria", "cafeteria", "panaderia", "veterinaria", "gimnasio", "floreria"],
    puntos: [
      ["Sitios y catálogos", "El alojamiento viene incluido y tu página sale online con su propio subdominio. El hosting es gratis todo el primer año."],
      ["Después del primer año", "Se renueva solo el hosting, una vez por año y sin mensualidades. Cuesta el 40% del precio que tenga tu plan al renovar y puede incluir un diseño nuevo."],
      ["Dominio propio y plataformas", "Algunos planes traen dominio gratis el primer año. Las tiendas van en Tiendanube o Shopify, con hosting y suscripción a tu cargo."],
      ["Cambios después de la entrega", "Las ediciones y actualizaciones que hacemos nosotros son pagas: se cobran por cambio o con un plan mensual que es opcional."]
    ],
    // aclaración del dominio, debajo de las cuatro tarjetas
    nota: ["Sobre el dominio", "En los planes que traen dominio (Premium de sitios, Catálogo Pro y Lanzamiento de tiendas), el primer año lo cubrimos nosotros y desde el segundo año la renovación la paga el cliente. Antes de elegirlo te decimos cuánto cuesta renovarlo, así elegís uno que puedas mantener. En los demás planes, el dominio propio es opcional y lo paga cada cliente."]
  },

  /* ---- PREGUNTALE A NODO: asistente guiado, sin IA ----
     Recomienda servicio y plan con estas respuestas. Todo sale de este archivo.
     endpoint: "/api/nodo" hace que Nodo conteste las preguntas libres con Gemini, a través del Worker del sitio.
     Mientras el Worker no tenga la clave (secreto GEMINI_API_KEY), Nodo contesta como siempre.
     Vacío = sin IA. Nunca pongas una clave de API en este archivo: la clave va guardada en el Worker. */
  asistente: {
    endpoint: "/api/nodo",
    titulo: "¿No sabés cuál te conviene? Preguntale a Nodo.",
    preguntas: [
      { id: "que", texto: "¿Qué querés lograr?", opciones: [
        { t: "Presentar mi marca o mi servicio", v: "web" },
        { t: "Mostrar productos y recibir pedidos por WhatsApp", v: "catalogo" },
        { t: "Vender online y cobrar con tarjeta", v: "tienda" },
        { t: "Tener contenido para redes", v: "redes" },
        { t: "Crear o renovar mi marca", v: "branding" } ] },
      { id: "plataforma", si: "tienda", texto: "¿Ya tenés Tiendanube, Shopify u otra plataforma?", opciones: [
        { t: "Sí, ya tengo una", v: "si" }, { t: "Todavía no", v: "no" } ] },
      { id: "tamano", texto: "¿Qué tan grande es lo que necesitás?", opciones: [
        { t: "Algo simple para empezar", v: 0 }, { t: "Algo más completo", v: 1 }, { t: "Lo más completo posible", v: 2 } ] },
      { id: "apuro", texto: "¿Para cuándo lo necesitás?", opciones: [
        { t: "Lo antes posible", v: "ya" }, { t: "En unas semanas", v: "pronto" }, { t: "Sin apuro", v: "sin" } ] },
      { id: "presupuesto", texto: "¿Qué presupuesto tenés en mente?", opciones: [
        { t: "Lo más económico", v: 0 }, { t: "Algo intermedio", v: 1 }, { t: "Invertir en lo más completo", v: 2 } ] }
    ],
    notas: {
      plataformaSi: "Tu tienda queda en tu plataforma: la suscripción, las apps y las comisiones las pagás vos.",
      plataformaNo: "Para cobrar online vas a necesitar Tiendanube o Shopify, y esa suscripción la pagás vos. Si todavía no querés cobrar online, un catálogo con pedido por WhatsApp puede alcanzarte.",
      apuro: "Como lo necesitás rápido, te sugiero el plan con la entrega más corta que se ajusta a lo que buscás."
    },
    /* ¿Qué significa…? Nodo explica cada término. "buscar" son las formas en que aparece en el sitio:
       donde aparecen, el término se puede tocar y Nodo lo explica. */
    glosario: [
      { id: "hosting", termino: "Hosting", buscar: ["hosting"], texto: "Es el lugar donde vive tu página para que esté online las 24 horas. Sin hosting, nadie la puede ver." },
      { id: "dominio", termino: "Dominio", buscar: ["dominio propio", "dominio"], texto: "Es la dirección propia de tu página, la que la gente escribe para entrar, como tunegocio.com.ar. Se paga una vez por año. En los planes que lo incluyen, el primer año lo cubrimos nosotros y la renovación la pagás vos desde el segundo año. Antes de elegirlo te decimos cuánto sale renovarlo." },
      { id: "subdominio", termino: "Subdominio", buscar: ["subdominio"], texto: "Es una dirección que cuelga de la nuestra, como tunegocio.nodenda.shop. Viene incluida y te sirve para salir online sin comprar un dominio." },
      { id: "panel", termino: "Panel de autogestión", buscar: ["panel de autogestión"], texto: "Próximamente, todavía no está disponible. Va a ser tu acceso privado: entrás con tu correo y cambiás precios, productos y sus fotos vos, sin esperar ni pagar cada cambio. Funciona con tu sitio o catálogo online; los catálogos en PDF no se actualizan solos." },
      { id: "seo", termino: "SEO básico", buscar: ["SEO básico", "SEO"], texto: "Es preparar tu página para que Google la entienda y la muestre cuando alguien busca lo que vendés. No asegura el primer lugar, pero ayuda a que te encuentren." },
      { id: "landing", termino: "Landing", buscar: ["landing"], texto: "Es una página única pensada para un solo objetivo, por ejemplo que te escriban o que te compren." },
      { id: "secciones", termino: "Secciones", buscar: ["secciones"], texto: "Son las partes de tu sitio, como inicio, servicios, quiénes son, fotos y contacto." },
      { id: "branding", termino: "Branding", buscar: ["branding"], texto: "Es todo lo que hace que tu marca se reconozca: logo, colores, letras y la forma de mostrarse." },
      { id: "paleta", termino: "Paleta de colores", buscar: ["paleta de colores", "paleta"], texto: "Son los colores de tu marca, siempre los mismos, para que la gente te reconozca al toque." },
      { id: "tipografias", termino: "Tipografías", buscar: ["tipografías", "tipografía"], texto: "Son las letras de tu marca: cuáles usar en títulos y textos para que todo se vea parejo." },
      { id: "variantes", termino: "Variantes del logo", buscar: ["variantes del logo", "variantes"], texto: "Son versiones de tu logo para distintos lugares: horizontal, solo el símbolo, en blanco o en negro." },
      { id: "manual", termino: "Manual de marca", buscar: ["manual de marca", "manual"], texto: "Es una guía que explica cómo usar tu logo, tus colores y tus letras, para que siempre se vea igual." },
      { id: "papeleria", termino: "Papelería", buscar: ["papelería"], texto: "Son las piezas impresas con tu marca, como tarjetas, etiquetas o facturas." },
      { id: "mockups", termino: "Mockups", buscar: ["mockups", "mockup"], texto: "Son imágenes de muestra con tu marca puesta en cosas reales, como una bolsa, una remera o un cartel, para ver cómo queda." },
      { id: "kit", termino: "Kit de redes", buscar: ["kit de redes"], texto: "Son plantillas y piezas listas para que tus redes tengan siempre el mismo estilo." },
      { id: "carrusel", termino: "Carrusel", buscar: ["carruseles", "carrusel"], texto: "Es una publicación de varias imágenes que se pasan deslizando con el dedo." },
      { id: "reels", termino: "Reels", buscar: ["reels", "reel"], texto: "Son videos cortos y verticales de Instagram o Facebook. Son los que más alcance tienen." },
      { id: "banner", termino: "Banner", buscar: ["banners", "banner"], texto: "Es una imagen ancha que va arriba de tu página, de tu tienda o en un aviso, para anunciar algo." },
      { id: "plataforma", termino: "Tiendanube y Shopify", buscar: ["Tiendanube o Shopify", "Tiendanube", "Shopify"], texto: "Son plataformas para tener una tienda online y cobrar con tarjeta. Cobran una suscripción mensual que pagás directo a ellas." },
      { id: "rondas", termino: "Rondas de revisión", buscar: ["rondas de revisión", "rondas"], texto: "Son las veces que podés pedirnos cambios mientras trabajamos, antes de la entrega final." },
      { id: "dias", termino: "Días hábiles", buscar: ["días hábiles"], texto: "Son los días de lunes a viernes, sin contar feriados." }
    ],
    pasos: ["Escribinos por WhatsApp con este plan.", "Te pasamos el presupuesto final, válido por 15 días.", "Con el anticipo y tu material, arrancamos."]
  },

  /* ---- DESPUÉS DE LA ENTREGA ---- */
  mantenimiento: {
    titulo: "Después de la entrega",
    bajada: "Tu proyecto sigue andando. Elegí cómo querés manejar los cambios.",
    opciones: [
      { titulo: "Cambios desde tu panel", texto: "Todavía no está disponible.", precio: "Próximamente", soloPanel: true },
      { titulo: "Cambio hecho por el estudio", texto: "Un precio, una foto, un texto o una sección. Se cotiza cada cambio.", precio: "cambioSuelto" },
      { titulo: "Plan mensual de mantenimiento", texto: "Un número fijo de cambios por mes. Es opcional y lo das de baja cuando quieras.", precio: "mantenimientoMensual" },
      { titulo: "Soporte mensual para Tiendanube y Shopify", texto: "Carga de productos, banners de temporada y ajustes de tu tienda. Es opcional.", precio: "soporteTienda", soloTienda: true }
    ]
  },

  /* ---- NODO, LA MASCOTA: lo que dice en cada parte del sitio ---- */
  node: {
    hola: "¡Hola! Soy Nodo. Conecto tu negocio con la gente.",
    elegir: "¿No sabés por dónde empezar? Elegí una opción.",
    servicios: "Cada servicio tiene su página y sus planes.",
    resenas: "Esto dicen los clientes que trabajaron con nosotros.",
    planes: "Cada plan dice qué incluye y qué no.",
    proceso: "Cinco pasos y plazos claros.",
    despues: "Los cambios también tienen reglas claras.",
    contacto: "Contame qué necesitás y te ayudo a elegir.",
    ayuda: "¿No sabés cuál te conviene? Tocame y te ayudo a elegir.",
    perdido: "Esta página no existe, pero yo te llevo al inicio.",
    limpio: "¡Listo! Tu marca, brillando.",
    explota: "¡Tocá explotar y mirá!"
  },
  cinta: ["Branding", "Sitios web", "Catálogos", "Tiendas online", "Contenido para redes", "Webs con hosting gratis el primer año"],
  cierre: { titulo: "Tu próximo proyecto puede empezar acá.", boton: "Contanos qué necesitás" },
  ayuda: "¿No sabés qué plan te conviene? Escribinos y te ayudamos a elegir.",
  /* Textos legales. Conviene que los revise un profesional. */
  legales: {
    datos: { actualizado: "15 de diciembre de 2026" },
    privacidad: { titulo: "Política de privacidad", bajada: "Qué datos usamos cuando nos escribís y para qué.", secciones: [
      ["Quién es responsable", "Studio Nodenda es responsable de los datos que nos das. Nos podés escribir a {email} o por WhatsApp al {telefono}."],
      ["Qué datos usamos", "Solo los que vos nos mandás cuando nos escribís por el formulario, WhatsApp o correo: tu nombre, tu forma de contacto, el servicio que te interesa y lo que nos contás de tu negocio. Si contratás un servicio, también los datos que hagan falta para el presupuesto, la factura y el trabajo."],
      ["Para qué los usamos", "Para responder tu consulta, armar tu presupuesto, hacer el trabajo que contrataste y avisarte cosas del servicio, como la renovación del hosting o del dominio. No vendemos ni prestamos tus datos."],
      ["Con quién se comparten", "Solo con los servicios que usamos para trabajar, como WhatsApp, el correo, el alojamiento de las páginas o la plataforma de tu tienda, y únicamente lo necesario. También si una autoridad lo pide por ley."],
      ["Cuánto tiempo los guardamos", "Mientras dure la consulta o el servicio, y después el tiempo que pidan las normas impositivas y contables."],
      ["Tus derechos", "Podés pedirnos ver, corregir, actualizar o borrar tus datos escribiendo a {email}. Según la Ley 25.326 de Protección de Datos Personales, podés pedir acceso gratis cada seis meses, salvo que tengas un interés legítimo para hacerlo antes. La Agencia de Acceso a la Información Pública es el órgano de control de la ley y recibe denuncias y reclamos."],
      ["Este sitio", "El sitio no usa cookies de publicidad ni te pide registrarte. Los formularios abren WhatsApp o tu correo para que nos escribas vos."],
      ["Cambios", "Si cambiamos esta política, la actualizamos en esta página. Última actualización: {actualizado}."] ] },
    terminos: { titulo: "Términos y condiciones", bajada: "Las reglas claras de cómo trabajamos con vos.", secciones: [
      ["Quiénes somos", "Studio Nodenda diseña sitios web, catálogos digitales, tiendas online, contenido para redes y branding. Contacto: {email} y WhatsApp {telefono}."],
      ["Presupuesto", "Antes de empezar te pasamos por escrito qué incluye el plan, qué no incluye, el plazo y el precio. El presupuesto vale por 15 días. Los precios están en pesos argentinos."],
      ["Pagos", "Para empezar se paga un anticipo del 50% y el 50% restante al entregar. Los plazos empiezan a correr cuando recibimos el anticipo y el material que nos tenés que mandar."],
      ["Revisiones", "Cada plan trae una cantidad de rondas de revisión: 2 en el plan más simple, 3 en el del medio y 4 en el más completo, en todos los servicios. Los cambios que superen esas rondas, o que cambien lo que se acordó, se presupuestan aparte."],
      ["Lo que nos mandás", "Sos responsable de los textos, fotos, logos y datos que nos das, y de tener permiso para usarlos."],
      ["Hosting y dominio", "Los sitios y catálogos tienen el alojamiento incluido y un subdominio, con el hosting gratis el primer año; después se renueva una vez por año y cuesta el 40% del precio que tenga el plan contratado al momento de renovar. En los planes que traen dominio, el primer año lo cubrimos nosotros y desde el segundo año la renovación la paga el cliente. Las tiendas en Tiendanube o Shopify tienen su propia suscripción, a cargo del cliente."],
      ["Promociones", "Los descuentos para clientes nuevos se aplican según las condiciones que figuran en el sitio al momento de contratar, y pueden terminar sin aviso previo."],
      ["Propiedad del trabajo", "Cuando el trabajo está pagado completo, el diseño final es tuyo. No mostramos tu proyecto ni el nombre de tu negocio sin tu permiso."],
      ["Arrepentimiento", "Si contratás a distancia, podés revocar la aceptación dentro de los 10 días corridos, según la Ley 24.240 de Defensa del Consumidor. Para hacerlo, escribinos a {email} o por WhatsApp al {telefono}."],
      ["Ley y jurisdicción", "Rigen las leyes de la República Argentina. Ante cualquier conflicto intervienen los tribunales competentes de la República Argentina. Última actualización: {actualizado}."] ] }
  },
};
