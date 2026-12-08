/* HIGEN v1 — public article library. Text is inserted with textContent, not HTML. */
(() => {
  const list = document.getElementById('articles');
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const labels = {knowledge:'Kiến thức nano',research:'Nghiên cứu & ứng dụng',news:'Tin HIGEN'};
  let articles = [];
  let selected = 'all';
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function render() {
    const items = articles.filter(a => a.status === 'published' && (selected === 'all' || a.category === selected)).sort((a,b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
    list.replaceChildren();
    if (!items.length) {
      const card = el('article','','news-card');
      card.append(el('span',labels[selected] || 'Thư viện','category'),el('h3','Nội dung đang được cập nhật'),el('p','Các bài viết sẽ xuất hiện tại đây sau khi được biên tập và duyệt.'));
      list.append(card);
      return;
    }
    items.forEach(a => {
      const card = el('article','','news-card');
      card.id = a.id;
      card.append(el('span',(labels[a.category] || 'Thư viện') + ' · ' + a.date.split('-').reverse().join('/'),'category'),el('h3',a.title),el('p',a.summary));
      if (Array.isArray(a.body) && a.body.length) {
        const details = el('details');
        details.append(el('summary','Đọc bài viết →'));
        a.body.forEach(p => details.append(el('p',p)));
        if (Array.isArray(a.sources) && a.sources.length) {
          const sources = el('p','Tài liệu tham khảo:');
          a.sources.forEach(s => {
            try {
              const u = new URL(s.url);
              if (u.protocol !== 'https:') return;
              const link = el('a',s.title);
              link.href = u.href; link.target = '_blank'; link.rel = 'noopener noreferrer';
              sources.append(document.createElement('br'),link);
            } catch (_) {}
          });
          details.append(sources);
        }
        card.append(details);
      }
      list.append(card);
    });
  }
  buttons.forEach(btn => btn.addEventListener('click', () => {
    selected = btn.dataset.filter;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    render();
  }));
  fetch('/articles.json').then(r => {
    if (!r.ok) throw new Error('Article data unavailable');
    return r.json();
  }).then(data => { if (!Array.isArray(data)) throw new Error('Invalid article data'); articles = data; render(); }).catch(() => {
    list.replaceChildren(el('p','Thư viện chưa tải được. Vui lòng thử lại sau.'));
  });
})();