import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import About from "./pages/About";
import Actions from "./pages/Actions";
import Team from "./pages/Team";
import Contact from "./pages/Contact";
import Volunteer from "./pages/Volunteer";
import Donate from "./pages/Donate";
import SoutenirArf from "./pages/SoutenirArf";
import NotFound from "./pages/NotFound";
import News from "./pages/News";
import Bilan from "./pages/Bilan";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import MentionsLegales from "./pages/MentionsLegales";
import Confidentialite from "./pages/Confidentialite";
import { metaFor } from "./lib/seo";
import BandeauCookies from "./components/BandeauCookies";

const queryClient = new QueryClient();

/** Met à jour le titre de l'onglet et la description à chaque changement de page. */
const RouteMeta = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const { title, description } = metaFor(pathname);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [pathname]);
  useEffect(() => {
    // Chaque nouvelle page s'ouvre en haut (sauf lien vers une ancre précise).
    if (hash) {
      let essais = 0;
      let minuterie: ReturnType<typeof setTimeout>;
      const chercher = () => {
        const cible = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (cible) return cible.scrollIntoView();
        if (++essais < 30) minuterie = setTimeout(chercher, 100);
      };
      chercher();
      return () => clearTimeout(minuterie);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    // Après le premier affichage, les animations au défilement reprennent normalement.
    window.__RN_HYDRATING__ = false;
  }, []);
  return null;
};

export const AppRoutes = () => (
  <>
    <RouteMeta />
    <BandeauCookies />
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/about" element={<About />} />
      <Route path="/actions" element={<Actions />} />
      <Route path="/team" element={<Team />} />
      <Route path="/news" element={<News />} />
      <Route path="/bilan" element={<Bilan />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/volunteer" element={<Volunteer />} />
      <Route path="/donate" element={<Donate />} />
      <Route path="/soutenir-arf" element={<SoutenirArf />} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/mentions-legales" element={<MentionsLegales />} />
      <Route path="/confidentialite" element={<Confidentialite />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>
);

export const AppProviders = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {children}
    </TooltipProvider>
  </QueryClientProvider>
);

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AppProviders>
);

export default App;
