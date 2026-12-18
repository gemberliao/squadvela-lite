import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    outDir: "build",
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  preview: { port: 4173 },
});
