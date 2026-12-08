(() => {
  const list = document.getElementById("articles");
  const filters = document.querySelector(".filters");
  const buttons = [...filters.querySelectorAll("[data-filter]")];
  const categories = {
    knowledge: "Kiến thức nano",
    research: "Nghiên cứu & ứng dụng",
    news: "Tin HIGEN",
  };
  let articles = [];
  let selected = "all";

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function noteWithCatalog(message) {
    const note = element("p", message + " ", "library-note");
    const link = element("a", "Yêu cầu hồ sơ theo nguyên liệu");
    link.href = "#san-pham";
    note.append(link, ".");
    return note;
  }

  function articleCard(article) {
    const card = element("article", "", "news-card");
    card.id = article.id;
    const date = article.date.split("-").reverse().join("/");
    card.append(
      element("span", categories[article.category] + " · " + date, "category"),
      element("h3", article.title),
      element("p", article.summary)
    );
    const details = element("details");
    details.append(element("summary", "Đọc bài viết"));
    for (const paragraph of article.body) details.append(element("p", paragraph));
    if (article.sources?.length) {
      const sources = element("p", "Tài liệu tham khảo");
      for (const source of article.sources) {
        let url;
        try { url = new URL(source.url); } catch { continue; }
        if (url.protocol !== "https:") continue;
        const link = element("a", source.title);
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        sources.append(document.createElement("br"), link);
      }
      details.append(sources);
    }
    card.append(details);
    return card;
  }

  function render() {
    if (!articles.length) {
      list.replaceChildren(noteWithCatalog("Thư viện chưa có bài viết được công bố."));
      return;
    }
    const visible = selected === "all" ? articles : articles.filter(item => item.category === selected);
    if (!visible.length) {
      list.replaceChildren(element("p", "Chưa có bài viết trong mục " + categories[selected] + ".", "library-note"));
      return;
    }
    list.replaceChildren(...visible.map(articleCard));
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      selected = button.dataset.filter;
      for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
      render();
    });
  }

  async function loadArticles() {
    try {
      const response = await fetch("/articles.json");
      if (!response.ok) throw new Error("Article request failed");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid article list");
      articles = data.filter(item => item.status === "published").sort((left, right) =>
        right.date.localeCompare(left.date) || left.id.localeCompare(right.id)
      );
      filters.hidden = articles.length === 0;
      render();
    } catch {
      filters.hidden = true;
      list.replaceChildren(noteWithCatalog("Chưa tải được danh sách bài viết."));
    }
  }
  loadArticles();
})();
