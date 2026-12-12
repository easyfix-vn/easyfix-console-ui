import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { build } from "vite";

// Import the built entry with Node first. This also catches unresolved asset and plugin imports.
const library = await import("../dist/easyfix-console-ui.js");
const entry = path.resolve("console-ui-consumer.js");
const results = [];
for (const component of ["Button", "EasySearchForm", "EasySearchTable", "DateRangePicker"]) {
  assert.ok(library[component], "Missing export " + component);
  const { output } = await build({
    configFile: false,
    logLevel: "error",
    plugins: [{
      name: "console-ui-consumer",
      resolveId(id) { if (id === entry) return entry; },
      load(id) {
        if (id === entry) return 'import { ' + component + ' } from "./dist/easyfix-console-ui.js"; globalThis.widget = ' + component + ';';
      },
    }],
    build: {
      write: false,
      minify: "oxc",
      rollupOptions: { input: entry, external: /^react(-dom)?($|\/)/ },
    },
  });
  const chunks = new Map(output.filter(chunk => chunk.type === "chunk").map(chunk => [chunk.fileName, chunk]));
  const initial = new Set();
  function include(chunk) {
    if (!chunk || initial.has(chunk)) return;
    initial.add(chunk);
    for (const dependency of chunk.imports) include(chunks.get(dependency));
  }
  for (const chunk of chunks.values()) if (chunk.isEntry) include(chunk);
  assert.ok(initial.size);
  const stats = { component, js: 0, gzip: 0, deferred: 0 };
  for (const chunk of chunks.values()) {
    if (!initial.has(chunk)) {
      stats.deferred += Buffer.byteLength(chunk.code);
      continue;
    }
    for (const id of chunk.moduleIds) {
      assert.doesNotMatch(id, /(?:@dnd-kit\/|\/ui\/date-picker-panel\.js$)/, component + " eagerly loads " + id);
    }
    stats.js += Buffer.byteLength(chunk.code);
    stats.gzip += gzipSync(chunk.code).length;
  }
  results.push(stats);
}
console.table(results);
