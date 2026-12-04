import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    // O projeto é publicado em https://<usuario>.github.io/Arriva/
    base: "/Arriva/",
    plugins: [react()],
    server: {
        port: 5173,
        open: true,
        proxy: {
            "/api": "http://localhost:3000"
        }
    }
});
