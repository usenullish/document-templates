import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { copyTemplates } from "./astro.plugin";

// Astro has no config option to disable telemetry, neither locally nor in CI.
// Source of the workaround: https://github.com/withastro/astro/issues/11820#issuecomment-5733934119
const env = process.env;
env.ASTRO_TELEMETRY_DISABLED = "1";
env.ASTRO_DISABLE_UPDATE_CHECK = "true";

const DEV = import.meta.env.DEV;

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  devToolbar: {
    enabled: false,
  },
  build: {
    // The template is stored as a single HTML string, so every stylesheet must be inlined.
    inlineStylesheets: "always",
  },
  i18n: {
    locales: ["de", "fr", "it", "en"],
    defaultLocale: "en",
    routing: {
      prefixDefaultLocale: true,
    },
  },
  integrations: [
    {
      name: "render-on-demand-in-dev",
      hooks: {
        "astro:route:setup": ({ route }) => {
          route.prerender = !DEV;
        },
      },
    },
    copyTemplates(),
  ],
});
