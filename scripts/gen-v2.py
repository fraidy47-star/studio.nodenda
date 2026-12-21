import re,os,sys
import pathlib
B=str(pathlib.Path(__file__).resolve().parent.parent/'public/estudio/v2')+'/'
src=open(B+'index.html').read()
head=src[:src.index('<main id="contenido">')]
foot=src[src.index('</main>'):]
head=head.replace('<script type="importmap">{"imports":{"three":"/v2/js/three.module.min.js"}}</script>\n','')
foot=foot.replace('<script type="module" src="/v2/objeto.js"></script>\n','')
PAGO_5050='Pagás por transferencia: 50% para empezar y 50% al terminar.'
P={
 'sitios-web':dict(of='web',n='01',t='Sitios web',h='Una web que <em>trabaja por vos.</em>',l='Diseño a medida, rápido y pensado para que te escriban o te compren. Con dominio y hosting el primer año.',img='/img/web.jpg',pago=PAGO_5050,f='precio|pag|tarda|revis|dominio|algo que no',d='Sitios web con precio cerrado: landing page e institucional.'),
 'tiendas':dict(of='tienda',n='02',t='Tiendas online',h='Tu tienda, <em>lista para vender.</em>',l='Diseñamos y configuramos tu tienda en Tiendanube, Shopify o Tienda Negocio. Somos partners oficiales de Tiendanube y Shopify.',img='/img/proyectos/tienda-1.jpg',pago=PAGO_5050,f='precio|pag|tarda|revis|suscrip|algo que no',d='Tiendas online con precio cerrado en Tiendanube, Shopify o Tienda Negocio.'),
 'contenido':dict(of='redes',n='03',t='Contenido para redes',h='Contenido que <em>se nota.</em>',l='Packs de historias, publicaciones, carruseles y videos de hasta 20 segundos, con la identidad de tu marca. Se pagan una sola vez, no es suscripción.',img='/img/proyectos/redes-1.jpg',pago='Pagás por transferencia, el pack completo por adelantado.',f='precio|pag|tarda|revis|algo que no',d='Packs de contenido para Instagram y TikTok con precio cerrado.'),
}
def page(slug,title,desc,main,attr=''):
    h=head.replace('<title>Nodenda · Estudio de diseño digital</title>','<title>'+title+' · Nodenda</title>')
    h=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="'+desc+'">',h)
    h=h.replace('<body>','<body class="interna"'+attr+'>')
    f=foot.replace('<a href="#servicios">Ver precios</a>','<a href="#planes">Ver planes</a>' if attr else '<a href="#servicios">Ver precios</a>')
    os.makedirs(B+slug,exist_ok=True)
    open(B+slug+'/index.html','w').write(h+'<main id="contenido">\n'+main+'\n'+f)
for slug,x in P.items():
    main=f'''<section class="sp-portada" aria-labelledby="titulo">
  <div class="sp-texto">
    <p class="rotulo"><span>({x['n']})</span> {x['t']}</p>
    <h1 id="titulo" class="sp-titulo">{x['h']}</h1>
    <p class="sp-linea">{x['l']}</p>
    <p class="p-precio" id="sv-desde"></p>
    <div class="botones"><a class="boton" href="#planes"><span>Ver planes</span><i aria-hidden="true"></i></a><a class="enlace" data-wa="Hola, Nodenda. Quiero consultar por {x['t'].lower()}." href="#">Consultar por WhatsApp</a></div>
  </div>
  <figure class="sp-foto"><img src="{x['img']}" alt="{x['t']}: ejemplo de trabajo" decoding="async"></figure>
</section>

<section class="planes" id="planes" aria-labelledby="pl-tit">
  <div class="pl-cab"><p class="rotulo"><span>(Planes)</span> Precio cerrado</p><h2 id="pl-tit">Elegí tu <em>plan.</em></h2></div>
  <div class="pl-lista" id="lista-planes"></div>
  <p class="pl-nota" id="sv-nota"></p>
</section>

<section class="datos-pago" aria-label="Cómo trabajamos">
  <div><small>Pago</small><p>{x['pago']}</p></div>
  <div><small>Revisiones</small><p>El plan de entrada tiene 1 ronda de revisión y el más completo, 2.</p></div>
  <div><small>Algo distinto</small><p>Si necesitás algo que no está en los planes, lo cotizamos aparte.</p></div>
</section>

<section class="preguntas" id="preguntas" aria-labelledby="q-tit">
  <div class="q-cab"><p class="rotulo"><span>(?)</span> Preguntas</p><h2 id="q-tit">Antes de <em>decidir.</em></h2></div>
  <div class="q-lista" id="lista-preguntas" data-filtro="{x['f']}"></div>
</section>
'''
    page(slug,x['t'],x['d'],main,' data-oferta="'+x['of']+'"')
main='''<section class="sp-portada sp-general" aria-labelledby="titulo">
  <div class="sp-texto">
    <p class="rotulo"><span>(Servicios)</span> Precio cerrado</p>
    <h1 id="titulo" class="sp-titulo">Todo lo que tu marca <em>necesita.</em></h1>
    <p class="sp-linea">Tres servicios con precio cerrado. Elegí uno o combinalos.</p>
  </div>
</section>
<section class="servicios" id="servicios" aria-label="Servicios"><ol class="sl" id="lista-servicios"></ol>
  <p class="otros">¿Necesitás identidad visual, papelería o algo puntual? <a class="enlace" data-wa="Hola, Nodenda. Quiero consultar por otro proyecto." href="#">Lo cotizamos aparte</a></p>
</section>
<section class="combos" id="combos" aria-labelledby="c-tit">
  <div class="c-cab"><p class="rotulo"><span>(Combos)</span> Mejor juntos</p><h2 id="c-tit">Cuando todo tiene que hablar el <em>mismo idioma.</em></h2><p class="c-nota">El precio es la suma de los planes de entrada. Si elegís planes más completos, lo ajustamos.</p></div>
  <ol class="c-lista" id="lista-combos"></ol>
</section>
<section class="preguntas" id="preguntas" aria-labelledby="q-tit">
  <div class="q-cab"><p class="rotulo"><span>(?)</span> Preguntas</p><h2 id="q-tit">Antes de <em>decidir.</em></h2></div>
  <div class="q-lista" id="lista-preguntas"></div>
</section>
'''
page('servicios','Servicios','Sitios web, tiendas online y contenido para redes con precio cerrado. Combos con precio real.',main)
print('ok')
