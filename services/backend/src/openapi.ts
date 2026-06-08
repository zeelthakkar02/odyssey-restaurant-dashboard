import app from "./index";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Generate OpenAPI spec object
const doc = app.getOpenAPIDocument({
  openapi: "3.0.0",
  info: {
    title: "Odyssey Restaurant API",
    version: "1.0.0",
  },
});

// Target output path in packages/api-client
const outputPath = path.resolve(__dirname, "../../../packages/api-client/openapi.json");

console.log("Generating OpenAPI document...");
fs.writeFileSync(outputPath, JSON.stringify(doc, null, 2));
console.log(`OpenAPI schema successfully written to ${outputPath}`);
process.exit(0);
