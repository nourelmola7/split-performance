import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "backend/dist/**",
      "backend/node_modules/**",
      "backend/runtime-logs/**",
      "backend/*.log",
      "dist/**",
      "node_modules/**",
      "runtime-logs/**",
      "*.log"
    ]
  },
  ...nextVitals
];

export default eslintConfig;
