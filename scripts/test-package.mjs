import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const temporaryDirectory = mkdtempSync(join(tmpdir(), "ununique-design-system-web-"));
const packageName = "@escaperoomengs/ununique-design-system-web";

function run(command, arguments_, workingDirectory) {
  try {
    return execFileSync(command, arguments_, { cwd: workingDirectory, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    process.stderr.write(error.stdout || "");
    throw error;
  }
}

try {
  const [packedPackage] = JSON.parse(run("npm", ["pack", "--json", "--pack-destination", temporaryDirectory], repositoryRoot));
  const tarballPath = join(temporaryDirectory, packedPackage.filename);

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

  for (const reactVersion of ["18.3.1", "19.2.8"]) {
    const reactMajor = reactVersion.split(".")[0];
    const consumerDirectory = join(temporaryDirectory, `react-${reactMajor}`);
    mkdirSync(consumerDirectory);
    writeFileSync(join(consumerDirectory, "package.json"), JSON.stringify({ private: true, type: "module" }));
    run("npm", ["install", "--no-audit", "--no-fund", tarballPath, `react@${reactVersion}`, `react-dom@${reactVersion}`, `@types/react@${reactMajor}`, `@types/react-dom@${reactMajor}`], consumerDirectory);

    run(process.execPath, ["--input-type=module", "--eval", `${checkExports} check(await import("${packageName}"));`], consumerDirectory);
    run(process.execPath, ["--eval", `${checkExports} check(require("${packageName}")); require.resolve("${packageName}/styles.css");`], consumerDirectory);

    const consumerSource = `import { Button, Dialog, type ButtonProps, type DialogProps } from "${packageName}";
import "${packageName}/styles.css";
const buttonProps: ButtonProps = { property: "brand", size: "Small", text: "확인" };
const dialogProps: DialogProps = { title: "확인", messages: "내용", btns: [buttonProps] };
Button(buttonProps);
Dialog(dialogProps);
// @ts-expect-error Public props must retain their variant types.
const invalidButton: ButtonProps = { property: "unknown" };
`;
    writeFileSync(join(consumerDirectory, "consumer.mts"), consumerSource);
    writeFileSync(join(consumerDirectory, "consumer.cts"), consumerSource);

    const tsc = join(repositoryRoot, "node_modules", "typescript", "bin", "tsc");
    const tscOptions = [tsc, "--noEmit", "--strict", "--noUncheckedSideEffectImports", "--target", "ES2022"];
    run(process.execPath, [...tscOptions, "--module", "ESNext", "--moduleResolution", "Bundler", "consumer.mts"], consumerDirectory);
    run(process.execPath, [...tscOptions, "--module", "NodeNext", "consumer.mts", "consumer.cts"], consumerDirectory);
    run(process.execPath, [...tscOptions, "--module", "Node16", "consumer.cts"], consumerDirectory);

    const publishedCss = readFileSync(join(consumerDirectory, "node_modules", packageName, "dist", "styles.css"), "utf8");
    const hasBrandIconUtility = [...publishedCss.matchAll(/([^{}]+)\{color:var\(--uui-semantic-text-brand\)\}/g)]
      .some(([, selectors]) => selectors.split(",").includes(".text-uui-icon-brand"));
    if (!hasBrandIconUtility) {
      throw new Error("Published CSS is missing the text-uui-icon-brand semantic utility");
    }
    const missingVariables = publicCssVariables.filter((variable) => !publishedCss.includes(`${variable}:`));
    if (missingVariables.length > 0) {
      throw new Error(`Published CSS is missing public tokens: ${missingVariables.join(", ")}`);
    }
    if (!publishedCss.includes(".border-uui-border-strong{")) {
      throw new Error("Published CSS is missing the border-uui-border-strong semantic utility");
    }

    console.log(`React ${reactVersion}: ESM, CJS, CSS and consumer TypeScript checks passed.`);
  }
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true });
}
