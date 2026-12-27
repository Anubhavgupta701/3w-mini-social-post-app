import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config — React plugin only, everything else is default.
export default defineConfig({
  plugins: [react()],
});
