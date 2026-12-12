import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

// Check npm's actual file list, including .npmignore, rather than assuming all dist files ship.
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const [pack] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
  encoding: "utf8", maxBuffer: 4 * 1024 * 1024,
}));
const files = new Set(pack.files.map(file => file.path));
const required = [
  pkg.main, pkg.types, ...Object.values(pkg.exports["./styles.css"]), ...Object.values(pkg.exports["./tailwind"]),
  "ai/component-guidance.json", "ai/skills/easyfix-console-ui/SKILL.md", "THIRD-PARTY-NOTICES.md",
];
for (const file of required) assert.ok(files.has(path.posix.normalize(file)), "Missing package file " + file);
const runtime = { ...pkg.dependencies, ...pkg.peerDependencies };
for (const [name, version] of Object.entries(runtime)) {
  assert.doesNotMatch(version, /^(file|link|workspace):/, "Local dependency " + name);
}
const used = new Set();
for (const file of files) {
  if (!file.startsWith("dist/")) continue;
  assert.doesNotMatch(file, /\.test\.|__tests__|node_modules|\.map$/);
  if (!/\.(?:js|d\.ts)$/.test(file)) continue;
  const deps = ts.preProcessFile(readFileSync(file, "utf8"), true, true);
  for (const { fileName } of deps.importedFiles) {
    if (fileName.startsWith(".")) {
      const resolved = path.posix.join(path.posix.dirname(file), fileName);
      const targets = file.endsWith(".js") ? [resolved] : [resolved, resolved + ".d.ts", resolved + "/index.d.ts", resolved.replace(/\.js$/, ".d.ts")];
      assert.ok(targets.some(target => files.has(target)), file + " imports missing " + fileName);
    } else {
      const name = fileName.split("/").slice(0, fileName.startsWith("@") ? 2 : 1).join("/");
      assert.ok(Object.hasOwn(runtime, name), file + " uses undeclared dependency " + name);
      used.add(name);
    }
  }
}
const css = path.posix.normalize(pkg.exports["./styles.css"].default);
for (const [, asset] of readFileSync(css, "utf8").matchAll(/url\(["']?(\.[^"')]+)["']?\)/g)) {
  assert.ok(files.has(path.posix.join(path.posix.dirname(css), asset)), "Missing CSS asset " + asset);
}
console.log(pack.id + " checked " + files.size + " files and " + used.size + " external packages (" + pack.size + " bytes packed).");
