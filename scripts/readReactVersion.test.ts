import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { readReactVersion } from "../src/content/readReactVersion.ts";

// Exercise the serialized injection with a local response and no live page.
async function lookup(source: string, files = ["framework-demo.js"]) {
  const location = new URL("https://example.org/");
  const scripts = files.map((file) => ({
    src: new URL("/_next/static/chunks/" + file, location).href,
  }));
  const document = { scripts, querySelectorAll: () => [] };
  return runInNewContext(`(${readReactVersion})(location.href)`, {
    location,
    document,
    URL,
    performance: { getEntriesByType: () => [] },
    fetch: async () => new Response(source),
    AbortController,
    setTimeout,
    clearTimeout,
    TextDecoder,
  });
}

const symbol = 'Symbol.for("react.transitional.element")';
const hooks = "t.createElement=a,t.useState=b";
const version = 't.version="19.0.0"';
const react = `1:(e,t,n)=>{var r=${symbol};${hooks},${version}}`;
const dom = `2:(e,t)=>{var r=${symbol};t.createRoot=c,t.version="18.3.1"}`;

test("reads only the React factory in a minified Webpack chunk", async () => {
  assert.equal(await lookup(`[{${dom},${react}}]`), "19.0.0");
  assert.equal(await lookup(`[{${react},${dom}}]`), "19.0.0");
});

test("keeps the licensed factory and Turbopack paths", async () => {
  const license = "/**\n * @license React\n * react.production.min.js\n */";
  assert.equal(await lookup(`[{1:function(e,t){${license}${hooks},${version}}}]`), "19.0.0");
  assert.equal(await lookup(react, ["turbopack-demo.js", "runtime.js"]), "19.0.0");
});

test("rejects incomplete, unrelated and conflicting exports", async () => {
  for (const modules of [
    dom,
    `1:(e,t)=>{${hooks},${version}}`,
    `1:(e,t)=>{${symbol};${hooks}},2:(e,t)=>{${version}}`,
    react.replace("t.useState", "other.useState"),
    react.replace("t.createElement", "otherTarget.createElement"),
    react + "," + react.replace("1:", "3:").replace("19.0.0", "19.1.0"),
  ])
    assert.equal(await lookup(`[{${modules}}]`), null, modules);
});
