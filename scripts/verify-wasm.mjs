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
