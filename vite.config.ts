import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "external-flag-icons",
      apply: "build",
      enforce: "pre",
      transform(code, id) {
        // Tailwind 已展开 @import。库模式默认内联所有 SVG，保留相对 URL 让浏览器按需取旗帜。
        if (!id.endsWith(".css") || !code.includes("/flags/")) return;
        return code.replace(/(\/flags\/(?:4x3|1x1)\/[\w-]+\.svg)(?=["')])/g, "$1?no-inline");
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    emptyOutDir: false,
    cssCodeSplit: true,
    lib: {
      entry: {
        "easyfix-console-ui": path.resolve(__dirname, "src/index.ts"),
        "console-ui": path.resolve(__dirname, "src/styles/index.css"),
      },
      name: "EasyfixConsoleUi",
      fileName: () => "easyfix-console-ui.js",
      formats: ["es"],
    },
    rollupOptions: {
      output: {
        // Keep component modules separable when consumers bundle named imports.
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: ({ facadeModuleId }) => {
          if (facadeModuleId === path.resolve(__dirname, "src/index.ts")) return "easyfix-console-ui.js";
          // preserveModules would otherwise emit pnpm's node_modules path, omitted by pack.
          if (facadeModuleId?.endsWith(".svg")) return "modules/flags/" + path.basename(facadeModuleId) + ".js";
          return "modules/[name].js";
        },
        assetFileNames: (asset) => asset.names[0]?.endsWith(".svg") ? "flags/[name]-[hash][extname]" : "[name][extname]",
      },
      // Let Vite resolve the locale switch's three small flags. Node ESM cannot
      // load bare SVG imports from the package entry. CSS flags stay external.
      external: (id) =>
        !id.startsWith("flag-icons/flags/") && !id.startsWith(".") && !id.startsWith("/") && !id.startsWith("@/"),
    },
  },
});
