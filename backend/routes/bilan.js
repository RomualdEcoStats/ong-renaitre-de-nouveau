// Bilan public (page /bilan) : chiffres par année, lignes de tableaux, textes et photos.
// Tout se modifie depuis la page admin, onglets « Bilan ».
const express = require("express");
const fs = require("fs");
const path = require("path");
const { pool } = require("../config/db");
const { auth } = require("../middleware/auth");
const { upload, UPLOAD_DIR } = require("../middleware/upload");

const router = express.Router();
const nombre = (v) => (v === "" || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));
const texte = (v) => (v === undefined || v === null || String(v).trim() === "" ? null : String(v).trim());

// GET /api/bilan — tout le bilan en une fois (page publique)
router.get("/", async (req, res) => {
  try {
    const [annees] = await pool.query("SELECT * FROM bilan_annees ORDER BY annee ASC");
    const [lignes] = await pool.query("SELECT * FROM bilan_lignes ORDER BY type ASC, ordre ASC, id ASC");
    const [blocs] = await pool.query("SELECT * FROM bilan_blocs ORDER BY section ASC, ordre ASC, id ASC");
    const [[m]] = await pool.query(
      "SELECT (SELECT MAX(updated_at) FROM bilan_annees) AS a, (SELECT MAX(updated_at) FROM bilan_lignes) AS l, (SELECT MAX(updated_at) FROM bilan_blocs) AS b"
    );
    const dates = [m.a, m.l, m.b].filter(Boolean).map((d) => new Date(d).getTime());
    res.json({ annees, lignes, blocs, mis_a_jour: dates.length ? new Date(Math.max(...dates)).toISOString() : null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur." });
  }
});

// ---- Chiffres par année
const champsAnnee = ["annee", "enfants", "veuves", "enfants_toli", "toli_action", "recettes", "depenses", "dep_benin", "dep_achats", "dep_autres"];
const valeursAnnee = (b) => [
  nombre(b.annee), nombre(b.enfants), nombre(b.veuves), nombre(b.enfants_toli), texte(b.toli_action),
  nombre(b.recettes), nombre(b.depenses), nombre(b.dep_benin), nombre(b.dep_achats), nombre(b.dep_autres),
];
router.get("/annees", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM bilan_annees ORDER BY annee DESC");
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.post("/annees", auth, async (req, res) => {
  if (!nombre(req.body.annee)) return res.status(400).json({ error: "Indiquez l'année." });
  try {
    const [r] = await pool.query(`INSERT INTO bilan_annees (${champsAnnee.join(",")}) VALUES (?,?,?,?,?,?,?,?,?,?)`, valeursAnnee(req.body));
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(err.code === "ER_DUP_ENTRY" ? 400 : 500).json({ error: err.code === "ER_DUP_ENTRY" ? "Cette année existe déjà." : "Erreur serveur." });
  }
});
router.put("/annees/:id", auth, async (req, res) => {
  try {
    await pool.query(`UPDATE bilan_annees SET ${champsAnnee.map((c) => c + "=?").join(",")} WHERE id=?`, [...valeursAnnee(req.body), req.params.id]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.delete("/annees/:id", auth, async (req, res) => {
  try {
    await pool.query("DELETE FROM bilan_annees WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});

// ---- Lignes des tableaux (actions au Bénin, mobilisation en France)
const valeursLigne = (b) => [b.type === "france" ? "france" : "benin", texte(b.periode), texte(b.action) || "", texte(b.lieu), texte(b.personnes), nombre(b.ordre) || 0];
router.get("/lignes", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM bilan_lignes ORDER BY type ASC, ordre ASC, id ASC");
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.post("/lignes", auth, async (req, res) => {
  try {
    const [r] = await pool.query("INSERT INTO bilan_lignes (type, periode, action, lieu, personnes, ordre) VALUES (?,?,?,?,?,?)", valeursLigne(req.body));
    res.status(201).json({ id: r.insertId });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.put("/lignes/:id", auth, async (req, res) => {
  try {
    await pool.query("UPDATE bilan_lignes SET type=?, periode=?, action=?, lieu=?, personnes=?, ordre=? WHERE id=?", [...valeursLigne(req.body), req.params.id]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.delete("/lignes/:id", auth, async (req, res) => {
  try {
    await pool.query("DELETE FROM bilan_lignes WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});

// ---- Textes et photos
const supprimerImage = (img) => img && img.startsWith("/uploads/") && fs.unlink(path.join(UPLOAD_DIR, path.basename(img)), () => {});
router.get("/blocs", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM bilan_blocs ORDER BY section ASC, ordre ASC, id ASC");
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.post("/blocs", auth, upload.single("image"), async (req, res) => {
  const b = req.body;
  try {
    const [r] = await pool.query("INSERT INTO bilan_blocs (section, titre, contenu, image, ordre) VALUES (?,?,?,?,?)", [
      texte(b.section) || "essentiel", texte(b.titre), texte(b.contenu) || "", req.file ? `/uploads/${req.file.filename}` : null, nombre(b.ordre) || 0,
    ]);
    res.status(201).json({ id: r.insertId });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.put("/blocs/:id", auth, upload.single("image"), async (req, res) => {
  const b = req.body;
  try {
    const [ex] = await pool.query("SELECT * FROM bilan_blocs WHERE id=?", [req.params.id]);
    if (ex.length === 0) return res.status(404).json({ error: "Introuvable." });
    let image = ex[0].image;
    if (req.file) { supprimerImage(image); image = `/uploads/${req.file.filename}`; }
    else if (b.deleteImage === "true") { supprimerImage(image); image = null; }
    await pool.query("UPDATE bilan_blocs SET section=?, titre=?, contenu=?, image=?, ordre=? WHERE id=?", [
      texte(b.section) || ex[0].section, texte(b.titre), texte(b.contenu) || "", image, nombre(b.ordre) || 0, req.params.id,
    ]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});
router.delete("/blocs/:id", auth, async (req, res) => {
  try {
    const [ex] = await pool.query("SELECT image FROM bilan_blocs WHERE id=?", [req.params.id]);
    if (ex[0]) supprimerImage(ex[0].image);
    await pool.query("DELETE FROM bilan_blocs WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur serveur." }); }
});

module.exports = router;
