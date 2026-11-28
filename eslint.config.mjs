import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { descriptiveFunctionNames } from "./eslint-rules/descriptive-function-names.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}", "src/prisma/seed/**/*.ts"],
    plugins: { project: { rules: { "descriptive-function-names": descriptiveFunctionNames } } },
    rules: {
      "max-lines": ["error", { max: 150, skipBlankLines: true, skipComments: true }],
      "project/descriptive-function-names": "error",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "migrations/**",
    "src/prisma/contract.d.ts",
  ]),
]);

export default eslintConfig;
