import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // These three rules prepare code for React Compiler, which this site does not use. The flagged patterns are deliberate
    // (a "mounted" flag, a ref holding the latest value, a start time kept in a ref) and work as written, so they warn.
    rules: {
      "react-hooks/refs": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "public/**", "content/**", "multiplayer-server/**", "tools/**", "next-env.d.ts"]),
]);
