import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// ✅ Không cần path, __dirname, node:url gì cả
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": "./src",
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    hmr: { host: "scada.local" },
  },
});
