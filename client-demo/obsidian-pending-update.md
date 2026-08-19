## Pendiente de sincronizar con Obsidian

## 2026-08-19 — Adapta Aula reconstruida como herramienta docente

- Sustituida la demo inicial por un espacio de trabajo completo con identidad propia: configuración lateral, entrada documental, estado de generación y ficha editorial editable.
- Cobertura funcional: ocho perfiles ACNEAE combinables hasta tres, cinco etapas, tres intensidades, seis idiomas, mantenimiento de estructura, PDF/foto/texto hasta 10 MB, autoría y área.
- Resultado accesible: pictogramas ARASAAC inline, escucha total y por bloque, OpenDyslexic, cuatro tamaños de letra, metadatos de alumno, pregunta adicional, espacio de dibujo, copia e impresión/PDF.
- Añadido contador local de fichas y minutos recuperados; no guarda datos del alumnado en el servidor. Se mantiene el aviso de revisión docente.
- JavaScript validado con Node antes de publicar. Build Next.js y TypeScript correctos. Prueba real combinada TEA + dislexia: HTTP 200 con título, HTML adaptado, nota docente, puntos clave y preguntas.
- Verificación pública HTTP 200 y contenido nuevo confirmado en `/adapta-aula.html`. Inter-MAD, RadarAviso, Nginx, DNS, TLS y PostgreSQL permanecen aislados y sin cambios.

## 2026-08-19 — Publicación del flujo estructurado de Adapta Aula

- Publicada en el VPS la versión estructurada de Adapta Aula y su ruta `POST /api/adapta`; los ficheros remotos coinciden por SHA-256 con los locales.
- Build de producción y TypeScript correctos. Verificadas desde la URL pública con HTTP 200 las rutas `/`, `/admin`, `/nutricion`, `/academia-idiomas.html` y `/adapta-aula.html`.
- Configuración completada después de la publicación: Web Agency Platform reutiliza, con autorización, la credencial Groq de RadarAviso desde su propio `apps/web/.env.local` con permisos `600`; la clave no se expone al navegador ni se duplicó en el `.env` raíz.
- `GROQ_ADAPTA_MODEL` queda fijado a `openai/gpt-oss-20b`: el modelo anterior aceptaba peticiones mínimas pero agotaba el tiempo operativo con la adaptación completa. La prueba funcional publicada devuelve HTTP 200 con título, HTML adaptado, nota docente, puntos clave y preguntas.
- Tras publicar siguen aislados: Web Agency Platform en `3100`, RadarAviso en `8002`, Inter-MAD en `127.0.0.1:8081/8082`, PostgreSQL del proyecto en `127.0.0.1:5432` y Nginx en `80/443/8080`; no se modificaron Nginx, DNS ni TLS.
- El publicador espera ahora hasta 20 segundos a que el servicio esté listo y muestra el log si no arranca, evitando falsos fallos por el plazo fijo anterior de dos segundos.

## 2026-08-19 — Portfolio ampliado: academia de idiomas

- Añadida la demo autónoma **Atelier Lingua**, dirigida a academias de idiomas con una dirección visual editorial en azul noche y coral.
- Incluye configurador de reunión (nombre, color, clase de prueba y WhatsApp), selector de idioma, orientación de nivel de tres pasos y reserva de clase con confirmación.
- El publicador aislado incorpora el recurso como `/academia-idiomas.html`, sin modificar Nginx, DNS, TLS ni servicios ajenos.
- Se creó la rama compartida `develop` para centralizar el trabajo colaborativo; el push remoto queda pendiente de una sesión con resolución DNS/red disponible.

## 2026-08-19 — Nuevo vertical: adaptación educativa

- Se añade **Adapta Aula**, una demo propia de herramienta para adaptar materiales educativos al alumnado.
- Flujo usable: selección de perfiles de apoyo, etapa, intensidad e idioma; carga o pegado de material; ficha resultante editable, lectura por voz, modo de tipografía accesible, copia e impresión/PDF.
- El producto se presenta como demo: no afirma procesamiento IA real ni sustituye la revisión docente.
- Se publica como recurso aislado `/adapta-aula.html` mediante el mismo publicador, sin tocar infraestructura ajena.

## 2026-08-19 — Adapta Aula: motor real con Groq

- Se prepara `POST /api/adapta` en la aplicación web: usa Groq solo desde el servidor, nunca desde el navegador.
- Los PDF con texto se extraen en el navegador; los escaneados se convierten en hasta cinco páginas de imagen para OCR. La respuesta se etiqueta como borrador sujeto a revisión docente.
- Variables requeridas en el proceso aislado de Web Agency Platform: `GROQ_API_KEY` y opcionalmente `GROQ_ADAPTA_MODEL`.

## 2026-08-18 — Dirección editorial premium aplicada

- Sustituidos los héroes por dos recursos visuales propios, en lugar de material genérico.
- Motor: especialista con portátil conectado junto a un deportivo premium, en una instalación de electrónica limpia y oscura; no representa chapa, pintura ni mecánica general.
- Nutrición: dietista preparando un plato real en una cocina editorial clara y serena.
- El movimiento de cámara y la luz son animación CSS sutil; no se presentan como vídeo real.
- El publicador instala las imágenes en `public/images` y reconstruye solo el servicio aislado del proyecto en el puerto 3100.

## 2026-08-18 — Configurador de reunión reforzado

- La configuración de sector, nombre, color y módulos se guarda localmente antes de abrir la demo.
- El panel permite copiar el enlace exacto de la demo configurada para compartirlo en una reunión.
- Se corrige la cuadrícula de servicios: título, descripción y acción disponen de columnas propias; el diseño móvil apila el texto de forma legible.

## 2026-08-18 — Captación demostrable

- Solicitudes del simulador, reserva y guía nutricional se guardan como leads locales de la demo.
- El panel muestra el detalle y momento de cada lead, permitiendo presentar el recorrido completo: visitante → conversión → seguimiento.
- Esta capa es demostrativa y local al navegador; para producción debe sustituirse por almacenamiento seguro, consentimiento y una integración CRM/calendario real.

## 2026-08-18 — Nueva demo de nutrición aprobada

- La dirección interactiva y editorial de la demo autónoma de nutrición se aplica a la ruta pública `/nutricion`.
- Incluye el panel configurable, guía por objetivos, orientación personalizada, calendario y WhatsApp; es una experiencia aislada para evitar regresiones visuales mientras se termina la integración completa de la plataforma.

## 2026-08-18 — Nueva demo de taller aprobada

- La demo interactiva de Estudio Motor se aplica a la ruta principal `/`.
- Incluye control de identidad y color, módulos de reserva/WhatsApp, escáner por síntoma, propuesta técnica y agenda con confirmación.

- Publicado y validado: los héroes usan vídeos locales en bucle, con póster de respaldo, reproducción silenciosa compatible con móvil y respeto por `prefers-reduced-motion`. Taller usa el clip del técnico de electrónica; nutrición, el de preparación de comida. El configurador incluye selector visual y valor hexadecimal del color. Verificado en URL publicada: vídeos reproduciéndose con estado `readyState=4`, sin desbordamiento a 1280 px ni a 390 px; ambas cabeceras móviles a una columna de 356 px. La configuración transmite nombre, color y módulos a la demo. Pendiente solo de sincronizar esta nota cuando se monte el SSD.

- Actualización posterior: se reemplazó el vídeo de taller por `automotive-electronics-startup-v1.mp4`, un clip gratuito de instrumentación electrónica y arranque digital, alojado en el VPS. Se descartaron clips de chapa/pintura, mecánica general y montajes de varios vídeos. Pendiente de producto: un vídeo original de técnico programando ECU con portátil junto a un coche; requiere material propio o generador de vídeo, no disponible gratis en esta sesión.

- Decisión visual del usuario: la cabecera definitiva del taller vuelve a la imagen cinematográfica de técnico programando el coche con portátil, por ser más fiel a calibración ECU. Se retiró el vídeo deportivo y se mantiene un desplazamiento de cámara suave sobre la imagen. Build y recursos HTTP 200 verificados. Commit: `5adc78f`.
- Nutrición: el usuario eligió la imagen editorial de profesional preparando comida. Se retiró el clip de stock y se aplica una animación de cámara y luz sutil sobre esta imagen; no se presenta como vídeo real. Typecheck, build y rutas verificadas. Commit: `c26e4f7`.
- Experiencia móvil: taller, nutrición y administración adaptados con diseño de una columna, navegación y CTA táctiles, campos de administración de tamaño adecuado y prevención de desbordamientos. Typecheck, build y HTTP 200 en las tres rutas verificados. Commit: `c878bf5`.
- Corrección visual móvil: se detectó que selectores temáticos de escritorio ganaban especificidad y mantenían las cabeceras a dos columnas en móvil. Se forzó el apilado a una columna; nutrición muestra ahora imagen a ancho completo antes del texto. Verificado visualmente a 390×844 en demo de nutrición y administración, además de typecheck/build. Commit: `82acdce`.
- Rediseño de producto, fase 1: navegación de demos simplificada a enlaces directos y se añadió un bloque de conversión que explica el recorrido de visitante a cita para ambos sectores. Typecheck, build y rutas motor/nutrición/admin HTTP 200 verificados. Commits: `2a4acbd`, `27c9f92`.
- Configurador: los interruptores de simulador/guía, reserva y WhatsApp se conectaron con los módulos visibles de las demos. Build correcto y rutas motor/nutrición/admin HTTP 200. Commit: `15e7891`.
