import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  // Local dev server settings (no change)
  server: {
    host: "0.0.0.0",
    port: 8080,
  },

  // IMPORTANT: Hostinger needs relative paths in production
  base: "./",

  plugins: [
    react(),
    mode === "development" && componentTagger()
  ].filter(Boolean),

  // Alias support
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },

  // ⭐ Extra safe setting for hostinger (recommended)
  build: {
    outDir: "dist",
    emptyOutDir: true,   // clean before build
    sourcemap: false,     // optional
  },
}));
