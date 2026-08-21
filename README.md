# Web Negocios

Material de desarrollo y demos comerciales de Web Agency Platform.

## Demos

- `estudio-motor/`: demo autónoma de taller de diagnóstico y calibración electrónica.
- `alba-nutricion/`: demo autónoma de nutrición clínica y hábitos.
- `academia-idiomas/`: demo autónoma para academias de idiomas, con prueba de nivel y reserva de clase.
- `adapta-aula/`: demo de adaptador de materiales educativos, con perfiles, ficha editable y herramientas de aula. Nombre de carpeta/ruta técnico sin cambios; la marca visible en la propia web es **Aula Única**.
- `client-demo/`: ficheros de integración para el VPS y script de publicación aislada.

El despliegue de las demos en el VPS se ejecuta desde `client-demo/publish-video-update.sh`.

Tras publicar, la academia se podrá abrir en `http://169.58.58.188:3100/academia-idiomas.html`.
La demo de adaptador educativo quedará disponible en `http://169.58.58.188:3100/adapta-aula.html`.

### Motor real de Aula Única (antes "Adapta Aula")

El publicador instala las rutas `POST /api/adapta`, `POST /api/checkout` y `POST /api/stripe-webhook`. En el VPS necesita estas variables solo en el entorno del servicio web:

```text
GROQ_API_KEY=...
GROQ_ADAPTA_MODEL=openai/gpt-oss-20b
ANTHROPIC_API_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
ADAPTA_FREE_LIMIT=3          # opcional, nº de fichas gratis por usuario (por defecto 3)
ADAPTA_EXTRA_PRICE_CENTS=199 # opcional, precio de cada ficha extra en céntimos (por defecto 199 = 1,99€)
```

Dependencias nuevas a instalar en el VPS (el publicador ya las añade): `@anthropic-ai/sdk`, `stripe`.

**Modelo de cobro por conversión (pago por uso, sin suscripción):** cada visitante recibe una cookie anónima (`adapta_uid`, 1 año) que cuenta sus fichas generadas en `apps/web/data/adapta-usage.json` (fichero simple, sin base de datos — válido a escala de demo/tráfico bajo, pero con posible condición de carrera si hay picos de concurrencia por el mismo usuario; migrar a una base de datos real antes de tráfico serio). Las primeras `ADAPTA_FREE_LIMIT` fichas se generan con **Groq** (coste marginal ~0,001-0,002€, irrelevante de regalar). Al agotarse el límite gratis, la ruta responde `402` y el frontend ofrece desbloquear una ficha más por `ADAPTA_EXTRA_PRICE_CENTS` vía **Stripe Checkout**; el webhook de Stripe confirma el pago y añade un crédito, que se consume con la siguiente ficha generada con **Claude Opus 5** (mayor calidad, coste ~0,05-0,12€ por ficha, cubierto de sobra por el pago de 1,99€). Hay que dar de alta el endpoint del webhook en el panel de Stripe apuntando a `https://<dominio>/api/stripe-webhook` y suscribirlo al evento `checkout.session.completed`.

El PDF se lee en el navegador y se transmite únicamente su texto extraído a la ruta del proyecto. Si es un PDF escaneado, se mandan como máximo cinco páginas convertidas a imagen para OCR. Las claves de Groq/Claude/Stripe nunca llegan al navegador. La salida es un borrador que siempre debe revisarse antes de utilizarse con alumnado.

La experiencia publicada incluye ocho perfiles ACNEAE combinables de uno a tres, cinco etapas, tres intensidades, seis idiomas, PDF/foto/texto hasta 10 MB, conservación opcional de estructura, pictogramas ARASAAC, TTS completo y por bloque, OpenDyslexic, cuatro tamaños de texto, ficha editable con metadatos, preguntas y espacio de dibujo, impresión/PDF y contador local de tiempo recuperado.
