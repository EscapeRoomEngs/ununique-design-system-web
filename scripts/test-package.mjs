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

  for (const reactVersion of ["18.3.1", "19.2.8"]) {
    const reactMajor = reactVersion.split(".")[0];
    const consumerDirectory = join(temporaryDirectory, `react-${reactMajor}`);
    mkdirSync(consumerDirectory);
    writeFileSync(join(consumerDirectory, "package.json"), JSON.stringify({ private: true, type: "module" }));
    run("npm", ["install", "--no-audit", "--no-fund", tarballPath, `react@${reactVersion}`, `react-dom@${reactVersion}`, `@types/react@${reactMajor}`, `@types/react-dom@${reactMajor}`], consumerDirectory);

    run(process.execPath, ["--input-type=module", "--eval", `import("${packageName}").then(({ Button, Dropdown }) => { if (typeof Button !== "function" || typeof Dropdown !== "function") process.exit(1); })`], consumerDirectory);
    run(process.execPath, ["--eval", `const pkg = require("${packageName}"); if (typeof pkg.Button !== "function" || !require.resolve("${packageName}/styles.css")) process.exit(1);`], consumerDirectory);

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

    console.log(`React ${reactVersion}: ESM, CJS, CSS and consumer TypeScript checks passed.`);
  }
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true });
}
