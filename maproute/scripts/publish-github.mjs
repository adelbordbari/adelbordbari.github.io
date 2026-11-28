import {
  cpSync,
  existsSync,
  mkdirSync,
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
const siteRoot = path.resolve(projectRoot, "..");
const outputRoot = path.join(projectRoot, "out");
const publishRoot = path.join(siteRoot, "projects", "atlas-run");
const nextOutput = path.join(outputRoot, "_next");
const publicAssets = path.join(outputRoot, "next-assets");
const basePath = "/projects/atlas-run";
const sourcePrefix = basePath + "/_next/";
const publicPrefix = basePath + "/next-assets/";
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
    const rewritten = contents.replaceAll(sourcePrefix, publicPrefix).replaceAll("\r\n", "\n").split("\n").map((line) => line.trimEnd()).join("\n").trimEnd() + "\n";
    writeFileSync(filePath, rewritten);
  }
}

rewriteAssetPaths(outputRoot);

rmSync(publishRoot, { force: true, recursive: true });
mkdirSync(publishRoot, { recursive: true });

for (const entry of readdirSync(outputRoot)) {
  cpSync(path.join(outputRoot, entry), path.join(publishRoot, entry), {
    recursive: true,
  });
}

for (const legacyEntry of [
  "404.html",
  "404",
  "DepartureMono-Regular.woff2",
  "PTSans-Bold.woff",
  "PTSans-Regular.woff",
  "PTSerif-Bold.ttf",
  "PTSerif-Regular.ttf",
  "fonts-license.txt",
  "icon.svg",
  "__next.__PAGE__.txt",
  "__next._full.txt",
  "__next._tree.txt",
  "_not-found",
  "index.txt",
  "next-assets",
]) {
  rmSync(path.join(projectRoot, legacyEntry), { force: true, recursive: true });
}

console.log("Published the static export to " + publishRoot + ".");
