#!/usr/bin/env node
// Bundles a decompiled tree back into the `main.js` and `frame.js` that the game's own loader expects.
//
//   node rebuild.mjs DECOMPILED_DIR OUT_DIR
import path from "node:path";
import { build } from "esbuild";

const [source, out] = process.argv.slice(2);
if (!source || !out) throw new Error("usage: rebuild.mjs DECOMPILED_DIR OUT_DIR");

for (const [entry, file] of [["Main", "main"], ["Frame", "frame"]]) {
  await build({
    entryPoints: [path.join(source, `${entry}.js`)],
    outfile: path.join(out, `${file}.js`),
    bundle: true,
    format: "iife",
    globalName: "bundled",
    charset: "utf8",
    keepNames: true,
    logLevel: "warning",
    // RequireJS hands over sprintf; everything else is a page global.
    banner: { js: `define("${entry}", ["sprintf"], function (sprintfModule) {\nconst require = () => sprintfModule;` },
    footer: { js: "return bundled;\n});" },
    external: ["sprintf"],
  });
}
