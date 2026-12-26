import { fileURLToPath } from "node:url";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// `pnpm evals`: the model eval suite (evals/), kept apart from the unit tests because it
// calls the real model and costs money.
export default defineConfig({
  plugins: [tsconfigPaths()],
  resolve: {
    alias: {
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["evals/**/*.eval.ts"],
    setupFiles: ["tests/setup-env.ts"],
    testTimeout: 900_000,
    // Show the score table and per-case names.
    silent: false,
    reporters: ["verbose"],
  },
});
