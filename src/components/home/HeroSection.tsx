import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Users, ArrowDown, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-humanitarian.jpg";
import { zonesApi, chiffresApi, type Chiffre } from "@/lib/api";
import { preloaded } from "@/lib/preload";
import { cn } from "@/lib/utils";

// Chiffres par défaut, si l'API ne répond pas.
const DEFAUT: Pick<Chiffre, "valeur" | "affiche" | "libelle" | "lien">[] = [
  { valeur: "5 000+", affiche: "5 000+", libelle: "Bénéficiaires directs et indirects", lien: "/bilan#comment-nous-comptons" },
  { valeur: "auto:aides", affiche: "1 200+", libelle: "Aides directes depuis 2020", lien: "/bilan#enfants" },
  { valeur: "auto:pays", affiche: null, libelle: "Pays d'action", lien: "/#zones" },
  { valeur: "6", affiche: "6", libelle: "Axes d'intervention", lien: "/actions" },
  { valeur: "50+", affiche: "50+", libelle: "Bénévoles actifs", lien: "/volunteer" },
];

const COLONNES: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
  6: "md:grid-cols-3 lg:grid-cols-6",
};

const HeroSection = () => {
  const [zoneCount, setZoneCount] = useState<number | null>(preloaded().zones?.length ?? null);
  const [chiffres, setChiffres] = useState<Chiffre[] | null>(preloaded().chiffres ?? null);

  useEffect(() => {
    zonesApi
      .list()
      .then((zones) => setZoneCount(zones.length))
      .catch(() => {});
    chiffresApi
      .list()
      .then((c: Chiffre[]) => Array.isArray(c) && setChiffres(c))
      .catch(() => {});
  }, []);

  const liste = (chiffres && chiffres.length > 0 ? chiffres : DEFAUT).map((c) => ({
    ...c,
    affiche: c.affiche ?? (c.valeur === "auto:pays" ? (zoneCount !== null ? String(zoneCount) : "…") : c.valeur),
  }));

  const scrollToAbout = () => {
    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Action humanitaire Renaître de Nouveau"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-storm/60 via-storm/40 to-storm/80" />
      </div>

      {/* Floating Decorative Elements */}
      <div className="absolute top-1/4 left-10 w-20 h-20 bg-cobalt/20 rounded-full blur-xl animate-float" />
      <div
        className="absolute bottom-1/3 right-10 w-32 h-32 bg-cobalt/10 rounded-full blur-2xl animate-float"
        style={{ animationDelay: "2s" }}
      />

      {/* Content */}
      <div className="container-custom relative z-10 text-center text-white pt-24 pb-16">
        {/* Main Title */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6 max-w-5xl mx-auto animate-fade-in-up text-primary-foreground">
          Voir l'espoir <span className="text-cobalt-light">renaître</span> sur
          le visage de ceux qui pensent que tout est fini
        </h1>

        {/* Subtitle */}
        <p
          className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto mb-10 animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          Accompagner vers l'autonomie les orphelins, les veuves et les jeunes
          en difficulté. Une prise en charge holistique pour offrir un soutien
          complet à leurs besoins uniques.
        </p>

        {/* CTA Buttons */}
        <div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 animate-fade-in-up"
          style={{ animationDelay: "0.4s" }}
        >
          <Link to="https://www.helloasso.com/associations/ong-renaitre-de-nouveau">
            <Button
              size="lg"
              className="btn-primary text-lg px-8 py-6 shadow-cobalt"
            >
              <Heart className="w-5 h-5 mr-2" />
              Faire un Don
            </Button>
          </Link>
          <Link to="/volunteer">
            <Button
              size="lg"
              className="btn-white text-lg px-8 py-6"
              variant="outline"
            >
              <Users className="w-5 h-5 mr-2" />
              Devenir Bénévole
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div
          className={cn(
            "grid grid-cols-2 gap-4 md:gap-6 mx-auto animate-fade-in-up",
            COLONNES[Math.min(liste.length, 6)] || "md:grid-cols-4",
            liste.length >= 5 ? "max-w-5xl" : "max-w-4xl"
          )}
          style={{ animationDelay: "0.6s" }}
        >
          {liste.map((stat, index) => {
            const contenu = (
              <>
                <div className="text-3xl md:text-4xl font-bold text-cobalt-light mb-1">{stat.affiche}</div>
                <div className="text-sm text-white/90">{stat.libelle}</div>
              </>
            );
            const classe = cn(
              "stat-card block",
              liste.length % 2 === 1 && index === liste.length - 1 && "col-span-2 md:col-span-1",
              stat.lien && "transition hover:bg-white/20 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            );
            if (!stat.lien) return <div key={index} className={classe}>{contenu}</div>;
            if (/^https?:/.test(stat.lien))
              return (
                <a key={index} href={stat.lien} className={classe} aria-label={`${stat.affiche} ${stat.libelle} : voir le détail`}>
                  {contenu}
                </a>
              );
            return (
              <Link key={index} to={stat.lien} className={classe} aria-label={`${stat.affiche} ${stat.libelle} : voir le détail`}>
                {contenu}
              </Link>
            );
          })}
        </div>

        {/* Scroll Indicator */}
        {/* <button
          onClick={scrollToAbout}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/90 hover:text-white transition-colors animate-bounce"
        >
          <span className="text-xs uppercase tracking-widest">Découvrir</span>
          <ArrowDown className="w-5 h-5" />
        </button> */}
      </div>
    </section>
  );
};

export default HeroSection;
