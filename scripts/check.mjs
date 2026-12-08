import { existsSync, readFileSync } from "node:fs";
import { Script } from "node:vm";
import assert from "node:assert/strict";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const html = read("public/index.html");
const config = JSON.parse(read("wrangler.jsonc"));
const articles = JSON.parse(read("public/articles.json"));
assert.equal(config.name, "higen-platform");
assert.equal(config.assets.directory, "./public");
assert.equal(config.assets.not_found_handling, "404-page");
assert.ok(config.routes.some(route => route.pattern === "nanohigen.com" && route.custom_domain));
assert.ok(html.includes('lang="vi"'));
assert.ok(html.includes('<link rel="canonical" href="https://nanohigen.com/">'));
assert.equal((html.match(/<article class="product"/g) || []).length, 3, "Expected three product cards");
const notFound = read("public/404.html");
for (const page of [html, notFound]) {
  for (const [, path] of page.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]+)"/g)) {
    assert.ok(existsSync(new URL("../public" + path, import.meta.url)), "Missing public file: " + path);
  }
}
for (const name of ["Nano Silver", "Nano Berberin", "Carbon Quantum Dots"]) assert.ok(html.includes(name), "Missing product: " + name);
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), "Broken anchor: " + id);
assert.ok(html.includes('src="/articles.js"'));
new Script(read("public/articles.js"), { filename: "articles.js" });
assert.ok(read("public/404.html").includes("HIGEN"));
assert.ok(Array.isArray(articles));
const seen = new Set();
for (const a of articles) {
  assert.ok(a && typeof a.id === "string" && /^[a-z0-9-]+$/.test(a.id) && !seen.has(a.id) && !ids.has(a.id), "Invalid or duplicate article id");
  seen.add(a.id);
  assert.ok(["knowledge","research","news"].includes(a.category), "Invalid category: " + a.id);
  assert.equal(a.status, "published", "Only approved public content belongs here");
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(a.date) && !Number.isNaN(Date.parse(a.date)), "Invalid article date");
  for (const key of ["title","summary"]) assert.ok(typeof a[key] === "string" && a[key].trim(), "Missing " + key);
  assert.ok(Array.isArray(a.body) && a.body.length && a.body.every(p => typeof p === "string" && p.trim()), "Invalid article body");
  assert.ok(Array.isArray(a.sources), "Sources must be an array");
  if (a.category === "research") assert.ok(a.sources.length, "Research requires sources");
  for (const s of a.sources) assert.ok(typeof s.title === "string" && s.title.trim() && new URL(s.url).protocol === "https:", "Invalid reference");
}
console.log("HIGEN checks passed: " + articles.length + " published articles.");
