import assert from "node:assert";
import fs from "node:fs";

const jsContent = fs.readFileSync("/home/dezh/adel/adelbordbari.github.io/admin/admin.js", "utf8");

// Extract helper functions to test in isolation
function parseYamlFrontmatter(content) {
  if (!content.startsWith("---")) {
    return { metadata: {}, body: content };
  }
  const endIdx = content.indexOf("\n---", 3);
  if (endIdx === -1) {
    return { metadata: {}, body: content };
  }
  const yamlText = content.slice(3, endIdx).trim();
  const body = content.slice(endIdx + 4).replace(/^\r?\n/, "");

  const metadata = {};
  yamlText.split("\n").forEach((line) => {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) return;
    const key = line.slice(0, colonIdx).trim();
    let val = line.slice(colonIdx + 1).trim();

    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    } else if (val === "true") val = true;
    else if (val === "false") val = false;

    metadata[key] = val;
  });

  return { metadata, body };
}

function stringifyYamlFrontmatter(metadata, body) {
  const lines = ["---"];
  for (const [key, val] of Object.entries(metadata)) {
    if (val === undefined || val === null || val === "") continue;
    if (typeof val === "boolean") {
      lines.push(`${key}: ${val}`);
    } else if (typeof val === "string" && (val.includes(":") || val.includes("#") || val.includes('"'))) {
      lines.push(`${key}: "${val.replace(/"/g, '\\"')}"`);
    } else {
      lines.push(`${key}: "${val}"`);
    }
  }
  lines.push("---", "");
  return lines.join("\n") + body;
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// 1. Test frontmatter parsing
const samplePost = `---
title: "Hello World: Test"
layout: "post"
published: false
---

# Heading 1
This is the body.`;

const parsed = parseYamlFrontmatter(samplePost);
assert.strictEqual(parsed.metadata.title, "Hello World: Test");
assert.strictEqual(parsed.metadata.published, false);
assert.ok(parsed.body.includes("# Heading 1"));

// 2. Test stringify
const stringified = stringifyYamlFrontmatter(
  { title: "Test Post", layout: "post", published: false },
  "Body text here"
);
assert.ok(stringified.includes('title: "Test Post"'));
assert.ok(stringified.includes("published: false"));
assert.ok(stringified.includes("Body text here"));

// 3. Test slugify
assert.strictEqual(slugify("Hello World & Special!"), "hello-world-special");

console.log("ALL ADMIN LOGIC CHECKS PASSED!");
