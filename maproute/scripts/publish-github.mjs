import {
  cpSync,
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.join(projectRoot, "out");
const nextOutput = path.join(outputRoot, "_next");
const publicAssets = path.join(outputRoot, "next-assets");
const sourcePrefix = "/maproute/_next/";
const publicPrefix = "/maproute/next-assets/";
const textExtensions = new Set([".css", ".html", ".js", ".json", ".svg", ".txt"]);

if (!existsSync(path.join(outputRoot, "index.html")) || !existsSync(nextOutput)) {
  throw new Error("Run the GitHub Pages build before publishing its static files.");
}

rmSync(publicAssets, { force: true, recursive: true });
renameSync(nextOutput, publicAssets);

function rewriteAssetPaths(directory) {
  for (const entry of readdirSync(directory)) {
    const filePath = path.join(directory, entry);
    if (statSync(filePath).isDirectory()) {
      rewriteAssetPaths(filePath);
      continue;
    }

    if (!textExtensions.has(path.extname(filePath))) continue;

    const contents = readFileSync(filePath, "utf8");
    if (!contents.includes(sourcePrefix)) continue;
    writeFileSync(filePath, contents.replaceAll(sourcePrefix, publicPrefix));
  }
}

rewriteAssetPaths(outputRoot);

for (const generatedDirectory of ["_next", "next-assets"]) {
  rmSync(path.join(projectRoot, generatedDirectory), { force: true, recursive: true });
}

for (const entry of readdirSync(outputRoot)) {
  cpSync(path.join(outputRoot, entry), path.join(projectRoot, entry), {
    recursive: true,
  });
}

console.log("Published the static export with Jekyll-safe asset paths.");
