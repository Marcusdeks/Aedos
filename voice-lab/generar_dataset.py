"""
Paso 2: Chatterbox lee las frases con TU voz y crea el dataset para Piper.

Chatterbox "clona" una voz escuchando una muestra de 10-30 segundos, pero es
grande y lento (no sirve para leer en directo en un portátil). Aquí solo lo
usamos UNA vez, para fabricar cientos de grabaciones con esa voz. Con ellas se
reentrena Piper (paso 3), que es pequeño y rápido.

Usamos el modelo oficial afinado para el español de ESPAÑA
(ResembleAI/Chatterbox-Multilingual-es-es, licencia MIT). Sus audios llevan
una marca de agua inaudible (Perth) que permite detectar que son sintéticos.

Uso:
    .venv/Scripts/python generar_dataset.py muestras/mi-voz.wav

Se puede parar (Ctrl+C) y volver a lanzar: continúa por donde iba.
Resultado, en el formato que pide el entrenamiento de Piper:
    dataset/wavs/0001.wav ...
    dataset/metadata.csv   →  0001.wav|Texto de la frase.
"""

import argparse
import csv
import sys
import time
from pathlib import Path

import librosa
import numpy as np
import soundfile
import torch

# El código de Chatterbox no es un paquete instalable: es el de la demo oficial,
# descargado en .cache/ (ver README). Lo añadimos a la ruta de importación.
CHATTERBOX_SRC = Path(__file__).parent / ".cache" / "chatterbox-space" / "chatterbox" / "src"
sys.path.insert(0, str(CHATTERBOX_SRC))
from chatterbox.tts import ChatterboxTTS  # noqa: E402  (tiene que ir después del sys.path)

# Piper "medium" trabaja a 22 050 Hz; Chatterbox genera a 24 000 Hz.
PIPER_SAMPLE_RATE = 22050

# Control de calidad: segundos de audio por cada letra del texto. El castellano
# leído va a unas 15 letras por segundo (~0,067 s/letra). Si sale mucho más
# corto, se ha comido palabras; si sale mucho más largo, ha "alucinado"
# (repeticiones, balbuceos). Esas frases se descartan: un ejemplo malo enseña
# a Piper cosas malas.
SEGUNDOS_POR_LETRA = (0.04, 0.11)
INTENTOS = 2  # si una frase sale mal, se reintenta con otra semilla


def generar(modelo: ChatterboxTTS, texto: str, semilla: int) -> np.ndarray:
    torch.manual_seed(semilla)  # misma semilla → mismo audio: reproducible
    wav = modelo.generate(texto, language_id="es").squeeze(0).numpy()
    wav = librosa.resample(wav, orig_sr=modelo.sr, target_sr=PIPER_SAMPLE_RATE)
    # Quitar el silencio del principio y del final: Piper aprende mejor sin él.
    wav, _ = librosa.effects.trim(wav, top_db=40)
    return wav


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("muestra", type=Path, help="tu grabación de 10-30 s (wav, mp3...)")
    parser.add_argument("--frases", type=Path, default=Path("frases.txt"))
    parser.add_argument("--salida", type=Path, default=Path("dataset"))
    parser.add_argument("--limite", type=int, default=0, help="generar solo N frases (para probar)")
    args = parser.parse_args()

    frases = args.frases.read_text(encoding="utf-8").splitlines()
    if args.limite:
        frases = frases[: args.limite]
    carpeta_wavs = args.salida / "wavs"
    carpeta_wavs.mkdir(parents=True, exist_ok=True)
    metadata = args.salida / "metadata.csv"
    descartadas = args.salida / "descartadas.txt"

    # Reanudar: las frases que ya están en metadata.csv o descartadas no se repiten.
    hechas = set()
    for fichero in (metadata, descartadas):
        if fichero.exists():
            hechas |= {linea.split("|")[0] for linea in fichero.read_text(encoding="utf-8").splitlines()}

    dispositivo = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Cargando Chatterbox en {dispositivo} (la primera vez descarga ~3 GB)...")
    modelo = ChatterboxTTS.from_pretrained(dispositivo)
    # La voz se analiza UNA vez; luego todas las frases la reutilizan.
    modelo.prepare_conditionals(str(args.muestra))

    inicio = time.monotonic()
    nuevas = 0
    with metadata.open("a", encoding="utf-8", newline="") as f_meta, descartadas.open("a", encoding="utf-8") as f_desc:
        # "|" separa columnas; QUOTE_NONE porque Piper no entiende comillas de CSV.
        escritor = csv.writer(f_meta, delimiter="|", quoting=csv.QUOTE_NONE, escapechar="\\")
        for numero, texto in enumerate(frases, start=1):
            nombre = f"{numero:04d}.wav"
            if nombre in hechas:
                continue
            for intento in range(INTENTOS):
                wav = generar(modelo, texto, semilla=numero * 10 + intento)
                ratio = len(wav) / PIPER_SAMPLE_RATE / len(texto)
                if SEGUNDOS_POR_LETRA[0] <= ratio <= SEGUNDOS_POR_LETRA[1]:
                    # PCM de 16 bits: el formato estándar y el que menos ocupa sin perder calidad.
                    soundfile.write(carpeta_wavs / nombre, wav, PIPER_SAMPLE_RATE, subtype="PCM_16")
                    escritor.writerow([nombre, texto])
                    f_meta.flush()  # guardar ya: si se corta la luz, no se pierde
                    break
            else:
                f_desc.write(f"{nombre}|{texto}\n")
                f_desc.flush()
            nuevas += 1
            media = (time.monotonic() - inicio) / nuevas
            restante = media * (len(frases) - numero) / 3600
            print(f"[{numero}/{len(frases)}] {media:.0f} s/frase · quedan ~{restante:.1f} h · {texto[:50]}")


if __name__ == "__main__":
    main()
