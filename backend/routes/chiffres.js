const express = require("express");
const { pool } = require("../config/db");
const { auth } = require("../middleware/auth");

const router = express.Router();

// "1 238" -> "1 200+" (arrondi à la centaine inférieure, espace insécable fine)
const arrondi = (n) => {
  if (n < 100) return String(n);
  const c = Math.floor(n / 100) * 100;
  return c.toLocaleString("fr-FR").replace(/\s/g, "\u202f") + "+";
};

// GET /api/chiffres — liste publique, valeurs automatiques calculées
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM chiffres_accueil ORDER BY ordre ASC, id ASC");
    let pays = null, aides = null;
    if (rows.some((r) => r.valeur === "auto:pays")) {
      const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM zones");
      pays = String(n);
    }
    if (rows.some((r) => r.valeur === "auto:aides")) {
      const [[{ t }]] = await pool.query("SELECT COALESCE(SUM(COALESCE(enfants,0) + COALESCE(veuves,0)),0) AS t FROM bilan_annees");
      aides = arrondi(Number(t));
    }
    res.json(
      rows.map((r) => ({
        ...r,
        affiche: r.valeur === "auto:pays" ? pays : r.valeur === "auto:aides" ? aides : r.valeur,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur." });
  }
});

router.post("/", auth, async (req, res) => {
  const { valeur, libelle, lien, ordre } = req.body;
  try {
    const [r] = await pool.query("INSERT INTO chiffres_accueil (valeur, libelle, lien, ordre) VALUES (?,?,?,?)", [
      valeur, libelle, lien || null, Number(ordre) || 0,
    ]);
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur." });
  }
});

router.put("/:id", auth, async (req, res) => {
  const { valeur, libelle, lien, ordre } = req.body;
  try {
    await pool.query("UPDATE chiffres_accueil SET valeur=?, libelle=?, lien=?, ordre=? WHERE id=?", [
      valeur, libelle, lien || null, Number(ordre) || 0, req.params.id,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur." });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    await pool.query("DELETE FROM chiffres_accueil WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur." });
  }
});

module.exports = router;
