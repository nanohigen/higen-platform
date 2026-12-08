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
const catalog = new Map([
  ["nano-silver", ["Nano Silver", "15.000 ppm"]],
  ["nano-berberin", ["Nano Berberin", "10.000 ppm"]],
  ["cqds", ["Carbon Quantum Dots", "CQDs"]],
]);
const productCards = [...html.matchAll(/<article class="product" id="([^"]+)">([\s\S]*?)<\/article>/g)];
assert.equal(productCards.length, catalog.size, "Expected three public product cards");
for (const [, id, card] of productCards) {
  assert.ok(catalog.has(id), "Unexpected or duplicate product: " + id);
  const [name, label] = catalog.get(id);
  assert.ok(card.includes("<h3>" + name + "</h3>"), "Incorrect product name: " + id);
  const spec = card.match(/<p class="spec">([\s\S]*?)<\/p>/);
  assert.equal(spec?.[1].replace(/<[^>]+>/g, "").trim(), label, "Incorrect catalog label: " + id);
  assert.ok(card.includes('href="mailto:'), "Missing contact link: " + id);
  catalog.delete(id);
}
const notFound = read("public/404.html");
for (const page of [html, notFound]) {
  for (const [, path] of page.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]+)"/g)) {
    assert.ok(existsSync(new URL("../public" + path, import.meta.url)), "Missing public file: " + path);
  }
}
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
