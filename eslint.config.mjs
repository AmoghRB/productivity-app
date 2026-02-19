import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// ESLint setup combines Next.js core-web-vitals + TypeScript recommended rules.
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 🔥 IMPORTANT - Understand this
  // Ignore rules decide which files are excluded from lint checks.
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

// 🧪 TRY EDITING THIS
// Add your own rule overrides in this array when team conventions evolve.

export default eslintConfig;

// File summary:
// - Responsible for linting standards and ignored paths.
// - Deeply understand that lint rules enforce code quality before runtime.
