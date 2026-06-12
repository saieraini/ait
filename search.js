/**
 * TechPulse - Search Engine v2
 * 修复：支持全文搜索（加载文章正文内容）
 */

const SearchEngine = (() => {

  let _index  = [];   // 元数据索引
  let _built  = false;
  let _debounceTimer = null;

  // 构建元数据索引（快速，来自 index.json）
  function buildIndex(articles) {
    _index = articles.map(a => ({
      slug:        a.slug,
      title:       (a.title || '').toLowerCase(),
      description: (a.description || '').toLowerCase(),
      category:    (a.category || '').toLowerCase(),
      author:      (a.author || '').toLowerCase(),
      keywords:    (a.keywords || []).join(' ').toLowerCase(),
      date:        a.date || '',
      _raw:        a
    }));
    _built = true;
  }

  // 元数据搜索（即时，不需要加载文章）
  function search(query) {
    if (!query || query.trim().length < 2 || !_built) return [];
    const raw    = query.trim().toLowerCase();
    const tokens = tokenize(raw).filter(t => !t.includes(':'));
    const filters = {};

    // 支持 category:AI 这类过滤语法
    tokenize(raw).forEach(t => {
      const m = t.match(/^(\w+):(.+)$/);
      if (m) filters[m[1]] = m[2];
    });

    return _index
      .map(item => {
        if (filters.category && !item.category.includes(filters.category)) return null;
        if (filters.author   && !item.author.includes(filters.author))     return null;

        let score = 0;
        for (const term of tokens) {
          const inTitle = item.title.indexOf(term);
          const inDesc  = item.description.indexOf(term);
          const inKw    = item.keywords.indexOf(term);
          const inCat   = item.category.indexOf(term);

          if (inTitle === -1 && inDesc === -1 && inKw === -1 && inCat === -1) return null;

          if (inTitle >= 0) score += inTitle === 0 ? 100 : 80;
          if (inCat   >= 0) score += 60;
          if (inKw    >= 0) score += 50;
          if (inDesc  >= 0) score += 40;
        }

        return { article: item._raw, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .map(r => r.article);
  }

  // 全文搜索：加载文章内容后搜索正文（较慢，用于深度搜索）
  async function fullTextSearch(query, limit = 20) {
    if (!query || query.trim().length < 2) return [];
    const q = query.trim().toLowerCase();

    // 先做元数据搜索
    const metaResults = search(query);

    // 再对未命中的文章做全文搜索（只搜索前50篇，避免过多请求）
    const metaSlugs = new Set(metaResults.map(a => a.slug));
    const remaining = _index
      .filter(item => !metaSlugs.has(item.slug))
      .slice(0, 50);

    const fullTextMatches = [];
    await Promise.all(remaining.map(async item => {
      try {
        const article = await ArticleEngine.loadArticle(item.slug);
        if (article && article.content && article.content.toLowerCase().includes(q)) {
          fullTextMatches.push(item._raw);
        }
      } catch(e) {}
    }));

    return [...metaResults, ...fullTextMatches].slice(0, limit);
  }

  // 高亮匹配词
  function highlight(text, query) {
    if (!query || !text) return escapeHtml(text || '');
    const terms = tokenize(query.toLowerCase()).filter(t => !t.includes(':'));
    if (!terms.length) return escapeHtml(text);

    let result = escapeHtml(text);
    terms.forEach(term => {
      const regex = new RegExp(`(${escapeRegex(escapeHtml(term))})`, 'gi');
      result = result.replace(regex,
        '<mark class="bg-yellow-200 dark:bg-yellow-800 rounded px-0.5">$1</mark>');
    });
    return result;
  }

  // 防抖搜索（用于输入框）
  function debouncedSearch(query, callback, delay = 200) {
    clearTimeout(_debounceTimer);
    _debounceTimer = setTimeout(() => {
      const results = search(query);
      callback(results, query);
    }, delay);
  }

  // 自动补全建议
  function suggest(query, limit = 5) {
    if (!query || query.length < 2 || !_built) return [];
    const q = query.toLowerCase();
    return _index
      .filter(item => item.title.includes(q))
      .slice(0, limit)
      .map(item => ({ title: item._raw.title, slug: item._raw.slug }));
  }

  function tokenize(str) {
    return str.split(/\s+/).map(t => t.trim()).filter(t => t.length > 0);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  return {
    buildIndex, search, fullTextSearch,
    highlight, debouncedSearch, suggest,
    isReady: () => _built
  };

})();
