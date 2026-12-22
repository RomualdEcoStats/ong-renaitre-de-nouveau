import { Link } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle,
  FileText,
  Heart,
  MapPin,
  Shield,
  Sprout,
} from "lucide-react";
import { cn } from "@/lib/utils";
import photoAgents from "@/assets/arf-agents-parakou.jpg";

export const CAGNOTTE_ARF =
  "https://www.helloasso.com/associations/ong-renaitre-de-nouveau/collectes/soutenir-le-projet-arf-autonomie-et-resilience-familiale-au-benin";

const chiffres = [
  { valeur: "130", libelle: "bénéficiaires directs" },
  { valeur: "18 mois", libelle: "d'août 2026 à janvier 2028" },
  { valeur: "2 communes", libelle: "Parakou et Kandi" },
  { valeur: "20 000 €", libelle: "objectif de la cagnotte" },
];

const axes = [
  {
    icon: Sprout,
    titre: "L'autonomie des veuves",
    public: "50 veuves cheffes de ménage",
    texte:
      "Formation à la gestion d'une activité qui fait vivre la famille, kit d'amorçage, accompagnement et suivi chaque mois.",
  },
  {
    icon: BookOpen,
    titre: "L'école des orphelins",
    public: "50 enfants orphelins",
    texte:
      "Kits scolaires, frais essentiels de scolarité et suivi de l'assiduité avec les écoles et les tuteurs.",
  },
  {
    icon: Briefcase,
    titre: "L'insertion des jeunes",
    public: "30 jeunes vulnérables",
    texte:
      "Formation technique ou entrepreneuriale avec notre partenaire IDMAF ONG Bénin, outillage et accompagnement vers l'emploi.",
  },
];

const etapes = [
  { date: "5 août 2026", texte: "Lancement officiel à Parakou, en présence des autorités." },
  { date: "Septembre 2026", texte: "Lancement officiel à Kandi." },
  {
    date: "1er au 5 décembre 2026",
    texte:
      "Recensement des familles de Parakou par des agents formés, avec une grille de vulnérabilité. Un comité local choisit les bénéficiaires.",
  },
  {
    date: "2027",
    texte:
      "Formations, remise des kits aux veuves et aux enfants, accompagnement des jeunes, puis évaluation finale en janvier 2028.",
  },
];

const engagements = [
  "Chaque envoi de fonds vers le terrain est suivi par une fiche numérotée.",
  "Chaque dépense est justifiée par une pièce.",
  "Les kits sont remis aux familles avec des listes de remise signées.",
  "Nous publions nos actions et nos comptes chaque année.",
];

const BoutonCagnotte = ({ clair = false, className = "" }: { clair?: boolean; className?: string }) => (
  <Button
    asChild
    size="lg"
    className={cn(
      "rounded-full text-lg px-8",
      clair ? "bg-white text-cobalt hover:bg-white/90" : "btn-primary",
      className,
    )}
  >
    <a href={CAGNOTTE_ARF} data-conversion="don">
      <Heart className="w-5 h-5 mr-2" />
      Je donne à la cagnotte
    </a>
  </Button>
);

const SoutenirArf = () => {
  const [heroRef, heroVisible] = useScrollAnimation<HTMLElement>();
  const [axesRef, axesVisible] = useScrollAnimation<HTMLElement>();

  return (
    <Layout>
      <section
        ref={heroRef}
        className="relative pt-32 pb-20 bg-gradient-to-br from-cobalt via-cobalt to-cobalt-dark text-white overflow-hidden"
      >
        <div className="container-custom relative z-10">
          <div
            className={cn(
              "grid lg:grid-cols-2 gap-12 items-center transition-all duration-500",
              heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10",
            )}
          >
            <div>
              <span className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <MapPin className="w-4 h-4" />
                Projet ARF · Nord-Bénin
              </span>
              <h1 className="text-white mb-6">Soutenir le projet ARF</h1>
              <p className="text-xl text-white/90 leading-relaxed mb-8">
                « Autonomie et Résilience Familiale » accompagne des veuves, des orphelins et des
                jeunes de Parakou et de Kandi vers une autonomie durable : une activité pour faire
                vivre la famille, l'école pour les enfants, un métier pour les jeunes.
              </p>
              <div className="flex flex-wrap gap-4 items-center">
                <BoutonCagnotte clair />
                <Link
                  to="/bilan"
                  className="inline-flex items-center gap-2 font-medium underline underline-offset-4 hover:text-white/90"
                >
                  <FileText className="w-5 h-5" />
                  Nos actions et nos comptes
                </Link>
              </div>
              <p className="text-white/90 text-sm mt-6">Paiement 100 % sécurisé par HelloAsso</p>
            </div>
            <img
              src={photoAgents}
              alt="Les agents recenseurs du projet ARF à Parakou, en gilet de l'ONG"
              className="rounded-3xl shadow-2xl w-full object-cover aspect-[2/1]"
              width={1080}
              height={540}
            />
          </div>
        </div>
      </section>

      <section className="py-12 bg-warm-white">
        <div className="container-custom grid grid-cols-2 lg:grid-cols-4 gap-4">
          {chiffres.map((c) => (
            <div key={c.libelle} className="bg-white rounded-2xl p-6 shadow-soft text-center">
              <div className="text-3xl font-bold text-cobalt mb-1">{c.valeur}</div>
              <div className="text-sm text-muted-foreground">{c.libelle}</div>
            </div>
          ))}
        </div>
      </section>

      <section ref={axesRef} className="section-padding bg-background">
        <div className="container-custom">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="badge-primary mb-4">Ce que finance votre don</span>
            <h2 className="mb-6">Toute la famille avance ensemble</h2>
            <p className="text-muted-foreground text-lg">
              Quand un foyer perd son soutien, les revenus s'effondrent et les enfants quittent
              souvent l'école. ARF accompagne la veuve, ses enfants et les jeunes du ménage en même
              temps, pour que les progrès de l'une profitent aux autres.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {axes.map((a, i) => (
              <div
                key={a.titre}
                className={cn(
                  "bg-white rounded-2xl p-6 shadow-soft transition-all duration-500",
                  axesVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10",
                )}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 bg-cobalt/10 rounded-xl flex items-center justify-center mb-4">
                  <a.icon className="w-6 h-6 text-cobalt" />
                </div>
                <h3 className="font-bold text-lg mb-1">{a.titre}</h3>
                <p className="text-sm font-medium text-cobalt mb-3">{a.public}</p>
                <p className="text-muted-foreground text-sm">{a.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-warm-white">
        <div className="container-custom grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="mb-8">Où en est le projet ?</h2>
            <ol className="space-y-6 border-l-2 border-cobalt/30 pl-6">
              {etapes.map((e) => (
                <li key={e.date} className="relative">
                  <span className="absolute -left-[33px] top-1 w-4 h-4 rounded-full bg-cobalt" />
                  <p className="font-bold">{e.date}</p>
                  <p className="text-muted-foreground">{e.texte}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="mb-8">Le financement</h2>
            <div className="bg-white rounded-2xl p-6 shadow-soft space-y-4">
              <p>
                Le budget total du projet est de <strong>48 578 €</strong> sur 18 mois.
              </p>
              <p>
                <strong>16 000 €</strong> sont déjà réunis grâce à la Région Grand Est, à nos
                donateurs et aux fonds propres de l'association. Une demande de cofinancement est en
                cours.
              </p>
              <p>
                La cagnotte vise <strong>20 000 €</strong> pour réunir la part qui reste à trouver.
                Chaque don, même petit, rapproche une famille de l'autonomie.
              </p>
              <BoutonCagnotte className="w-full justify-center" />
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="bg-cobalt rounded-3xl p-8 md:p-12 text-white grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-8 h-8" />
                <h2 className="text-2xl md:text-3xl font-bold text-primary-foreground">
                  Nos engagements
                </h2>
              </div>
              <ul className="space-y-4">
                {engagements.map((e) => (
                  <li key={e} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-center lg:text-right space-y-4">
              <p className="text-white/90">
                Le projet est porté par l'ONG Renaître de Nouveau et conduit au Bénin par son
                équipe, avec IDMAF ONG Bénin pour les formations. Il est cofinancé par la Région
                Grand Est.
              </p>
              <BoutonCagnotte clair />
              <p>
                <Link to="/donate" className="underline underline-offset-4 inline-flex items-center gap-1">
                  Faire un don pour l'ensemble de nos actions <ArrowRight className="w-4 h-4" />
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default SoutenirArf;
