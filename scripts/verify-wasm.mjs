import { samples } from "../public/assets/samples.js";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import init, { playground_run } from "../public/wasm/soli_playground.js";

const page = readFileSync(process.argv[2], "utf8");
const source = page.match(/<textarea id="source"[^>]*>([\s\S]*?)<\/textarea>/)[1];
await init({ module_or_path: gunzipSync(readFileSync("public/wasm/soli.wasm.gz")) });
const result = JSON.parse(playground_run(source, "", false));
assert.ok(result.ok, result.error);
assert.equal(result.stdout_truncated, false);
const pairs = result.stdout.trim().split("\n").map(line => JSON.parse(line));
assert.equal(pairs.length, 360);
pairs.forEach((pair, i) => assert.deepEqual(pair, [i, i * 7 % 360]));
console.log("Verified 360 connections in Soli Wasm", result.version);

samples.pattern.source = source;
const lengths = { pattern: 360, sunflower: 900, triangle: 3200, orbit: 3000 };
for (const [name, sample] of Object.entries(samples)) {
  assert.ok(page.includes(`data-program="${name}"`));
  for (const value of sample.values) {
    const variable = "let " + sample.variable + " = ";
    const code = sample.source.replace(variable + sample.initial, variable + value);
    assert.ok(code.includes(variable + value));
    const run = JSON.parse(playground_run(code, "", false));
    assert.ok(run.ok, run.error);
    assert.equal(run.stdout_truncated, false);
    const points = run.stdout.trim().split("\n").map(line => JSON.parse(line));
    assert.equal(points.length, lengths[name]);
    assert.ok(points.every(pair => pair.length === 2 && pair.every(Number.isFinite)));
  }
  console.log("Verified all presets for", name);
}
