import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const temporaryDirectory = mkdtempSync(join(tmpdir(), "ununique-design-system-web-"));
const packageName = "@escaperoomengs/ununique-design-system-web";

function run(command, arguments_, workingDirectory) {
  return execFileSync(command, arguments_, { cwd: workingDirectory, encoding: "utf8", stdio: "pipe" });
}

try {
  const [packedPackage] = JSON.parse(run("npm", ["pack", "--json", "--pack-destination", temporaryDirectory], repositoryRoot));
  const tarballPath = join(temporaryDirectory, packedPackage.filename);

  writeFileSync(join(temporaryDirectory, "package.json"), JSON.stringify({ private: true, type: "module" }));
  run("npm", ["install", tarballPath, "react@^19.2.8", "react-dom@^19.2.8"], temporaryDirectory);

  const checkExports = `
    function check(pkg) {
      for (const name of ["Button", "Dropdown", "Combobox", "Pagination", "ListToolbar", "Table", "TableHeaderCell", "Switch", "Status"]) {
        if (typeof pkg[name] !== "function") throw new Error("Missing component export: " + name);
      }
      if (pkg.cssTokens?.border.strong !== "var(--color-uui-border-strong)") {
        throw new Error("Missing public CSS token references");
      }
    }
  `;
  run(process.execPath, ["--input-type=module", "--eval", `${checkExports} check(await import("${packageName}"));`], temporaryDirectory);
  run(process.execPath, ["--eval", `${checkExports} check(require("${packageName}")); require.resolve("${packageName}/styles.css");`], temporaryDirectory);

  const publishedCss = readFileSync(join(temporaryDirectory, "node_modules", "@escaperoomengs", "ununique-design-system-web", "dist", "styles.css"), "utf8");
  const hasBrandIconUtility = [...publishedCss.matchAll(/([^{}]+)\{color:var\(--uui-semantic-text-brand\)\}/g)]
    .some(([, selectors]) => selectors.split(",").includes(".text-uui-icon-brand"));
  if (!hasBrandIconUtility) {
    throw new Error("Published CSS is missing the text-uui-icon-brand semantic utility");
  }
  const publicCssVariables = [
    "--color-uui-surface-positive",
    "--color-uui-text-placeholder",
    "--color-uui-border-strong",
    "--color-uui-focus-negative",
    "--uui-semantic-text-brand",
    "--uui-spacing-16",
    "--uui-radius-md",
    "--uui-font-sans",
    "--uui-font-size-body-sm",
    "--uui-line-height-body",
  ];
  const missingVariables = publicCssVariables.filter((variable) => !publishedCss.includes(`${variable}:`));
  if (missingVariables.length > 0) {
    throw new Error(`Published CSS is missing public tokens: ${missingVariables.join(", ")}`);
  }
  if (!publishedCss.includes(".border-uui-border-strong{")) {
    throw new Error("Published CSS is missing the border-uui-border-strong semantic utility");
  }
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true });
}
