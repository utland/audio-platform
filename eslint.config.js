import babelParser from "@babel/eslint-parser";
import boundaries from "eslint-plugin-boundaries";
import globals from "globals";

export default [
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx}"],
    ignores: ["dist/**", "node_modules/**"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: ["@babel/preset-typescript"]
        }
      },
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node
      }
    },
    rules: {
      "no-console": "warn",
      "no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_"
        }
      ]
    }
  },
  {
    files: ["src/{domain,application,presentation,infrastructure}/**/*.{ts,js}"],
    plugins: {
      boundaries
    },
    settings: {
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true
        }
      },
      "boundaries/elements": [
        { type: "domain", pattern: "src/domain/**" },
        { type: "application", pattern: "src/application/**" },
        { type: "presentation", pattern: "src/presentation/**" },
        { type: "infrastructure", pattern: "src/infrastructure/**" }
      ]
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "domain" } },
              allow: { to: { element: { type: "domain" } } }
            },
            {
              from: { element: { type: "application" } },
              allow: { to: { element: { types: ["domain", "application"] } } }
            },
            {
              from: { element: { type: "presentation" } },
              allow: {
                to: { element: { types: ["domain", "application", "presentation"] } }
              }
            },
            {
              from: { element: { type: "infrastructure" } },
              allow: {
                to: { element: { types: ["domain", "application", "infrastructure"] } }
              }
            }
          ]
        }
      ]
    }
  }
];
