// Titre et description de chaque page (onglet du navigateur, Google, partage).
export const SITE = "ONG Renaître de Nouveau";
export const SITE_URL = "https://renaitredenouveau.org";

export const PAGES: Record<string, { title: string; description: string }> = {
  "/": {
    title: "ONG Renaître de Nouveau – Solidarité avec les orphelins, les veuves et les jeunes",
    description:
      "Association de solidarité créée en 2019 à Strasbourg : nous accompagnons vers l'autonomie les orphelins, les veuves et les jeunes en difficulté, en France et au Bénin.",
  },
  "/about": {
    title: "Qui sommes-nous ? – ONG Renaître de Nouveau",
    description:
      "Notre mission, nos valeurs, notre charte et nos zones d'intervention en France et au Bénin.",
  },
  "/actions": {
    title: "Nos actions et projets – ONG Renaître de Nouveau",
    description:
      "Éducation, formation, santé, sécurité alimentaire, aide aux sans-abris : découvrez nos actions et l'avancée de nos projets au Bénin et en France.",
  },
  "/team": {
    title: "Notre équipe – ONG Renaître de Nouveau",
    description: "Les bénévoles et responsables qui font vivre l'association en France et au Bénin.",
  },
  "/news": {
    title: "Actualités – ONG Renaître de Nouveau",
    description: "Les dernières nouvelles de l'association : projets, événements et moments forts.",
  },
  "/bilan": {
    title: "Nos actions et nos comptes – Bilan – ONG Renaître de Nouveau",
    description:
      "Le bilan chiffré de l'association : personnes soutenues chaque année, actions au Bénin, mobilisation en France et comptes approuvés.",
  },
  "/contact": {
    title: "Contact – ONG Renaître de Nouveau",
    description: "Écrivez-nous, appelez-nous ou venez nous rencontrer à Illkirch-Graffenstaden.",
  },
  "/volunteer": {
    title: "Devenir bénévole – ONG Renaître de Nouveau",
    description: "Rejoignez nos bénévoles en France et au Bénin et donnez de votre temps pour une cause utile.",
  },
  "/donate": {
    title: "Faire un don – ONG Renaître de Nouveau",
    description:
      "Soutenez les orphelins, les veuves et les jeunes que nous accompagnons. Paiement 100 % sécurisé par HelloAsso.",
  },
  "/soutenir-arf": {
    title: "Soutenir le projet ARF au Bénin – Cagnotte – ONG Renaître de Nouveau",
    description:
      "Aidez 50 veuves, 50 orphelins et 30 jeunes de Parakou et Kandi (Bénin) à bâtir une autonomie durable : activité, école, formation. Cagnotte sécurisée HelloAsso.",
  },
  "/mentions-legales": {
    title: "Mentions légales – ONG Renaître de Nouveau",
    description: "Informations légales sur l'association et l'éditeur du site.",
  },
  "/confidentialite": {
    title: "Politique de confidentialité – ONG Renaître de Nouveau",
    description: "Comment nous protégeons vos données personnelles.",
  },
};

export const PRERENDER_ROUTES = Object.keys(PAGES);

export function metaFor(pathname: string) {
  return PAGES[pathname.replace(/\/+$/, "") || "/"] || { title: SITE, description: PAGES["/"].description };
}
