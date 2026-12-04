import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, "tests/smoke/**", "tests/integration/**", "tests/e2e/**"]
  }
});
