import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getToken, setToken, imgUrl, newsApi, videosApi, projectsApi, teamApi, zonesApi, bilanAnneesApi, bilanLignesApi, bilanBlocsApi, chiffresApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Tab = "chiffres" | "news" | "videos" | "projects" | "team" | "zones" | "bilan_annees" | "bilan_lignes" | "bilan_blocs";

// Emplacements des textes et photos sur la page /bilan
const SECTIONS_BILAN: Record<string, string> = {
  essentiel: "1. L'essentiel",
  methode: "1. Comment nous comptons nos bénéficiaires (une ligne = un point)",
  note_enfants: "2. Note sous le graphique des enfants",
  note_toli: "2. Note sous le graphique de Toli",
  lecture: "2. Comment lire ces chiffres (une ligne = un point)",
  actions: "3. Nos actions au Bénin (une ligne = un point)",
  photo_benin: "3. Photo – actions au Bénin (texte = légende)",
  note_france: "4. Note sous le tableau France",
  photo_france: "4. Photo – mobilisation en France (texte = légende)",
  note_comptes: "5. Note sous le graphique des comptes",
  note_repartition: "5. Note sous la répartition des dépenses",
  perspectives: "6. Perspectives (une ligne = un point)",
  sources: "Sources (bas de page)",
};

const CHAMPS_ANNEE: { cle: string; libelle: string; texte?: boolean }[] = [
  { cle: "annee", libelle: "Année" },
  { cle: "enfants", libelle: "Enfants soutenus au Bénin" },
  { cle: "veuves", libelle: "Veuves soutenues" },
  { cle: "enfants_toli", libelle: "Enfants suivis à Toli" },
  { cle: "toli_action", libelle: "Action à Toli (ex. : suivi scolaire)", texte: true },
  { cle: "recettes", libelle: "Recettes (€)" },
  { cle: "depenses", libelle: "Dépenses (€)" },
  { cle: "dep_benin", libelle: "Dont actions au Bénin (€)" },
  { cle: "dep_achats", libelle: "Dont achats (€)" },
  { cle: "dep_autres", libelle: "Dont autres frais (€)" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("news");
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) navigate("/admin");
  }, [navigate]);

  const apiFor = { news: newsApi, videos: videosApi, projects: projectsApi, team: teamApi, zones: zonesApi, bilan_annees: bilanAnneesApi, bilan_lignes: bilanLignesApi, bilan_blocs: bilanBlocsApi, chiffres: chiffresApi }[tab];

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFor.list();
      setItems(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    setEditing(null);
  }, [tab]);

  const handleLogout = () => {
    setToken(null);
    navigate("/admin");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Supprimer cet élément ?")) return;
    await apiFor.remove(id);
    load();
  };

  const openNew = () => {
    const defaults: Record<Tab, any> = {
      news: { title: "", content: "", published: true },
      videos: { title: "", youtube_url: "", description: "" },
      projects: { project_name: "", title: "", content: "" },
      team: { name: "", role: "", team_group: "", bio: "", order_index: 0 },
      zones: { country: "", prepositional_phrase: "", city: "", address: "", description: "", map_url: "", order_index: 0 },
      chiffres: { valeur: "", libelle: "", lien: "", ordre: 0 },
      bilan_annees: { annee: new Date().getFullYear() },
      bilan_lignes: { type: "benin", periode: String(new Date().getFullYear()), action: "", lieu: "", personnes: "", ordre: 0 },
      bilan_blocs: { section: "actions", contenu: "", ordre: 0 },
    };
    setEditing({ ...defaults[tab], id: null });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isFormData = tab === "news" || tab === "projects" || tab === "team" || tab === "bilan_blocs";
    let payload: any;

    if (isFormData) {
      const fd = new FormData();
      Object.entries(editing).forEach(([k, v]) => {
        if (k === "id" || k === "image" || k === "photo") return;
        if (v !== null && v !== undefined) fd.append(k, String(v));
      });
      const fileInput = document.getElementById("file-upload") as HTMLInputElement;
      if (fileInput?.files && fileInput.files.length > 0) {
        if (tab === "news") {
          Array.from(fileInput.files).forEach((file) => fd.append("images", file));
        } else {
          fd.append(tab === "team" ? "photo" : "image", fileInput.files[0]);
        }
      }
      payload = fd;
    } else {
      payload = editing;
    }

    try {
      if (editing.id) {
        await apiFor.update(editing.id, payload);
      } else {
        await apiFor.create(payload);
      }
    } catch (err: any) {
      window.alert(err?.message || "L'enregistrement a échoué.");
      return;
    }
    setEditing(null);
    load();
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "news", label: "Actualités" },
    { key: "chiffres", label: "Chiffres de l'accueil" },
    { key: "videos", label: "Vidéos" },
    { key: "projects", label: "Avancées de projets" },
    { key: "team", label: "Équipe" },
    { key: "zones", label: "Zones d'intervention" },
    { key: "bilan_annees", label: "Bilan – chiffres par année" },
    { key: "bilan_lignes", label: "Bilan – tableaux" },
    { key: "bilan_blocs", label: "Bilan – textes et photos" },
  ];

  const libelle = (item: any) => {
    if (tab === "chiffres") return `${item.affiche ?? item.valeur} – ${item.libelle}`;
    if (tab === "bilan_annees") return `Année ${item.annee}`;
    if (tab === "bilan_lignes") return `${item.periode || ""} – ${item.action}`;
    if (tab === "bilan_blocs") return SECTIONS_BILAN[item.section] || item.section;
    return item.title || item.name || item.country;
  };
  const detail = (item: any) => {
    if (tab === "bilan_annees")
      return [
        item.enfants != null && `${item.enfants} enfants`,
        item.veuves != null && `${item.veuves} veuves`,
        item.recettes != null && `recettes ${Math.round(Number(item.recettes))} €`,
        item.depenses != null && `dépenses ${Math.round(Number(item.depenses))} €`,
      ].filter(Boolean).join(" · ") || "Aucun chiffre saisi";
    if (tab === "chiffres") return `${item.valeur.startsWith("auto:") ? "calculé automatiquement · " : ""}clic → ${item.lien || "aucun lien"}`;
    if (tab === "bilan_lignes") return `${item.type === "france" ? "France" : "Bénin"} · ${item.personnes || ""}`;
    if (tab === "bilan_blocs") return item.contenu;
    return item.project_name || item.role || item.youtube_url || item.address || "";
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="bg-background border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Administration — Renaître de Nouveau</h1>
        <Button variant="outline" onClick={handleLogout}>Déconnexion</Button>
      </header>

      <div className="max-w-5xl mx-auto p-6">
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                tab === t.key ? "bg-primary text-primary-foreground" : "bg-background border"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "chiffres" && (
          <div className="mb-4 rounded-md border bg-background p-3 text-sm text-muted-foreground space-y-1">
            <p>Ces chiffres s'affichent en haut de la page d'accueil, dans l'ordre choisi. Un clic sur un chiffre mène au lien indiqué.</p>
            <p>Valeurs calculées toutes seules : <b>auto:pays</b> (nombre de zones d'intervention) et <b>auto:aides</b> (total des aides directes saisies dans « Bilan – chiffres par année »).</p>
            <p>Liens utiles : /bilan#comment-nous-comptons, /bilan#enfants, /bilan#actions, /bilan#france, /bilan#comptes, /#zones, /actions, /volunteer, /donate.</p>
          </div>
        )}

        {tab.startsWith("bilan") && (
          <p className="mb-4 rounded-md border bg-background p-3 text-sm text-muted-foreground">
            Ces informations forment la page publique <a href="/bilan" target="_blank" rel="noopener" className="underline">Nos actions et nos comptes</a>. Laissez vide un chiffre inconnu : il ne sera pas affiché. La page se met à jour quelques secondes après l'enregistrement.
          </p>
        )}

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">{tabs.find((t) => t.key === tab)?.label}</h2>
          <Button onClick={openNew}>+ Ajouter</Button>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="bg-background border rounded-lg p-4 mb-6 space-y-3">
            {tab === "news" && (
              <>
                <Input placeholder="Titre" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
                <Textarea placeholder="Contenu" value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} required rows={5} />
              </>
            )}
            {tab === "videos" && (
              <>
                <Input placeholder="Titre" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
                <Input placeholder="Lien YouTube" value={editing.youtube_url} onChange={(e) => setEditing({ ...editing, youtube_url: e.target.value })} required />
                <Textarea placeholder="Description (optionnel)" value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={3} />
              </>
            )}
            {tab === "projects" && (
              <>
                <Input placeholder="Nom du projet (ex: ARF Bénin)" value={editing.project_name} onChange={(e) => setEditing({ ...editing, project_name: e.target.value })} required />
                <Input placeholder="Titre de l'avancée" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
                <Textarea placeholder="Détails" value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} required rows={5} />
              </>
            )}
            {tab === "team" && (
              <>
                <Input placeholder="Nom" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
                <Input placeholder="Rôle" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} required />
                <Input placeholder="Groupe / pays (ex: France, Bénin, Stagiaires)" value={editing.team_group || ""} onChange={(e) => setEditing({ ...editing, team_group: e.target.value })} />
                <Textarea placeholder="Bio (optionnel)" value={editing.bio || ""} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} rows={3} />
                <label className="text-sm block">
                  Ordre d'affichage dans son groupe (1 = en premier)
                  <Input type="number" min={0} value={editing.order_index ?? 0} onChange={(e) => setEditing({ ...editing, order_index: Number(e.target.value) })} />
                </label>
              </>
            )}
            {tab === "chiffres" && (
              <>
                <Input placeholder="Valeur affichée (ex. 50+), ou auto:pays / auto:aides" value={editing.valeur} onChange={(e) => setEditing({ ...editing, valeur: e.target.value })} required />
                <Input placeholder="Texte sous le chiffre (ex. Bénévoles actifs)" value={editing.libelle} onChange={(e) => setEditing({ ...editing, libelle: e.target.value })} required />
                <Input placeholder="Lien au clic (ex. /bilan#enfants), facultatif" value={editing.lien || ""} onChange={(e) => setEditing({ ...editing, lien: e.target.value })} />
                <label className="text-sm block">
                  Ordre d'affichage (1 = en premier)
                  <Input type="number" min={0} value={editing.ordre ?? 0} onChange={(e) => setEditing({ ...editing, ordre: Number(e.target.value) })} />
                </label>
              </>
            )}
            {tab === "zones" && (
              <>
                <Input placeholder="Pays (ex: Togo)" value={editing.country} onChange={(e) => setEditing({ ...editing, country: e.target.value })} required />
                <Input placeholder="Formulation (ex: au Togo, en France)" value={editing.prepositional_phrase} onChange={(e) => setEditing({ ...editing, prepositional_phrase: e.target.value })} required />
                <Input placeholder="Ville / zone (optionnel, ex: Strasbourg)" value={editing.city || ""} onChange={(e) => setEditing({ ...editing, city: e.target.value })} />
                <Input placeholder="Adresse à afficher (laisser vide s'il n'y a pas encore d'adresse)" value={editing.address || ""} onChange={(e) => setEditing({ ...editing, address: e.target.value })} />
                <Textarea placeholder="Description courte (optionnel)" value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} />
                <Input placeholder="Lieu sur la carte : adresse, ville ou pays (vide = tout le pays). Un lien Google Maps marche aussi." value={editing.map_url || ""} onChange={(e) => setEditing({ ...editing, map_url: e.target.value })} />
                <Input type="number" placeholder="Ordre d'affichage (0, 1, 2...)" value={editing.order_index ?? 0} onChange={(e) => setEditing({ ...editing, order_index: Number(e.target.value) })} />
              </>
            )}
            {tab === "bilan_annees" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {CHAMPS_ANNEE.map((c) => (
                  <label key={c.cle} className="text-sm font-medium">
                    {c.libelle}
                    <Input
                      type={c.texte ? "text" : "number"}
                      step={c.texte ? undefined : "any"}
                      value={editing[c.cle] ?? ""}
                      required={c.cle === "annee"}
                      onChange={(e) => setEditing({ ...editing, [c.cle]: e.target.value })}
                      className="mt-1 font-normal"
                    />
                  </label>
                ))}
              </div>
            )}
            {tab === "bilan_lignes" && (
              <>
                <label className="text-sm font-medium block">
                  Tableau
                  <select
                    value={editing.type}
                    onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                    className="mt-1 block w-full rounded-md border bg-background px-3 py-2 font-normal"
                  >
                    <option value="benin">Nos actions au Bénin</option>
                    <option value="france">Notre mobilisation en France</option>
                  </select>
                </label>
                <Input placeholder="Année ou date (ex. : 2026, Septembre 2026)" value={editing.periode || ""} onChange={(e) => setEditing({ ...editing, periode: e.target.value })} required />
                <Input placeholder={editing.type === "france" ? "Événement" : "Action"} value={editing.action || ""} onChange={(e) => setEditing({ ...editing, action: e.target.value })} required />
                {editing.type !== "france" && (
                  <Input placeholder="Lieu" value={editing.lieu || ""} onChange={(e) => setEditing({ ...editing, lieu: e.target.value })} />
                )}
                <Input placeholder={editing.type === "france" ? "Public rencontré (ex. : 500 personnes)" : "Personnes aidées (ex. : 103 enfants)"} value={editing.personnes || ""} onChange={(e) => setEditing({ ...editing, personnes: e.target.value })} />
                <Input type="number" placeholder="Ordre d'affichage (0 = en haut)" value={editing.ordre ?? 0} onChange={(e) => setEditing({ ...editing, ordre: Number(e.target.value) })} />
              </>
            )}
            {tab === "bilan_blocs" && (
              <>
                <label className="text-sm font-medium block">
                  Emplacement sur la page
                  <select
                    value={editing.section}
                    onChange={(e) => setEditing({ ...editing, section: e.target.value })}
                    className="mt-1 block w-full rounded-md border bg-background px-3 py-2 font-normal"
                  >
                    {Object.entries(SECTIONS_BILAN).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </label>
                <Textarea placeholder={editing.section?.startsWith("photo") ? "Légende de la photo" : "Texte"} value={editing.contenu || ""} onChange={(e) => setEditing({ ...editing, contenu: e.target.value })} required rows={5} />
                <Input type="number" placeholder="Ordre d'affichage (0 = en premier)" value={editing.ordre ?? 0} onChange={(e) => setEditing({ ...editing, ordre: Number(e.target.value) })} />
              </>
            )}
            {(tab === "news" || tab === "projects" || tab === "team" || (tab === "bilan_blocs" && editing.section?.startsWith("photo"))) && (
              <div>
                <label className="text-sm font-medium block mb-1">Image</label>
                <input id="file-upload" type="file" accept="image/*" multiple={tab === "news"} />
              </div>
            )}
            <div className="flex gap-2">
              <Button type="submit">Enregistrer</Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="text-muted-foreground">Chargement...</p>
        ) : items.length === 0 ? (
          <p className="text-muted-foreground">Aucun élément pour le moment.</p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="bg-background border rounded-lg p-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {(item.image || item.photo) && (
                    <img src={imgUrl(item.image || item.photo)} alt="" className="w-12 h-12 object-cover rounded" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium truncate">{libelle(item)}</p>
                    <p className="text-sm text-muted-foreground truncate">{detail(item)}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button size="sm" variant="outline" onClick={() => setEditing(item)}>Modifier</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}>Supprimer</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
