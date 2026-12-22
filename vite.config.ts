import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";
import { prerenderPlugin } from "./scripts/prerender-plugin";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      // Înregistrarea se face din wrapper-ul protejat (src/lib/pwa-registration.ts),
      // nu din injectarea automată a plugin-ului.
      injectRegister: null,
      // În dev (preview-ul Lovable) plugin-ului nu trebuie să emită service worker.
      devOptions: { enabled: false },
      includeAssets: ["favicon.ico", "icon-192.png", "icon-512.png"],
      manifest: {
        name: "PyRo - Învață Python",
        short_name: "PyRo",
        description: "Învață Python pas cu pas, stil Duolingo",
        theme_color: "#0f1219",
        background_color: "#0f1219",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [
          {
            src: "/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // /algolab (laboratorul static din iframe) și /~oauth nu trebuie să fie
        // interceptate de navigateFallback: altfel Service Worker-ul servește
        // aplicația React, care randează pagina 404 în locul simulatorului.
        navigateFallbackDenylist: [/^\/~oauth/, /^\/algolab/, /^\/images\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
    process.env.PYRO_NATIVE !== "1" && prerenderPlugin(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Librăriile grele (grafice, export PDF) intră în pachete separate,
        // încărcate doar când se deschide pagina care le folosește.
        manualChunks: {
          charts: ["recharts"],
          pdf: ["jspdf"],
        },
      },
    },
  },
}));
