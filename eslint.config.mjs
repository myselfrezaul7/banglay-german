import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "warn"
    }
  },
  {
    // Vendored third-party source (MIT): https://github.com/bilalgursen/liquid-glass
    // Copied verbatim and re-copied on upstream fixes, so it is never hand-edited to
    // satisfy our style rules. See src/components/liquid-glass/README.md.
    files: ["src/components/liquid-glass/**"],
    rules: {
      "prefer-const": "off",
      // Upstream updates refs from the latest render value on purpose.
      "react-hooks/refs": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      // Upstream's combobox field sets aria-expanded on its textbox input.
      "jsx-a11y/role-supports-aria-props": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Ignore root JS helper files
    "*.js",
  ]),
]);

export default eslintConfig;
