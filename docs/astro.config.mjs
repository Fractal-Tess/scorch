import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://scorch.fractal-tess.xyz",
  // The default since Astro 7 drops line breaks between inline elements, which
  // joins words that the pages separate with a newline.
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
  },
});
