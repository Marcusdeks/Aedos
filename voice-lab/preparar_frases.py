"""
Paso 1: elegir las frases que leerá la voz.

Piper aprende mejor con frases VARIADAS (muchos sonidos distintos) y CORTAS
(de 2 a 10 segundos). Las sacamos de Mozilla Common Voice: ~13 000 frases en
castellano, de dominio público (CC0) y escritas para leerse en voz alta.

Uso:
    .venv/Scripts/python preparar_frases.py .cache/textos/sentence-collector.txt

Escribe frases.txt, una frase por línea. Vale cualquier .txt con una frase
por línea.
"""

import argparse
import random
import re
from pathlib import Path

# Solo letras del castellano y puntuación sencilla. Fuera quedan números,
# siglas, comillas... Chatterbox y espeak (el fonetizador de Piper) podrían
# leerlos de forma distinta: si el audio dice "mil novecientos" y el texto pone
# "1900", Piper aprende una correspondencia falsa entre texto y sonido.
FRASE_VALIDA = re.compile(r"^[a-zA-ZáéíóúñüÁÉÍÓÚÑÜ¿¡ ,;:?!.]+$")
SIGLAS = re.compile(r"\b[A-ZÁÉÍÓÚÑ]{2,}\b")


def normalizar(frase: str) -> str:
    """Común en Common Voice: minúscula inicial, sin punto final, "¿ vale?", "dijo:"."""
    frase = re.sub(r"\s+", " ", frase).strip().rstrip(",;:")
    frase = re.sub(r"([¿¡]) ", r"\1", frase)
    # Mayúscula en la primera LETRA: en "¿podemos...?" es la segunda posición.
    frase = re.sub(r"^([¿¡]?)(\w)", lambda m: m[1] + m[2].upper(), frase)
    return frase if frase.endswith((".", "?", "!")) else frase + "."


def es_valida(frase: str, min_palabras: int, max_palabras: int) -> bool:
    return (
        bool(FRASE_VALIDA.match(frase))
        and not SIGLAS.search(frase)
        and min_palabras <= len(frase.split()) <= max_palabras
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("textos", nargs="+", type=Path, help="uno o varios .txt en UTF-8, una frase por línea")
    parser.add_argument("--cantidad", type=int, default=1200, help="frases a guardar (por defecto 1200)")
    parser.add_argument("--min-palabras", type=int, default=4)
    parser.add_argument("--max-palabras", type=int, default=20)
    parser.add_argument("--salida", type=Path, default=Path("frases.txt"))
    args = parser.parse_args()

    # Un dict conserva el orden y quita duplicados (la clave en minúsculas).
    frases: dict[str, str] = {}
    for texto in args.textos:
        for linea in texto.read_text(encoding="utf-8").splitlines():
            frase = normalizar(linea)
            if es_valida(frase, args.min_palabras, args.max_palabras):
                frases.setdefault(frase.lower(), frase)

    # Barajar con semilla fija: frases de temas distintos, y repetirlo da lo mismo.
    elegidas = list(frases.values())
    random.Random(42).shuffle(elegidas)
    elegidas = elegidas[: args.cantidad]

    args.salida.write_text("\n".join(elegidas) + "\n", encoding="utf-8")
    print(f"{len(elegidas)} frases (de {len(frases)} válidas) guardadas en {args.salida}")


if __name__ == "__main__":
    main()
