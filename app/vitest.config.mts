import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Lets tests use the same "@/lib/..." imports as the app (see "paths" in tsconfig.json).
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Tests live next to the code they check, e.g. src/lib/suggestions.test.ts.
    include: ["src/**/*.test.ts"],
  },
});
