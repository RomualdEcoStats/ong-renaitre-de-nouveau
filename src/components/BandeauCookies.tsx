import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EVENEMENT_GERER, demarrerSuivi, enregistrerChoix, lireChoix, type ChoixCookies } from "@/lib/suivi";

/** Bandeau de consentement : aucun cookie de mesure n'est déposé sans « Accepter ». */
const BandeauCookies = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    demarrerSuivi();
    if (lireChoix() === null) setVisible(true);
    const ouvrir = () => setVisible(true);
    window.addEventListener(EVENEMENT_GERER, ouvrir);
    return () => window.removeEventListener(EVENEMENT_GERER, ouvrir);
  }, []);

  if (!visible) return null;

  const choisir = (c: ChoixCookies) => {
    enregistrerChoix(c);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Votre choix sur les cookies"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-[60] bg-white text-foreground rounded-2xl shadow-2xl border border-border p-5"
    >
      <p className="font-bold mb-2">Vos choix sur les cookies</p>
      <p className="text-sm text-muted-foreground mb-4">
        Avec votre accord, nous utilisons un cookie de Google Ads pour savoir si nos annonces
        amènent des dons ou des messages. Rien n'est déposé si vous refusez.{" "}
        <Link to="/confidentialite#cookies" className="underline text-cobalt">
          En savoir plus
        </Link>
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => choisir("non")}
          className="rounded-full border-2 border-cobalt text-cobalt font-semibold py-2 hover:bg-cobalt/5"
        >
          Refuser
        </button>
        <button
          type="button"
          onClick={() => choisir("oui")}
          className="rounded-full border-2 border-cobalt bg-cobalt text-white font-semibold py-2 hover:bg-cobalt-dark"
        >
          Accepter
        </button>
      </div>
    </div>
  );
};

export default BandeauCookies;
