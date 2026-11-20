import { useSyncExternalStore } from "react";
import { listCustomVoices, subscribeCustomVoices } from "../lib/custom-voices";
import type { Voice } from "../lib/voices";

/** En el servidor no hay localStorage: ninguna voz propia. Constante para que sea siempre el MISMO array. */
const NONE: Voice[] = [];

/**
 * Las voces de "Mis voces", siempre al día.
 *
 * `useSyncExternalStore` es el hook de React para leer un almacén que vive
 * FUERA de React (aquí, localStorage): se suscribe a sus cambios y vuelve a
 * pintar el componente cuando cambia. Así, al subir o borrar una voz, el
 * selector se actualiza solo, incluso si se hizo en otra pestaña.
 */
export const useCustomVoices = () => useSyncExternalStore(subscribeCustomVoices, listCustomVoices, () => NONE);
