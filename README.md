# StepCreative

Propuesta independiente para el estudio de Caracas. React + Vite. Tras ejecutar `npm run offline`, abrir StepCreative.html en un navegador moderno para revisar la página completa sin servidor. WhatsApp e Instagram necesitan conexión.

## Desarrollo

Con Node 22.12+ ejecutar `npm ci` y `npm run dev`. Para producir la web estática ejecutar `npm run build` y servir dist/ en la raíz del dominio. `npm run offline` genera también StepCreative.html.

El catálogo y las preguntas frecuentes están en main.jsx. La cotización arma un enlace wa.me solo al pulsar el botón de WhatsApp. No se transmiten formularios a un servidor propio. No se incluyen pagos ni venta automática. La demo usa los canales públicos del estudio. Verificar el catálogo y los datos de contacto antes de usarla en producción. En Cloudflare Pages, public/_headers indica a los buscadores que omitan la demo.

Las ocho fotos, el favicon y los canales de contacto provienen de https://stepfcreative.vercel.app/. Pertenecen a sus titulares. LiquidDrag se adaptó de https://github.com/DavidHDev/react-bits. Ver REACT-BITS-LICENSE.md. Tipografías locales de Fontsource.

## Ambientación del hero
LiquidDrag usa WebGL2 para cambiar la frase inicial y la foto en la misma transición. Las flechas, el arrastre y el teclado permiten recorrer las tres composiciones. El avance automático se detiene al navegar manualmente y se inicia en pausa con movimiento reducido. Sin WebGL se muestran texto e imágenes HTML. La colección Bubblecore de UIMAMI aporta la flor ua_b16b1c5ad6ff, la estrella ua_cd7404af3b63 y el lazo ua_72bdf10e574d. Se incluyen las tres piezas WebP en public/bubblecore.
