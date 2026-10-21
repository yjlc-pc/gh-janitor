(() => {
  'use strict';

  // 直接用 file:// 打开静态文件时没有后端，明确提示而不是让它去 fetch file://
  if (location.protocol === 'file:') {
    document.body.innerHTML =
      '<div class="empty">' +
      '<h1 class="headline-small">这个页面需要后端服务</h1>' +
      '<p class="body-medium">当前是以 file:// 方式打开的静态文件，无法读取仓库列表。<br>' +
      '请运行 <code>python3 server.py</code>，然后访问 http://127.0.0.1:8770/</p>' +
      '</div>';
    return;
  }

  const state = {
    repos: [],
    filter: 'all',
    selected: new Set(),
    dryRun: true,
    busy: false,
  };

  const GROUPS = [
    { key: 'active', label: '活跃', hint: '30 天内有推送' },
    { key: 'stalled', label: '停摆', hint: '1–6 个月没动' },
    { key: 'abandoned', label: '久弃', hint: '超过半年' },
    { key: 'empty', label: '空壳', hint: '零提交' },
    { key: 'archived', label: '已归档', hint: '只读' },
  ];
  const FILTERS = [{ key: 'all', label: '全部' }, ...GROUPS.map((g) => ({ key: g.key, label: g.label }))];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- 主题 ----------
  const THEME_KEY = 'gh-janitor-theme';
  const forced = new URLSearchParams(location.search).get('theme');
  if (forced === 'light' || forced === 'dark') localStorage.setItem(THEME_KEY, forced);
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

  // ---------- 数据 ----------
  async function load(refresh = false) {
    $('subtitle').textContent = 'yjlc-pc · 拉取中…';
    try {
      const r = await fetch('/api/repos' + (refresh ? '?refresh=1' : ''));
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || '请求失败');
      state.repos = data.repos;
      $('subtitle').textContent = `yjlc-pc · ${data.repos.length} 个仓库 · 更新于 ${new Date(data.fetched_at * 1000).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
      // 清掉已不存在的选中项
      const names = new Set(data.repos.map((x) => x.name));
      [...state.selected].forEach((n) => names.has(n) || state.selected.delete(n));
      render();
    } catch (e) {
      $('subtitle').textContent = '拉取失败：' + e.message;
      snack(`<strong>拉取失败</strong> ${esc(e.message)}`);
    }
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
        ${esc(f.label)}<span class="label-small">${counts[f.key] ?? 0}</span></button>`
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
          <h2 class="title-small">${esc(g.label)}</h2>
          <span class="body-small">${esc(g.hint)}</span>
          <span class="group__line"></span>
          <button class="btn btn--text" data-select-group="${g.key}">全选 ${items.length}</button>
        </div>
        <div class="list">${items.map(card).join('')}</div>`;
      wrap.appendChild(section);
    }
    renderActions();
  }

  function renderSummary(c) {
    const idle = state.repos.filter((r) => !r.fork).reduce((s, r) => s + (r.commits || 0), 0);
    $('summary').innerHTML = `
      <div class="summary__item"><span class="summary__num">${c.all}</span><span class="body-small">仓库</span></div>
      <div class="summary__item"><span class="summary__num">${idle}</span><span class="body-small">自有提交</span></div>
      <div class="summary__item"><span class="summary__num">${c.empty}</span><span class="body-small">空壳</span></div>
      <div class="summary__item"><span class="summary__num ${c.abandoned ? 'summary__num--alert' : ''}">${c.abandoned}</span><span class="body-small">久弃</span></div>
      <div class="summary__item"><span class="summary__num">${c.archived}</span><span class="body-small">已归档</span></div>`;
  }

  const BADGE = {
    active: ['badge--active', '活跃'],
    stalled: ['badge--stalled', '停摆'],
    abandoned: ['badge--abandoned', '久弃'],
    empty: ['badge--empty', '空壳'],
    archived: ['badge--archived', '已归档'],
  };

  function card(r) {
    const [cls, label] = BADGE[r.category];
    const selected = state.selected.has(r.name);
    const date = r.pushed_at.slice(0, 10);
    const size = r.size_kb < 1024 ? `${r.size_kb} KB` : `${(r.size_kb / 1024).toFixed(1)} MB`;
    return `
      <article class="card${selected ? ' is-selected' : ''}" data-repo="${esc(r.name)}">
        <label class="check" title="选择 ${esc(r.name)}">
          <input type="checkbox" data-check="${esc(r.name)}" ${selected ? 'checked' : ''}>
          <span class="check__box"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg></span>
        </label>
        <div class="card__body">
          <div class="card__title">
            <span class="card__name">${esc(r.name)}</span>
            <span class="badge ${cls}">${label}</span>
            ${r.private ? '<span class="badge badge--private">私有</span>' : ''}
            ${r.fork ? '<span class="badge badge--fork">fork</span>' : ''}
          </div>
          ${r.description ? `<p class="card__desc">${esc(r.description)}</p>` : ''}
          <div class="card__meta">
            <span>${r.commits ?? '?'} 提交</span>
            <span>${date}</span>
            <span>${r.days_idle} 天前</span>
            ${r.language ? `<span>${esc(r.language)}</span>` : ''}
            <span>${size}</span>
          </div>
        </div>
        <div class="card__actions">
          <a class="mini-btn" href="${esc(r.url)}" target="_blank" rel="noopener" title="在 GitHub 打开" aria-label="打开 ${esc(r.name)}">
            <svg class="icon" aria-hidden="true"><use href="#i-link"/></svg>
          </a>
          ${r.archived
            ? `<button class="mini-btn" data-act="unarchive" title="取消归档" aria-label="取消归档"><svg class="icon" aria-hidden="true"><use href="#i-refresh"/></svg></button>`
            : `<button class="mini-btn" data-act="archive" title="归档" aria-label="归档"><svg class="icon" aria-hidden="true"><use href="#i-archive"/></svg></button>`}
          <button class="mini-btn mini-btn--danger" data-act="delete" title="删除" aria-label="删除"><svg class="icon" aria-hidden="true"><use href="#i-delete"/></svg></button>
        </div>
      </article>`;
  }

  function renderActions() {
    const n = state.selected.size;
    $('sel-count').textContent = n ? `已选 ${n} 项` : '未选择';
    document.querySelectorAll('[data-batch]').forEach((b) => (b.disabled = n === 0 || state.busy));
    const chip = $('mode-chip');
    chip.classList.toggle('is-live', !state.dryRun);
    chip.querySelector('span').textContent = state.dryRun ? '演练模式' : '真实执行';
  }

  // ---------- 交互 ----------
  // 复选框状态统一由 change 事件驱动：label 的原生激活已经翻转过 input，
  // 这里再手动翻转会互相抵消（点方框没反应，只有点 label 空白处才生效）。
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
      const action = actBtn.dataset.act;
      run([name], action);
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
  const LABEL = { archive: '归档', unarchive: '取消归档', private: '转为私有', delete: '删除' };
  const DONE = { archive: '已归档', unarchive: '已取消归档', private: '已转私有', delete: '已删除' };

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
        if (!r.ok) throw new Error(data.error || '失败');
        results.push({ repo, ok: true });
      } catch (e) {
        results.push({ repo, ok: false, error: e.message });
      }
    }
    state.busy = false;
    const bad = results.filter((x) => !x.ok);
    if (state.dryRun) {
      snack(`<strong>演练</strong> ${names.length} 个仓库将执行「${LABEL[action] || action}」，未调用 GitHub`);
    } else {
      if (!bad.length) {
        names.forEach((n) => state.selected.delete(n));
        snack(`<strong>${DONE[action] || action}</strong> ${names.length} 个仓库`);
        await load(true);
      } else {
        snack(`<strong>${bad.length} 个失败</strong> ${esc(bad[0].error)}`);
        await load(true);
      }
    }
    render();
  }

  // ---------- 对话框 ----------
  let dialogResolve = null;
  function openDialog({ title, html, requireText, okLabel = '确认', danger = false }) {
    $('dlg-title').textContent = title;
    $('dlg-body').innerHTML = html;
    $('dlg-field').hidden = !requireText;
    $('dlg-input').value = '';
    $('dlg-ok').textContent = okLabel;
    $('dlg-ok').className = 'btn ' + (danger ? 'btn--danger' : 'btn--filled');
    $('dlg-ok').disabled = !!requireText;
    if (requireText) {
      $('dlg-field-label').textContent = `输入 ${requireText} 以确认`;
      $('dlg-input').dataset.expect = requireText;
    }
    $('scrim').hidden = false;
    $('dialog').hidden = false;
    if (requireText) setTimeout(() => $('dlg-input').focus(), 30);
    else setTimeout(() => $('dlg-ok').focus(), 30);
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
    const more = names.length > 8 ? `<li>… 其余 ${names.length - 8} 个</li>` : '';
    if (action === 'delete') {
      return openDialog({
        title: `永久删除 ${names.length} 个仓库？`,
        html: `删除后仓库、issue、代码全部不可恢复，且无法撤销。<ul>${list}${more}</ul>`,
        requireText: 'DELETE',
        okLabel: '永久删除',
        danger: true,
      });
    }
    return openDialog({
      title: `${LABEL[action]} ${names.length} 个仓库？`,
      html: `<ul>${list}${more}</ul>`,
      okLabel: LABEL[action],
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

  load();
})();
