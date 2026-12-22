// Prépare chaque page du site avec son texte déjà écrit dans le HTML,
// pour que Google (et tout lecteur sans JavaScript) voie le contenu.
// Lancé automatiquement après chaque publication dans la page admin,
// et chaque nuit par une tâche planifiée.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SITE = process.env.SITE_DIR || path.join(process.env.HOME || "", "public_html");
const API = process.env.API_URL || "https://api.renaitredenouveau.org";
const VERROU = path.join(ICI, "prerender.lock");
const JOURNAL = path.join(ICI, "prerender.log");

const journal = (m) => fs.appendFile(JOURNAL, `${new Date().toISOString()} ${m}\n`).catch(() => {});
const esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const json = (d) => JSON.stringify(d).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

async function verrouiller() {
  try {
    const st = await fs.stat(VERROU);
    if (Date.now() - st.mtimeMs < 5 * 60 * 1000) return false; // une préparation est déjà en cours
    await fs.rm(VERROU, { force: true });
  } catch {}
  await fs.writeFile(VERROU, String(process.pid), { flag: "wx" });
  return true;
}

async function lire(chemin) {
  const r = await fetch(`${API}${chemin}?t=${Date.now()}`, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${chemin} : ${r.status}`);
  return r.json();
}

async function ecrire(fichier, contenu) {
  const tmp = `${fichier}.tmp-${process.pid}`;
  await fs.writeFile(tmp, contenu);
  await fs.rename(tmp, fichier);
}

async function principal() {
  if (!(await verrouiller())) return journal("déjà en cours, rien à faire");
  try {
    const donnees = process.env.FIXTURE
      ? JSON.parse(await fs.readFile(process.env.FIXTURE, "utf8"))
      : Object.fromEntries(
          await Promise.all(
            [["news", "/api/news"], ["team", "/api/team"], ["projects", "/api/projects"], ["videos", "/api/videos"], ["zones", "/api/zones"], ["bilan", "/api/bilan"], ["chiffres", "/api/chiffres"]].map(
              async ([cle, chemin]) => [cle, await lire(chemin)]
            )
          )
        );
    globalThis.__RN_SSR_DATA__ = donnees;
    const { render, PRERENDER_ROUTES, metaFor, SITE_URL } = await import(pathToFileURL(path.join(ICI, "entry-server.js")).href);
    const modele = await fs.readFile(path.join(SITE, "shell.html"), "utf8");
    const RACINE = /<div id="root"><!--app-->[\s\S]*?<!--\/app--><\/div>/;
    if (!RACINE.test(modele)) throw new Error("shell.html inattendu");

    const pages = [];
    for (const route of PRERENDER_ROUTES) {
      const html = render(route);
      if (html.length < 2000) throw new Error(`page ${route} presque vide`);
      const { title, description } = metaFor(route);
      const url = SITE_URL + (route === "/" ? "/" : route);
      const page = modele
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
        .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
        .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${esc(title)}$2`)
        .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
        .replace("</head>", `  <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n  </head>`)
        .replace(RACINE, () => `<div id="root" data-prerendered="1">${html}</div>\n    <script>window.__RN_DATA__=${json(donnees)}</script>`);
      pages.push([route, path.join(SITE, route === "/" ? "index.html" : `${route.slice(1)}.html`), page, url]);
    }
    for (const [, fichier, page] of pages) await ecrire(fichier, page);

    const jour = new Date().toISOString().slice(0, 10);
    const plan = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
      .map(([, , , url]) => `  <url><loc>${url}</loc><lastmod>${jour}</lastmod></url>`)
      .join("\n")}\n</urlset>\n`;
    await ecrire(path.join(SITE, "sitemap.xml"), plan);
    await journal(`OK ${pages.length} pages`);
  } catch (err) {
    await journal(`ÉCHEC ${err.message} — les pages précédentes sont conservées`);
    process.exitCode = 1;
  } finally {
    await fs.rm(VERROU, { force: true });
  }
}

principal();
