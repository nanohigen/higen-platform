import assert from "node:assert/strict";
import { existsSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { business, hubs, origin, productHubs, renderHome, renderPublications } from "./editorial.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = path => readFileSync(join(root, path), "utf8");
const config = JSON.parse(read("wrangler.jsonc"));
const records = JSON.parse(read("content/articles.json"));
const products = JSON.parse(read("content/products.json"));
assert.equal(products.length, 2, "Expected exactly two public products");
const { pages, sitemap, redirects } = renderPublications(records, products);
const html = renderHome(read("public/index.html"));
const notFound = read("public/404.html");

// Only these hand-authored public assets and the generated pages are deployed.
const staticFiles = [
  "404.html", "_headers", "site.css", "assets/higen-logo.png",
  "assets/structure.svg", "assets/silver-cover.jpg", "assets/cqds-cover.jpg",
  "favicon.ico", "assets/favicon-32.png", "assets/icon-192.png", "assets/apple-touch-icon.png"
];
assert.equal(config.name, "higen-platform");
assert.equal(config.assets.directory, "./dist");
assert.equal(config.assets.not_found_handling, "404-page");
assert.ok(config.routes.some(route => route.pattern === "nanohigen.com" && route.custom_domain));
assert.ok(html.includes('lang="vi"') && html.includes('<link rel="canonical" href="' + origin + '/">'));
assert.ok(notFound.includes('name="robots" content="noindex"'));
assert.ok(html.includes('src="/assets/higen-logo.png"') && html.includes("HIGEN gửi hồ sơ riêng"));
for (const hub of Object.values(hubs)) assert.ok(html.includes('href="' + hub + '"'));
assert.ok(html.includes('href="' + productHubs.vi + '"'), "Homepage must link to the product catalogue");
for (const product of products) assert.ok(html.includes('href="' + productHubs.vi + product.vi.id + '/"'), "Homepage must link to " + product.vi.id);
const catalog = new Map([
  ["nano-silver", ["Nano Silver", "15.000 ppm"]],
  ["cqds", ["Carbon Quantum Dots", "1.000 ppm"]],
]);
const productCards = [...html.matchAll(/<article class="product" id="([^"]+)">([\s\S]*?)<\/article>/g)];
assert.equal(productCards.length, catalog.size, "Expected two public product cards");
for (const [, id, card] of productCards) {
  assert.ok(catalog.has(id), "Unexpected or duplicate product: " + id);
  const [name, label] = catalog.get(id);
  assert.ok(card.includes("<h3>" + name + "</h3>"), "Incorrect product name: " + id);
  const spec = card.match(/<p class="spec">([\s\S]*?)<\/p>/);
  assert.equal(spec?.[1].replace(/<[^>]+>/g, "").trim(), label, "Incorrect catalog label: " + id);
  assert.ok(card.includes('href="mailto:'), "Missing contact link: " + id);
  catalog.delete(id);
}

// While content/business.json hides legal info, no deployed page may carry the legal name, address or tax ID.
if (business.showLegalInfo !== true) {
  const hidden = [business.legalName, business.legalNameEn, business.taxID, business.address.streetAddress, "PostalAddress", "taxID"];
  for (const [path, page] of [["/", html], ["/404.html", notFound], ...pages])
    for (const text of hidden) assert.ok(!page.includes(text), "Hidden legal info \"" + text + "\" appears on " + path);
}

// _redirects = the hand-written rules in public/ plus one rule per merged article.
const redirectFile = read("public/_redirects").trimEnd() + "\n# Merged articles, generated from mergedInto in content/articles.json.\n" + redirects.join("\n") + "\n";
const generated = new Map([["_redirects", redirectFile], ["index.html", html], ["sitemap.xml", sitemap], ["robots.txt", "User-agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml\n"]]);
for (const [path, markup] of pages) generated.set(path.slice(1) + "index.html", markup);
const publicPaths = new Set([...staticFiles, ...generated.keys()].map(path => "/" + path));
const allPages = new Map([["/", html], ["/404.html", notFound], ...pages]);
const anchors = new Map([...allPages].map(([path, page]) => [
  path, new Set([...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]))
]));
for (const [path, page] of allPages) {
  for (const [, href] of page.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const link = new URL(href, origin + path);
    if (link.origin !== origin) continue;
    assert.ok(anchors.has(link.pathname) || publicPaths.has(link.pathname), "Broken internal link from " + path + " to " + href);
    if (link.hash) assert.ok(anchors.get(link.pathname)?.has(link.hash.slice(1)), "Broken anchor " + href);
  }
}
// Permanent redirects must point at a generated page and never shadow one.
for (const line of redirectFile.split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [from, to, status] = line.trim().split(/\s+/);
  assert.equal(status, "301", "Redirects must be permanent: " + line);
  assert.ok(allPages.has(to), "Redirect target is not a published page: " + line);
  assert.ok(!allPages.has(from) && !allPages.has(from + "/"), "Redirect source still has a page: " + line);
}
assert.ok(lstatSync(join(root, "public/_redirects")).isFile(), "Missing public/_redirects");
for (const path of staticFiles) assert.ok(lstatSync(join(root, "public", path)).isFile(), "Missing regular public asset " + path);

// Dist is a disposable build output. Rebuild it so removed articles disappear.
const output = join(root, "dist");
if (existsSync(output)) {
  assert.ok(lstatSync(output).isDirectory(), "Expected a generated dist directory");
  rmSync(output, { recursive: true });
}
for (const path of staticFiles) {
  const destination = join(output, path);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, readFileSync(join(root, "public", path)));
}
for (const [path, content] of generated) {
  const destination = join(output, path);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, content);
}
console.log("HIGEN built and checked " + allPages.size + " HTML pages with " + records.length + " published article versions.");
