import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.js"],
    coverage: {
      reporter: ["text", "lcov"],
      exclude: [
        "node_modules/",
        ".next/",
        "src/app/",
        "*.config.*",
        "**/components/**",
        "src/middleware.js",
        "src/config/env.js",
        "src/shared/constants/**",
        "src/test-setup.js",
      ],
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
