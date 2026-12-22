// Adresse de la carte d'une zone d'intervention.
// Dans l'admin, le champ « carte » peut contenir un lien Google Maps,
// ou simplement un lieu (adresse, ville, pays). Vide = tout le pays.
export function carteUrl(z: { map_url?: string | null; country: string }): string {
  const v = (z.map_url || "").trim();
  if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(v)) return v;
  const lieu = v && !/^https?:/i.test(v) ? v : z.country;
  return `https://www.google.com/maps?q=${encodeURIComponent(lieu)}&output=embed`;
}

export const adresseAffichee = (adresse?: string | null) =>
  adresse && adresse.trim() ? adresse : "Adresse à venir";
