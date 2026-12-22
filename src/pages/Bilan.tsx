import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Heart, Mail } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { bilanApi, imgUrl, type Bilan as BilanData, type BilanAnnee } from "@/lib/api";
import { preloaded } from "@/lib/preload";

// Couleurs des graphiques (les mêmes que celles du bilan imprimé)
const BLEU = "hsl(216 100% 49%)";
const ORANGE = "#E8862A";
const GRIS = "#94A3B8";
const GRIS_CLAIR = "#CBD5E1";

const num = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));
const entier = (v: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(v);
const euros = (v: number) => `${entier(v)} €`;
const lignes = (t?: string) => (t || "").split("\n").map((l) => l.trim()).filter(Boolean);

/** Une ligne « Titre : texte » s'affiche avec le titre en gras. */
const Point = ({ texte }: { texte: string }) => {
  const i = texte.indexOf(" : ");
  if (i > 0 && i < 40) {
    return (
      <>
        <strong className="text-foreground">{texte.slice(0, i)} :</strong> {texte.slice(i + 3)}
      </>
    );
  }
  return <>{texte}</>;
};

const Puces = ({ texte }: { texte?: string }) => (
  <ul className="space-y-3">
    {lignes(texte).map((l) => (
      <li key={l} className="flex gap-3 text-muted-foreground leading-relaxed">
        <span className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-primary" aria-hidden="true" />
        <span>
          <Point texte={l} />
        </span>
      </li>
    ))}
  </ul>
);

const Note = ({ texte }: { texte?: string }) =>
  texte ? <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{texte}</p> : null;

/** Histogramme simple : les valeurs sont écrites au-dessus des barres. */
const Barres = ({
  donnees,
  titre,
}: {
  donnees: { etiquette: string; sous?: string | null; valeur: number; couleur?: string }[];
  titre: string;
}) => {
  const max = Math.max(...donnees.map((d) => d.valeur), 1);
  return (
    <figure>
      <div className="flex h-56 items-end gap-2 sm:gap-4 border-b border-border" role="img" aria-label={titre}>
        {donnees.map((d) => (
          <div key={d.etiquette} className="flex h-full flex-1 flex-col items-center justify-end" title={`${d.etiquette} : ${entier(d.valeur)}`}>
            <span className="mb-1 text-sm font-bold text-foreground">{entier(d.valeur)}</span>
            <div
              className="w-full max-w-[64px] rounded-t-md"
              style={{ height: `${(d.valeur / max) * 82}%`, background: d.couleur || BLEU }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-4">
        {donnees.map((d) => (
          <div key={d.etiquette} className="flex-1 text-center text-xs sm:text-sm text-muted-foreground leading-tight">
            <span className="font-semibold text-foreground">{d.etiquette}</span>
            {d.sous && <span className="block">{d.sous}</span>}
          </div>
        ))}
      </div>
    </figure>
  );
};

const Section = ({ id, numero, titre, children }: { id: string; numero: number; titre: string; children: React.ReactNode }) => (
  <section id={id} className="scroll-mt-28">
    <h2 className="mb-6 text-2xl md:text-3xl">
      <span className="mr-2 text-primary">{numero}.</span>
      {titre}
    </h2>
    {children}
  </section>
);

const Tableau = ({ entetes, lignes: rows }: { entetes: string[]; lignes: (string | null)[][] }) => (
  <div className="overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label={`Tableau : ${entetes.join(", ")}`}>
    <table className="w-full text-left text-sm">
      <thead className="bg-secondary text-secondary-foreground">
        <tr>
          {entetes.map((e) => (
            <th key={e} scope="col" className="px-4 py-3 font-semibold">
              {e}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t border-border align-top">
            {r.map((c, j) => (
              <td key={j} className={j === 0 ? "px-4 py-3 font-medium whitespace-nowrap" : "px-4 py-3 text-muted-foreground"}>
                {c || "—"}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Photos = ({ photos }: { photos: { image: string | null; contenu: string }[] }) =>
  photos.length ? (
    <div className="mt-8 grid gap-6 sm:grid-cols-2">
      {photos
        .filter((p) => p.image)
        .map((p) => (
          <figure key={p.image} className="overflow-hidden rounded-xl border border-border bg-card">
            <img src={imgUrl(p.image)} alt={p.contenu} loading="lazy" width={640} height={420} className="aspect-[3/2] w-full object-cover" />
            <figcaption className="px-4 py-3 text-sm text-muted-foreground">{p.contenu}</figcaption>
          </figure>
        ))}
    </div>
  ) : null;

const Bilan = () => {
  const [data, setData] = useState<BilanData | null>(preloaded().bilan ?? null);

  useEffect(() => {
    bilanApi.get().then(setData).catch(() => {});
  }, []);

  const annees: BilanAnnee[] = data?.annees ?? [];
  const blocs = data?.blocs ?? [];
  const bloc = (s: string) => blocs.find((b) => b.section === s)?.contenu;
  const photos = (s: string) => blocs.filter((b) => b.section === s);

  // Chiffres clés : dernière année où les personnes soutenues sont connues
  const derniere = [...annees].reverse().find((a) => num(a.veuves) !== null || num(a.enfants) !== null);
  const veuves = num(derniere?.veuves) ?? 0;
  const enfants = num(derniere?.enfants) ?? 0;

  // Comptes : années renseignées
  const comptes = annees.filter((a) => num(a.recettes) !== null && num(a.depenses) !== null);
  const reparties = annees.filter((a) => [a.dep_benin, a.dep_achats, a.dep_autres].every((v) => num(v) !== null));
  const total = (k: "dep_benin" | "dep_achats" | "dep_autres") => reparties.reduce((s, a) => s + (num(a[k]) ?? 0), 0);
  const totalDep = total("dep_benin") + total("dep_achats") + total("dep_autres");
  const partBenin = totalDep ? Math.round((100 * total("dep_benin")) / totalDep) : null;
  const periodeComptes = reparties.length ? `${reparties[0].annee}–${reparties[reparties.length - 1].annee}` : "";
  const maxCompte = Math.max(...comptes.flatMap((a) => [num(a.recettes) ?? 0, num(a.depenses) ?? 0]), 1);

  const enfantsParAn = annees.filter((a) => num(a.enfants) !== null);
  const toli = annees.filter((a) => num(a.enfants_toli) !== null);
  const premiere = annees[0]?.annee;
  const finale = annees[annees.length - 1]?.annee;
  const benin = (data?.lignes ?? []).filter((l) => l.type === "benin");
  const france = (data?.lignes ?? []).filter((l) => l.type === "france");
  const majLe = data?.mis_a_jour
    ? new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(new Date(data.mis_a_jour))
    : null;

  const chiffres = [
    derniere && { valeur: entier(veuves + enfants), libelle: `Personnes soutenues en ${derniere.annee}` },
    derniere && num(derniere.veuves) !== null && { valeur: entier(veuves), libelle: "Dont veuves" },
    derniere && num(derniere.enfants) !== null && { valeur: entier(enfants), libelle: "Dont enfants" },
    partBenin !== null && { valeur: `${partBenin} %`, libelle: `Dépenses pour le Bénin ${periodeComptes}` },
  ].filter(Boolean) as { valeur: string; libelle: string }[];

  let n = 0;
  return (
    <Layout>
      <section className="relative overflow-hidden bg-gradient-to-br from-cobalt via-cobalt to-cobalt-dark pt-32 pb-20 text-white">
        <div className="container-custom relative z-10">
          <div className="max-w-3xl">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              Transparence
            </span>
            <h1 className="mb-6 text-white">Nos actions et nos comptes</h1>
            <p className="text-xl leading-relaxed text-white/85">
              Le bilan de l'association{premiere && finale ? ` de ${premiere} à ${finale}` : ""} : les personnes que nous soutenons, nos actions au
              Bénin et en France, et l'usage de chaque euro reçu.
            </p>
            {majLe && <p className="mt-4 text-sm text-white/90">Mis à jour en {majLe}.</p>}
          </div>
        </div>
      </section>

      {!data ? (
        <div className="container-custom section-padding text-muted-foreground">Chargement du bilan…</div>
      ) : (
        <div className="bg-warm-white">
          <div className="container-custom section-padding space-y-20">
            {chiffres.length > 0 && (
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {chiffres.map((c) => (
                  <div key={c.libelle} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <dt className="text-sm font-medium uppercase tracking-wide text-muted-foreground">{c.libelle}</dt>
                    <dd className="mt-2 text-4xl font-bold text-primary">{c.valeur}</dd>
                  </div>
                ))}
              </dl>
            )}

            {(bloc("essentiel") || bloc("methode")) && (
              <Section id="essentiel" numero={++n} titre="L'essentiel">
                {bloc("essentiel") && (
                  <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{bloc("essentiel")}</p>
                )}
                {bloc("methode") && (
                  <div id="comment-nous-comptons" className="mt-8 max-w-3xl scroll-mt-28 rounded-2xl border border-border bg-card p-6">
                    <h3 className="mb-3 text-xl font-bold">Comment nous comptons nos bénéficiaires</h3>
                    <ul className="list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
                      {bloc("methode")!
                        .split("\n")
                        .filter((l) => l.trim())
                        .map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                    </ul>
                  </div>
                )}
              </Section>
            )}

            {enfantsParAn.length > 0 && (
              <Section id="enfants" numero={++n} titre="Les enfants soutenus au Bénin">
                <div className="grid gap-10 lg:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-card p-6">
                    <h3 className="mb-6 text-lg">Enfants soutenus chaque année</h3>
                    <Barres
                      titre="Nombre d'enfants soutenus au Bénin par année"
                      donnees={enfantsParAn.map((a) => ({ etiquette: String(a.annee), valeur: num(a.enfants) ?? 0 }))}
                    />
                    <Note texte={bloc("note_enfants")} />
                  </div>
                  {toli.length > 0 && (
                    <div className="rounded-2xl border border-border bg-card p-6">
                      <h3 className="mb-6 text-lg">Enfants suivis à Toli</h3>
                      <Barres
                        titre="Nombre d'enfants suivis à Toli par année"
                        donnees={toli.map((a, i) => ({
                          etiquette: String(a.annee),
                          sous: a.toli_action,
                          valeur: num(a.enfants_toli) ?? 0,
                          couleur: i === toli.length - 1 ? BLEU : GRIS_CLAIR,
                        }))}
                      />
                      <Note texte={bloc("note_toli")} />
                    </div>
                  )}
                </div>
                {bloc("lecture") && (
                  <div className="mt-8 rounded-2xl border border-border bg-card p-6">
                    <h3 className="mb-4 text-lg">Comment lire ces chiffres</h3>
                    <Puces texte={bloc("lecture")} />
                  </div>
                )}
              </Section>
            )}

            {(bloc("actions") || benin.length > 0) && (
              <Section id="actions" numero={++n} titre="Nos actions au Bénin">
                {bloc("actions") && <Puces texte={bloc("actions")} />}
                <Photos photos={photos("photo_benin")} />
                {benin.length > 0 && (
                  <div className="mt-8">
                    <Tableau
                      entetes={["Année", "Action", "Lieu", "Personnes aidées"]}
                      lignes={benin.map((l) => [l.periode, l.action, l.lieu, l.personnes])}
                    />
                  </div>
                )}
              </Section>
            )}

            {france.length > 0 && (
              <Section id="france" numero={++n} titre="Notre mobilisation en France">
                <Tableau entetes={["Date", "Événement", "Public rencontré"]} lignes={france.map((l) => [l.periode, l.action, l.personnes])} />
                <Note texte={bloc("note_france")} />
                <Photos photos={photos("photo_france")} />
              </Section>
            )}

            {comptes.length > 0 && (
              <Section id="comptes" numero={++n} titre="Nos comptes">
                <div className="grid gap-10 lg:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-card p-6">
                    <h3 className="mb-2 text-lg">Recettes et dépenses</h3>
                    <div className="mb-6 flex gap-5 text-sm text-muted-foreground">
                      <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm" style={{ background: BLEU }} aria-hidden="true" /> Recettes
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm" style={{ background: ORANGE }} aria-hidden="true" /> Dépenses
                      </span>
                    </div>
                    <div className="flex h-56 items-end gap-6 border-b border-border" role="img" aria-label="Recettes et dépenses par année">
                      {comptes.map((a) => (
                        <div key={a.annee} className="flex h-full flex-1 items-end justify-center gap-1.5">
                          {[
                            { v: num(a.recettes) ?? 0, c: BLEU, l: "Recettes" },
                            { v: num(a.depenses) ?? 0, c: ORANGE, l: "Dépenses" },
                          ].map((b) => (
                            <div key={b.l} className="flex h-full w-1/2 max-w-[56px] flex-col items-center justify-end" title={`${b.l} ${a.annee} : ${euros(b.v)}`}>
                              <span className="mb-1 text-[11px] sm:text-xs font-bold text-foreground whitespace-nowrap">{euros(b.v)}</span>
                              <div className="w-full rounded-t-md" style={{ height: `${(b.v / maxCompte) * 80}%`, background: b.c }} />
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-6">
                      {comptes.map((a) => {
                        const r = (num(a.recettes) ?? 0) - (num(a.depenses) ?? 0);
                        return (
                          <div key={a.annee} className="flex-1 text-center text-xs sm:text-sm leading-tight">
                            <span className="font-semibold text-foreground">{a.annee}</span>
                            <span className="block text-muted-foreground">
                              Résultat :{" "}
                              <span className="whitespace-nowrap">
                                {r >= 0 ? "+" : "−"}
                                {euros(Math.abs(r))}
                              </span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <Note texte={bloc("note_comptes")} />
                  </div>

                  {reparties.length > 0 && (
                    <div className="rounded-2xl border border-border bg-card p-6">
                      <h3 className="mb-2 text-lg">À quoi servent nos dépenses</h3>
                      <div className="mb-6 flex flex-wrap gap-5 text-sm text-muted-foreground">
                        {[
                          ["Actions au Bénin", BLEU],
                          ["Achats", GRIS],
                          ["Autres frais", GRIS_CLAIR],
                        ].map(([l, c]) => (
                          <span key={l} className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-sm" style={{ background: c }} aria-hidden="true" /> {l}
                          </span>
                        ))}
                      </div>
                      <div className="space-y-4">
                        {[
                          { nom: periodeComptes, parts: [total("dep_benin"), total("dep_achats"), total("dep_autres")], fort: true },
                          ...reparties.map((a) => ({ nom: String(a.annee), parts: [num(a.dep_benin) ?? 0, num(a.dep_achats) ?? 0, num(a.dep_autres) ?? 0], fort: false })),
                        ].map((r) => {
                          const t = r.parts.reduce((s, v) => s + v, 0) || 1;
                          return (
                            <div key={r.nom} className="flex items-center gap-3">
                              <span className={`w-24 flex-shrink-0 text-sm ${r.fort ? "font-bold text-foreground" : "text-muted-foreground"}`}>{r.nom}</span>
                              <div className="flex h-9 flex-1 overflow-hidden rounded-md">
                                {r.parts.map((v, i) => {
                                  const p = Math.round((100 * v) / t);
                                  return (
                                    <div
                                      key={i}
                                      className="flex items-center overflow-hidden whitespace-nowrap pl-2 text-xs font-bold"
                                      style={{ width: `${(100 * v) / t}%`, background: [BLEU, GRIS, GRIS_CLAIR][i], color: i === 0 ? "#fff" : "#1F2937" }}
                                      title={`${["Actions au Bénin", "Achats", "Autres frais"][i]} : ${euros(v)}`}
                                    >
                                      {p >= 12 ? `${p} %` : ""}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <Note texte={bloc("note_repartition")} />
                    </div>
                  )}
                </div>
              </Section>
            )}

            {bloc("perspectives") && (
              <Section id="perspectives" numero={++n} titre="Perspectives">
                <Puces texte={bloc("perspectives")} />
              </Section>
            )}

            <div className="flex flex-col gap-6 rounded-2xl bg-card p-8 shadow-sm md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="mb-2 text-2xl">Vous voulez nous aider à aller plus loin ?</h2>
                <p className="text-muted-foreground">Chaque don finance directement nos actions auprès des veuves, des orphelins et des jeunes.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/donate">
                    <Heart className="mr-2 h-5 w-5" aria-hidden="true" />
                    Faire un don
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/contact">
                    <Mail className="mr-2 h-5 w-5" aria-hidden="true" />
                    Nous écrire
                  </Link>
                </Button>
              </div>
            </div>

            {bloc("sources") && <p className="text-sm text-muted-foreground">{bloc("sources")}</p>}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Bilan;
