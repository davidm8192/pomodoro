import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Folder boundaries from CLAUDE.md, enforced so they can't drift.
const forbid = (files, patterns, message) => ({
  files,
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ group: patterns, message }] }],
  },
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  forbid(
    ["core/**/*.ts"],
    ["@/content/*", "@/stores/*", "@/platform/*", "@/world/*", "@/features/*", "@/ui/*", "react", "react-dom", "zustand*"],
    "core/ is plain TypeScript and imports nothing from the other folders.",
  ),
  forbid(
    ["content/**/*.ts"],
    ["@/stores/*", "@/platform/*", "@/world/*", "@/features/*", "@/ui/*", "react", "react-dom", "zustand*"],
    "content/ is data only.",
  ),
  globalIgnores([".next/**", "out/**", "next-env.d.ts"]),
]);
