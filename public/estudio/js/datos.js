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
    landing: 110000, profesional: 170000, premium: 270000,
    catalogoBasico: 70000, catalogoCompleto: 110000, catalogoPro: 170000,
    tiendaInicial: 140000, tiendaPro: 210000, tiendaLanzamiento: 330000,
    packInicio: 70000, packLanzamiento: 110000, packMensual: 170000,
    marcaEsencial: 60000, marcaCompleto: 90000, marcaPro: 180000,
    cambioSuelto: "Consultar", mantenimientoMensual: "Desde $25.000 por mes", mantBasico: 25000, mantCompleto: 45000, mantPremium: 75000   // el soporte de tiendas ahora va dentro del plan de mantenimiento
  },

  /* ---- DESCUENTO GENERAL (apagado: el único descuento es el 30% de los combos) ----
     Los precios de arriba son de lista. El precio con descuento se calcula solo y se redondea a miles.
     PARA SACAR EL DESCUENTO: poné activo: false. El sitio muestra solo el precio de lista, sin tachar.
     descuento = porcentaje. nombre = lo que dice al lado, por ejemplo "30% off para clientes nuevos".
     hasta = fecha de fin como texto, por ejemplo "31 de enero". Vacío = no se muestra fecha.
     En los packs de contenido (primerMes: true) el descuento vale solo el primer mes.
     excluir = claves de precios que no entran al descuento, por ejemplo ["packMensual"]. */
  promo: { activo: false, nombre: "para clientes nuevos", descuento: 30, hasta: "", excluir: [] },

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
      { frase: "Recibir pedidos", servicio: "Catálogos digitales", img: "catalogo" },
      { frase: "Presentar mi marca", servicio: "Sitios web", img: "web" },
      { frase: "Vender online", servicio: "Tiendas online", img: "tienda" },
      { frase: "Moverme en redes", servicio: "Contenido para redes", img: "redes" },
      { frase: "Mantener mi web al día", servicio: "Mantenimiento", img: "banner" }
    ]
  },
  servicios: [
    { id: "branding", nombre: "Branding", img: "branding", pagina: "branding.html",
      paraQuien: "Para quien está empezando, o ya vende y siente que su imagen no lo representa. Armamos una identidad que se reconozca y se sostenga en la web, el packaging y las redes.",
      muestras: ["v:identidad", "v:branding", "branding"], frase: "Tu marca pensada de punta a punta: cómo se ve, qué transmite y cómo se diferencia.",
      incluye: ["Concepto", "Logo y variantes", "Colores y tipografía", "Recursos gráficos", "Tono de voz", "Guía de marca", "Aplicaciones"],
      nota: "Todos los planes incluyen los archivos finales de identidad en formatos digitales y vectoriales. No incluye en ningún plan: registro legal de marca, impresión, fabricación, diseño de publicaciones para redes sociales ni desarrollo de sitios web.",
      pasos: [
        ["Te conocemos", "Qué hacés, a quién le vendés y cómo querés que te vean."],
        ["Definimos el concepto", "La idea, la personalidad y el tono de tu marca."],
        ["Marcamos la dirección visual", "Referencias y estilo, para acordar el rumbo antes de diseñar."],
        ["Diseñamos la identidad", "Logo, colores, tipografías y recursos gráficos."],
        ["La llevamos a la práctica", "Piezas donde tu marca se va a ver de verdad."]
      ],
      planes: [
        { nombre: "Básico", precio: "marcaEsencial",
          para: "Para negocios que necesitan una imagen profesional y una identidad visual bien definida.",
          tope: "Identidad esencial — Te damos una identidad visual profesional",
          incluye: [
            "Brief y análisis inicial del negocio",
            "Logotipo principal y versiones alternativas",
            "Isotipo o símbolo",
            "Paleta de colores y tipografías",
            "Elementos gráficos de identidad",
            "Manual de marca básico",
            "1 mockup de presentación"
          ],
          letraChica: "Todos los planes incluyen los archivos finales de identidad en formatos digitales y vectoriales.",
          plazo: "Hasta 5 días hábiles",
          noIncluye: ["Registro legal de marca", "Impresión y fabricación", "Diseño de publicaciones para redes sociales", "Desarrollo de sitios web"] },
        { nombre: "Completo", precio: "marcaCompleto", medio: true,
          para: "Para marcas que buscan diferenciarse, definir su personalidad y construir una identidad sólida.",
          tope: "Branding estratégico — Construimos la estrategia y la identidad de tu marca",
          incluye: [
            "Investigación de mercado y competencia",
            "Análisis del público objetivo",
            "Propuesta de valor y posicionamiento",
            "Propósito, misión, visión y valores",
            "Tono de voz, tagline y mensajes clave",
            "Validación del nombre existente",
            "Sistema completo de logotipos",
            "Paleta de colores y tipografías",
            "Recursos gráficos y dirección de arte",
            "Manual de marca completo",
            "Papelería corporativa: tarjeta y hoja membretada",
            "4 mockups de aplicación"
          ],
          letraChica: "Todos los planes incluyen los archivos finales de identidad en formatos digitales y vectoriales.",
          plazo: "Hasta 10 días hábiles",
          noIncluye: ["Registro legal de marca", "Impresión y fabricación", "Diseño de publicaciones para redes sociales", "Desarrollo de sitios web"] },
        { nombre: "Premium", precio: "marcaPro", todoIncluido: true,
          para: "Para marcas que necesitan construir su identidad desde cero o transformar completamente su imagen.",
          tope: "Branding integral — Creamos tu marca integralmente, incluso su nombre y sus aplicaciones comerciales",
          incluye: [
            "Investigación profunda de mercado y competencia",
            "Análisis de hasta 3 perfiles de clientes ideales",
            "Estrategia y posicionamiento de marca",
            "Propósito, misión, visión, valores y personalidad",
            "Creación del nombre: hasta 5 propuestas",
            "Tono de voz, tagline y manifiesto de marca",
            "Sistema integral de logotipos",
            "Paleta cromática y tipografías completas",
            "Recursos gráficos y dirección de arte",
            "Manual de marca integral",
            "Papelería corporativa: hasta 5 piezas",
            "Diseño de packaging o etiquetas",
            "8 mockups de aplicación",
            "Guía de implementación de marca"
          ],
          letraChica: "Todos los planes incluyen los archivos finales de identidad en formatos digitales y vectoriales.",
          plazo: "Hasta 15 días hábiles",
          noIncluye: ["Registro legal de marca", "Impresión y fabricación", "Diseño de publicaciones para redes sociales", "Desarrollo de sitios web"] }
      ] },
    { id: "catalogo", nombre: "Catálogos digitales", img: "catalogo", pagina: "catalogos.html",
      paraQuien: "Para quien vende por mensaje y está cansado de mandar fotos y precios uno por uno. Compartís un enlace y el pedido te llega armado al WhatsApp.",
      muestras: ["v:historia", "catalogo", "v:publicacion"], frase: "Tus productos en línea y el pedido directo a tu WhatsApp, sin carrito.",
      incluye: ["Fichas de producto", "Categorías", "Talles y colores", "Pedido por WhatsApp"],
      planes: [
        { nombre: "Básico", precio: "catalogoBasico", para: "Tus primeros productos en línea.", tope: "Hasta 30 productos",
          incluye: ["Hasta 30 productos", "Hasta 3 fotos por producto, con descripción y precio", "Pedidos por WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico.",
          plazo: "Hasta 3 días hábiles",
          noIncluye: ["Categorías, talles y colores", "Carrito y pagos online", "Dominio propio (lo podés sumar, a tu cargo)"] },
        { nombre: "Completo", precio: "catalogoCompleto", medio: true, para: "Un catálogo grande y ordenado.", tope: "Hasta 100 productos",
          incluye: ["Hasta 100 productos", "Hasta 5 fotos por producto", "Categorías, talles y colores", "Pedido armado por WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico.",
          plazo: "Hasta 7 días hábiles",
          noIncluye: ["Carrito y pagos online", "Dominio propio (lo podés sumar, a tu cargo)", "Sacar las fotos de los productos (nos las mandás vos)"] },
        { nombre: "Premium", panel: "incluido", precio: "catalogoPro", para: "Tu catálogo más completo.", tope: "Hasta 150 productos",
          incluye: ["Todo lo del plan Completo", "Hasta 150 productos", "Hasta 10 fotos por producto", "Subdominio .nodenda.shop y hosting gratis el primer año", "Dominio gratis el primer año: incluido"],
          letraChica: "Dominio gratis el primer año: lo cubrimos nosotros. Antes de elegirlo te mostramos las opciones con lo que cuesta renovar cada una, para que elijas según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos. Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico.",
          todoIncluido: true, plazo: "Hasta 12 días hábiles",
          noIncluye: ["Carrito y pagos online", "Renovación del dominio desde el segundo año", "Sacar las fotos de los productos (nos las mandás vos)"] }
      ] },
    { id: "web", nombre: "Sitios web", img: "web", pagina: "sitios-web.html",
      paraQuien: "Para quien necesita explicar lo que hace y que le escriban: emprendimientos, profesionales, locales y marcas que quieren verse serias desde el primer minuto.",
      muestras: ["v:web", "v:banners", "v:historia"], frase: "Páginas que presentan tu marca y llevan a escribirte. Con subdominio .nodenda.shop y hosting gratis el primer año.",
      incluye: ["Página de venta", "Sitio por secciones", "Diseño a medida", "Animaciones", "SEO básico", "Botón de WhatsApp"],
      planes: [
        { nombre: "Básico", precio: "landing", para: "Una sola página para vender.", tope: "1 página, hasta 4 bloques",
          incluye: ["1 página de venta", "Adaptada a celular", "Botón de WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico.",
          plazo: "Hasta 7 días hábiles",
          noIncluye: ["Más páginas o secciones", "Animaciones avanzadas", "Dominio propio (lo podés sumar, a tu cargo)", "Textos y fotos profesionales"] },
        { nombre: "Completo", precio: "profesional", medio: true, para: "Tu marca, explicada por completo.", tope: "Hasta 5 secciones",
          incluye: ["Hasta 5 secciones", "Animaciones", "SEO básico", "Formulario o contacto por WhatsApp", "Subdominio .nodenda.shop y hosting gratis el primer año"],
          letraChica: "Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico.",
          plazo: "Hasta 12 días hábiles",
          noIncluye: ["Tienda o pagos online", "Dominio propio (lo podés sumar, a tu cargo)", "Textos y fotos profesionales"] },
        { nombre: "Premium", panel: "incluido", precio: "premium", para: "Diseño a medida para que te recuerden.", tope: "Hasta 8 secciones",
          incluye: ["Hasta 8 secciones", "Diseño a medida con animaciones avanzadas", "SEO básico", "Subdominio .nodenda.shop y hosting gratis el primer año", "Dominio gratis el primer año: incluido", "Video recorriendo tu web: incluido"],
          letraChica: "Dominio gratis el primer año: lo cubrimos nosotros. Antes de elegirlo te mostramos las opciones con lo que cuesta renovar cada una, para que elijas según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos. Hosting gratis el primer año. Desde el segundo año se renueva el hosting una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico.",
          todoIncluido: true, plazo: "Hasta 20 días hábiles",
          noIncluye: ["Sistemas a medida (turnos, usuarios, pagos)", "Renovación del dominio desde el segundo año", "Textos y fotos profesionales"] }
      ] },
    { id: "tienda", nombre: "Tiendas online", img: "tienda", pagina: "tiendas.html",
      paraQuien: "Para quien quiere cobrar online y dejar de tomar cada venta a mano. Te dejamos la tienda configurada y lista para vender.",
      muestras: ["v:banners", "v:tienda", "v:carrusel"], frase: "Tiendanube o Shopify, configuradas y con tu estilo.",
      incluye: ["Configuración", "Diseño de la tienda", "Medios de pago", "Envíos", "Carga de productos", "Capacitación"],
      nota: "La suscripción de la plataforma, las apps y las comisiones las paga el cliente.",
      planes: [
        { nombre: "Básico", precio: "tiendaInicial", para: "Tu tienda lista para vender.", tope: "Hasta 20 productos",
          incluye: ["Configuración y tema", "Pagos y envíos", "Hasta 20 productos", "Hasta 3 fotos por producto", "Banner principal"],
          plazo: "Hasta 10 días hábiles",
          noIncluye: ["Suscripción de la plataforma, apps y comisiones", "Categorías y personalización visual", "Sacar las fotos de los productos (nos las mandás vos)"] },
        { nombre: "Completo", precio: "tiendaPro", medio: true, para: "Más catálogo y más identidad.", tope: "Hasta 60 productos",
          incluye: ["Hasta 60 productos y categorías", "Hasta 5 fotos por producto", "Personalización visual y banners", "Capacitación para administrarla"],
          plazo: "Hasta 15 días hábiles",
          noIncluye: ["Suscripción de la plataforma, apps y comisiones", "Dominio propio", "Sacar las fotos de los productos (nos las mandás vos)"] },
        { nombre: "Premium", precio: "tiendaLanzamiento", para: "La tienda y su salida al público.", tope: "Hasta 100 productos",
          incluye: ["Todo lo del plan Completo", "Hasta 100 productos (el Completo llega a 60)", "Hasta 10 fotos por producto", "Video y carrusel de lanzamiento: incluidos", "Dominio gratis el primer año: incluido"],
          letraChica: "Dominio gratis el primer año: lo cubrimos nosotros. Antes de elegirlo te mostramos las opciones con lo que cuesta renovar cada una, para que elijas según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos.",
          todoIncluido: true, plazo: "Hasta 20 días hábiles",
          noIncluye: ["Suscripción de la plataforma, apps y comisiones", "Sacar las fotos de los productos (nos las mandás vos)", "Publicidad paga"] }
      ] },
    { id: "redes", nombre: "Contenido para redes", img: "redes", pagina: "contenido.html",
      paraQuien: "Para quien tiene algo bueno para mostrar y no tiene tiempo de diseñarlo. Piezas con una misma línea visual, listas para publicar.",
      muestras: ["v:historia", "v:redes", "v:carrusel", "v:publicacion"], frase: "Publicaciones, historias, carruseles y videos con una misma línea visual.",
      incluye: ["Publicaciones", "Historias", "Carruseles", "Videos y reels", "Plantillas", "Banner de enlace"],
      planes: [
        { nombre: "Básico", precio: "packInicio", unidad: "por mes", primerMes: true, para: "Para empezar a mostrarte todas las semanas.", tope: "12 piezas por mes, para publicar 2 veces por semana",
          incluye: ["4 publicaciones", "2 carruseles", "2 videos o reels", "4 historias", "Documento con los textos de cada publicación"],
          plazo: "Entregas semanales",
          noIncluye: ["Publicar en tus cuentas", "Publicidad paga", "Fotos o filmación"] },
        { nombre: "Completo", precio: "packLanzamiento", unidad: "por mes", primerMes: true, medio: true, para: "Para salir con algo nuevo y sostenerlo todo el mes.", tope: "24 piezas por mes, para publicar 4 veces por semana",
          incluye: ["10 publicaciones", "2 carruseles", "4 videos o reels", "8 historias", "Documento con los textos de cada publicación"],
          plazo: "Entregas semanales",
          noIncluye: ["Publicar en tus cuentas", "Publicidad paga", "Fotos o filmación"] },
        { nombre: "Premium", precio: "packMensual", unidad: "por mes", primerMes: true, todoIncluido: true, para: "Para estar presente todos los días, de lunes a domingo.", tope: "40 piezas por mes, para publicar todos los días",
          incluye: ["Todo lo del plan Completo, en mayor cantidad", "16 publicaciones", "4 carruseles, 1 por semana", "8 videos o reels", "12 historias: 7 genéricas, una para cada día de la semana, para reusar todo el mes, y 5 del mes", "Documento con los textos de cada publicación", "Portadas para tus historias destacadas y banner para el link de la biografía"],
          plazo: "Entregas semanales",
          noIncluye: ["Publicar en tus cuentas", "Publicidad paga", "Fotos o filmación"] }
      ] },
    { id: "mantenimiento", nombre: "Mantenimiento", img: "banner", pagina: "mantenimiento.html",
      paraQuien: "Para quien ya tiene su sitio, catálogo o tienda y quiere que esté siempre al día, sin tener que hacer los cambios.",
      muestras: ["v:banners", "catalogo", "v:tienda"], frase: "Tu web siempre al día: cambios, productos nuevos y banners de temporada, todos los meses.",
      incluye: ["Cambios de textos y precios", "Carga de productos", "Banners de temporada", "Revisión del sitio"],
      sinRondas: true,
      notaPlanes: "Precios en pesos argentinos, por mes. Para sitios, catálogos y tiendas. Es opcional y lo das de baja cuando quieras. Los cambios que no usás en el mes no se acumulan.",
      planes: [
        { nombre: "Básico", precio: "mantBasico", unidad: "por mes", para: "Para un cambio de vez en cuando.", tope: "Hasta 3 cambios chicos por mes",
          incluye: ["Hasta 3 cambios chicos por mes", "Carga de hasta 5 productos por mes"],
          limites: [["Cambios por mes", "Hasta 3"], ["Productos por mes", "Hasta 5"]],
          noIncluye: ["Banners de temporada", "Revisión del sitio", "Secciones o páginas nuevas"] },
        { nombre: "Completo", precio: "mantCompleto", unidad: "por mes", medio: true, para: "Para quien cambia productos y precios todos los meses.", tope: "Hasta 8 cambios chicos por mes",
          incluye: ["Hasta 8 cambios chicos por mes", "Carga de hasta 15 productos por mes", "1 banner de temporada por mes"],
          limites: [["Cambios por mes", "Hasta 8"], ["Productos por mes", "Hasta 15"]],
          noIncluye: ["Revisión del sitio", "Secciones o páginas nuevas", "Rediseño"] },
        { nombre: "Premium", precio: "mantPremium", unidad: "por mes", para: "Para tiendas y catálogos que se mueven todo el tiempo.", tope: "Hasta 15 cambios chicos por mes",
          incluye: ["Hasta 15 cambios chicos por mes", "Carga de hasta 40 productos por mes", "2 banners de temporada por mes", "Revisión del sitio una vez por mes: enlaces, formularios y velocidad"],
          limites: [["Cambios por mes", "Hasta 15"], ["Productos por mes", "Hasta 40"]],
          noIncluye: ["Secciones o páginas nuevas", "Rediseño", "Contenido para redes"] }
      ] }
  ],
  /* ---- PÁGINA DE CADA SERVICIO: portada, para qué sirve, qué necesitás, pasos, alcance, preguntas y cierre ----
     "necesitas": cada fila lleva a un plan de este servicio (Básico, Completo o Premium) o a otro servicio (por su id). */
  paginas: {
    branding: {
      frase: ["Tu negocio ya es bueno.", "Ahora tiene que parecerlo."],
      bajada: "Tu marca pensada de punta a punta: cómo se ve, qué transmite y cómo se diferencia. Desde la identidad esencial hasta el branding integral.",
      boton: "Quiero mi marca", wa: "Hola, quiero info sobre Branding.",
      sirve: [["Que te reconozcan", "Que te vean una vez y te recuerden la próxima."], ["Cobrar lo que vale", "Una imagen profesional hace que tu precio tenga sentido."], ["Una sola marca en todos lados", "Instagram, web, etiquetas y local, con la misma cara."], ["Dejar de improvisar", "Colores, letras y reglas claras para cada pieza que hagas."]],
      necesitas: [
        ["Necesito una imagen profesional y una identidad visual definida", "Básico", "Identidad esencial"],
        ["Quiero estrategia, personalidad, tono de voz y papelería", "Completo", "Branding estratégico"],
        ["Necesito crear mi marca desde cero o transformar su imagen", "Premium", "Branding integral"],
        ["Todavía no tengo nombre para mi marca", "Premium", "Hasta 5 propuestas de nombre"],
        ["Necesito diseño de packaging o etiquetas y más papelería", "Premium", "Packaging y hasta 5 piezas"]
      ],
      tituloPasos: "Cómo armamos tu marca",
      encargamos: [
        "Brief, análisis o investigación de marca, según el plan",
        "Logotipo, versiones alternativas o sistema de logotipos e isotipo",
        "Paleta de colores, tipografías, recursos gráficos y dirección de arte",
        "Manual de marca, papelería corporativa, packaging y mockups, según el plan",
        "Archivos finales de identidad en formatos digitales y vectoriales"
      ],
      noIncluye: [
        "Registro legal de marca",
        "Impresión y fabricación",
        "Diseño de publicaciones para redes sociales",
        "Desarrollo de sitios web"
      ],
      preguntas: [
        ["¿Qué diferencia hay entre un logo y una marca?", "El logo es una parte. La marca es el conjunto: logotipo, isotipo, colores, tipografías, estrategia, tono de voz y cómo se aplica en cada pieza."],
        ["¿Qué archivos me entregan?", "Todos los planes incluyen los archivos finales de identidad en formatos digitales y vectoriales, junto con el manual de marca correspondiente (básico, completo o integral)."],
        ["¿Qué incluye cada plan?", "Básico (Identidad esencial) te da una identidad visual profesional con logo, versiones, isotipo, paleta, tipografías, elementos gráficos, manual básico y 1 mockup. Completo (Branding estratégico) suma investigación de mercado, público objetivo, posicionamiento, propósito, tono de voz, validación del nombre, dirección de arte, manual completo, tarjeta, hoja membretada y 4 mockups. Premium (Branding integral) crea tu marca desde cero: hasta 3 perfiles ideales, hasta 5 propuestas de nombre, manifiesto, hasta 5 piezas de papelería, packaging o etiquetas, 8 mockups y guía de implementación."],
        ["¿Cuántos cambios puedo pedir?", "Tenés rondas de revisión según el plan: 2 en el Básico, 3 en el Completo y 4 en el Premium."],
        ["¿Ustedes registran la marca o imprimen?", "No. Ningún plan incluye registro legal de marca, impresión ni fabricación. Tampoco incluyen diseño de publicaciones para redes sociales ni desarrollo de sitios web."],
        ["¿Qué plan trae creación del nombre y packaging?", "El plan Premium: incluye creación del nombre (hasta 5 propuestas), diseño de packaging o etiquetas, hasta 5 piezas de papelería corporativa y 8 mockups de aplicación."]
      ],
      cierre: ["Que te reconozcan", "empieza por cómo te ves."]
    },
    web: {
      frase: ["Cada web, pensada", "para lo que tiene que hacer."],
      bajada: "Diseñamos, construimos y publicamos tu web. Vos nos contás qué necesitás y nosotros nos encargamos del resto.",
      boton: "Quiero mi web", wa: "Hola, quiero info sobre una web.",
      sirve: [["Tener tu lugar propio", "Una dirección tuya, más allá de Instagram y de sus cambios."], ["Explicar una sola vez", "Mandás un enlace y ahí está todo: qué hacés y cómo contactarte."], ["Verte serio", "Una web cuidada da confianza antes de que te escriban."], ["Que te escriban", "Cada página lleva a tu WhatsApp o a un formulario."]],
      necesitas: [["Una página para lanzar o vender algo puntual", "Básico"], ["Presentar mi negocio completo, con secciones", "Completo"], ["Mostrar mi trabajo, como un portfolio", "Completo"], ["Una web a medida, con animaciones y dominio propio", "Premium"], ["Vender online y cobrar con tarjeta", "tienda"], ["Recibir pedidos por WhatsApp", "catalogo"]],
      pasos: [["Nos contás tu idea", "Por WhatsApp: qué hacés, a quién le vendés y qué tiene que lograr tu web."], ["Te proponemos", "El plan, el plazo y el presupuesto por escrito, válido por un mes."], ["La diseñamos", "Con el anticipo y tu material, armamos el diseño con tu identidad y lo ajustamos en tus rondas de revisión."], ["La construimos", "Para que cargue rápido y se vea bien en el celular."], ["La publicamos", "Sale online con tu subdominio y el hosting del primer año."], ["Si querés, seguimos", "Cambios sueltos o el plan mensual de Mantenimiento."]],
      encargamos: ["El diseño de cada sección", "Que se vea bien en el celular", "Ordenar tus textos", "Tu subdominio .nodenda.shop", "El hosting del primer año, gratis", "Dejarla publicada y andando"],
      noIncluye: ["Textos y fotos profesionales", "Sistemas a medida: turnos, usuarios o pagos", "La renovación del dominio desde el segundo año"],
      preguntas: [
        ["¿Tengo que pagar todos los meses?", "No. El hosting es gratis el primer año. Después se renueva una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico."],
        ["¿Necesito un dominio propio?", "No hace falta: tu web sale con un subdominio tunegocio.nodenda.shop. El plan Premium trae dominio propio gratis el primer año. En los otros planes lo podés sumar, a tu cargo."],
        ["¿Qué tengo que mandarles?", "Tus textos, tus fotos y tu logo, o lo que tengas. Nosotros ordenamos el contenido y armamos el diseño."],
        ["¿Puedo pedir cambios?", "Sí. Tenés 2, 3 o 4 rondas de revisión según el plan. Después de la entrega, los cambios se cotizan sueltos o con el plan de Mantenimiento."],
        ["¿Mi web va a aparecer en Google?", "Desde el plan Completo la web sale con SEO básico, que ayuda a que Google la entienda. No prometemos posiciones en los resultados."],
        ["¿Hacen sistemas a medida?", "Hoy no. Turnos, usuarios o pagos a medida no entran en estos planes. Si querés vender online, mirá Tiendas online."]
      ],
      cierre: ["Nos contás tu idea.", "Del resto nos encargamos nosotros."]
    },
    tienda: {
      frase: ["Tu tienda abierta las 24 horas,", "cobrando sola."],
      bajada: "Armamos tu tienda en Tiendanube o Shopify: diseño, productos, pagos y envíos, lista para vender.",
      boton: "Quiero mi tienda", wa: "Hola, quiero info sobre una tienda online.",
      sirve: [["Vender mientras dormís", "Tu cliente compra a cualquier hora, sin esperar que contestes."], ["Cobrar online", "Tarjeta o transferencia, sin pasar el alias uno por uno."], ["Envíos ordenados", "El costo del envío se calcula en la compra."], ["Dejar de anotar a mano", "Cada pedido queda registrado en tu tienda."]],
      necesitas: [["Tengo pocos productos y quiero empezar a vender", "Básico"], ["Tengo un catálogo grande y quiero que se vea con mi marca", "Completo"], ["Quiero abrir la tienda y salir a contarlo", "Premium"], ["Prefiero recibir el pedido por WhatsApp y cobrar yo", "catalogo"]],
      notaNecesitas: ["¿Tienda o catálogo?", "La tienda cobra y gestiona envíos. El catálogo te manda el pedido armado por WhatsApp y vos cobrás como siempre."],
      pasos: [["Nos contás tu idea", "Por WhatsApp: qué vendés, cuántos productos tenés y cómo cobrás hoy."], ["Te proponemos", "El plan, la plataforma, el plazo y el presupuesto por escrito, válido por un mes."], ["La diseñamos", "Tema, colores y banners con tu identidad, ajustados en tus rondas de revisión."], ["La configuramos", "Medios de pago, envíos y la carga de tus productos."], ["La publicamos", "Tu tienda queda lista para vender."], ["Si querés, seguimos", "Productos y cambios con el plan mensual de Mantenimiento."]],
      encargamos: ["Configurar la plataforma y el tema", "Medios de pago y envíos", "Cargar tus productos", "Banners con tu estilo", "Enseñarte a manejarla, desde el plan Completo"],
      noIncluye: ["La suscripción de la plataforma, sus apps y comisiones", "Sacar las fotos de los productos", "Publicidad paga"],
      preguntas: [
        ["¿Tiendanube o Shopify?", "Las dos funcionan. Te recomendamos una según tus productos, cómo vendés y tu presupuesto."],
        ["¿Qué pago aparte?", "La suscripción de Tiendanube o Shopify, sus apps y sus comisiones las pagás vos, directamente a la plataforma."],
        ["¿Quién saca las fotos?", "Las fotos nos las mandás vos. Nosotros las cargamos y armamos la tienda con tu estilo."],
        ["¿Después la puedo manejar yo?", "Sí, la tienda es tuya. Desde el plan Completo te enseñamos a administrarla."],
        ["¿Cuántos cambios puedo pedir?", "Tenés 2, 3 o 4 rondas de revisión según el plan."],
        ["¿Y si quiero sumar productos después?", "Los podés cargar vos desde la plataforma, o pedirnos que lo hagamos con el plan de Mantenimiento."]
      ],
      cierre: ["Abrí tu tienda", "y que venda por vos."]
    },
    catalogo: {
      frase: ["Un enlace, todos tus productos,", "y el pedido te llega armado."],
      bajada: "Tu catálogo online con fotos y precios. Tu cliente elige y te escribe por WhatsApp con el pedido listo.",
      boton: "Quiero mi catálogo", wa: "Hola, quiero info sobre un catálogo.",
      burbuja: { titulo: "Así te llega el pedido", lineas: ["¡Hola! Quiero hacer este pedido:", "1 × Remera oversize", "Talle M · Color negro", "2 × Gorra bordada"] },
      sirve: [["Dejar de mandar fotos", "Un enlace con todo, en vez de fotos y precios uno por uno."], ["Que el cliente elija solo", "Mira, compara y arma su pedido sin preguntarte."], ["Pedidos sin errores", "El producto y la cantidad llegan escritos; desde el Completo, también talle y color."], ["Cobrar como ya cobrás", "Sin carrito: el pago lo arreglás vos, como siempre."]],
      necesitas: [["Tengo hasta 30 productos", "Básico"], ["Tengo hasta 100, con talles y colores", "Completo"], ["Tengo hasta 150 y quiero dominio propio", "Premium"], ["Quiero que me paguen online", "tienda"]],
      pasos: [["Nos contás tu idea", "Por WhatsApp: qué vendés, cuántos productos tenés y cómo los pedís hoy."], ["Te proponemos", "El plan, el plazo y el presupuesto por escrito, válido por un mes."], ["Lo diseñamos", "Con el anticipo y tus fotos, armamos el catálogo con tu identidad."], ["Cargamos tus productos", "Fotos, precios y el mensaje de pedido para WhatsApp."], ["Lo publicamos", "Sale online con tu subdominio y el hosting del primer año."], ["Si querés, seguimos", "Precios y productos nuevos con el plan mensual de Mantenimiento."]],
      encargamos: ["El diseño del catálogo", "Cargar tus productos", "El mensaje de pedido para WhatsApp", "Tu subdominio .nodenda.shop", "El hosting del primer año, gratis"],
      noIncluye: ["Carrito y pagos online", "Sacar las fotos de los productos", "La renovación del dominio desde el segundo año"],
      preguntas: [
        ["¿Qué diferencia hay con una tienda?", "El catálogo no tiene carrito ni pagos: tu cliente elige y te manda el pedido armado por WhatsApp. La tienda cobra online y gestiona envíos."],
        ["¿Tengo que pagar todos los meses?", "No. El hosting es gratis el primer año. Después se renueva una vez por año, sin mensualidades, y cuesta el 55% del precio que tenga tu plan en ese momento. La renovación incluye un diseño nuevo básico."],
        ["¿Quién saca las fotos?", "Nos las mandás vos: hasta 3, 5 o 10 fotos por producto, según el plan."],
        ["¿Cómo cambio un precio después?", "Nos escribís y lo hacemos como cambio suelto, que se cotiza, o con el plan mensual de Mantenimiento."],
        ["¿Cuántos cambios puedo pedir?", "Tenés 2, 3 o 4 rondas de revisión según el plan."],
        ["¿Lo puedo poner en Instagram?", "Sí. Es un enlace: lo ponés en tu perfil, en tus historias o lo mandás por WhatsApp."]
      ],
      cierre: ["Mandá un enlace", "y recibí pedidos armados."]
    },
    redes: {
      frase: ["Tus redes con contenido", "todas las semanas."],
      bajada: "Diseñamos tus publicaciones, carruseles, videos e historias cada mes, con tu marca y los textos listos para publicar.",
      boton: "Quiero mi contenido", wa: "Hola, quiero info sobre contenido para redes.",
      sirve: [["Mostrarte seguido", "Publicar todas las semanas sin pensar qué subir."], ["Un perfil ordenado", "Todas las piezas con la misma línea visual y tu marca."], ["Ahorrar horas", "Te llega todo diseñado, con el texto de cada publicación."], ["Tener siempre algo listo", "Entregas semanales, para que nunca te quedes sin contenido."]],
      necesitas: [["Quiero empezar a publicar todas las semanas", "Básico"], ["Voy a lanzar algo y quiero sostenerlo con videos", "Completo"], ["Quiero estar presente todos los días", "Premium"], ["Mi marca todavía no está definida", "branding"]],
      pasos: [["Nos contás tu idea", "Qué vendés, a quién y qué querés mostrar este mes."], ["Te proponemos", "El plan del mes: qué piezas, cuándo y con qué idea."], ["Lo diseñamos", "Cada pieza con tu línea visual."], ["Lo preparamos para publicar", "Los textos de cada publicación, listos para copiar."], ["Te lo entregamos", "Entregas semanales, para que publiques sin apuro."], ["Si querés, seguimos", "El mes siguiente arrancamos de nuevo."]],
      encargamos: ["La idea de cada pieza", "El diseño con tu línea visual", "Los videos y reels", "Los textos de cada publicación"],
      noIncluye: ["Publicar en tus cuentas", "Publicidad paga", "Fotos o filmación"],
      preguntas: [
        ["¿Ustedes publican en mis cuentas?", "No. Te entregamos las piezas listas y el texto de cada una, para que las subas vos."],
        ["¿Cuántas piezas son por mes?", "12 en el Básico, 24 en el Completo y 40 en el Premium."],
        ["¿Qué son las historias genéricas?", "En el Premium, 7 de las historias son una para cada día de la semana y las podés reusar todo el mes."],
        ["¿Tengo que mandar fotos?", "Sí, si querés mostrar tus productos o tu local: la sesión de fotos y la filmación no están incluidas."],
        ["¿Cuántos cambios puedo pedir?", "Tenés 2, 3 o 4 rondas de revisión según el plan."],
        ["¿Hay descuento?", "Si lo combinás con otro servicio, tenés un 30% menos. En contenido para redes ese descuento vale solo el primer mes."]
      ],
      cierre: ["Vos atendés tu negocio.", "Tus redes, de eso nos ocupamos."]
    },
    mantenimiento: {
      frase: ["Tu web siempre al día,", "sin que tengas que tocar nada."],
      bajada: "Cambiamos precios, sumamos productos, actualizamos banners y revisamos que todo funcione, todos los meses.",
      boton: "Quiero mantenimiento", wa: "Hola, quiero info sobre mantenimiento.",
      sirve: [["Precios siempre al día", "Nada de precios viejos que te hagan perder ventas."], ["Productos nuevos, rápido", "Nos los mandás y los cargamos."], ["Tu web acompaña la temporada", "Banners nuevos para cada fecha, desde el plan Completo."], ["Saber que todo anda", "En el Premium revisamos enlaces, formularios y velocidad una vez por mes."]],
      necesitas: [["Necesito un cambio de vez en cuando", "Básico"], ["Cambio productos y precios todos los meses", "Completo"], ["Mi tienda o catálogo se mueve todo el tiempo", "Premium"], ["Es un cambio solo, una vez", "suelto", "Cambio suelto: se cotiza"]],
      tituloPasos: "Cómo funciona",
      pasos: [["Nos mandás el cambio", "Por WhatsApp: qué querés cambiar o qué productos sumar."], ["Lo hacemos", "Dentro de los cambios y productos de tu plan del mes."], ["Te avisamos", "Cuando está listo y online, te lo confirmamos."]],
      encargamos: ["Cambios de textos, precios, fotos, horarios y enlaces", "Cargar productos nuevos", "Banners de temporada, desde el plan Completo", "Revisar enlaces, formularios y velocidad, en el Premium"],
      noIncluye: ["Secciones o páginas nuevas", "Un rediseño", "Contenido para redes"],
      preguntas: [
        ["¿Qué es un cambio chico?", "Cambiar un texto, un precio, una foto, un horario o un enlace."],
        ["¿Para qué webs es?", "Para sitios, catálogos y tiendas."],
        ["Si no uso todos los cambios, ¿pasan al mes siguiente?", "No. La cantidad de cambios es por mes y no se acumula."],
        ["¿Es lo mismo que la renovación anual?", "No. La renovación anual es la del hosting de tu sitio o catálogo. El mantenimiento es opcional y es para los cambios de todos los meses."],
        ["¿Lo puedo dar de baja?", "Sí. Es opcional y lo das de baja cuando quieras."],
        ["¿Y si necesito un solo cambio?", "Lo cotizamos como cambio suelto, sin plan mensual."]
      ],
      cierre: ["Vos seguís vendiendo.", "Nosotros la mantenemos al día."]
    }
  },
  frase: "Hacemos tu web {a} y también {b} la presentamos {c} para que se vea.",
  /* La misma frase en el celular: tres bloques, cada uno con su foto (derecha, izquierda, derecha). */
  fraseCelu: [
    { texto: "Hacemos tu web", img: "web" },
    { texto: "y también la presentamos", img: "lanzamiento/historia" },
    { texto: "para que se vea.", img: "redes" }
  ],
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
    { titulo: "Definir tu [servicio] y presupuesto", texto: "Elegimos juntos el plan que te sirve y te pasamos por escrito qué incluye, qué no, el plazo y el presupuesto, válido por un mes. Si tu plan trae dominio, te mostramos las opciones con su precio de renovación.",
      sale: ["Plan y plazo por escrito", "Presupuesto válido por un mes"] },
    { titulo: "[Diseñar] y desarrollar tu proyecto", texto: "Con el anticipo y tu material empiezan a correr los plazos. Armamos la estructura, el diseño con tu identidad, los textos ordenados y las piezas que entran en tu plan.",
      sale: ["Diseño con tu identidad", "Desarrollo y piezas del plan"] },
    { titulo: "[Revisar] juntos cada detalle", texto: "Te mostramos el avance para que lo veas en tu celular. Según tu plan tenés de 2 a 4 rondas de revisión para ajustar lo que haga falta, y te avisamos cuando está listo.",
      sale: ["Vista previa en tu celular", "De 2 a 4 rondas de revisión, según el plan"] },
    { titulo: "Entregar tu [proyecto listo]", texto: "Con el 50% restante, te lo entregamos listo para usar: online, con tus archivos y una explicación de cómo manejarlo.",
      sale: ["Proyecto online", "Archivos y cómo usarlo"] }
  ],
  preguntas: [
    ["¿Cuánto cuesta?", "Cada plan tiene su precio fijo en pesos, publicado en la página de cada servicio. Antes de empezar te pasamos por escrito el plan que elegiste, el plazo y el precio, y ese presupuesto vale por un mes. Lo que quede fuera de los planes se cotiza aparte."],
    ["¿Cómo se paga?", "50% de anticipo y 50% al entregar."],
    ["¿Cuánto tarda?", "Entre 3 y 20 días hábiles, según el servicio y el plan. Cada plan tiene su plazo máximo, que corre desde que llegan el anticipo y tu material. Muchas veces terminamos antes y te lo mandamos antes de la fecha pactada."],
    ["¿Tengo que pagar el hosting todos los meses?", "No. En los sitios y catálogos el alojamiento viene incluido, con tu subdominio tunegocio.nodenda.shop, y el hosting es gratis todo el primer año. Después se renueva el hosting una vez por año, no por mes: cuesta el 55% del precio que tenga tu plan cuando empieza el segundo año, e incluye un diseño nuevo básico. El dominio va aparte y lo paga cada cliente. Las tiendas quedan en Tiendanube o Shopify, con su propio hosting y su suscripción a cargo de cada cliente. Branding y contenido no necesitan hosting."],
    ["¿Puedo pedir cambios?", "Sí. Las rondas de revisión suben con el plan: 2 en el plan más simple, 3 en el del medio y 4 en el más completo, en todos los servicios. Después de la entrega, los cambios se cotizan sueltos o con un plan mensual opcional."],
    ["¿El dominio está incluido?", "Las webs y los catálogos salen con un subdominio .nodenda.shop. Los planes Premium de sitios web, catálogos y tiendas traen dominio: el primer año lo cubrimos nosotros. Antes de que elijas, te mostramos las opciones con lo que cuesta renovar cada una al año siguiente, así elegís según tu presupuesto y lo que vas a poder mantener. Desde el segundo año, la renovación del dominio la pagás vos. En los demás planes, si querés dominio propio, lo conectamos y lo pagás vos."],
    ["¿Hay descuentos?", "Solo en combos: si contratás dos servicios juntos, tenés un 30% menos sobre la suma de los planes. En contenido para redes el 30% vale solo el primer mes. Los planes sueltos van a precio de lista. Escribinos y te armamos el combo."],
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
     En el Básico y el Completo no se ofrece por ahora.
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
      ["Después del primer año", "Se renueva solo el hosting, una vez por año y sin mensualidades. Cuesta el 55% del precio que tenga tu plan al renovar e incluye un diseño nuevo básico."],
      ["Dominio propio y plataformas", "Algunos planes traen dominio gratis el primer año. Las tiendas van en Tiendanube o Shopify, con hosting y suscripción a tu cargo."],
      ["Cambios después de la entrega", "Las ediciones y actualizaciones que hacemos nosotros son pagas: se cobran por cambio o con un plan mensual que es opcional."]
    ],
    // aclaración del dominio, debajo de las cuatro tarjetas
    nota: ["Sobre el dominio", "En los planes que traen dominio (los Premium de sitios web, catálogos y tiendas), el primer año lo cubrimos nosotros y desde el segundo año la renovación la paga el cliente. Antes de elegirlo te decimos cuánto cuesta renovarlo, así elegís uno que puedas mantener. En los demás planes, el dominio propio es opcional y lo paga cada cliente."]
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
    pasos: ["Escribinos por WhatsApp con este plan.", "Te pasamos el presupuesto final, válido por un mes.", "Con el anticipo y tu material, arrancamos."]
  },

  /* ---- DESPUÉS DE LA ENTREGA ---- */
  mantenimiento: {
    titulo: "Después de la entrega",
    bajada: "Tu proyecto sigue andando. Elegí cómo querés manejar los cambios.",
    opciones: [
      { titulo: "Cambios desde tu panel", texto: "Todavía no está disponible.", precio: "Próximamente", soloPanel: true },
      { titulo: "Cambio hecho por el estudio", texto: "Un precio, una foto, un texto o una sección. Se cotiza cada cambio.", precio: "cambioSuelto" },
      { titulo: "Plan mensual de mantenimiento", texto: "Para sitios, catálogos y tiendas: cambios, carga de productos y banners de temporada, con una cantidad fija por mes según el plan ($25.000, $45.000 o $75.000). Es opcional y lo das de baja cuando quieras.", precio: "mantenimientoMensual" }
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
  cinta: ["Branding", "Catálogos", "Sitios web", "Tiendas online", "Contenido para redes", "Mantenimiento", "Webs con hosting gratis el primer año"],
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
      ["Presupuesto", "Antes de empezar te pasamos por escrito qué incluye el plan, qué no incluye, el plazo y el precio. El presupuesto vale por un mes. Los precios están en pesos argentinos."],
      ["Pagos", "Para empezar se paga un anticipo del 50% y el 50% restante al entregar. Los plazos empiezan a correr cuando recibimos el anticipo y el material que nos tenés que mandar."],
      ["Revisiones", "Cada plan trae una cantidad de rondas de revisión: 2 en el plan más simple, 3 en el del medio y 4 en el más completo, en todos los servicios. Los cambios que superen esas rondas, o que cambien lo que se acordó, se presupuestan aparte."],
      ["Lo que nos mandás", "Sos responsable de los textos, fotos, logos y datos que nos das, y de tener permiso para usarlos."],
      ["Hosting y dominio", "Los sitios y catálogos tienen el alojamiento incluido y un subdominio, con el hosting gratis el primer año; después se renueva una vez por año y cuesta el 55% del precio que tenga el plan contratado al momento de renovar, e incluye un diseño nuevo básico. En los planes que traen dominio, el primer año lo cubrimos nosotros y desde el segundo año la renovación la paga el cliente. Las tiendas en Tiendanube o Shopify tienen su propia suscripción, a cargo del cliente."],
      ["Combos", "El único descuento es el 30% de los combos: se aplica sobre la suma de los planes cuando contratás dos servicios juntos. En contenido para redes vale solo el primer mes. Los planes sueltos se pagan a precio de lista."],
      ["Propiedad del trabajo", "Cuando el trabajo está pagado completo, el diseño final es tuyo. No mostramos tu proyecto ni el nombre de tu negocio sin tu permiso."],
      ["Arrepentimiento", "Si contratás a distancia, podés revocar la aceptación dentro de los 10 días corridos, según la Ley 24.240 de Defensa del Consumidor. Para hacerlo, escribinos a {email} o por WhatsApp al {telefono}."],
      ["Ley y jurisdicción", "Rigen las leyes de la República Argentina. Ante cualquier conflicto intervienen los tribunales competentes de la República Argentina. Última actualización: {actualizado}."] ] }
  },
};
