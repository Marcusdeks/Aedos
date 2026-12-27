# Aedos

Lector de libros y textos con voces neuronales naturales, gratuito y privado. Sube un PDF o pega un texto y escúchalo en voz alta. Por defecto la voz se genera **en el propio dispositivo** con modelos neuronales ([Supertonic 2](https://huggingface.co/Supertone/supertonic-2) y [Piper](https://github.com/rhasspy/piper)): sin servidores, sin cuotas y sin enviar tu texto a nadie. Opcionalmente, voces en la nube de Microsoft (Edge o tu propia cuenta de Azure).

> 🚧 Proyecto en desarrollo activo.

## Funcionalidades

- 📚 **Biblioteca local**: importa PDF (sin límite de páginas) o textos pegados. Todo se guarda en el navegador.
- 🔖 **Guarda por dónde vas**: página y frase exactas, también la voz, la velocidad y el volumen.
- 🧭 Navegación por páginas y por **capítulos** (leídos del índice del PDF).
- 🖼️ **Miniaturas del PDF** junto al texto: se ve en qué página estás y se salta a otra con un clic.
- 🗣️ 27 voces de España, de mujer y de hombre:
  - **En tu equipo**: 2 de Supertonic 2 (las más naturales) y 5 más ligeras de Piper.
  - **En la nube** (avisando de que el texto se envía a Microsoft): 2 de Microsoft Edge (solo en ese navegador) y 18 de Azure AI Speech con la clave del propio usuario.
- 🎙️ **Mis voces**: conserva la voz de un familiar o amigo (o la tuya) y escucha tus libros con ella. Se queda solo en el dispositivo y se comparte como **un único fichero `.aedosvoz`** (AirDrop, WhatsApp, pendrive…). Dos guías paso a paso, con un cuaderno gratuito que funciona en Google Colab o en Kaggle:
  - **Grabando su voz**: 300 frases leídas en el Estudio de grabación de la propia web.
  - **Con una grabación corta**: bastan 10-30 segundos de audio (Chatterbox genera el resto).
- 🚀 Usa la tarjeta gráfica (WebGPU) cuando está disponible, o todos los núcleos de la CPU si no.
- 💾 El modelo de voz se descarga una sola vez y queda cargado al pasar de un libro a otro.
- ▶️ Lectura frase a frase con **resaltado**, salto con un clic y paso de página automático.
- ⚡ Precarga de la frase siguiente (también entre páginas) y de la actual antes de pulsar ▶: sin silencios.
- ⌨️ Atajos de teclado: <kbd>Espacio</kbd> reproducir/pausar, <kbd>←</kbd> <kbd>→</kbd> cambiar de página.
- 📴 Funciona sin conexión una vez descargada la voz.
- 📱 Diseño adaptado a móvil.

## Stack

| Parte                        | Tecnología                                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Web                          | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4                                                                               |
| Síntesis de voz (web)        | Supertonic 2 (Transformers.js, WebGPU/WASM) y Piper (ONNX Runtime + espeak-ng, WASM), cada uno en su Web Worker; Web Speech API (Edge); REST de Azure AI Speech |
| PDF                          | pdf.js (Mozilla), con su propio Worker                                                                                                         |
| Almacenamiento               | IndexedDB (librería `idb`) para libros; OPFS para los modelos de voz                                                                           |
| Calidad                      | Vitest (tests unitarios) · ESLint · Prettier · GitHub Actions (CI)                                                                             |
| Escritorio _(en desarrollo)_ | Go + Wails, con Piper nativo                                                                                                                   |

## Arquitectura

```
web/src/
├── app/                   Rutas: biblioteca (/), lector (/libro/[id]) y Mis voces (/voces)
├── components/            Piezas visuales compartidas: iconos, estilos, ventana modal, barra de progreso
├── hooks/                 Hooks compartidos (useAsync: cargar datos sin condiciones de carrera)
├── lib/                   Utilidades compartidas: OPFS (también en Safari antiguo), WAV, errores, reintentos
└── features/
    ├── library/           Importar PDF/texto, guardar libros y progreso (IndexedDB)
    ├── my-voices/         Subir voces propias, Estudio de grabación y guías para crearlas
    └── reader/
        ├── lib/           Lógica pura: voces, segmentación en frases, caché LRU, preferencias
        ├── engine/        Motor TTS del navegador: Web Worker + cliente RPC basado en promesas
        ├── hooks/         useTtsPlayer: máquina de estados de reproducción
        └── components/    Lector, navegación por páginas y barra de reproducción
```

`voice-lab/` es un apartado aparte, en Python, para CREAR voces: el cuaderno (Google Colab o Kaggle) que usan las guías y los scripts que lo componen (Chatterbox genera las frases con la voz clonada; Piper se reentrena con ellas). Ver su [README](voice-lab/README.md).

El reproductor depende de una interfaz (`TtsEngine`), no de una implementación concreta. La web usa modelos en WebAssembly/WebGPU (un Worker por modelo, creado solo cuando se usa) y la app de escritorio usará Piper nativo desde Go, **reutilizando la misma lógica de reproducción**.

Piper se ejecuta con un Worker propio (fonetizador espeak-ng en WebAssembly + ONNX Runtime) en vez de con una librería: el fonetizador se crea una sola vez y se usan tantos hilos como núcleos reales. Mientras suena una frase se preparan las 3 siguientes, y las que dejan de hacer falta (salto de frase, cambio de voz) se cancelan.

El modelo de Supertonic se guarda en OPFS (el sistema de ficheros privado del navegador) en vez de en la Cache API, que en Brave falla al guardar y obligaba a descargar 250 MB en cada visita. La web se sirve con aislamiento de origen (cabeceras COOP/COEP) para que ONNX Runtime pueda usar varios hilos.

### Tema rústico
El botón «Rústico» de la cabecera cambia el aspecto a una biblioteca antigua (verde musgo, negro hierro, marrones de cuero y luz cálida de lámpara). No hay componentes duplicados: el tema solo **redefine las variables de color** en `globals.css` bajo `html[data-theme="rustic"]`. La elección se guarda en `localStorage` y `public/theme.js` la aplica antes de pintar, para que no haya parpadeo.

### Voces propias

Una voz propia es un modelo de Piper que el usuario guarda en **Mis voces**, normalmente como fichero `.aedosvoz` (un .zip sin comprimir con el modelo, su configuración y el nombre/género; Aedos lo crea y lo lee sin librerías). También se aceptan los dos ficheros sueltos (`.onnx` + `.onnx.json`) de una voz de Piper descargada. Se guarda en OPFS y nunca sale del navegador. Al subirla se comprueba que el `.onnx` es un modelo ONNX, que no pesa demasiado y que la configuración es de castellano de España; de la configuración se guarda solo una copia limpia de los campos que se usan. El id de cada voz es también su nombre de fichero, así que se valida con una expresión estricta para que nunca apunte a otro fichero.

### Cuentas de usuario

Para usar Aedos hay que iniciar sesión: con Google o con correo y contraseña (Supabase Auth). La cuenta solo identifica al usuario: **los libros y las voces siguen guardados en su dispositivo**, no en el servidor.

- Un `proxy` de Next.js (`src/proxy.ts`) comprueba la sesión en cada petición con `getClaims()`, que **verifica la firma** del token (nunca `getSession()`, que se fía de una cookie que se puede falsificar). Sin sesión, redirige a `/entrar` recordando adónde iba.
- Si Supabase no está configurado, no entra nadie: falla **cerrado**.
- El destino tras entrar (`?next=`) se valida (`safePath`) para evitar redirecciones a webs de terceros.
- La sesión va en cookies con el flujo PKCE (`@supabase/ssr`), y las respuestas que las renuevan llevan cabeceras para que ningún CDN las guarde en caché.

### Seguridad de las voces de Azure

Cada usuario pone su propia clave de Azure. La clave **nunca pasa por el servidor de Aedos**: el navegador habla directamente con Microsoft y la cambia por un token temporal de 10 minutos. Se guarda solo en la pestaña (`sessionStorage`) salvo que el usuario marque «Recordar». La región se valida para que la clave no pueda enviarse a otro dominio, el texto se escapa antes de meterlo en el SSML, y una política de seguridad de contenido (CSP) limita a qué dominios puede conectarse la web. Se recomienda una clave del plan gratuito (F0), que no puede generar cobros.

## Puesta en marcha

Requisitos: Node.js 22+.

```bash
cd web
npm install
cp .env.example .env.local   # y rellénalo (ver «Configurar las cuentas»)
npm run dev                  # http://localhost:3000
```

### Configurar las cuentas (Supabase y Google)

1. **Supabase:** crea un proyecto en [supabase.com](https://supabase.com) (región de la UE). En el botón **Connect → App Frameworks → Next.js** están la URL y la clave *publishable*: van a `web/.env.local`.
2. **Authentication → URL Configuration:** *Site URL* `http://localhost:3000` (en producción, la dirección pública) y en *Redirect URLs* `http://localhost:3000/**`.
3. **Authentication → Email Templates**, para que los enlaces pasen por `/auth/confirm`:
   - *Confirm signup*: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
   - *Reset password*: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/cuenta/contrasena`
4. **Google:** en [Google Cloud Console](https://console.cloud.google.com) → *Google Auth Platform → Clients → Create client* (tipo *Web application*). *Authorized JavaScript origins*: `http://localhost:3000`. *Authorized redirect URIs*: la URL de callback que muestra Supabase en **Authentication → Sign In / Providers → Google** (`https://<proyecto>.supabase.co/auth/v1/callback`). Copia el *Client ID* y el *Client secret* en ese mismo panel de Supabase y actívalo.
5. **Producción:** el correo que trae Supabase de serie envía muy pocos mensajes por hora; para confirmar cuentas de verdad hace falta un servidor de correo propio (SMTP) en **Authentication → Emails**.

Otros scripts: `npm test`, `npm run typecheck`, `npm run lint`, `npm run format`, `npm run build`.

## Tests e integración continua

Los tests unitarios (Vitest) cubren la lógica pura: segmentación en frases, limpieza del texto de los PDF, caché LRU de audios, cola del Worker, validación de preferencias, catálogo de voces, validación de voces propias, credenciales de Azure, escape del SSML, ids de contenido, creación de .zip y recorte de silencios. Están junto al código que prueban (`*.test.ts`).

En cada push, [GitHub Actions](.github/workflows/ci.yml) comprueba formato, tipos, lint, tests y que el proyecto compila.

## Hoja de ruta

- [x] Importar PDF y leer libros completos
- [x] Guardar el punto de lectura (página / frase)
- [x] Voces propias (creadas con Google Colab o Kaggle)
- [ ] Importar EPUB
- [ ] App de escritorio (Go + Wails) con biblioteca en una carpeta local
- [x] Cuentas de usuario (Google o correo y contraseña)
- [ ] Sincronizar libros y voces entre dispositivos
- [ ] App móvil

## Créditos

- [Supertonic 2](https://huggingface.co/Supertone/supertonic-2) (Supertone), licencia OpenRAIL-M, ejecutado con [Transformers.js](https://github.com/huggingface/transformers.js).
- [Chatterbox](https://github.com/resemble-ai/chatterbox) (Resemble AI, MIT), solo en el cuaderno para crear voces.
- Frases del Estudio de grabación: [Mozilla Common Voice](https://github.com/common-voice/common-voice) (dominio público, CC0).
- [Piper](https://github.com/rhasspy/piper) (Rhasspy), con su fonetizador para navegador [piper-wasm](https://github.com/diffusion-studio/piper-wasm) (MIT). Cada modelo de voz tiene su propia licencia; consúltala en su ficha de [HuggingFace](https://huggingface.co/rhasspy/piper-voices).
