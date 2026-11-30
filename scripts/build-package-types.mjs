import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const commonJsTypes = join(dist, "cjs");

// TypeScript reads the same declaration syntax as CommonJS in this nested package scope.
const declarations = readdirSync(dist, { recursive: true })
  .filter((file) => file.endsWith(".d.ts") && !file.startsWith(`cjs${sep}`));
for (const file of declarations) {
  const destination = join(commonJsTypes, file);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join(dist, file), destination);
}

writeFileSync(join(commonJsTypes, "package.json"), '{"type":"commonjs"}\n');
writeFileSync(join(dist, "styles.css.d.cts"), "export {};\n");
