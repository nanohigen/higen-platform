import assert from "node:assert/strict";

export const origin = "https://nanohigen.com";
export const hubs = { vi: "/thu-vien/", en: "/en/insights/" };
const copy = {
  vi: {
    locale: "vi_VN", name: "Thư viện HIGEN", title: "Thư viện kiến thức về nguyên liệu nano",
    intro: "Bài viết tiếng Việt về nano bạc, nano berberin và chấm lượng tử carbon dành cho người làm nghiên cứu, phát triển sản phẩm và thu mua nguyên liệu tại Việt Nam.",
    categories: { knowledge: "Kiến thức nano", research: "Nghiên cứu và ứng dụng", news: "Tin HIGEN" },
    empty: "Thư viện tiếng Việt chưa có bài viết.", catalog: "Xem danh mục nguyên liệu",
    nav: "Điều hướng chính", home: "Trang chủ HIGEN", skip: "Đến nội dung chính",
    topics: "Chuyên mục", sources: "Nguồn tham khảo", by: "HIGEN", other: "English",
    contact: "Email HIGEN", dateLocale: "vi-VN"
  },
  en: {
    locale: "en_US", name: "HIGEN Insights", title: "Nano materials insights",
    intro: "Articles on nano silver, nano berberine and carbon quantum dots for international readers working in materials research, product development and sourcing.",
    categories: { knowledge: "Nano materials basics", research: "Research and applications", news: "HIGEN news" },
    empty: "There are no English articles yet.", catalog: "Browse materials (Vietnamese)",
    nav: "Main navigation", home: "HIGEN homepage in Vietnamese", skip: "Skip to content",
    topics: "Topics", sources: "References", by: "HIGEN", other: "Tiếng Việt",
    contact: "Email HIGEN", dateLocale: "en-GB"
  }
};
const seriesNames = {
  ag: { vi: "Nano bạc", en: "Nano silver", product: "nano-silver" },
  bbr: { vi: "Nano berberin", en: "Nano berberine", product: "nano-berberin" },
  cqd: { vi: "Chấm lượng tử carbon", en: "Carbon quantum dots", product: "cqds" },
  buy: { vi: "Thu mua và kiểm tra nguyên liệu", en: "Sourcing and material testing", product: "san-pham" }
};
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hasText = value => typeof value === "string" && value.trim().length > 0;
const entity = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = value => value.replace(/[&<>"']/g, char => entity[char]);
const articlePath = article => hubs[article.lang] + article.id + "/";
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
    if (a.description !== undefined) assert.ok(hasText(a.description) && a.description.length <= 155, "Invalid SEO description for " + path);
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

function layout({ lang, path, title, summary, links, intro, body, article }) {
  const t = copy[lang];
  const other = otherLang(lang);
  const switchPath = links[other];
  const switchText = t.other;
  const alternates = Object.entries(links).map(([language, url]) =>
    `  <link rel="alternate" hreflang="${language}" href="${origin}${url}">`).join("\n");
  const type = article ? "article" : "website";
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#103632">
  <title>${escape(title)} | HIGEN Nano Materials</title>
  <meta name="description" content="${escape(summary)}">
  <link rel="canonical" href="${origin}${path}">
${alternates}
  <meta property="og:type" content="${type}">
${article ? `<meta property="article:published_time" content="${article.date}">` : ""}
  <meta property="og:locale" content="${t.locale}">
  <meta property="og:site_name" content="HIGEN Nano Materials">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(summary)}">
  <meta property="og:url" content="${origin}${path}">
  <meta property="og:image" content="${origin}/assets/higen-logo.png">
  <link rel="icon" type="image/png" href="/assets/higen-logo.png">
  <link rel="stylesheet" href="/site.css">
</head>
<body class="editorial${lang === "vi" ? " has-contact-bar" : ""}">
  <a class="skip" href="#main">${t.skip}</a>
  <header class="site-header"><nav class="wrap main-nav" aria-label="${t.nav}">
    <a class="brand" href="/" aria-label="${t.home}"><img src="/assets/higen-logo.png" width="68" height="68" alt=""><span class="brand-line">Nano Materials</span></a>
    <div class="nav-links"><a href="${hubs[lang]}">${t.name}</a><a class="nav-contact" href="${switchPath}" hreflang="${other}" lang="${other}">${switchText}</a></div>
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
    id, name: entry[lang], entries: articles.filter(a => a.lang === lang && a.series === id)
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
  return layout({ lang, path: hubs[lang], title: t.title, summary: t.intro, links: hubs, intro, body });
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
  const catalog = `<a class="text-link" href="/#${material.product}">${t.catalog} →</a>`;
  const contact = material.product === "san-pham" ? "" : vi
    ? '<p><a class="text-link" href="https://zalo.me/0934660397">Nhắn Zalo hỏi mẫu hoặc hồ sơ</a></p>'
    : '<p><a class="text-link" href="https://wa.me/84934660397">Ask HIGEN about a sample on WhatsApp</a> · <a href="mailto:admin.higen@gmail.com">Email HIGEN</a></p>';
  const body = `<div class="reading">${a.body.map(p => `<p>${escape(p)}</p>`).join("\n")}
    ${references}${contact}${catalog}${relatedLinks}<br><a class="text-link" href="${hubs[a.lang]}#${a.series}">← ${t.name}</a></div>`;
  return layout({ lang: a.lang, path, title: a.title, summary: a.description ?? a.summary, links, intro, body, article: a });
}

export function renderPublications(records) {
  const articles = prepare(records);
  const pages = new Map(Object.entries(hubs).map(([lang, path]) => [path, indexPage(lang, articles)]));
  const translations = new Map(articles.map(a => [a.lang + "/" + a.translationKey, a]));
  const articleLookup = new Map(articles.map(a => [a.lang + "/" + a.id, a]));
  for (const a of articles) {
    const partner = translations.get(otherLang(a.lang) + "/" + a.translationKey);
    const group = articles.filter(candidate => candidate.lang === a.lang && candidate.series === a.series);
    const index = group.indexOf(a);
    const selected = articleLookup.get(a.lang + "/" + a.relatedId);
    const next = [...group.slice(index + 1), ...group.slice(0, index)].filter(candidate => candidate !== selected);
    if (selected) next.unshift(selected);
    pages.set(articlePath(a), articlePage(a, partner, next.slice(0, 3)));
  }
  const urls = ["/", ...pages.keys()].map(path => `  <url><loc>${origin}${path}</loc></url>`);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return { pages, sitemap };
}
