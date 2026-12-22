// Mesure des conversions Google Ads (programme Google Ad Grants).
// La balise Google n'est chargée qu'après l'accord du visiteur (bandeau cookies).

export const GOOGLE_ADS_ID = "AW-18650468466";

const CONVERSIONS = {
  // Clic vers une page de don ou la cagnotte HelloAsso
  don: `${GOOGLE_ADS_ID}/djB2CNHlrNIdEPKgnr1F`,
  // Formulaire de contact envoyé avec succès
  contact: `${GOOGLE_ADS_ID}/9Z4-CNTlrNIdEPKgnr1F`,
} as const;

export type Conversion = keyof typeof CONVERSIONS;
export type ChoixCookies = "oui" | "non";

const CLE = "rn-cookies";
export const EVENEMENT_GERER = "rn-gerer-cookies";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function lireChoix(): ChoixCookies | null {
  try {
    const v = localStorage.getItem(CLE);
    return v === "oui" || v === "non" ? v : null;
  } catch {
    return null;
  }
}

export function enregistrerChoix(choix: ChoixCookies) {
  try {
    localStorage.setItem(CLE, choix);
  } catch {
    /* navigation privée : le choix vaut pour cette visite */
  }
  if (choix === "oui") chargerBalise();
  else retirerCookiesGoogle();
}

let chargee = false;

export function chargerBalise() {
  if (chargee || typeof window === "undefined") return;
  chargee = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", GOOGLE_ADS_ID);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
  document.head.appendChild(s);
}

function retirerCookiesGoogle() {
  // Supprime les cookies publicitaires éventuellement déposés auparavant.
  const domaines = ["", location.hostname, "." + location.hostname.replace(/^www\./, "")];
  document.cookie.split(";").forEach((c) => {
    const nom = c.split("=")[0].trim();
    if (/^(_gcl_|_gac_|_ga)/.test(nom)) {
      domaines.forEach((d) => {
        document.cookie = `${nom}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? "; domain=" + d : ""}`;
      });
    }
  });
  if (chargee && window.gtag) {
    window.gtag("consent", "update", { ad_storage: "denied", ad_user_data: "denied" });
  }
}

export function conversion(nom: Conversion) {
  if (!chargee || !window.gtag) return;
  window.gtag("event", "conversion", {
    send_to: CONVERSIONS[nom],
    value: 1.0,
    currency: "USD",
    transport_type: "beacon",
  });
}

/** Démarre la mesure : balise si déjà acceptée, et conversion à chaque clic vers HelloAsso. */
export function demarrerSuivi() {
  if (typeof window === "undefined") return;
  if (lireChoix() === "oui") chargerBalise();
  document.addEventListener(
    "click",
    (e) => {
      const lien = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (lien && /helloasso\.com\/associations\/ong-renaitre-de-nouveau\/(formulaires|collectes)/.test(lien.href)) {
        conversion("don");
      }
    },
    true,
  );
}
