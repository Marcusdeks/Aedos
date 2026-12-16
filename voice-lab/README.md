# Aedos · Laboratorio de voces

Este apartado sirve para **crear una voz nueva** para Aedos.

**Para usuarios de Aedos:** el camino fácil son las guías de la web
(**Mis voces**) y el cuaderno [`Aedos_crear_voz.ipynb`](Aedos_crear_voz.ipynb).
Funciona gratis, sin instalar nada, en **Google Colab** o en **Kaggle** (el
mismo cuaderno detecta dónde está), y acepta dos métodos:
- **`grabaciones`:** el `.zip` del Estudio de grabación de la web (300 frases leídas por ti).
- **`muestra`:** 10-30 segundos de audio; los pasos 1 y 2 de abajo se hacen allí (con Chatterbox).

| | Google Colab | Kaggle |
|---|---|---|
| Abrir | [Colab](https://colab.research.google.com/github/Marcusdeks/Aedos/blob/main/voice-lab/Aedos_crear_voz.ipynb) | [Kaggle](https://www.kaggle.com/kernels/welcome?src=https://github.com/Marcusdeks/Aedos/blob/main/voice-lab/Aedos_crear_voz.ipynb) |
| Datos de entrada | Se eligen al ejecutar el paso 3 | *Add Input → Upload* antes de ejecutar |
| Ejecución | *Ejecutar todas*, con la pestaña abierta | *Save & Run All*, en segundo plano |
| Dónde se guarda | Google Drive, carpeta `Aedos/<nombre>` | Pestaña *Output* de cada versión |
| Continuar una voz a medias | *Ejecutar todas* otra vez | *Add Input → Notebook Output* y *Save & Run All* |

[a confirmar en la primera prueba en Kaggle: el enlace de importación desde
GitHub, que Kaggle descomprime los `.zip` subidos (el cuaderno acepta las dos
formas), y que el resultado de una ejecución que llega a `HORAS` se guarda.]

El cuaderno termina descargando **un único fichero `.aedosvoz`** (un .zip sin
comprimir con `aedos-voz.json`, `voz.onnx` y `voz.onnx.json`), que se guarda en
Aedos y se puede compartir.

Los scripts de esta carpeta son los que usa el cuaderno. También se pueden
ejecutar en local (abajo), por ejemplo para probar Chatterbox con una muestra.

El resto de este documento explica el método `muestra` en local, que parte
de una grabación de 10-30 segundos. Está separado de la web (`../web`) porque no
forma parte de la aplicación. Es un taller que se usa de vez en cuando, y su
resultado es un fichero `.onnx` que la web carga como cualquier otra voz de
Piper.

## La idea

| Paso | Herramienta | Qué hace | Dónde |
|---|---|---|---|
| 0 | Micrófono | Grabas 10-30 s de la voz | Tu PC |
| 1 | `preparar_frases.py` | Elige ~1200 frases variadas en castellano | Tu PC (segundos) |
| 2 | `generar_dataset.py` | Chatterbox lee esas frases **con la voz grabada** | PC con GPU o Colab (en un i3 sin GPU: ~5 min por frase) |
| 3 | Entrenamiento de Piper | Ajusta una voz de Piper en España para que suene como el dataset | Google Colab (GPU gratis) |
| 4 | Aedos | Se añade el `.onnx` resultante (~60 MB) al catálogo | La web |

**Por qué no se usa Chatterbox directamente en Aedos:** clona voces muy
bien, pero pesa ~3 GB y en un portátil sin tarjeta gráfica tarda mucho más en
generar una frase de lo que dura leerla. Piper, en cambio, pesa ~60 MB y lee
en tiempo real en cualquier PC o móvil. Así que Chatterbox actúa como
"profesor" una sola vez, y luego Piper "imita" su voz para siempre.

## Permiso y ética

- **Tu propia voz:** no hace falta ningún permiso.
- **La voz de otra persona:** necesitas su permiso **explícito**, mejor por
  escrito. En la UE la voz es un dato personal (RGPD).
- Las grabaciones y los audios generados **no se suben nunca** a git. Están
  en `.gitignore` (`muestras/`, `dataset/`, `salida/`).
- Los audios de Chatterbox llevan una marca de agua inaudible (Perth) que
  permite detectar que son sintéticos.

## Instalación (una vez)

Requiere Python 3.11. Desde esta carpeta, en una terminal Bash:

```sh
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt   # ~1 GB (PyTorch para CPU)

# Código oficial de Chatterbox para español de España (MIT)
git clone --depth 1 https://huggingface.co/spaces/ResembleAI/Chatterbox-Multilingual-TTS-es-es .cache/chatterbox-space

# Frases de Mozilla Common Voice en castellano (dominio público, CC0)
mkdir -p .cache/textos
curl -L -o .cache/textos/sentence-collector.txt https://raw.githubusercontent.com/common-voice/common-voice/main/server/data/es/sentence-collector.txt
```

La primera vez que se ejecuta el paso 2, Chatterbox descarga sus modelos
(unos 3 GB) en la caché de Hugging Face (`~/.cache/huggingface`).

## Paso 0 · Grabar la muestra

- Entre 10 y 30 segundos de habla seguida y natural, en castellano.
- Una habitación silenciosa, sin música ni eco y sin otras voces.
- Con el móvil vale. Guarda el fichero en `muestras/` (wav, mp3 o m4a).
- Chatterbox imita **cómo** suena la muestra: el tono, el ritmo y el acento.
  Si lees como un robot, la voz leerá como un robot.

## Paso 1 · Frases

```sh
.venv/Scripts/python preparar_frases.py .cache/textos/sentence-collector.txt
```

Crea `frases.txt`. Descarta las frases con números, siglas o símbolos,
porque Chatterbox y Piper podrían leerlos de forma distinta.

## Paso 2 · Generar el dataset

```sh
# Prueba rápida con 5 frases, para escuchar el resultado antes de la noche entera:
.venv/Scripts/python generar_dataset.py muestras/mi-voz.wav --limite 5

# Todo (se puede parar con Ctrl+C y continuar después):
.venv/Scripts/python generar_dataset.py muestras/mi-voz.wav
```

Crea `dataset/wavs/*.wav` y `dataset/metadata.csv`, que es el formato que
pide Piper. Las frases que salen mal (muy cortas o muy largas para su texto)
se reintentan, y si fallan otra vez se apuntan en
`dataset/descartadas.txt`.

**Antes de entrenar, escucha unas cuantas.** Si el acento no es de España,
no sirve: se cambia la muestra y se repite.

## Paso 3 · Entrenar Piper

Se hace con el cuaderno [`Aedos_crear_voz.ipynb`](Aedos_crear_voz.ipynb), en
Google Colab o Kaggle, porque el entrenamiento necesita una tarjeta gráfica
NVIDIA y Linux. El paso 3 del cuaderno prepara el dataset según el método:
extrae el `.zip` del Estudio (solo `metadata.csv` y `wavs/NNNN.wav`) o lo
genera allí mismo con Chatterbox.

El cuaderno parte de la voz `es_ES-davefx-medium` (checkpoint oficial en
`rhasspy/piper-checkpoints`) y la ajusta con el dataset usando
[piper1-gpl](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/TRAINING.md).
Al final descarga el fichero `.aedosvoz`, que se guarda en **Mis voces**.

Decisiones, según la guía oficial de entrenamiento:

- **Arranque en caliente** (`--model.warmstart_ckpt`): copia los pesos de
  davefx y empieza un entrenamiento nuevo en la época 0. `--ckpt_path` solo se
  usa para **continuar** un entrenamiento propio; con un checkpoint antiguo
  (entrenado con la versión original de Piper) falla.
- **2000 épocas**, la receta oficial para menos de 5 horas de audio. El ritmo
  de aprendizaje se calcula a partir de ese número: no se cambia a mitad.
- **Se entrena en el disco temporal** (`/tmp/aedos`) y solo se copia el
  último punto de guardado, cada 15 minutos, a Drive (Colab) o a la salida
  (Kaggle): cada checkpoint pesa ~850 MB y el entrenador guarda 11, que
  llenarían los 15 GB gratuitos de Drive.
- **`HORAS` por sesión** (10 por defecto): el entrenamiento se lanza con
  `timeout --signal=INT`, que al llegar al límite le manda un Ctrl+C y se para
  de forma ordenada. Lo hecho queda guardado y el paso 6 crea igualmente una
  voz de prueba; la siguiente sesión continúa desde ahí.
- **Una sola GPU** (`--trainer.devices 1`): Kaggle ofrece dos T4, y repartir el
  entrenamiento entre las dos complica el proceso sin necesidad.
- **Versiones fijas:** piper1-gpl 1.9.1 por commit, y el checkpoint de davefx
  por commit y con su SHA-256 comprobado. Se carga con pickle, que puede
  ejecutar código: no se usa un fichero que no sea exactamente el revisado.

[a confirmar en la primera ejecución real: cuánto tarda cada época en una T4,
si cabe el lote de 32 en su memoria, y que el arranque en caliente desde
davefx funciona de principio a fin.]

## Créditos

- [Chatterbox](https://github.com/resemble-ai/chatterbox) de Resemble AI, en
  concreto el modelo `ResembleAI/Chatterbox-Multilingual-es-es` (MIT).
- [Piper](https://github.com/OHF-Voice/piper1-gpl) (GPL-3.0). Su código solo
  se usa para entrenar y no se incluye en Aedos.
- Frases: [Mozilla Common Voice](https://github.com/common-voice/common-voice) (CC0).
