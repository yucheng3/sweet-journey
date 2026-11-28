import { defineConfig } from "vite";

export default defineConfig({
  base: "/sweet-journey/",
  server: {
    host: "0.0.0.0",
    port: 47321,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 47321,
    strictPort: true,
  },
});
