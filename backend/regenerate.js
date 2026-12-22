// Après chaque modification faite dans la page admin, on refait les pages
// préparées du site (texte lisible par Google sans JavaScript).
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const SCRIPT = process.env.PRERENDER_SCRIPT || path.resolve(__dirname, "../../../site-pages/prerender.mjs");
let timer = null;

function scheduleRegeneration() {
  if (!fs.existsSync(SCRIPT)) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      const child = spawn(process.execPath, [SCRIPT], {
        detached: true,
        stdio: "ignore",
        env: { ...process.env, TZ: "Europe/Paris" },
      });
      child.unref();
    } catch (err) {
      console.error("Régénération des pages impossible :", err.message);
    }
  }, 4000);
}

// À brancher avant les routes : toute écriture réussie hors connexion relance la préparation.
function regenerateAfterChanges(req, res, next) {
  if (req.method !== "GET" && req.method !== "OPTIONS" && !req.path.startsWith("/api/auth")) {
    res.on("finish", () => {
      if (res.statusCode < 400) scheduleRegeneration();
    });
  }
  next();
}

module.exports = { regenerateAfterChanges, scheduleRegeneration };
