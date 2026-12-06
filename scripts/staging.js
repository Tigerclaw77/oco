import {appendFileSync, readFileSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import assert from "node:assert/strict";

const dist = resolve(import.meta.dirname, "..", "dist");
const headersPath = join(dist, "_headers");
const robotsPath = join(dist, "robots.txt");

assert(readFileSync(headersPath, "utf8").includes("X-Content-Type-Options: nosniff"));
assert(readFileSync(robotsPath, "utf8").includes("Allow: /"));
appendFileSync(headersPath, "  X-Robots-Tag: noindex, nofollow\n");
writeFileSync(robotsPath, "User-agent: *\nDisallow: /\n");

assert(readFileSync(headersPath, "utf8").includes("X-Robots-Tag: noindex, nofollow"));
assert.equal(readFileSync(robotsPath, "utf8"), "User-agent: *\nDisallow: /\n");
console.log("Staging artifact blocks indexing; production source files are unchanged.");
