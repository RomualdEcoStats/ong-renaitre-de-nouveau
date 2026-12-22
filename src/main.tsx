import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = document.getElementById("root")!;
if (root.dataset.prerendered) {
  // Page préparée sur le serveur : on reprend le contenu déjà affiché.
  window.__RN_HYDRATING__ = true;
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App />);
}
