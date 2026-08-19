# Web Negocios

Material de desarrollo y demos comerciales de Web Agency Platform.

## Demos

- `estudio-motor/`: demo autónoma de taller de diagnóstico y calibración electrónica.
- `alba-nutricion/`: demo autónoma de nutrición clínica y hábitos.
- `academia-idiomas/`: demo autónoma para academias de idiomas, con prueba de nivel y reserva de clase.
- `adapta-aula/`: demo de adaptador de materiales educativos, con perfiles, ficha editable y herramientas de aula.
- `client-demo/`: ficheros de integración para el VPS y script de publicación aislada.

El despliegue de las demos en el VPS se ejecuta desde `client-demo/publish-video-update.sh`.

Tras publicar, la academia se podrá abrir en `http://169.58.58.188:3100/academia-idiomas.html`.
La demo de adaptador educativo quedará disponible en `http://169.58.58.188:3100/adapta-aula.html`.

### Motor real de Adapta Aula

El publicador instala la ruta `POST /api/adapta`. En el VPS necesita estas variables solo en el entorno del servicio web:

```text
GROQ_API_KEY=...
GROQ_ADAPTA_MODEL=openai/gpt-oss-20b
```

El PDF se lee en el navegador y se transmite únicamente su texto extraído a la ruta del proyecto. Si es un PDF escaneado, se mandan como máximo cinco páginas convertidas a imagen para OCR. La clave de Groq nunca llega al navegador. La salida es un borrador que siempre debe revisarse antes de utilizarse con alumnado.
