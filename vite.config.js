import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    // O app é publicado na raiz do domínio.
    base: "/",
    plugins: [react()],
    server: {
        port: 5173,
        open: true,
        proxy: {
            "/api": "http://localhost:3000"
        }
    }
});
