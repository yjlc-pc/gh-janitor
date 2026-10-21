(() => {
  'use strict';

  // ---------- i18n ----------
  const I18N = {
    zh: {
      'app.title': '仓库清理台',
      'app.loading': '拉取中…',
      'app.subtitle': '{owner} · {n} 个仓库 · 更新于 {time}',
      'app.demoSubtitle': '示例数据 · {n} 个仓库 · 不含任何真实账号',
      'app.failed': '拉取失败：{msg}',
      'a11y.dryrun': '演练模式下只记录，不调用 GitHub 写接口',
      'a11y.refresh': '重新拉取仓库列表',
      'a11y.theme': '切换深色 / 浅色',
      'a11y.lang': 'Switch to English',
      'a11y.select': '选择 {name}',
      'a11y.open': '在 GitHub 打开 {name}',
      dryrun: '演练',
      dryrunOn: '演练模式',
      dryrunOff: '真实执行',
      'filters.all': '全部',
      'filters.active': '活跃',
      'filters.stalled': '停摆',
      'filters.abandoned': '久弃',
      'filters.empty': '空壳',
      'filters.archived': '已归档',
      'hint.active': '30 天内有推送',
      'hint.stalled': '1–6 个月没动',
      'hint.abandoned': '超过半年',
      'hint.empty': '零提交',
      'hint.archived': '只读',
      'summary.repos': '仓库',
      'summary.commits': '自有提交',
      'summary.empty': '空壳',
      'summary.abandoned': '久弃',
      'summary.archived': '已归档',
      'meta.commits': '{n} 提交',
      'meta.daysAgo': '{n} 天前',
      'select.all': '全选 {n}',
      'badge.active': '活跃',
      'badge.stalled': '停摆',
      'badge.abandoned': '久弃',
      'badge.empty': '空壳',
      'badge.archived': '已归档',
      'badge.private': '私有',
      'badge.fork': 'fork',
      'action.archive': '归档',
      'action.unarchive': '取消归档',
      'action.private': '转为私有',
      'action.delete': '删除',
      'action.done.archive': '已归档',
      'action.done.unarchive': '已取消归档',
      'action.done.private': '已转私有',
      'action.done.delete': '已删除',
      'actionbar.none': '未选择',
      'actionbar.selected': '已选 {n} 项',
      'dialog.cancel': '取消',
      'dialog.confirm': '确认',
      'dialog.typeToConfirm': '输入 {text} 以确认',
      'dialog.delete.title': '永久删除 {n} 个仓库？',
      'dialog.delete.body': '删除后仓库、issue、代码全部不可恢复，且无法撤销。',
      'dialog.delete.ok': '永久删除',
      'dialog.batch.title': '{action} {n} 个仓库？',
      'dialog.more': '… 其余 {n} 个',
      'snack.dry': '<strong>演练</strong> {n} 个仓库将执行「{action}」，未调用 GitHub',
      'snack.done': '<strong>{action}</strong> {n} 个仓库',
      'snack.failed': '<strong>{n} 个失败</strong> {msg}',
      'snack.loadFailed': '<strong>拉取失败</strong> {msg}',
      'empty.title': '这里没有仓库',
      'empty.desc': '当前筛选条件下没有匹配项。',
      'file.title': '这个页面需要后端服务',
      'file.body': '当前是以 file:// 方式打开的静态文件，无法读取仓库列表。<br>请运行 <code>python3 server.py</code>，然后访问 http://127.0.0.1:8770/',
    },
    en: {
      'app.title': 'Repository Janitor',
      'app.loading': 'Loading…',
      'app.subtitle': '{owner} · {n} repos · updated {time}',
      'app.demoSubtitle': 'Sample data · {n} repos · no real account',
      'app.failed': 'Failed to load: {msg}',
      'a11y.dryrun': 'Dry run records intent without calling GitHub',
      'a11y.refresh': 'Reload repository list',
      'a11y.theme': 'Toggle dark / light theme',
      'a11y.lang': '切换到中文',
      'a11y.select': 'Select {name}',
      'a11y.open': 'Open {name} on GitHub',
      dryrun: 'Dry run',
      dryrunOn: 'Dry run',
      dryrunOff: 'Live',
      'filters.all': 'All',
      'filters.active': 'Active',
      'filters.stalled': 'Stalled',
      'filters.abandoned': 'Abandoned',
      'filters.empty': 'Empty',
      'filters.archived': 'Archived',
      'hint.active': 'pushed within 30 days',
      'hint.stalled': 'idle 1–6 months',
      'hint.abandoned': 'idle over half a year',
      'hint.empty': 'zero commits',
      'hint.archived': 'read-only',
      'summary.repos': 'repos',
      'summary.commits': 'own commits',
      'summary.empty': 'empty',
      'summary.abandoned': 'abandoned',
      'summary.archived': 'archived',
      'meta.commits': '{n} commits',
      'meta.daysAgo': '{n}d ago',
      'select.all': 'Select {n}',
      'badge.active': 'Active',
      'badge.stalled': 'Stalled',
      'badge.abandoned': 'Abandoned',
      'badge.empty': 'Empty',
      'badge.archived': 'Archived',
      'badge.private': 'Private',
      'badge.fork': 'fork',
      'action.archive': 'Archive',
      'action.unarchive': 'Unarchive',
      'action.private': 'Make private',
      'action.delete': 'Delete',
      'action.done.archive': 'Archived',
      'action.done.unarchive': 'Unarchived',
      'action.done.private': 'Made private',
      'action.done.delete': 'Deleted',
      'actionbar.none': 'Nothing selected',
      'actionbar.selected': '{n} selected',
      'dialog.cancel': 'Cancel',
      'dialog.confirm': 'Confirm',
      'dialog.typeToConfirm': 'Type {text} to confirm',
      'dialog.delete.title': 'Permanently delete {n} repositories?',
      'dialog.delete.body': 'Repositories, issues and code will be gone for good. This cannot be undone.',
      'dialog.delete.ok': 'Delete forever',
      'dialog.batch.title': '{action} {n} repositories?',
      'dialog.more': '…and {n} more',
      'snack.dry': '<strong>Dry run</strong> {n} repos would be {action}, nothing sent to GitHub',
      'snack.done': '<strong>{action}</strong> {n} repos',
      'snack.failed': '<strong>{n} failed</strong> {msg}',
      'snack.loadFailed': '<strong>Load failed</strong> {msg}',
      'empty.title': 'Nothing here',
      'empty.desc': 'No repositories match this filter.',
      'file.title': 'This page needs the backend',
      'file.body': 'You opened a static file over file://, so the repository list cannot be loaded.<br>Run <code>python3 server.py</code> and open http://127.0.0.1:8770/',
    },
  };

  const LANG_KEY = 'gh-janitor-lang';
  const locale = () => (lang === 'zh' ? 'zh-CN' : 'en-US');
  let lang = (() => {
    const forced = new URLSearchParams(location.search).get('lang');
    if (forced === 'zh' || forced === 'en') {
      localStorage.setItem(LANG_KEY, forced);
      return forced;
    }
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
    return (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  })();

  function t(key, vars) {
    const dict = I18N[lang] || I18N.en;
    let s = dict[key] ?? I18N.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
    return s;
  }

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function applyStatic() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('app.title');
    document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll('[data-i18n-title]').forEach((el) => el.setAttribute('title', t(el.dataset.i18nTitle)));
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    $('lang-label').textContent = lang === 'zh' ? 'EN' : '中文';
    $('lang').setAttribute('aria-label', t('a11y.lang'));
    const chip = $('mode-chip');
    if (chip) chip.querySelector('[data-i18n]').textContent = t(state.dryRun ? 'dryrunOn' : 'dryrunOff');
  }

  // ---------- 主题 ----------
  const THEME_KEY = 'gh-janitor-theme';
  const forcedTheme = new URLSearchParams(location.search).get('theme');
  if (forcedTheme === 'light' || forcedTheme === 'dark') localStorage.setItem(THEME_KEY, forcedTheme);
  function applyTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
    $('theme-icon').setAttribute('href', dark ? '#i-sun' : '#i-moon');
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (!localStorage.getItem(THEME_KEY)) applyTheme();
  });
  $('theme').addEventListener('click', () => {
    const dark = !document.documentElement.classList.contains('dark');
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    applyTheme();
  });
  $('lang').addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem(LANG_KEY, lang);
    applyStatic();
    renderSubtitle();
    render();
  });

  // ---------- 状态 ----------
  const state = {
    repos: [],
    filter: 'all',
    selected: new Set(),
    dryRun: true,
    busy: false,
    sub: { kind: 'loading' },
  };

  const GROUPS = [
    { key: 'active' },
    { key: 'stalled' },
    { key: 'abandoned' },
    { key: 'empty' },
    { key: 'archived' },
  ];
  const FILTERS = [{ key: 'all' }, ...GROUPS];

  // ---------- 数据 ----------
  const DEMO = [
    { name: 'orbit-timer', private: false, archived: false, fork: false, description: 'A Material Design 3 pomodoro timer built with Flutter', language: 'Dart', size_kb: 2388, pushed_at: '2026-10-18T09:12:00Z', created_at: '2026-09-02T10:00:00Z', days_idle: 3, commits: 26, category: 'active' },
    { name: 'dotfiles', private: false, archived: false, fork: false, description: '', language: 'Shell', size_kb: 412, pushed_at: '2026-10-15T03:00:00Z', created_at: '2024-03-01T08:00:00Z', days_idle: 6, commits: 143, category: 'active' },
    { name: 'notes-sync', private: true, archived: false, fork: false, description: 'Markdown note sync across devices', language: 'Kotlin', size_kb: 26651, pushed_at: '2026-08-03T11:20:00Z', created_at: '2026-08-03T09:00:00Z', days_idle: 79, commits: 1, category: 'stalled' },
    { name: 'weather-cli', private: false, archived: false, fork: false, description: 'Terminal weather with a local data source', language: 'Python', size_kb: 94, pushed_at: '2026-06-11T14:00:00Z', created_at: '2026-05-02T10:00:00Z', days_idle: 132, commits: 19, category: 'stalled' },
    { name: 'old-blog', private: false, archived: false, fork: false, description: '', language: 'HTML', size_kb: 8685, pushed_at: '2025-01-14T07:40:00Z', created_at: '2024-12-19T06:00:00Z', days_idle: 645, commits: 42, category: 'abandoned' },
    { name: 'hackathon-demo', private: false, archived: false, fork: false, description: 'Smart traffic light controller (prototype)', language: 'HTML', size_kb: 5, pushed_at: '2025-05-02T02:10:00Z', created_at: '2025-05-02T02:00:00Z', days_idle: 537, commits: 2, category: 'abandoned' },
    { name: 'img-tool', private: true, archived: false, fork: true, description: 'Forked: batch image utility', language: 'Python', size_kb: 1204, pushed_at: '2024-10-18T05:00:00Z', created_at: '2024-10-13T05:00:00Z', days_idle: 733, commits: 7, category: 'abandoned' },
    { name: 'scratch', private: false, archived: false, fork: false, description: '', language: '', size_kb: 0, pushed_at: '2024-11-16T09:00:00Z', created_at: '2024-11-16T09:00:00Z', days_idle: 704, commits: 0, category: 'empty' },
    { name: 'test-repo', private: false, archived: false, fork: false, description: '', language: '', size_kb: 0, pushed_at: '2023-08-14T09:00:00Z', created_at: '2023-08-14T09:00:00Z', days_idle: 1164, commits: 0, category: 'empty' },
    { name: 'legacy-scripts', private: false, archived: true, fork: false, description: 'Archived: early automation scripts', language: 'Python', size_kb: 320, pushed_at: '2022-03-09T09:00:00Z', created_at: '2021-12-01T09:00:00Z', days_idle: 1687, commits: 58, category: 'archived' },
  ].map((r) => ({ ...r, url: 'https://github.com/' }));

  async function load(refresh = false) {
    if (new URLSearchParams(location.search).get('demo') === '1') {
      state.repos = DEMO;
      state.sub = { kind: 'demo', n: DEMO.length };
      renderSubtitle();
      render();
      return;
    }
    state.sub = { kind: 'loading' };
    renderSubtitle();
    try {
      const r = await fetch('/api/repos' + (refresh ? '?refresh=1' : ''));
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'request failed');
      state.repos = data.repos;
      state.sub = {
        kind: 'data',
        owner: data.owner,
        n: data.repos.length,
        time: new Date(data.fetched_at * 1000).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }),
      };
      const names = new Set(data.repos.map((x) => x.name));
      [...state.selected].forEach((n) => names.has(n) || state.selected.delete(n));
      renderSubtitle();
      render();
    } catch (e) {
      state.sub = { kind: 'failed', msg: e.message };
      renderSubtitle();
      snack(t('snack.loadFailed', { msg: esc(e.message) }));
    }
  }

  function renderSubtitle() {
    const s = state.sub;
    if (s.kind === 'loading') $('subtitle').textContent = t('app.loading');
    else if (s.kind === 'demo') $('subtitle').textContent = t('app.demoSubtitle', { n: s.n });
    else if (s.kind === 'data') $('subtitle').textContent = t('app.subtitle', { owner: s.owner, n: s.n, time: s.time });
    else $('subtitle').textContent = t('app.failed', { msg: s.msg });
  }

  // ---------- 渲染 ----------
  function visible() {
    if (state.filter === 'all') return state.repos;
    return state.repos.filter((r) => r.category === state.filter);
  }

  function render() {
    const counts = { all: state.repos.length };
    GROUPS.forEach((g) => (counts[g.key] = state.repos.filter((r) => r.category === g.key).length));

    document.querySelectorAll('[data-count]').forEach((el) => {
      el.textContent = counts[el.dataset.count] ?? 0;
    });
    document.querySelectorAll('.rail__item').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.filter === state.filter);
      el.setAttribute('aria-pressed', el.dataset.filter === state.filter);
    });
    $('chips').innerHTML = FILTERS.map(
      (f) => `<button class="chip${f.key === state.filter ? ' is-active' : ''}" data-filter="${f.key}" role="tab" aria-selected="${f.key === state.filter}">
        ${esc(t('filters.' + f.key))}<span class="label-small">${counts[f.key] ?? 0}</span></button>`
    ).join('');

    renderSummary(counts);

    const list = visible();
    const wrap = $('list');
    wrap.innerHTML = '';
    if (!list.length) {
      $('empty').hidden = false;
      return;
    }
    $('empty').hidden = true;

    const groups = state.filter === 'all' ? GROUPS : GROUPS.filter((g) => g.key === state.filter);
    for (const g of groups) {
      const items = list.filter((r) => r.category === g.key).sort((a, b) => b.days_idle - a.days_idle);
      if (!items.length) continue;
      const section = document.createElement('section');
      section.className = 'group';
      section.innerHTML = `
        <div class="group__head">
          <h2 class="title-small">${esc(t('filters.' + g.key))}</h2>
          <span class="body-small">${esc(t('hint.' + g.key))}</span>
          <span class="group__line"></span>
          <button class="btn btn--text" data-select-group="${g.key}">${esc(t('select.all', { n: items.length }))}</button>
        </div>
        <div class="list">${items.map(card).join('')}</div>`;
      wrap.appendChild(section);
    }
    renderActions();
  }

  function renderSummary(c) {
    const own = state.repos.filter((r) => !r.fork).reduce((s, r) => s + (r.commits || 0), 0);
    $('summary').innerHTML = `
      <div class="summary__item"><span class="summary__num">${c.all}</span><span class="body-small">${esc(t('summary.repos'))}</span></div>
      <div class="summary__item"><span class="summary__num">${own}</span><span class="body-small">${esc(t('summary.commits'))}</span></div>
      <div class="summary__item"><span class="summary__num">${c.empty}</span><span class="body-small">${esc(t('summary.empty'))}</span></div>
      <div class="summary__item"><span class="summary__num ${c.abandoned ? 'summary__num--alert' : ''}">${c.abandoned}</span><span class="body-small">${esc(t('summary.abandoned'))}</span></div>
      <div class="summary__item"><span class="summary__num">${c.archived}</span><span class="body-small">${esc(t('summary.archived'))}</span></div>`;
  }

  function card(r) {
    const selected = state.selected.has(r.name);
    const date = r.pushed_at.slice(0, 10);
    const size = r.size_kb < 1024 ? `${r.size_kb} KB` : `${(r.size_kb / 1024).toFixed(1)} MB`;
    const commits = r.commits === null || r.commits === undefined ? '?' : r.commits;
    return `
      <article class="card${selected ? ' is-selected' : ''}" data-repo="${esc(r.name)}">
        <label class="check" title="${esc(t('a11y.select', { name: r.name }))}">
          <input type="checkbox" data-check="${esc(r.name)}" ${selected ? 'checked' : ''}>
          <span class="check__box"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg></span>
        </label>
        <div class="card__body">
          <div class="card__title">
            <span class="card__name">${esc(r.name)}</span>
            <span class="badge badge--${r.category}">${esc(t('badge.' + r.category))}</span>
            ${r.private ? `<span class="badge badge--private">${esc(t('badge.private'))}</span>` : ''}
            ${r.fork ? `<span class="badge badge--fork">${esc(t('badge.fork'))}</span>` : ''}
          </div>
          ${r.description ? `<p class="card__desc">${esc(r.description)}</p>` : ''}
          <div class="card__meta">
            <span>${esc(t('meta.commits', { n: commits }))}</span>
            <span>${date}</span>
            <span>${esc(t('meta.daysAgo', { n: r.days_idle }))}</span>
            ${r.language ? `<span>${esc(r.language)}</span>` : ''}
            <span>${size}</span>
          </div>
        </div>
        <div class="card__actions">
          <a class="mini-btn" href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(t('a11y.open', { name: r.name }))}" aria-label="${esc(t('a11y.open', { name: r.name }))}">
            <svg class="icon" aria-hidden="true"><use href="#i-link"/></svg>
          </a>
          ${r.archived
            ? `<button class="mini-btn" data-act="unarchive" title="${esc(t('action.unarchive'))}" aria-label="${esc(t('action.unarchive'))}"><svg class="icon" aria-hidden="true"><use href="#i-refresh"/></svg></button>`
            : `<button class="mini-btn" data-act="archive" title="${esc(t('action.archive'))}" aria-label="${esc(t('action.archive'))}"><svg class="icon" aria-hidden="true"><use href="#i-archive"/></svg></button>`}
          <button class="mini-btn mini-btn--danger" data-act="delete" title="${esc(t('action.delete'))}" aria-label="${esc(t('action.delete'))}"><svg class="icon" aria-hidden="true"><use href="#i-delete"/></svg></button>
        </div>
      </article>`;
  }

  function renderActions() {
    const n = state.selected.size;
    $('sel-count').textContent = n ? t('actionbar.selected', { n }) : t('actionbar.none');
    document.querySelectorAll('[data-batch]').forEach((b) => (b.disabled = n === 0 || state.busy));
    const chip = $('mode-chip');
    chip.classList.toggle('is-live', !state.dryRun);
    chip.querySelector('span').textContent = t(state.dryRun ? 'dryrunOn' : 'dryrunOff');
  }

  // ---------- 交互 ----------
  $('list').addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-check]');
    if (!cb) return;
    syncCard(cb);
    renderActions();
  });

  function syncCard(cb) {
    const name = cb.dataset.check;
    cb.checked ? state.selected.add(name) : state.selected.delete(name);
    const cardEl = cb.closest('.card');
    if (cardEl) cardEl.classList.toggle('is-selected', cb.checked);
  }

  $('list').addEventListener('click', (e) => {
    const groupBtn = e.target.closest('[data-select-group]');
    if (groupBtn) {
      const key = groupBtn.dataset.selectGroup;
      const items = state.repos.filter((r) => r.category === key);
      const allIn = items.every((r) => state.selected.has(r.name));
      items.forEach((r) => (allIn ? state.selected.delete(r.name) : state.selected.add(r.name)));
      render();
      return;
    }
    const actBtn = e.target.closest('[data-act]');
    if (actBtn) {
      const name = actBtn.closest('.card').dataset.repo;
      run([name], actBtn.dataset.act);
      return;
    }
    const cardEl = e.target.closest('.card');
    if (cardEl && !e.target.closest('a, button, .check')) {
      const cb = cardEl.querySelector('input[data-check]');
      cb.checked = !cb.checked;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  document.querySelector('.rail').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (b) { state.filter = b.dataset.filter; render(); }
  });
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (b) { state.filter = b.dataset.filter; render(); }
  });

  document.querySelectorAll('[data-batch]').forEach((b) =>
    b.addEventListener('click', () => run([...state.selected], b.dataset.batch))
  );

  $('dryrun').addEventListener('change', (e) => { state.dryRun = e.target.checked; renderActions(); });
  $('refresh').addEventListener('click', () => load(true));

  // ---------- 执行 ----------
  async function run(names, action) {
    if (!names.length || state.busy) return;
    if (!state.dryRun) {
      const ok = await confirmAction(names, action);
      if (!ok) return;
    }
    state.busy = true;
    renderActions();
    const results = [];
    for (const repo of names) {
      try {
        const r = await fetch('/api/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Janitor': '1' },
          body: JSON.stringify({ repo, action, dry_run: state.dryRun }),
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || 'failed');
        results.push({ repo, ok: true });
      } catch (e) {
        results.push({ repo, ok: false, error: e.message });
      }
    }
    state.busy = false;
    const bad = results.filter((x) => !x.ok);
    const label = t('action.' + action);
    if (state.dryRun) {
      snack(t('snack.dry', { n: names.length, action: esc(label) }));
    } else if (!bad.length) {
      names.forEach((n) => state.selected.delete(n));
      snack(t('snack.done', { action: esc(t('action.done.' + action)), n: names.length }));
      await load(true);
    } else {
      snack(t('snack.failed', { n: bad.length, msg: esc(bad[0].error) }));
      await load(true);
    }
    render();
  }

  // ---------- 对话框 ----------
  let dialogResolve = null;
  function openDialog({ title, html, requireText, okLabel, danger = false }) {
    $('dlg-title').textContent = title;
    $('dlg-body').innerHTML = html;
    $('dlg-field').hidden = !requireText;
    $('dlg-input').value = '';
    $('dlg-ok').textContent = okLabel || t('dialog.confirm');
    $('dlg-ok').className = 'btn ' + (danger ? 'btn--danger' : 'btn--filled');
    $('dlg-ok').disabled = !!requireText;
    if (requireText) {
      $('dlg-field-label').textContent = t('dialog.typeToConfirm', { text: requireText });
      $('dlg-input').dataset.expect = requireText;
    }
    $('scrim').hidden = false;
    $('dialog').hidden = false;
    setTimeout(() => (requireText ? $('dlg-input') : $('dlg-ok')).focus(), 30);
    return new Promise((res) => (dialogResolve = res));
  }
  function closeDialog(v) {
    $('scrim').hidden = true;
    $('dialog').hidden = true;
    dialogResolve && dialogResolve(v);
    dialogResolve = null;
  }
  $('dlg-cancel').addEventListener('click', () => closeDialog(false));
  $('scrim').addEventListener('click', () => closeDialog(false));
  $('dlg-input').addEventListener('input', (e) => {
    $('dlg-ok').disabled = e.target.value.trim() !== e.target.dataset.expect;
  });
  $('dlg-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !$('dlg-ok').disabled) closeDialog(true);
  });
  $('dlg-ok').addEventListener('click', () => closeDialog(true));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('dialog').hidden) closeDialog(false);
  });

  function confirmAction(names, action) {
    const list = names.slice(0, 8).map((n) => `<li>${esc(n)}</li>`).join('');
    const more = names.length > 8 ? `<li>${esc(t('dialog.more', { n: names.length - 8 }))}</li>` : '';
    if (action === 'delete') {
      return openDialog({
        title: t('dialog.delete.title', { n: names.length }),
        html: `${esc(t('dialog.delete.body'))}<ul>${list}${more}</ul>`,
        requireText: 'DELETE',
        okLabel: t('dialog.delete.ok'),
        danger: true,
      });
    }
    return openDialog({
      title: t('dialog.batch.title', { action: esc(t('action.' + action)), n: names.length }),
      html: `<ul>${list}${more}</ul>`,
      okLabel: t('action.' + action),
    });
  }

  // ---------- Snackbar ----------
  let snackTimer;
  function snack(html) {
    const el = $('snackbar');
    el.innerHTML = html;
    el.hidden = false;
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => (el.hidden = true), 6000);
  }

  // ---------- 启动 ----------
  applyStatic();
  if (location.protocol === 'file:') {
    document.body.innerHTML = `<div class="empty"><h1 class="headline-small">${esc(t('file.title'))}</h1><p class="body-medium">${t('file.body')}</p></div>`;
    return;
  }
  load();
})();
