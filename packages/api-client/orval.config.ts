import { defineConfig } from "orval";

export default defineConfig({
  restaurantApi: {
    input: {
      target: "./openapi.json",
    },
    output: {
      mode: "tags-split",
      target: "./src/generated/api.ts",
      schemas: "./src/generated/model",
      client: "react-query",
      override: {
        mutator: {
          path: "./src/custom-instance.ts",
          name: "customInstance",
        },
      },
      clean: true,
    },
  },
});