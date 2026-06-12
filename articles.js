/**
 * TechPulse - Article Engine v2
 * 修复：YAML 解析器重写，支持完整的 front matter 解析
 * 修复：路径自动适配子目录部署
 */

const ArticleEngine = (() => {

  // ─── 路径配置：自动检测 base path ──────────────────────────
  // 兼容 GitHub Pages 子目录部署，例如 username.github.io/techpulse/
  const BASE_URL = (() => {
    const scripts = document.querySelectorAll('script[src]');
    for (const s of scripts) {
      const m = s.src.match(/^(.*\/)js\/articles\.js/);
      if (m) return m[1].replace(/\/$/, '');
    }
    return '';
  })();

  const ARTICLES_PATH = BASE_URL + '/content/articles/';
  const INDEX_PATH    = ARTICLES_PATH + 'index.json';

  // ─── 缓存 ───────────────────────────────────────────────────
  const _cache = { index: null, articles: {} };

  // ═══════════════════════════════════════════════════════════
  // YAML Front Matter 解析器（完整重写）
  // 支持：字符串、数字、布尔、null、块数组、内联数组、嵌套对象
  // ═══════════════════════════════════════════════════════════

  function parseFrontMatter(raw) {
    if (!raw || !raw.startsWith('---')) {
      return { meta: {}, content: raw || '' };
    }

    // 找到结束的 ---
    const end = raw.indexOf('\n---', 3);
    if (end === -1) return { meta: {}, content: raw };

    const yamlBlock = raw.slice(3, end).trim();
    const content   = raw.slice(end + 4).replace(/^\n/, '');
    const meta      = parseYAML(yamlBlock);

    return { meta, content };
  }

  function parseYAML(yaml) {
    const lines  = yaml.split('\n');
    const result = {};
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim() || line.trim().startsWith('#')) { i++; continue; }

      const indent = getIndent(line);
      if (indent > 0) { i++; continue; } // 跳过顶层以下的行（由递归处理）

      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) { i++; continue; }

      const key    = line.slice(0, colonIdx).trim();
      const rest   = line.slice(colonIdx + 1); // 注意：保留空格，判断是否有值

      // 值在同一行
      const inlineVal = rest.trim();

      if (inlineVal !== '') {
        // 检查是否是内联数组 [a, b, c]
        if (inlineVal.startsWith('[')) {
          result[key] = parseInlineArray(inlineVal);
        } else {
          result[key] = parseScalar(inlineVal);
        }
        i++;
        continue;
      }

      // 值在下一行（块数组或嵌套对象）
      // 向下扫描子行
      const subLines = [];
      let j = i + 1;
      while (j < lines.length) {
        const subLine = lines[j];
        if (!subLine.trim()) { j++; continue; }
        if (getIndent(subLine) === 0) break; // 回到顶层了
        subLines.push(subLine);
        j++;
      }

      if (subLines.length > 0 && subLines[0].trim().startsWith('- ')) {
        // 块数组
        result[key] = parseBlockArray(subLines);
      } else if (subLines.length > 0) {
        // 嵌套对象
        result[key] = parseNestedObject(subLines);
      } else {
        result[key] = null;
      }

      i = j;
    }

    return result;
  }

  function parseBlockArray(lines) {
    const arr = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('- ')) continue;
      const val = trimmed.slice(2).trim();

      // 嵌套对象项（affiliate links 等）
      if (val === '') continue;
      arr.push(parseScalar(val));
    }
    return arr;
  }

  function parseNestedObject(lines) {
    const obj = {};
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx === -1) continue;
      const k = trimmed.slice(0, colonIdx).trim();
      const v = trimmed.slice(colonIdx + 1).trim();
      obj[k] = v ? parseScalar(v) : null;
    }
    return obj;
  }

  function parseInlineArray(str) {
    // 处理 [item1, item2, "item3"] 格式
    const inner = str.replace(/^\[/, '').replace(/\].*$/, '');
    return inner.split(',')
      .map(s => parseScalar(s.trim()))
      .filter(s => s !== null && s !== '');
  }

  function parseScalar(raw) {
    if (raw === undefined || raw === null) return null;
    const s = String(raw).trim();
    if (!s || s === 'null' || s === '~') return null;
    if (s === 'true')  return true;
    if (s === 'false') return false;

    // 带引号的字符串（单引号或双引号）
    if ((s.startsWith('"') && s.endsWith('"')) ||
        (s.startsWith("'") && s.endsWith("'"))) {
      return s.slice(1, -1);
    }

    // 数字
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);

    return s;
  }

  function getIndent(line) {
    return line.match(/^(\s*)/)[1].length;
  }

  // ═══════════════════════════════════════════════════════════
  // 数据加载
  // ═══════════════════════════════════════════════════════════

  async function loadIndex() {
    if (_cache.index) return _cache.index;
    try {
      const res = await fetch(INDEX_PATH + '?v=' + Date.now());
      if (!res.ok) throw new Error('index.json 加载失败');
      const data = await res.json();
      _cache.index = data;
      return data;
    } catch (err) {
      console.error('[ArticleEngine] index 加载错误:', err);
      return { articles: [], meta: {} };
    }
  }

  async function loadArticle(slug) {
    if (_cache.articles[slug]) return _cache.articles[slug];
    try {
      const url = `${ARTICLES_PATH}${slug}.md?v=${Date.now()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`文章未找到: ${slug}`);

      const raw = await res.text();
      const { meta, content } = parseFrontMatter(raw);

      // 用 marked 渲染 Markdown
      let html = '';
      if (typeof marked !== 'undefined') {
        marked.setOptions({ gfm: true, breaks: false, pedantic: false });
        // 自定义代码块渲染，添加语言标签
        const renderer = new marked.Renderer();
        renderer.code = function(code, lang) {
          const language = lang || 'text';
          return `<div class="code-block-wrapper" data-lang="${escapeHtml(language)}">
            <div class="code-block-header">
              <span class="code-block-lang">${escapeHtml(language)}</span>
              <button class="copy-btn" onclick="window.copyCode(this)">
                <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                Copy
              </button>
            </div>
            <pre><code class="language-${escapeHtml(language)}">${escapeHtml(code)}</code></pre>
          </div>`;
        };
        html = marked.parse(content, { renderer });
      } else {
        html = `<pre>${escapeHtml(content)}</pre>`;
      }

      const article = { meta, content, html, slug };
      _cache.articles[slug] = article;
      return article;
    } catch (err) {
      console.error('[ArticleEngine] 文章加载错误:', err);
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // 文章查询 API
  // ═══════════════════════════════════════════════════════════

  async function getPublishedArticles() {
    const index = await loadIndex();
    return (index.articles || [])
      .filter(a => a.status === 'published')
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  async function getFeaturedArticle() {
    const articles = await getPublishedArticles();
    return articles.find(a => a.featured) || articles[0] || null;
  }

  async function getTrendingArticles(limit = 5) {
    const articles = await getPublishedArticles();
    return [...articles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, limit);
  }

  async function getArticlesByCategory(category, limit = 20) {
    const articles = await getPublishedArticles();
    const filtered = category === 'All' ? articles : articles.filter(a => a.category === category);
    return filtered.slice(0, limit);
  }

  async function getRelatedArticles(slug, category, limit = 3) {
    const articles = await getPublishedArticles();
    return articles.filter(a => a.slug !== slug && a.category === category).slice(0, limit);
  }

  async function searchArticles(query) {
    if (!query || query.trim().length < 2) return [];
    const q = query.toLowerCase().trim();
    const articles = await getPublishedArticles();
    return articles.filter(a =>
      (a.title || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q) ||
      (a.category || '').toLowerCase().includes(q) ||
      (a.keywords || []).some(k => k.toLowerCase().includes(q))
    );
  }

  // ═══════════════════════════════════════════════════════════
  // 工具函数
  // ═══════════════════════════════════════════════════════════

  function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  function calcReadingTime(content) {
    if (!content) return 1;
    return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200));
  }

  function makeExcerpt(content, length = 160) {
    if (!content) return '';
    const clean = content
      .replace(/^---[\s\S]*?---/, '')
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1')
      .replace(/\n+/g, ' ')
      .trim();
    return clean.length > length ? clean.slice(0, length) + '…' : clean;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function categoryColor(cat) {
    const colors = {
      'AI':          'bg-violet-600',
      'Software':    'bg-blue-600',
      'Gadgets':     'bg-emerald-600',
      'Reviews':     'bg-amber-600',
      'Comparisons': 'bg-rose-600',
      'Tutorials':   'bg-cyan-600',
      'News':        'bg-orange-600'
    };
    return colors[cat] || 'bg-slate-600';
  }

  function trackView(slug) {
    try {
      const key = `tp_views_${slug}`;
      localStorage.setItem(key, (parseInt(localStorage.getItem(key) || '0', 10) + 1).toString());
    } catch(e) {}
  }

  function getBasePath() { return BASE_URL; }

  return {
    loadIndex, loadArticle,
    getPublishedArticles, getFeaturedArticle, getTrendingArticles,
    getArticlesByCategory, getRelatedArticles, searchArticles,
    parseFrontMatter,
    formatDate, calcReadingTime, makeExcerpt,
    escapeHtml, categoryColor, trackView, getBasePath
  };

})();
