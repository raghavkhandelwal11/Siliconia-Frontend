import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Who may import whom (T10.6). Shared code never reaches up into a feature.
const only = (files, group, message) => ({
  files,
  ignores: ["**/*.test.*"],
  rules: { "no-restricted-imports": ["error", { patterns: [{ group, message }] }] },
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  only(["lib/**"], ["@/components/*", "@/app/*"], "lib holds data and rules; it may not import screens."),
  only(["components/**"], ["@/app/*"], "Components are used by pages, not the other way round."),
  only(
    ["components/ui/**"],
    ["@/app/*", "@/components/!(ui)/**"],
    "Building blocks know nothing of the features using them.",
  ),
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts", "lib/api/schema.d.ts"]),
]);
