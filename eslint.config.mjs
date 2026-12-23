import { dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { FlatCompat } from "@eslint/eslintrc"

const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
})

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      // These scripts generate static medicine data and are not shipped or imported at runtime.
      "fix.js",
      "fix2.js",
      "gen_meds*.js",
      "scratch/**/*.js",
    ],
  },
]

export default eslintConfig
