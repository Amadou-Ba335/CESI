import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Le build produit un seul fichier docs/index.html :
// il s'ouvre par double-clic et sert directement GitHub Pages (dossier /docs).
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { outDir: "docs", emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
