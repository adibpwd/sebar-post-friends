import { mergeConfig, type Plugin } from "vite";
import base from "../vite.config";
import { rebrand } from "./rebrand";

// Mengarahkan index.html ke custom/main.tsx tanpa mengubah index.html upstream.
function customEntry(): Plugin {
  const from = "/src/main.tsx";
  const to = "/custom/main.tsx";
  return {
    name: "postflare-custom-entry",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        if (!html.includes(from)) {
          throw new Error(`custom entry: "${from}" tidak ditemukan di index.html (upstream berubah?)`);
        }
        return html.replace(from, to);
      },
    },
  };
}

export default mergeConfig(base, { plugins: [customEntry(), rebrand()] });
