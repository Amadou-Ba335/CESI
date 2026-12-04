import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Le build produit un seul fichier docs/index.html :
// il s'ouvre par double-clic et sert directement GitHub Pages (dossier /docs).
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  build: { outDir: "docs", emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
