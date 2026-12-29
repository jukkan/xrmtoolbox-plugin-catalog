import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import type { Plugin as VitePlugin } from "vite";

// Keep in sync with src/types/plugin.ts. Drops unused API fields from the bundled
// plugin data; src/data/plugins.json itself is untouched for the refresh/newsletter scripts.
const USED_PLUGIN_FIELDS = new Set([
  "mctools_pluginid", "mctools_name", "mctools_version", "mctools_description", "mctools_authors",
  "mctools_categorieslist", "mctools_averagedownloadcount", "mctools_totaldownloadcount",
  "mctools_averagefeedbackratingallversions", "mctools_totalfeedbackallversion", "mctools_downloadurl",
  "mctools_firstreleasedate", "mctools_isopensource", "mctools_latestreleasedate", "mctools_logourl",
  "mctools_projecturl", "mctools_latestreleasenote", "mctools_nugetid", "mctools_xrmtoolboxversiondependency",
]);

const slimPluginData = (): VitePlugin => ({
  name: "slim-plugin-data",
  enforce: "pre",
  transform(code, id) {
    if (!id.split("?")[0].endsWith("/src/data/plugins.json")) return null;
    const data = JSON.parse(code) as { value: Record<string, unknown>[] };
    const value = data.value.map((p) =>
      Object.fromEntries(Object.entries(p).filter(([key]) => USED_PLUGIN_FIELDS.has(key))),
    );
    return { code: JSON.stringify({ value }), map: null };
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [slimPluginData(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Set base URL for GitHub Pages deployment with custom domain
  // Custom domain (xrm.jukkan.com) uses root path
  base: "/",
  build: {
    // plugin-data (~850 kB, ~200 kB gzip) is the catalog itself and is loaded once
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("src/data/plugins.json")) return "plugin-data";
          if (id.includes("node_modules/recharts") || id.includes("node_modules/d3-")) return "charts";
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return "react-vendor";
        },
      },
    },
  },
});
