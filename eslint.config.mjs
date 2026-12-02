import { FlatCompat } from "@eslint/eslintrc";
import prettier from "eslint-config-prettier";
import unicorn from "eslint-plugin-unicorn";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const RAW_COLOR = "/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i";
const RAW_COLOR_MESSAGE =
  "Use a CSS token from app/globals.css (or a palette constant in lib/ for 3D scenes) instead of a raw color.";

const THREE_PACKAGES = [
  { group: ["three", "three/*", "@react-three/*", "gsap", "gsap/*"], message: "/work must stay pure 2D and light." },
  { group: ["@/components/scene/*", "@/components/blanket/*"], message: "/work must not import 3D features." },
];

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    plugins: { unicorn },
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "import/no-cycle": "error",
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", ["parent", "sibling", "index"]],
          pathGroups: [{ pattern: "@/**", group: "internal" }],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
      "no-restricted-imports": ["error", { patterns: [{ group: ["../*"], message: "Use the @/ alias." }] }],
      eqeqeq: ["error", "smart"],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "prefer-const": "error",
    },
  },

  // File naming: React components are PascalCase; modules are camelCase. app/ follows Next's file conventions.
  {
    files: ["components/**/*.tsx"],
    rules: { "unicorn/filename-case": ["error", { case: "pascalCase" }] },
  },
  {
    files: ["lib/**", "state/**", "hooks/**", "content/**", "scripts/**"],
    rules: { "unicorn/filename-case": ["error", { case: "camelCase" }] },
  },

  // Architecture boundaries.
  {
    files: ["lib/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["react", "react-dom", "next/*", "zustand", "@react-three/*", "@/state/*", "@/components/*"],
              message: "lib/ is plain TypeScript: no React, framework or store imports.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["components/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/content/*", "@/state/*", "@/components/*", "!@/components/ui/*"],
              message: "ui/ components are generic: pass data in as props.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["app/work/**", "components/work/**"],
    rules: { "no-restricted-imports": ["error", { patterns: THREE_PACKAGES }] },
  },
  {
    files: ["app/**/*.tsx", "components/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["warn", { selector: `Literal[value=${RAW_COLOR}]`, message: RAW_COLOR_MESSAGE }],
    },
  },

  {
    files: ["*.config.{mjs,ts}"],
    rules: { "import/no-anonymous-default-export": "off" },
  },
  {
    files: ["scripts/**"],
    rules: { "no-console": "off" },
  },
  prettier,
];

export default config;
