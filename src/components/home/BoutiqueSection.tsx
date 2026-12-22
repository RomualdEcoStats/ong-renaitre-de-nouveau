import { ArrowRight, HandHeart, Leaf, ShoppingBag } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BOUTIQUE_URL = "https://renalya.renaitredenouveau.org";

const points = [
  {
    icon: HandHeart,
    title: "Fait main",
    text: "Par nos bénévoles et par des femmes, dont des veuves.",
  },
  {
    icon: Leaf,
    title: "Du Bénin, du Togo et de France",
    text: "Vêtements et accessoires africains, beurre de karité produit au Bénin par des femmes, soins fabriqués en France.",
  },
  {
    icon: ShoppingBag,
    title: "100 % des bénéfices pour nos actions",
    text: "Chaque achat aide à financer nos programmes pour les orphelins, les veuves et les jeunes en difficulté.",
  },
];

const BoutiqueSection = () => {
  const [sectionRef, isVisible] = useScrollAnimation<HTMLElement>();

  return (
    <section ref={sectionRef} className="section-padding bg-warm-white">
      <div className="container-custom">
        <div
          className={cn(
            "text-center max-w-3xl mx-auto mb-12 transition-all duration-500",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10",
          )}
        >
          <span className="badge-primary mb-4">Boutique solidaire</span>
          <h2 className="mb-6">Renalya Collection</h2>
          <p className="text-muted-foreground text-lg">
            L'ONG a créé Renalya Collection en 2026 pour financer elle-même une
            partie de ses actions. 100 % des bénéfices de la boutique reviennent
            à l'ONG et financent ses programmes pour les orphelins, les veuves et
            les jeunes.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {points.map((point) => (
            <div
              key={point.title}
              className="bg-white rounded-2xl p-6 shadow-soft"
            >
              <div className="w-12 h-12 bg-cobalt/10 rounded-xl flex items-center justify-center mb-4">
                <point.icon className="w-6 h-6 text-cobalt" />
              </div>
              <h3 className="font-bold text-lg mb-2">{point.title}</h3>
              <p className="text-muted-foreground text-sm">{point.text}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button asChild size="lg" className="btn-primary text-lg px-8">
            <a href={BOUTIQUE_URL}>
              Découvrir la boutique
              <ArrowRight className="w-5 h-5 ml-2" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BoutiqueSection;
