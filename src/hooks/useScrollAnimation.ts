import { useEffect, useRef, useState } from 'react';
import { isPrerenderPass } from '@/lib/preload';

/** Vrai si le visiteur a demandé moins d'animations, ou hors navigateur. */
const sansAnimation = () =>
  typeof window === 'undefined' ||
  typeof IntersectionObserver === 'undefined' ||
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/**
 * Fait apparaître une section quand elle arrive à l'écran.
 * Le contenu se dévoile un peu AVANT d'entrer dans l'écran, pour ne jamais
 * laisser de grand vide blanc quand on fait défiler vite.
 */
export function useScrollAnimation<T extends HTMLElement>(
  threshold = 0
): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  // Sur une page préparée à l'avance, le contenu est visible d'emblée.
  const [isVisible, setIsVisible] = useState(() => isPrerenderPass() || sansAnimation());

  useEffect(() => {
    const element = ref.current;
    if (!element || isVisible) return;

    // Déjà à l'écran ou au-dessus (retour en arrière, ancre) : on affiche tout de suite.
    if (element.getBoundingClientRect().top < window.innerHeight * 1.2) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px 25% 0px' }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, isVisible]);

  return [ref, isVisible];
}

export function useMultipleScrollAnimation(count: number, threshold = 0) {
  const [visibleItems, setVisibleItems] = useState<boolean[]>(
    new Array(count).fill(isPrerenderPass() || sansAnimation())
  );

  const observerCallback = (index: number) => (entries: IntersectionObserverEntry[]) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setVisibleItems((prev) => {
          const newState = [...prev];
          newState[index] = true;
          return newState;
        });
      }
    });
  };

  return { visibleItems, observerCallback, threshold };
}
