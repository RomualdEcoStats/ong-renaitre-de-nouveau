// Chiffres affichés sur la page d'accueil, modifiables depuis l'admin.
// Valeurs spéciales : "auto:pays" (nombre de zones d'intervention),
// "auto:aides" (total des aides directes du bilan : enfants + veuves, toutes années).
async function initChiffres(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS chiffres_accueil (
      id INT AUTO_INCREMENT PRIMARY KEY,
      valeur VARCHAR(60) NOT NULL,
      libelle VARCHAR(120) NOT NULL,
      lien VARCHAR(255) NULL,
      ordre INT DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM chiffres_accueil");
  if (n === 0) {
    const lignes = [
      ["5 000+", "Bénéficiaires directs et indirects", "/bilan#comment-nous-comptons", 1],
      ["auto:aides", "Aides directes depuis 2020", "/bilan#enfants", 2],
      ["auto:pays", "Pays d'action", "/#zones", 3],
      ["6", "Axes d'intervention", "/actions", 4],
      ["50+", "Bénévoles actifs", "/volunteer", 5],
    ];
    for (const l of lignes) {
      await pool.query("INSERT INTO chiffres_accueil (valeur, libelle, lien, ordre) VALUES (?,?,?,?)", l);
    }
  }

  // Note « Comment nous comptons » du bilan (ajoutée une seule fois).
  const [[{ m }]] = await pool.query("SELECT COUNT(*) AS m FROM bilan_blocs WHERE section='methode'");
  if (m === 0) {
    await pool.query("INSERT INTO bilan_blocs (section, titre, contenu, image, ordre) VALUES (?,?,?,?,?)", [
      "methode",
      null,
      "Bénéficiaires directs : les enfants et les veuves que nous aidons nous-mêmes. De 2020 à 2025, nous avons apporté 1 238 aides directes ; un enfant aidé trois années de suite compte trois fois.\nBénéficiaires indirects : les proches qui vivent avec eux, et les patients des structures de santé qui ont reçu notre matériel médical.\nEn comptant en moyenne quatre proches par aide directe, nous estimons à plus de 5 000 le nombre de bénéficiaires directs et indirects. C'est une estimation, pas un comptage.",
      null,
      0,
    ]);
  }
}

module.exports = { initChiffres };
