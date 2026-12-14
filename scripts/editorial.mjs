import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

export const origin = "https://nanohigen.com";
export const hubs = { vi: "/thu-vien/", en: "/en/insights/" };
const copy = {
  vi: {
    locale: "vi_VN", name: "Thư viện HIGEN", title: "Thư viện kiến thức về nguyên liệu nano",
    intro: "Bài viết tiếng Việt về nano bạc và chấm lượng tử carbon dành cho người làm nghiên cứu, phát triển sản phẩm và thu mua nguyên liệu tại Việt Nam.",
    categories: { knowledge: "Kiến thức nano", research: "Nghiên cứu và ứng dụng", news: "Tin HIGEN" },
    empty: "Thư viện tiếng Việt chưa có bài viết.", catalog: "Xem danh mục nguyên liệu",
    nav: "Điều hướng chính", home: "Trang chủ HIGEN", skip: "Đến nội dung chính",
    topics: "Chuyên mục", sources: "Nguồn tham khảo", by: "HIGEN", other: "English",
    contact: "Email HIGEN", dateLocale: "vi-VN"
  },
  en: {
    locale: "en_US", name: "HIGEN Insights", title: "Nano materials insights",
    intro: "Articles on nano silver and carbon quantum dots for international readers working in materials research, product development and sourcing.",
    categories: { knowledge: "Nano materials basics", research: "Research and applications", news: "HIGEN news" },
    empty: "There are no English articles yet.", catalog: "Browse materials (Vietnamese)",
    nav: "Main navigation", home: "HIGEN homepage in Vietnamese", skip: "Skip to content",
    topics: "Topics", sources: "References", by: "HIGEN", other: "Tiếng Việt",
    contact: "Email HIGEN", dateLocale: "en-GB"
  }
};
export const productHubs = { vi: "/san-pham/", en: "/en/materials/" };
const seriesNames = {
  ag: { vi: "Nano bạc", en: "Nano silver", product: "nano-silver" },
  cqd: { vi: "Chấm lượng tử carbon", en: "Carbon quantum dots", product: "cqds" },
  buy: { vi: "Thu mua và kiểm tra nguyên liệu", en: "Sourcing and material testing", product: "san-pham" }
};
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hasText = value => typeof value === "string" && value.trim().length > 0;
const entity = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = value => value.replace(/[&<>"']/g, char => entity[char]);
const articlePath = article => hubs[article.lang] + article.id + "/";
// Search titles: Google shows about 60 characters, so the <title> uses `seoTitle` when given, otherwise the part of
// the headline before the first ":" or "?", otherwise the headline cut at a word boundary. The H1 keeps the full headline.
const maxTitle = 60;
export function searchTitle(a) {
  if (a.seoTitle) return a.seoTitle;
  if (a.title.length <= maxTitle) return a.title;
  const head = a.title.match(/^(.+?)(:|\?)\s/);
  if (head) {
    const text = head[2] === "?" ? head[1] + "?" : head[1];
    if (text.length >= 20 && text.length <= maxTitle) return text;
  }
  return a.title.slice(0, maxTitle + 1).replace(/[\s,;:–—-]+[^\s]*$/, "");
}
const brandTitle = title => title + (title.length + 23 <= maxTitle ? " | HIGEN Nano Materials" : " | HIGEN");
const productPath = (product, lang) => productHubs[lang] + product[lang].id + "/";
const jsonLd = data => `  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
// Legal entity details (legal name, address, tax ID) are toggled by content/business.json.
export const business = JSON.parse(readFileSync(new URL("../content/business.json", import.meta.url), "utf8"));
const showLegal = business.showLegalInfo === true;
export const organization = {
  "@type": "Organization", "@id": origin + "/#organization", name: showLegal ? business.legalName : business.displayName,
  ...(showLegal ? { alternateName: business.displayName } : {}), url: origin + "/", logo: origin + "/assets/higen-logo.png",
  email: "admin.higen@gmail.com", telephone: "+84934660397",
  ...(showLegal ? { taxID: business.taxID, address: { "@type": "PostalAddress", ...business.address } } : {})
};
// Homepage: keep <!--legal-->…<!--/legal--> only when legal info is on, <!--nolegal-->…<!--/nolegal--> only when off,
// and replace the Organization node of its JSON-LD with the one above.
export function renderHome(html) {
  const [keep, drop] = showLegal ? ["legal", "nolegal"] : ["nolegal", "legal"];
  let out = html.replace(new RegExp(`<!--${drop}-->[\\s\\S]*?<!--/${drop}-->`, "g"), "")
    .replace(new RegExp(`<!--/?${keep}-->`, "g"), "");
  out = out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, open, json, close) => {
    const data = JSON.parse(json);
    data["@graph"] = data["@graph"].map(node => node["@type"] === "Organization" ? organization : node);
    return open + JSON.stringify(data).replace(/</g, "\\u003c") + close;
  });
  return out;
}
const breadcrumbs = items => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: origin + path }))
});
let productList = [];
const otherLang = lang => lang === "vi" ? "en" : "vi";

function prepare(records) {
  assert.ok(Array.isArray(records), "Expected an array of published articles");
  const paths = new Set();
  const translations = new Map();
  const articles = records.map(record => {
    assert.ok(record && typeof record === "object", "Missing article");
    const a = { ...record, series: record.series ?? "buy" };
    assert.ok(Object.hasOwn(seriesNames, a.series), "Unknown article series");
    assert.ok(Object.hasOwn(hubs, a.lang) && typeof a.id === "string" && slug.test(a.id), "Invalid language or slug");
    const path = articlePath(a);
    assert.ok(!paths.has(path), "Duplicate article URL " + path);
    paths.add(path);
    assert.equal(a.status, "published", "Only approved public articles may be built");
    assert.ok(Object.hasOwn(copy[a.lang].categories, a.category), "Invalid category for " + path);
    assert.ok(typeof a.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.date) &&
      !Number.isNaN(Date.parse(a.date)) && new Date(a.date).toISOString().startsWith(a.date + "T"), "Invalid publication date for " + path);
    assert.ok(hasText(a.title) && hasText(a.summary), "Missing title or summary for " + path);
    if (a.seoTitle !== undefined) assert.ok(hasText(a.seoTitle) && a.seoTitle.length <= maxTitle, "seoTitle must be 1–60 characters for " + path);
    if (a.description !== undefined) assert.ok(hasText(a.description) && a.description.length <= 155, "Invalid SEO description for " + path);
    if (a.updated !== undefined) assert.ok(typeof a.updated === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.updated) && a.updated >= a.date, "Invalid update date for " + path);
    if (a.mergedInto !== undefined) assert.ok(typeof a.mergedInto === "string" && slug.test(a.mergedInto) && a.mergedInto !== a.translationKey, "Invalid mergedInto for " + path);
    if (a.relatedId !== undefined) assert.ok(typeof a.relatedId === "string" && slug.test(a.relatedId) && a.relatedId !== a.id, "Invalid related article for " + path);
    assert.ok(Array.isArray(a.body) && a.body.length && a.body.every(hasText), "Missing article body for " + path);
    assert.ok(Array.isArray(a.sources) && (a.category !== "research" || a.sources.length), "Missing references for " + path);
    for (const source of a.sources) {
      assert.ok(source && hasText(source.title) && hasText(source.url), "Incomplete reference for " + path);
      const url = new URL(source.url);
      assert.ok(url.protocol === "https:" && !url.username && !url.password, "Invalid reference URL for " + path);
    }
    assert.ok(typeof a.translationKey === "string" && slug.test(a.translationKey), "Invalid translation key for " + path);
    const key = a.lang + "/" + a.translationKey;
    assert.ok(!translations.has(key), "Duplicate translation for " + key);
    translations.set(key, a);
    return a;
  });
  for (const a of articles) {
    const partner = translations.get(otherLang(a.lang) + "/" + a.translationKey);
    assert.ok(partner, "Missing Vietnamese or English version for " + a.translationKey);
    assert.equal(partner.series, a.series, "Mismatched series for " + a.translationKey);
    if (a.relatedId !== undefined) assert.ok(paths.has(hubs[a.lang] + a.relatedId + "/"), "Missing related article for " + a.id);
    if (a.mergedInto !== undefined) {
      const target = translations.get(a.lang + "/" + a.mergedInto);
      assert.ok(target && target.mergedInto === undefined, "mergedInto must point to a live article for " + a.id);
      assert.equal(partner.mergedInto, a.mergedInto, "Both language versions must merge into the same topic: " + a.translationKey);
    }
  }
  return articles.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

function dateTag(a) {
  const display = new Intl.DateTimeFormat(copy[a.lang].dateLocale, {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
  }).format(new Date(a.date));
  return `<time datetime="${a.date}">${display}</time>`;
}

function contactLinks(lang, mobile = false) {
  const vi = lang === "vi";
  const zalo = `<a href="https://zalo.me/0934660397"${vi ? ' class="quick-primary"' : ''}>${mobile ? "Nhắn Zalo" : "Zalo"}</a>`;
  const phone = `<a href="tel:+84934660397" aria-label="${vi ? 'Gọi HIGEN' : 'Call HIGEN'}">${vi ? "Gọi" : "Call"}</a>`;
  const whatsApp = `<a href="https://wa.me/84934660397"${vi ? '' : ' class="quick-primary"'}>WhatsApp</a>`;
  if (mobile) return `<nav class="quick-contact contact-bar" aria-label="Liên hệ nhanh trên điện thoại">${zalo + phone + whatsApp}</nav>`;
  return `<div class="quick-contact" aria-label="${vi ? 'Liên hệ nhanh' : 'Contact options'}">
    ${vi ? zalo + phone + whatsApp : whatsApp + phone + zalo}</div>`;
}

function layout({ lang, path, title, headTitle, summary, links, intro, body, article, schema = [], type: pageType, canonical, noindex = false }) {
  const t = copy[lang];
  const other = otherLang(lang);
  const switchPath = links[other];
  const switchText = t.other;
  const alternates = Object.entries(links).map(([language, url]) =>
    `  <link rel="alternate" hreflang="${language}" href="${origin}${url}">`).join("\n") +
    (links.vi ? `\n  <link rel="alternate" hreflang="x-default" href="${origin}${links.vi}">` : "");
  const type = pageType ?? (article ? "article" : "website");
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#103632">
  <title>${escape(brandTitle(headTitle ?? title))}</title>
  <meta name="description" content="${escape(summary)}">
  <link rel="canonical" href="${origin}${canonical ?? path}">
${noindex ? '  <meta name="robots" content="noindex, follow">' : alternates}
  <meta property="og:type" content="${type}">
${article ? `<meta property="article:published_time" content="${article.date}">` : ""}
  <meta property="og:locale" content="${t.locale}">
  <meta property="og:site_name" content="HIGEN Nano Materials">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(summary)}">
  <meta property="og:url" content="${origin}${path}">
  <meta property="og:image" content="${origin}/assets/higen-logo.png">
  <link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="stylesheet" href="/site.css">
${schema.length ? jsonLd({ "@context": "https://schema.org", "@graph": [organization, ...schema] }) : ""}
</head>
<body class="editorial${lang === "vi" ? " has-contact-bar" : ""}">
  <a class="skip" href="#main">${t.skip}</a>
  <header class="site-header"><nav class="wrap main-nav" aria-label="${t.nav}">
    <a class="brand" href="/" aria-label="${t.home}"><img src="/assets/higen-logo.png" width="68" height="68" alt="HIGEN"><span class="brand-line">Nano Materials</span></a>
    <div class="nav-links"><a href="${productHubs[lang]}">${lang === "vi" ? "Sản phẩm" : "Materials"}</a><a href="${hubs[lang]}">${t.name}</a><a class="nav-contact" href="${switchPath}" hreflang="${other}" lang="${other}">${switchText}</a></div>
  </nav></header>
  <main id="main" tabindex="-1">
    ${intro}
    <div class="wrap editorial-main">${body}</div>
  </main>
  <footer class="footer"><div class="wrap"><span>© HIGEN Nano Materials</span><a href="mailto:admin.higen@gmail.com">${t.contact}</a>${contactLinks(lang)}</div></footer>
  ${lang === "vi" ? contactLinks(lang, true) : ""}
</body>
</html>
`;
}

function indexPage(lang, articles) {
  const t = copy[lang];
  const groups = Object.entries(seriesNames).map(([id, entry]) => ({
    id, name: entry[lang], entries: articles.filter(a => a.lang === lang && a.series === id && !a.mergedInto)
  })).filter(group => group.entries.length);
  const intro = `<div class="editorial-intro"><div class="wrap"><p class="eyebrow">${t.name}</p>
    <h1>${t.title}</h1><p class="article-lead">${t.intro}</p></div></div>`;
  let body = `<p class="library-note">${t.empty}</p><a class="text-link" href="/#san-pham">${t.catalog} →</a>`;
  if (groups.length) {
    const nav = groups.length > 1 ? `<nav class="section-links" aria-label="${t.topics}">${groups.map(g => `<a href="#${g.id}">${g.name}</a>`).join("")}</nav>` : "";
    body = nav + groups.map(g => `<section class="article-group" id="${g.id}"><h2>${g.name}</h2><div class="news">
      ${g.entries.map(a => `<article class="news-card"><p class="category">${t.categories[a.category]} · ${dateTag(a)}</p><h3><a href="${articlePath(a)}">${escape(a.title)}</a></h3><p>${escape(a.summary)}</p></article>`).join("\n")}
    </div></section>`).join("\n");
  }
  const schema = [{ "@type": "CollectionPage", name: t.title, url: origin + hubs[lang], inLanguage: lang }, breadcrumbs([[lang === "vi" ? "Trang chủ" : "Home", "/"], [t.name, hubs[lang]]])];
  return layout({ lang, path: hubs[lang], title: t.title, summary: t.intro, links: hubs, intro, body, schema });
}

// Body text names other articles by their quoted title. Turn each quoted title of a live article
// (or of a merged one, pointing at its main article) in the same language into a link.
let titleLinks = new Map();
function linkTitles(html, a) {
  const own = articlePath(a);
  return html.replace(/&quot;([^&]{8,200}?)&quot;|“([^”]{8,200}?)”/g, (match, plain, curly) => {
    const target = titleLinks.get(a.lang + "/" + (plain ?? curly));
    return target && target !== own ? `<a href="${target}">${match}</a>` : match;
  });
}

function articlePage(a, translation, related) {
  const t = copy[a.lang];
  const path = articlePath(a);
  const links = { [a.lang]: path, [translation.lang]: articlePath(translation) };
  const intro = `<header class="editorial-intro"><div class="wrap"><p class="eyebrow">${seriesNames[a.series][a.lang]}</p>
    <h1>${escape(a.title)}</h1><p class="article-lead">${escape(a.summary)}</p>
    <p class="editorial-meta">${t.by} · ${dateTag(a)}</p></div></header>`;
  const references = a.sources.length ? `<section class="references"><h2>${t.sources}</h2>
    <ul>${a.sources.map(s => `<li><a href="${escape(s.url)}">${escape(s.title)}</a></li>`).join("")}</ul></section>` : "";
  const vi = a.lang === "vi";
  const relatedLinks = related.length ? `<section class="article-more"><h2>${vi ? "Đọc thêm về chủ đề này" : "Related reading"}</h2>
    <ul>${related.map(record => `<li><a href="${articlePath(record)}">${escape(record.title)}</a></li>`).join("")}</ul></section>` : "";
  const material = seriesNames[a.series];
  const product = productList.find(item => item.key === a.series);
  const catalog = product
    ? `<a class="text-link" href="${productPath(product, a.lang)}">${vi ? "Xem thông số và yêu cầu báo giá: " : "View specifications and request a quote: "}${escape(product[a.lang].name)} →</a>`
    : `<a class="text-link" href="${productHubs[a.lang]}">${vi ? "Xem danh mục nguyên liệu" : "Browse materials"} →</a>`;
  const contact = material.product === "san-pham" ? "" : vi
    ? '<p><a class="text-link" href="https://zalo.me/0934660397">Nhắn Zalo hỏi mẫu hoặc hồ sơ</a></p>'
    : '<p><a class="text-link" href="https://wa.me/84934660397">Ask HIGEN about a sample on WhatsApp</a> · <a href="mailto:admin.higen@gmail.com">Email HIGEN</a></p>';
  const paragraph = p => p.startsWith("## ") ? `<h2>${escape(p.slice(3))}</h2>` : `<p>${linkTitles(escape(p), a)}</p>`;
  const body = `<div class="reading">${a.body.map(paragraph).join("\n")}
    ${references}${contact}${catalog}${relatedLinks}<br><a class="text-link" href="${hubs[a.lang]}#${a.series}">← ${t.name}</a></div>`;
  const schema = [{
    "@type": "Article", headline: a.title, description: a.description ?? a.summary, inLanguage: a.lang,
    datePublished: a.date, dateModified: a.updated ?? a.date, mainEntityOfPage: origin + path,
    image: origin + "/assets/higen-logo.png",
    author: { "@id": origin + "/#organization" }, publisher: { "@id": origin + "/#organization" },
    ...(a.sources.length ? { citation: a.sources.map(s => s.url) } : {})
  }, breadcrumbs([[vi ? "Trang chủ" : "Home", "/"], [t.name, hubs[a.lang]], [a.title, path]])];
  return layout({ lang: a.lang, path, title: a.title, headTitle: searchTitle(a), summary: a.description ?? a.summary, links, intro, body, article: a, schema });
}

const productCopy = {
  vi: { hub: "Sản phẩm", hubTitle: "Danh mục nguyên liệu nano", hubIntro: "Hai dòng nguyên liệu nano dạng lỏng của " + (showLegal ? business.legalName : "HIGEN") + " cho doanh nghiệp sản xuất và đơn vị nghiên cứu.",
    use: "Mục đích sử dụng", useText: "Nguyên liệu dành cho doanh nghiệp sản xuất và đơn vị nghiên cứu, không dùng trực tiếp cho người, cây trồng hay vật nuôi. Thành phẩm như thuốc bảo vệ thực vật, phân bón, thức ăn chăn nuôi và thủy sản, thuốc thú y hay mỹ phẩm phải được đăng ký, công nhận lưu hành hoặc công bố theo quy định chuyên ngành trước khi lưu hành.",
    handling: "Bảo quản và sử dụng", docs: "Hồ sơ kỹ thuật", docsText: "HIGEN gửi TDS, SDS và CoA theo lô trực tiếp cho doanh nghiệp. Ghi tên nguyên liệu và mã lô nếu cần tài liệu của một lô cụ thể.",
    request: "Yêu cầu hồ sơ và báo giá", reading: "Bài viết về nguyên liệu này", all: "Xem tất cả bài viết", view: "Xem chi tiết", home: "Trang chủ" },
  en: { hub: "Materials", hubTitle: "Nano materials catalogue", hubIntro: "Two water-based nano raw materials from " + (showLegal ? business.legalNameEn : "HIGEN") + " for manufacturers and research groups.",
    use: "Intended use", useText: "Raw material for manufacturers and research groups only. Not for direct use on people, crops or animals. Finished products must be registered or notified under the regulations of the market where they are sold.",
    handling: "Storage and handling", docs: "Technical documents", docsText: "HIGEN sends the TDS, SDS and lot CoA directly to companies on request. Include the material name and lot number if you need documents for a specific lot.",
    request: "Request documents and a quote", reading: "Articles about this material", all: "All articles", view: "View details", home: "Home" }
};

function mailto(lang, product) {
  const subject = (lang === "vi" ? "Yêu cầu hồ sơ và báo giá | " : "Documents and quote request | ") + product[lang].name;
  return "mailto:admin.higen@gmail.com?subject=" + encodeURIComponent(subject);
}

function productPage(product, lang, articles) {
  const p = product[lang], c = productCopy[lang], t = copy[lang];
  const path = productPath(product, lang);
  const links = { vi: productPath(product, "vi"), en: productPath(product, "en") };
  const threeCols = p.specHead[2] !== "";
  const table = `<table class="spec-table"><thead><tr><th scope="col">${p.specHead[0]}</th><th scope="col">${p.specHead[1]}</th>${threeCols ? `<th scope="col">${p.specHead[2]}</th>` : ""}</tr></thead>
    <tbody>${p.specs.map(([k, v, m]) => `<tr><th scope="row">${escape(k)}</th><td>${escape(v)}</td>${threeCols ? `<td>${escape(m)}</td>` : ""}</tr>`).join("")}</tbody></table>`;
  // Give procurement guides prominent contextual links on the material landing page.
  const priority = product.key === "ag"
    ? ["ag-library-nano-bac-15000-ppm-cho-doanh-nghiep", "ag-comparison", "ag-ppm", "ag-total", "ag-size"]
    : ["cqd-library-carbon-quantum-dots-nguyen-lieu-rd", "cqd-library-cqds-co-so-nghiem-thu-pho-lap-lai", "cqd-qy", "cqd-library-cqds-co-so-can-khoi-luong-va-chat-ran", "cqd-size"];
  const rank = a => { const i = priority.indexOf(a.translationKey); return i < 0 ? priority.length : i; };
  const reading = articles.filter(a => a.lang === lang && a.series === product.key && !a.mergedInto)
    .sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  const seoTitle = product.key === "ag"
    ? (lang === "vi" ? "Nano bạc 15.000 ppm nguyên liệu – Báo giá B2B" : "Nano Silver 15,000 ppm – Bulk Raw Material")
    : (lang === "vi" ? "Carbon Quantum Dots 1.000 ppm HiDots™ – Nguyên liệu" : "HiDots™ Carbon Quantum Dots 1,000 ppm – Raw Material");
  const seoDescription = product.key === "ag"
    ? (lang === "vi" ? "Nano bạc 15.000 ppm nguyên liệu cho doanh nghiệp tại Việt Nam. Xem yêu cầu kỹ thuật, liên hệ HIGEN để hỏi mẫu, hồ sơ và báo giá B2B." : "Source Nano Silver 15,000 ppm for manufacturing and R&D in Vietnam. View technical requirements and request samples, documents and a B2B quotation.")
    : (lang === "vi" ? "HiDots™ Carbon Quantum Dots 1.000 ppm cho R&D. Xem yêu cầu kỹ thuật và liên hệ HIGEN tại Việt Nam để hỏi mẫu, hồ sơ và báo giá." : "Source HiDots™ Carbon Quantum Dots 1,000 ppm for R&D. View technical requirements and contact HIGEN in Vietnam for samples, documents and a quote.");
  const intro = `<header class="editorial-intro"><div class="wrap"><p class="eyebrow">${c.hub}</p>
    <h1>${escape(p.name)}</h1><p class="article-lead">${escape(p.lead)}</p>
    <p><a class="button button-lime" href="${mailto(lang, product)}">${c.request} <span aria-hidden="true">↗</span></a></p></div></header>`;
  const body = `<div class="reading product-page">
    <h2>${escape(p.specTitle)}</h2>${table}<p class="spec-note">${escape(p.specNote)}</p>
    <h2>${c.handling}</h2><ul>${p.handling.map(h => `<li>${escape(h)}</li>`).join("")}</ul>
    <h2>${c.use}</h2><p>${c.useText}</p>
    <h2>${c.docs}</h2><p>${c.docsText}</p><a class="text-link" href="${mailto(lang, product)}">${c.request} ↗</a>
    ${reading.length ? `<section class="article-more"><h2>${c.reading}</h2><ul>${reading.map(a => `<li><a href="${articlePath(a)}">${escape(a.title)}</a></li>`).join("")}</ul>
    <a class="text-link" href="${hubs[lang]}#${product.key}">${c.all} →</a></section>` : ""}
    <br><a class="text-link" href="${productHubs[lang]}">← ${c.hubTitle}</a></div>`;
  const schema = [{
    "@type": "Product", name: p.name, description: p.description, url: origin + path, image: origin + "/assets/higen-logo.png",
    brand: { "@type": "Brand", name: "HIGEN" }, manufacturer: { "@id": origin + "/#organization" }, category: lang === "vi" ? "Nguyên liệu nano" : "Nano raw material",
    ...(threeCols ? { additionalProperty: p.specs.map(([k, v]) => ({ "@type": "PropertyValue", name: k, value: v })) } : {})
  }, breadcrumbs([[c.home, "/"], [c.hub, productHubs[lang]], [p.name, path]])];
  return layout({ lang, path, title: seoTitle, summary: seoDescription, links, intro, body, schema, type: "product" });
}

function productIndex(lang) {
  const c = productCopy[lang];
  const intro = `<header class="editorial-intro"><div class="wrap"><p class="eyebrow">${c.hub}</p><h1>${c.hubTitle}</h1><p class="article-lead">${c.hubIntro}</p></div></header>`;
  const body = `<div class="news">${productList.map(product => `<article class="news-card"><p class="category">${escape(product[lang].short)}</p>
    <h3><a href="${productPath(product, lang)}">${escape(product[lang].name)}</a></h3><p>${escape(product[lang].description)}</p></article>`).join("\n")}</div>
    <p class="spec-note">${c.useText}</p>`;
  const schema = [{ "@type": "ItemList", itemListElement: productList.map((product, i) => ({ "@type": "ListItem", position: i + 1, url: origin + productPath(product, lang), name: product[lang].name })) },
    breadcrumbs([[c.home, "/"], [c.hub, productHubs[lang]]])];
  return layout({ lang, path: productHubs[lang], title: c.hubTitle, summary: c.hubIntro, links: productHubs, intro, body, schema });
}

export function renderPublications(records, products = []) {
  productList = products;
  const articles = prepare(records);
  const pages = new Map(Object.entries(hubs).map(([lang, path]) => [path, indexPage(lang, articles)]));
  const translations = new Map(articles.map(a => [a.lang + "/" + a.translationKey, a]));
  const articleLookup = new Map(articles.map(a => [a.lang + "/" + a.id, a]));
  const live = a => a.mergedInto ? translations.get(a.lang + "/" + a.mergedInto) : a;
  titleLinks = new Map(articles.map(a => [a.lang + "/" + a.title, articlePath(live(a))]));
  // Merged topics have no page of their own: their URLs redirect permanently to the main article.
  const redirects = articles.filter(a => a.mergedInto).flatMap(a => {
    const from = articlePath(a), to = articlePath(live(a));
    return [`${from} ${to} 301`, `${from.slice(0, -1)} ${to} 301`];
  });
  for (const a of articles) {
    const partner = translations.get(otherLang(a.lang) + "/" + a.translationKey);
    if (a.mergedInto) continue;
    const group = articles.filter(candidate => candidate.lang === a.lang && candidate.series === a.series && !candidate.mergedInto);
    const index = group.indexOf(a);
    const chosen = articleLookup.get(a.lang + "/" + a.relatedId);
    const selected = chosen && live(chosen) !== a ? live(chosen) : undefined;
    const next = [...group.slice(index + 1), ...group.slice(0, index)].filter(candidate => candidate !== selected);
    if (selected) next.unshift(selected);
    pages.set(articlePath(a), articlePage(a, partner, next.slice(0, 3)));
  }
  for (const lang of Object.keys(productHubs)) {
    pages.set(productHubs[lang], productIndex(lang));
    for (const product of products) pages.set(productPath(product, lang), productPage(product, lang, articles));
  }
  const newest = articles.reduce((max, a) => (a.updated ?? a.date) > max ? (a.updated ?? a.date) : max, products.reduce((max, p) => p.updated > max ? p.updated : max, "2026-12-08"));
  const modified = new Map([["/", newest], ...Object.values(hubs).map(path => [path, newest]), ...Object.values(productHubs).map(path => [path, newest])]);
  for (const a of articles) modified.set(articlePath(a), a.updated ?? a.date);
  for (const product of products) for (const lang of Object.keys(productHubs)) modified.set(productPath(product, lang), product.updated);
  const urls = ["/", ...pages.keys()].map(path => `  <url><loc>${origin}${path}</loc><lastmod>${modified.get(path) ?? newest}</lastmod></url>`);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return { pages, sitemap, redirects };
}
