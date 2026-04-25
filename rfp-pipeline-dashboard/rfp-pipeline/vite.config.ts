import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Proxy all /api/* calls to the Python backend
      // Change target to your FastAPI/Flask server address
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
