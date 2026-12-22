// Données déjà chargées quand la page a été préparée sur le serveur.
// Elles permettent d'afficher le contenu tout de suite, puis chaque page
// recharge les données à jour depuis l'API comme avant.
import type { Zone } from "./api";

export type PreloadedData = {
  news?: any[];
  team?: any[];
  projects?: any[];
  videos?: any[];
  zones?: Zone[];
  bilan?: any;
  chiffres?: any[];
};

declare global {
  interface Window {
    __RN_DATA__?: PreloadedData;
    __RN_HYDRATING__?: boolean;
  }
  // eslint-disable-next-line no-var
  var __RN_SSR_DATA__: PreloadedData | undefined;
}

export const isServer = typeof window === "undefined";

export function preloaded(): PreloadedData {
  if (isServer) return globalThis.__RN_SSR_DATA__ || {};
  return window.__RN_DATA__ || {};
}

/** Vrai pendant la préparation sur le serveur et le premier affichage d'une page préparée. */
export function isPrerenderPass(): boolean {
  return isServer || window.__RN_HYDRATING__ === true;
}
