// Création des tables du bilan public et premier remplissage
// (chiffres du bilan 2020-2025 établi en décembre 2026 d'après les rapports de l'association).
const TABLES = [
  `CREATE TABLE IF NOT EXISTS bilan_annees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    annee INT NOT NULL UNIQUE,
    enfants INT NULL, veuves INT NULL, enfants_toli INT NULL, toli_action VARCHAR(120) NULL,
    recettes DECIMAL(12,2) NULL, depenses DECIMAL(12,2) NULL,
    dep_benin DECIMAL(12,2) NULL, dep_achats DECIMAL(12,2) NULL, dep_autres DECIMAL(12,2) NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS bilan_lignes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(20) NOT NULL DEFAULT 'benin',
    periode VARCHAR(60) NULL, action VARCHAR(200) NOT NULL, lieu VARCHAR(255) NULL, personnes VARCHAR(255) NULL,
    ordre INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS bilan_blocs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section VARCHAR(40) NOT NULL,
    titre VARCHAR(200) NULL, contenu TEXT NOT NULL, image VARCHAR(255) NULL,
    ordre INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

const ANNEES = [
  // annee, enfants, veuves, enfants_toli, toli_action, recettes, depenses, dep_benin, dep_achats, dep_autres
  [2020, 205, null, null, null, null, null, null, null, null],
  [2021, 295, null, 43, "kits alimentaires", null, null, null, null, null],
  [2022, 181, null, null, null, null, null, null, null, null],
  [2023, 166, null, 46, "fournitures scolaires", 13864.1, 14125.68, 11547.67, 1069.16, 1508.85],
  [2024, 161, null, 70, "kits de rentrée", 4870.47, 3038.71, 725.28, 1107.58, 1205.85],
  [2025, 167, 63, 103, "suivi scolaire", 3637.86, 3470.31, 700, 2303, 467.31],
];

const LIGNES = [
  // type, periode, action, lieu, personnes
  ["benin", "2025", "Suivi scolaire", "Toli", "103 enfants"],
  ["benin", "2025", "Reprise d'une activité économique", "Toli", "63 veuves"],
  ["benin", "2024", "Kits scolaires de rentrée", "Toli, Lawissahoué, Aguêhon", "136 enfants"],
  ["benin", "2024", "Kits alimentaires", "Cotiakou, N'Dahonta", "25 orphelins, 8 enfants handicapés, 16 familles"],
  ["benin", "2024", "Remise de matériel médical", "N'Dahonta", "Structures de santé et sociales"],
  ["benin", "2023", "Ateliers, sport et goûter", "Houalacomey", "Environ 120 enfants"],
  ["benin", "2023", "Fournitures scolaires", "Toli", "46 enfants"],
  ["benin", "2022", "Aide de fin d'année", "Houalacomey, Cotiakou, Magou, Parakou", "181 orphelins, 7 personnes handicapées, 9 familles"],
  ["benin", "2022", "Tenues scolaires", "N'Dahonta, Cotiakou", "35 enfants"],
  ["benin", "2021", "Aide de fin d'année", "Houalacomey, Pobè, Toli, Comè, Magou, Cotiakou, Parakou", "295 orphelins, 7 personnes handicapées, 38 familles"],
  ["benin", "2020", "Aide de fin d'année", "Houalacomey, Comè, Toli, Parakou", "205 orphelins"],
  ["france", "2025", "EPIS, Strasbourg", null, "500 personnes"],
  ["france", "Septembre 2025", "Village des Associations, Strasbourg", null, "150 personnes"],
  ["france", "Décembre 2025", "Village du Partage, place Kléber", null, "1 000 personnes"],
];

const BLOCS = [
  // section, titre, contenu, image
  ["essentiel", null, "Depuis 2020, notre association soutient chaque année plus de 160 enfants au Bénin, ainsi que des veuves et leurs familles. De 2023 à 2025, 63 % de nos dépenses sont allées directement à ces actions. Nous n'avons reçu aucune subvention publique pendant ces trois années : nos ressources viennent des dons et de nos ventes solidaires.", null],
  ["note_enfants", null, "Nombre d'enfants, compté séparément pour chaque année. En 2021, l'aide de fin d'année a touché sept localités.", null],
  ["note_toli", null, "Toli, dans le Mono, est le village où nous agissons le plus régulièrement. Nombre non relevé en 2022.", null],
  ["lecture", null, "D'une année à l'autre : nous n'additionnons pas, car un même enfant peut être aidé plusieurs années de suite.\nDans une même année : nous additionnons des villages différents. En 2024 : 136 enfants pour l'école et 25 orphelins pour l'alimentation, soit 161.\nEn 2025 : 63 veuves et 167 enfants, soit 230 personnes. Les 103 enfants suivis à Toli font partie des 167.\nFamilles : elles sont comptées à part, car leur taille varie.", null],
  ["actions", null, "École : 136 enfants ont reçu un kit pour la rentrée 2024. À Aguêhon, un élève de CM1 qui voulait arrêter l'école a repris les cours.\nAlimentation : des kits de riz, pâtes, tomate et sardines ont été remis en fin d'année de 2020 à 2022, puis en 2024.\nSanté : un conteneur est parti de Saint-Dié-des-Vosges le 18 novembre 2023. Lits médicalisés, fauteuils roulants, déambulateurs et béquilles ont été remis à N'Dahonta en décembre 2024.\nAutonomie des veuves : la coopérative de Toli, créée en 2021, transforme le manioc en gari et cultive des légumes. En 2025, 63 veuves ont relancé une activité.", null],
  ["note_france", null, "Ce public n'est pas compté parmi les personnes soutenues. Nos ventes solidaires (vêtements en wax, beurre de karité, bissap, beignets) ont rapporté 9 178 € de 2023 à 2025, soit 41 % de nos recettes.", null],
  ["note_comptes", null, "Comptes approuvés en Assemblée générale les 29/12/2023, 22/02/2025 et 26/01/2026. Fonds fin 2025 : 2 068 €.", null],
  ["note_repartition", null, "Bénin : conteneur, voyage humanitaire de 2023, kits, frais médicaux. Achats : surtout les marchandises des stands. Autres frais : surtout remboursement du festival annulé en 2023, assurance, banque, transport. Pourcentages arrondis.", null],
  ["perspectives", null, "Autonomie et Résilience Familiale : lancé en août 2026 dans le Borgou et l'Alibori, ce projet de 18 mois vise 50 veuves, 50 enfants et 30 jeunes. Il est cofinancé par la Région Grand Est.", null],
  ["sources", null, "Sources : rapports d'activité 2020 à 2025 et rapports financiers 2023 à 2025.", null],
  ["photo_benin", null, "Préparation du gari, coopérative de Toli, 2021", "/uploads/bilan-gari-toli-2021.jpg"],
  ["photo_benin", null, "Kits alimentaires, N'Dahonta, fin 2024", "/uploads/bilan-kits-ndahonta-2024.jpg"],
  ["photo_benin", null, "Chargement du conteneur, novembre 2023", "/uploads/bilan-conteneur-2023.jpg"],
  ["photo_benin", null, "Remise du matériel médical, N'Dahonta, décembre 2024", "/uploads/bilan-materiel-medical-2024.jpg"],
  ["photo_france", null, "Village du Partage, place Kléber, décembre 2023", "/uploads/bilan-village-partage-2023.jpg"],
  ["photo_france", null, "Village des Associations, septembre 2024", "/uploads/bilan-village-associations-2024.jpg"],
];

async function initBilan(pool) {
  for (const sql of TABLES) await pool.query(sql);
  const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM bilan_annees");
  if (n > 0) return;
  for (const a of ANNEES) {
    await pool.query(
      "INSERT INTO bilan_annees (annee, enfants, veuves, enfants_toli, toli_action, recettes, depenses, dep_benin, dep_achats, dep_autres) VALUES (?,?,?,?,?,?,?,?,?,?)",
      a
    );
  }
  for (const [i, l] of LIGNES.entries()) {
    await pool.query("INSERT INTO bilan_lignes (type, periode, action, lieu, personnes, ordre) VALUES (?,?,?,?,?,?)", [...l, i]);
  }
  for (const [i, b] of BLOCS.entries()) {
    await pool.query("INSERT INTO bilan_blocs (section, titre, contenu, image, ordre) VALUES (?,?,?,?,?)", [...b, i]);
  }
  console.log("📊 Bilan public initialisé.");
}

module.exports = { initBilan };
