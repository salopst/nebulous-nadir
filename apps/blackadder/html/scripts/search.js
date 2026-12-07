(() => {
  const form = document.getElementById('local-search-form');
  if (!form) return;

  const input = document.getElementById('local-search-input');
  const status = document.getElementById('search-status');
  const results = document.getElementById('search-results');
  let documents = [];

  const clean = value => String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  function excerpt(doc, terms) {
    const text = `${doc.synopsis || ''} ${doc.body || ''}`.replace(/\s+/g, ' ').trim();
    const normalized = clean(text);
    const found = terms.map(term => normalized.indexOf(term)).filter(index => index >= 0);
    const start = Math.max(0, (found.length ? Math.min(...found) : 0) - 75);
    return `${start ? '…' : ''}${text.slice(start, start + 240)}${start + 240 < text.length ? '…' : ''}`;
  }

  function render() {
    const query = input.value.trim();
    const terms = clean(query).split(/\s+/).filter(Boolean);
    results.replaceChildren();
    if (!terms.length) {
      status.textContent = 'Enter a word or phrase to search the local archive.';
      return;
    }

    const matches = documents.map(doc => {
      const title = clean(doc.title);
      const searchable = clean(`${doc.title} ${doc.synopsis} ${doc.body}`);
      const score = terms.reduce((sum, term) => sum + (title.includes(term) ? 4 : 0) + (searchable.includes(term) ? 1 : 0), 0);
      return { doc, score };
    }).filter(item => item.score >= terms.length)
      .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
      .slice(0, 60);

    status.textContent = matches.length
      ? `${matches.length} result${matches.length === 1 ? '' : 's'} for “${query}”.`
      : `No results for “${query}”. Try a character name, episode title, or phrase.`;

    for (const { doc } of matches) {
      const item = document.createElement('li');
      const heading = document.createElement('h2');
      const link = document.createElement('a');
      const kind = document.createElement('span');
      const snippet = document.createElement('p');
      link.href = doc.href;
      link.textContent = doc.title;
      kind.className = 'search-result-kind';
      kind.textContent = doc.kind === 'character' ? 'Character' : 'Transcript draft';
      snippet.textContent = excerpt(doc, terms);
      heading.append(link, kind);
      item.append(heading, snippet);
      results.append(item);
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const url = new URL(window.location.href);
    url.searchParams.set('q', input.value.trim());
    history.replaceState(null, '', url);
    render();
  });
  input.addEventListener('input', render);

  fetch('search-index.json')
    .then(response => {
      if (!response.ok) throw new Error('Search index could not be loaded.');
      return response.json();
    })
    .then(index => {
      documents = index;
      input.value = new URLSearchParams(window.location.search).get('q') || '';
      render();
      if (!input.value) input.focus();
    })
    .catch(() => {
      status.textContent = 'The search index is unavailable. Rebuild the site data and serve the html directory over HTTP.';
    });
})();
