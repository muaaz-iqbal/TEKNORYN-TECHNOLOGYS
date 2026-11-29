import chromium from "@sparticuz/chromium";
import { spawnSync, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { brotliDecompressSync } from "node:zlib";
// The minimal Arena image lacks NSS/NSPR. Extract the package's own runtime libraries.
let runtimeLibraries = process.env.LD_LIBRARY_PATH || "";
if (process.platform === "linux" && process.arch === "x64") {
  const dir = mkdtempSync(join(tmpdir(), "teknoryn-browser-"));
  const archive = join(dir, "runtime.tar");
  writeFileSync(
    archive,
    brotliDecompressSync(
      readFileSync("node_modules/@sparticuz/chromium/bin/al2023.tar.br"),
    ),
  );
  execFileSync("tar", ["-xf", archive, "-C", dir]);
  runtimeLibraries = `${join(dir, "lib")}:${runtimeLibraries}`;
}
// Bundled via npm for this restricted sandbox; normal CI may use Playwright browsers.
const executablePath =
  process.env.CHROMIUM_PATH || (await chromium.executablePath());
const result = spawnSync(
  process.execPath,
  ["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      CHROMIUM_PATH: executablePath,
      LD_LIBRARY_PATH: runtimeLibraries,
    },
  },
);
process.exit(result.status ?? 1);
