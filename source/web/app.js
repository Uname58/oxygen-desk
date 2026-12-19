'use strict';
const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const icons = {
  home: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  agent:
    'M8 4h8a2 2 0 0 1 2 2v4a6 6 0 1 1-12 0V6a2 2 0 0 1 2-2z M9 9v1m6-1v1 M12 4V2 M4 21c0-5 16-5 16 0 M3 8v3m18-3v3',
  logs: 'M4 4h16v16H4z M8 9l3 3-3 3m5 0h3',
  costs: 'M3 8h16v12H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12v4 M21 12h-5a2 2 0 0 0 0 4h5z',
  reports: 'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6m-6 4h4',
  backup: 'M20 6c0 4-16 4-16 0s16-4 16 0z M4 6v12c0 4 16 4 16 0V6 M4 12c0 4 16 4 16 0',
  local: 'M3 4h18v13H3z M12 17v4m-5 0h10',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  right: 'M9 6l6 6-6 6',
  plus: 'M12 5v14 M5 12h14',
  x: 'M6 6l12 12M6 18L18 6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  edit: 'M4 16 17 3l4 4L8 20H4z M14 6l4 4',
  cpu: 'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  ram: 'M3 6h18v12H3z M7 10v4m5-4v4m5-4v4M7 18v2m5-2v2m5-2v2',
  gpu: 'M3 6h18v11H3z M1 3v17m5-3v2h8v-2 M13 11.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0zM16 10h2m-2 3h2',
  tokens: 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10M7.5 4.5l9 5',
  check: 'M4 12l5 5L20 6',
  download: 'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
  upload: 'M12 15V3m-5 5 5-5 5 5 M4 15v5h16v-5',
  review: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
  calendar: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
};
const icon = (key, n = 18) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const btn = (action, label, key = '', cls = 'btn', id = '') =>
  `<button type="button" ${cls === 'iconBtn' ? 'aria-label="' + (action === 'close' ? '关闭' : '编辑档案') + '"' : ''} data-action="${action}" data-id="${esc(id)}" class="${cls}">${key ? icon(key, 16) : ''}${label}</button>`;
const link = (action, label, id = '') => btn(action, label + icon('right', 15), '', 'link', id);
const tabs = {
  home: '工作概览',
  agent: 'Agent 档案',
  logs: '日志中心',
  costs: '费用统计',
  reports: '报告与审核',
  backup: '数据与备份',
};
const statuses = ['未登记', '使用中', '闲置', '异常', '已停用'],
  reviews = ['待审核', '已通过', '需修改'];
const colors = ['#eb5b31', '#4877e5', '#8955ce', '#068673', '#c48213', '#33849f', '#b94986', '#596778'];
const fmt = (n) => n.toLocaleString('zh-HK');
const money = (n) =>
  (n / 100).toLocaleString('zh-HK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const uid = () => crypto.randomUUID();
const day = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
const monthNow = () => day().slice(0, 7);
const niceDay = (d) => `${+d.slice(5, 7)} 月 ${+d.slice(8)} 日`;
const isFile = location.protocol === 'file:';
const choices = (pairs, cur) =>
  pairs
    .map(([v, t]) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(t)}</option>`)
    .join('');
const states = (list, cur) =>
  choices(
    list.map((x) => [x, x]),
    cur,
  );
const agentOpts = (cur, all = false) =>
  choices([...(all ? [['', '全部 Agent']] : []), ...data.agents.map((a) => [a.id, a.name])], cur);
const emptyData = () => ({
  version: 1,
  rev: 0,
  agents: ['Oxygen / Muse', 'Zcode', 'ARTEX', 'Antigravity', 'Devin'].map((name, i) => ({
    name,
    id: uid(),
    status: statuses[0],
    color: i,
    note: '',
    updated: '',
  })),
  entries: [],
});
let monthFilter = '',
  data,
  db,
  page = 'home',
  filter = '',
  query = '',
  reviewFilter = '',
  month = monthNow(),
  offset = 0,
  samples = [],
  connected = false,
  toastTimer,
  locked = false;
const modal = $('#modal');
function notify(msg) {
  clearTimeout(toastTimer);
  $('#toast').textContent = msg;
  toastTimer = setTimeout(() => ($('#toast').textContent = ''), 3000);
}
function error(msg) {
  if (modal.open && $('#err')) $('#err').textContent = msg;
  else {
    $('#notice').hidden = false;
    $('#notice').textContent = msg;
  }
}
function validDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
function valid(d) {
  const ids = new Set(),
    names = new Set();
  const str = (v, n) => typeof v === 'string' && v.length <= n;
  const idOk = (id) => str(id, 50) && /^[a-f0-9-]{36}$/.test(id) && !ids.has(id) && !!ids.add(id);
  if (
    d?.version !== 1 ||
    !Number.isSafeInteger(d.rev) ||
    d.rev < 0 ||
    !Array.isArray(d.agents) ||
    !Array.isArray(d.entries) ||
    d.agents.length < 1 ||
    d.agents.length > 200 ||
    d.entries.length > 50000
  )
    return false;
  for (const a of d.agents) {
    if (
      !a ||
      !idOk(a.id) ||
      !str(a.name, 36) ||
      !a.name.trim() ||
      names.has(a.name.toLowerCase()) ||
      !statuses.includes(a.status) ||
      !str(a.note, 400) ||
      !colors[a.color] ||
      !Number.isInteger(a.color) ||
      !(a.updated === '' || validDate(a.updated))
    )
      return false;
    names.add(a.name.toLowerCase());
  }
  const agents = new Set(ids);
  for (const e of d.entries) {
    if (
      !e ||
      !idOk(e.id) ||
      !agents.has(e.agent) ||
      !['log', 'report'].includes(e.kind) ||
      !validDate(e.date) ||
      !Number.isSafeInteger(e.time) ||
      !str(e.title, 100) ||
      !e.title.trim() ||
      !str(e.body, 200000) ||
      !reviews.includes(e.review) ||
      !str(e.reason, 1000)
    )
      return false;
    if (
      !Number.isInteger(e.cents) ||
      e.cents < 0 ||
      e.cents > 1e10 ||
      !Number.isInteger(e.tokens) ||
      e.tokens < 0 ||
      e.tokens > 1e11
    )
      return false;
    if (e.kind === 'report' && (e.cents || e.tokens)) return false;
  }
  return true;
}

const profiles = {
  general: ['通用', '背景', '本次变更', '结果', '待确认事项'],
  game: ['游戏开发', '版本与场景', '玩法或美术变更', '试玩环境', '预期与实际表现', '待修复问题'],
  finance: [
    '量化交易',
    '策略版本',
    '数据来源与时间区间',
    '交易成本假设',
    '样本外表现',
    '最大回撤',
    '局限与备注',
  ],
  build: ['工程开发', '模块和版本', '环境与依赖', '变更摘要', '构建与测试结果', '遗留问题'],
};
const defaults = [
  { id: 'state', name: '通用工作区', type: 'general' },
  { id: 'game', name: '游戏开发', type: 'game' },
  { id: 'finance', name: '量化交易', type: 'finance' },
  { id: 'engineering', name: '工程开发', type: 'build' },
];
let spaces = [],
  current;
function showSpaces() {
  const slot = $('#spaces');
  slot.innerHTML = `<div class="between"><label for="spaceSelect">当前工作区</label><div class="row"><button type="button" title="工作区设置" aria-label="工作区设置" data-action="spaceEdit">${icon('edit', 15)}</button><button type="button" title="新建工作区" aria-label="新建工作区" data-action="spaceNew">${icon('plus', 19)}</button></div></div>
  <select id="spaceSelect" aria-label="切换工作区">${choices(
    spaces.map((s) => [s.id, s.name]),
    current.id,
  )}</select>`;
  $('#spaceSelect').onchange = (event) => {
    const id = event.target.value;
    event.target.value = current.id;
    if (!locked) loadSpace(id);
  };
}
// The original 'state' key is also the general workspace. No v1.0 data rewrite.
function loadSpace(requested, change = null) {
  return new Promise((resolve, reject) => {
    if (locked) {
      resolve();
      return;
    }
    locked = true;
    const tx = db.transaction('desk', 'readwrite'),
      store = tx.objectStore('desk');
    const readIndex = store.get('catalog');
    let index,
      active,
      loaded,
      reason = '';
    function cancel(message) {
      reason = message;
      tx.abort();
    }
    readIndex.onsuccess = () => {
      const saved = readIndex.result || { spaces: defaults, last: 'state' };
      index = saved.spaces;
      const id = requested || saved.last;
      if (change) {
        if (index.some((x) => x.id !== id && x.name.toLowerCase() === change.name.toLowerCase()))
          return cancel('工作区名称重复，请换一个名称。');
        if (change.create) index.push({ id, name: change.name, type: change.type });
        else {
          const old = index.find((v) => v.id === id);
          if (!old || old.name !== current.name || old.type !== current.type)
            return cancel('工作区已被其他窗口修改，请刷新后再试。');
          old.name = change.name;
          old.type = change.type;
        }
      }
      active = index.find((v) => v.id === id);
      if (!active) return cancel('没有找到这个工作区，请刷新后再试。');
      const read = store.get(id);
      read.onsuccess = () => {
        loaded = read.result ?? emptyData();
        if (!valid(loaded)) return cancel('此工作区数据无法读取，已保留原始数据。');
        if (read.result === undefined) store.add(loaded, id);
        store.put({ spaces: index, last: id }, 'catalog');
      };
    };
    tx.onabort = () => {
      locked = false;
      if (!current) {
        reject(tx.error);
        return;
      }
      error(reason || '无法切换工作区，请检查本地存储空间。');
      resolve();
    };
    tx.oncomplete = () => {
      locked = false;
      const first = !current;
      spaces = index;
      current = active;
      data = loaded;
      if (!first) {
        modal.close();
        $('#notice').hidden = true;
        nav(change?.create ? 'home' : page);
        notify('当前工作区 · ' + active.name);
      }
      resolve();
    };
  });
}
function spaceEdit(create) {
  const selected = create ? 'general' : current.type;
  show(
    create ? '新建工作区' : '工作区设置',
    `<label>工作区名称<input name="spaceName" maxlength="32" required value="${create ? '' : esc(current.name)}" placeholder="例如：派对游戏原型"></label>
  <label>记录模板<select name="profile">${choices(
    Object.entries(profiles).map(([id, v]) => [id, v[0]]),
    selected,
  )}</select></label>
  <small>${create ? '新工作区有独立的档案、日志、费用和报告，不复制已有记录。' : '更改名称或模板不影响已保存的记录。'}模板只提供手动填写的栏目。</small>
  ${endForm(create ? '创建并切换' : '保存设置')}`,
    (f) => {
      const name = f.get('spaceName').trim();
      if (!name) return error('请填写工作区名称。');
      loadSpace(create ? uid() : current.id, { create, name, type: f.get('profile') });
    },
  );
}
function template() {
  const field = $('#body');
  const outline = profiles[current.type]
    .slice(1)
    .map((s) => '【' + s + '】\n')
    .join('\n');
  const content = (field.value ? field.value + '\n\n' : '') + outline;
  if (content.length > field.maxLength) return error('内容已超过正文长度限制。');
  field.value = content;
  field.focus();
  const pos = content.indexOf('\n', content.length - outline.length) + 1;
  field.setSelectionRange(pos, pos);
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('OxygenDesk', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('desk');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      db = req.result;
      loadSpace().then(resolve, reject);
    };
  });
}
function save(next, msg = '已保存') {
  if (locked) return;
  next.rev = data.rev + 1;
  if (new Blob([JSON.stringify(next)]).size > 100 * 1024 * 1024) {
    error('数据超过 100 MiB，请先导出备份并整理历史记录。');
    return;
  }
  if (!valid(next)) {
    error('请检查记录格式、名称和数量限制。');
    return;
  }
  const tx = db.transaction('desk', 'readwrite'),
    store = tx.objectStore('desk'),
    r = store.get(current.id);
  locked = true;
  let conflict = false;
  r.onsuccess = () => {
    if (r.result?.rev !== data.rev) {
      conflict = true;
      tx.abort();
      return;
    }
    store.put(next, current.id);
  };
  tx.onabort = () => {
    locked = false;
    error(conflict ? '其他页面已更改数据，请刷新页面后再操作。' : '保存失败，请检查浏览器存储空间。');
  };
  tx.oncomplete = () => {
    locked = false;
    data = next;
    modal.close();
    render();
    notify(msg);
  };
}
function nav(to) {
  page = to;
  monthFilter = '';
  filter = '';
  query = '';
  offset = 0;
  reviewFilter = '';
  month = monthNow();
  render();
  window.scrollTo(0, 0);
}
function agent(id) {
  return data.agents.find((a) => a.id === id);
}
function entry(id) {
  return data.entries.find((a) => a.id === id);
}
function avatar(a) {
  const c = colors[a.color];
  return `<span class="avatar" style="--c:${c};--soft:${c}18">${esc(Array.from(a.name.trim())[0].toUpperCase())}</span>`;
}
function tag(s) {
  const type = ['使用中', '已通过'].includes(s)
    ? 'good'
    : s === '待审核'
      ? 'wait'
      : ['异常', '需修改'].includes(s)
        ? 'bad'
        : '';
  return `<span class="tag ${type}">${s}</span>`;
}
function totals(rows) {
  return rows.reduce(
    (acc, e) => {
      acc.cents += e.cents;
      acc.tokens += e.tokens;
      return acc;
    },
    { cents: 0, tokens: 0 },
  );
}
function logs(m = '') {
  return data.entries.filter((e) => e.kind === 'log' && e.date.startsWith(m));
}
function sorted(rows) {
  return [...rows].sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time);
}
function panelHead(title, side = '', n = null) {
  return `<div class="panelhead"><div class="row"><h2>${title}</h2>${n == null ? '' : `<span class="count">${n}</span>`}</div>${side}</div>`;
}
function spark(key) {
  const pts = samples.map((m) => m[key]);
  let lines = '',
    part = [];
  const end = () => {
    if (!part.length) return;
    const a = part[0][0],
      b = part.at(-1)[0],
      d = part.map((p) => p.join(',')).join(' ');
    lines += `<polygon points="${a},60 ${d} ${b},60" fill="url(#${key}grad)"/><polyline points="${d}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
    part = [];
  };
  pts.forEach((v, i) => {
    if (v == null) {
      end();
      return;
    }
    part.push([156 - (pts.length - 1 - i) * 7.6, 56 - 0.51 * v]);
  });
  end();
  return `<svg class="spark" viewBox="0 0 160 60" preserveAspectRatio="none" style="color:var(--c)" aria-hidden="true"><defs><linearGradient id="${key}grad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".19"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path class="grid" d="M0 8H160M0 31H160M0 55H160"/>${lines}</svg>`;
}
function updateMetrics() {
  const live = $('#live');
  live.textContent = isFile ? '离线档案' : connected ? '本机已连接' : '未连接本机';
  live.className = 'live' + (connected ? ' ok' : '');
  if (!$('#metrics')) return;
  const latest = samples.at(-1);
  $('#metrics').innerHTML = [
    ['CPU', '处理器', 0],
    ['RAM', '内存', 1],
    ['GPU', '显卡', 3],
  ]
    .map(([key, title, i]) => {
      const v = latest?.[key],
        c = colors[i];
      let desc =
        key === 'CPU'
          ? '系统总使用率'
          : key === 'RAM' && v != null
            ? latest.UsedGB.toFixed(1) + ' / ' + latest.TotalGB.toFixed(1) + ' GiB'
            : latest?.GPUName || 'NVIDIA GPU';
      if (v == null)
        desc = isFile
          ? '请启动桌面程序'
          : !connected
            ? '本机服务未连接'
            : !latest || (key === 'CPU' && samples.length === 1)
              ? '正在采样…'
              : key === 'GPU'
                ? '无可用 NVIDIA 数据'
                : '暂无数据';
      return `<div class="metric" style="--c:${c};--soft:${c}15"><div class="metricTop"><div class="row"><span class="symbol">${icon(key.toLowerCase(), 17)}</span>${title} ${key}</div><small>60 秒</small></div><div class="mValue">${v == null ? '—' : Math.round(v) + '<span>%</span>'}</div><div class="mSub" title="${esc(desc)}">${esc(desc)}</div>${spark(key)}</div>`;
    })
    .join('');
}
async function poll() {
  if (isFile) {
    updateMetrics();
    return;
  }
  try {
    const res = await fetch('/metrics', { signal: AbortSignal.timeout(4000), cache: 'no-store' });
    if (!res.ok) throw Error();
    samples = await res.json();
    connected = true;
  } catch {
    samples = [];
    connected = false;
  }
  updateMetrics();
  setTimeout(poll, 3000);
}

function agentTable(short = false) {
  const rows = sorted(logs()),
    group = data.agents.map((a) => {
      const records = rows.filter((r) => r.agent === a.id);
      return `<tr><td><button class="textBtn" data-action="agentEdit" data-id="${a.id}" title="编辑 ${esc(a.name)}">${avatar(a)}<span class="agentName">${esc(a.name)}</span></button></td><td>${tag(a.status)}</td><td class="hideMobile">${records.length}</td><td class="${short ? 'shortHide' : 'hideMobile'} muted">${records[0] ? esc(records[0].date) : '—'}</td>${short ? '' : `<td><span style="max-width:180px" class="truncate muted">${esc(a.note) || '—'}</span></td>`}<td>${short ? btn('agentEdit', icon('edit', 16) + '<span hidden>编辑</span>', '', 'iconBtn', a.id) : link('agentLogs', '日志', a.id)}</td></tr>`;
    });
  return `<section class="panel">${panelHead('Agent 档案', short ? link('nav', '全部档案', 'agent') : '<small>点击名称编辑档案</small>', group.length)}<div class="tableWrap"><table><thead><tr><th>名称</th><th>手动状态</th><th class="hideMobile">日志数</th><th class="${short ? 'shortHide' : 'hideMobile'}">最近日志</th>${short ? '' : '<th>备注</th>'}<th>操作</th></tr></thead><tbody>${(short ? group.slice(0, 6) : group).join('')}</tbody></table></div></section>`;
}
function usage() {
  const entries = logs(monthNow()),
    sum = totals(entries);
  let pos = 0,
    arcs = '';
  for (const a of data.agents) {
    const { cents } = totals(entries.filter((e) => e.agent === a.id));
    if (cents === 0) continue;
    const part = (100 * cents) / sum.cents;
    arcs += `<circle cx="60" cy="60" r="52" pathLength="100" fill="none" stroke="${colors[a.color]}" stroke-width="10" stroke-dasharray="${part} ${100 - part}" stroke-dashoffset="${-pos}"><title>${esc(a.name)} HK$ ${money(cents)}</title></circle>`;
    pos += part;
  }
  const item = (ic, title, n, to) =>
    `<div class="between">${btn('statLink', title + icon('right', 14), ic, 'row', to)}<b>${fmt(n)}</b></div>`;
  return `<section class="panel monthCard">${panelHead('本月用量', link('nav', '费用明细', 'costs'))}<div class="usage"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#eff1f5" stroke-width="10"/>${arcs}</svg><div><small>费用 · HK$</small><b style="${sum.cents >= 1000000 ? 'font-size:16px' : ''}">${money(sum.cents)}</b></div></div><div class="sumRows">${item('tokens', 'Token 总量', sum.tokens, 'costs')}${item('logs', '本月日志', entries.length, 'logs')}${item('review', '待审核报告', data.entries.filter((e) => e.kind === 'report' && e.review === '待审核').length, 'reports')}</div></section>`;
}
function item(e) {
  const a = agent(e.agent);
  return `<button class="itemline" data-action="view" data-id="${e.id}">${avatar(a)}<span class="info"><strong>${esc(e.title)}</strong><small>${esc(a.name)} · ${e.date}${e.kind === 'log' ? ' · ' + fmt(e.tokens) + ' tokens' : ''}</small></span>${e.kind === 'report' ? tag(e.review) : `<span class="muted">HK$ ${money(e.cents)}</span>`}${icon('right', 16)}</button>`;
}
function overview() {
  const latest = sorted(data.entries).slice(0, 5);
  return `<div id="metrics" class="metrics"></div><div class="split">${agentTable(true)}${usage()}</div><section class="panel">${panelHead('最近记录', link('nav', '日志中心', 'logs'))}${latest.length ? latest.map(item).join('') : `<div class="compactEmpty">${icon('logs', 20)}<span>还没有记录，添加第一条本地日志。</span>${btn('add', '新增日志 ' + icon('arrow', 15), '', 'link')}</div>`}</section>`;
}
function listPage() {
  const rep = page === 'reports';
  return `<section class="panel"><div class="toolbar"><input type="search" placeholder="搜索标题或正文…" aria-label="搜索" id="query" value="${esc(query)}"><select id="agentFilter" aria-label="按 Agent 筛选">${agentOpts(filter, true)}</select>${rep ? `<select id="reviewFilter" aria-label="按状态筛选">${choices([['', '全部状态']], reviewFilter) + states(reviews, reviewFilter)}</select>` : `<input aria-label="按月份筛选" type="month" id="logMonth" value="${monthFilter}">`}</div><div id="list"></div></section>`;
}
function updateList() {
  const rep = page === 'reports',
    kind = rep ? 'report' : 'log',
    title = rep ? '报告' : '日志';
  const q = query.trim().toLowerCase();
  const rows = sorted(
    data.entries.filter(
      (e) =>
        e.kind === kind &&
        (!monthFilter || e.date.startsWith(monthFilter)) &&
        (!filter || e.agent === filter) &&
        (!rep || !reviewFilter || e.review === reviewFilter) &&
        (!q || e.title.toLowerCase().includes(q) || e.body.toLowerCase().includes(q)),
    ),
  );
  if (!rows.length) {
    const has = q || filter || reviewFilter || monthFilter;
    $('#list').innerHTML =
      `<div class="empty"><span class="emptyIcon">${icon(page, 23)}</span><h3>${has ? '没有符合条件的记录' : '还没有' + title}</h3><p>${has ? '请更换关键词或筛选条件。' : rep ? '可根据日志生成日报或周报，也可以手动导入文档。' : '可以录入 Token 数、费用，或导入本地文本。'}</p>${has ? btn('nav', '清除筛选', '', 'btn', page) : btn('add', '新增' + title, 'plus', 'btn', kind)}</div>`;
    return;
  }
  const size = 15;
  if (offset >= rows.length) offset = Math.floor((rows.length - 1) / size) * size;
  $('#list').innerHTML =
    rows
      .slice(offset, offset + size)
      .map(item)
      .join('') +
    `<div class="row pager"><small>${offset + 1}–${Math.min(offset + size, rows.length)} / ${rows.length}</small>${offset ? btn('prev', '上一页') : ''}${offset + size < rows.length ? btn('next', '下一页') : ''}</div>`;
}
function costs() {
  const rows = logs(month),
    s = totals(rows);
  const stats = [
    ['费用 · HK$', money(s.cents)],
    ['Token 总量', fmt(s.tokens)],
    ['日志条数', fmt(rows.length)],
  ];
  const table = data.agents
    .map((a) => {
      const entries = rows.filter((e) => e.agent === a.id),
        t = totals(entries),
        p = s.cents ? (t.cents / s.cents) * 100 : 0;
      return `<tr><td><div class="row">${avatar(a)}${esc(a.name)}</div></td><td>${entries.length}</td><td>${fmt(t.tokens)}</td><td>HK$ ${money(t.cents)}</td><td><div class="row"><div class="bar" style="flex:1"><div style="width:${p}%;background:${colors[a.color]}"></div></div>${p.toFixed(1)}%</div></td></tr>`;
    })
    .join('');
  return `<div class="metrics">${stats.map(([label, val]) => `<div class="metric"><small>${label}</small><div class="num">${val}</div></div>`).join('')}</div><section class="panel">${panelHead('费用分布', `<input type="month" id="month" value="${month}" style="width:auto" aria-label="统计月份">`)}<div class="tableWrap"><table><thead><tr><th>Agent</th><th>日志数</th><th>Token</th><th>费用</th><th>占比</th></tr></thead><tbody>${table}</tbody></table></div></section><section class="panel">${panelHead('所选月份明细', '', rows.length)}<div id="costList"></div></section>`;
}
function costList() {
  const rows = sorted(logs(month)),
    size = 15;
  if (offset >= rows.length) offset = 0;
  $('#costList').innerHTML = rows.length
    ? rows
        .slice(offset, offset + size)
        .map(item)
        .join('') +
      `<div class="row pager"><small>${offset + 1}–${Math.min(offset + size, rows.length)} / ${rows.length}</small>${offset ? btn('prev', '上一页') : ''}${offset + size < rows.length ? btn('next', '下一页') : ''}</div>`
    : `<div class="compactEmpty">所选月份还没有费用记录。</div>`;
}
function backup() {
  const size = new Blob([JSON.stringify(data)]).size;
  return `<section class="panel padded"><h2>${esc(current.name)} · 本地数据</h2><p class="muted">档案与记录只保存在当前浏览器配置的 IndexedDB 中。使用其他浏览器、无痕窗口或清除网站数据，可能看不到原有记录。请定期备份。</p>
 <div class="row"><span class="tag">${data.agents.length} 个档案</span><span class="tag">${data.entries.length} 条记录</span><span class="tag">${(size / 1024).toFixed(1)} KiB</span></div></section>
 <section class="panel padded"><h2>备份与恢复</h2><p class="muted">备份仅包含当前工作区的日志、费用、报告、审核意见及档案。JSON 文件为明文，请妥善保管。恢复只会替换当前工作区的数据，建议先导出。</p><div class="row">${btn('backup', '导出 JSON', 'download', 'primary')}${btn('restore', '恢复备份', 'upload')}</div></section>
 <section class="panel padded"><h2>本机监控</h2><p class="muted">仅采集本机整体 CPU、物理内存和首张受支持的 NVIDIA 显卡使用率。图表显示最近 60 秒的采样，关闭程序后清空。Agent 状态、日志和用量由你手动登记，平台不会连接或操作 Agent。</p><small>${isFile ? '离线文件模式 · 启动程序后可查看本机监控' : '127.0.0.1:17861 · 仅限本机访问'} · Oxygen Desk 1.1</small></section>`;
}
function render() {
  showSpaces();
  const title = tabs[page];
  document.title = title + ' · ' + current.name + ' · Oxygen Desk';
  $('#nav').innerHTML =
    '<div class="navlabel">管理</div>' +
    Object.entries(tabs)
      .map(
        ([key, label]) =>
          (key === 'backup' ? '<hr>' : '') +
          btn('nav', label, key, 'navbtn' + (page === key ? ' active' : ''), key),
      )
      .join('');
  $('#mode').innerHTML = icon('lock', 15) + '本地存储';
  $('#byline').textContent = 'Oxygen Desk  ·  v1.1';
  $('#crumb').innerHTML =
    `${icon('local', 16)} <span class="activeTitle">${esc(current.name)}</span> ${icon('right', 14)}<b>${title}</b>`;
  const desc = {
    home:
      new Date().toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }) +
      '　·　' +
      (isFile ? '离线档案模式' : '本机资源每 3 秒刷新'),
    agent: '手动维护档案与状态，未连接 Agent 进程。',
    logs: '按 Agent 管理日志，手动记录费用或导入本地文本。',
    reports: '从日志生成摘要，手动记录审核结果。',
    costs: '按日志日期汇总手动登记的用量与港币费用。',
    backup: '每个工作区单独备份和恢复。',
  };
  const add = btn('add', page === 'home' ? '新增记录' : '新增日志', 'plus', 'primary', 'log');
  const actions = {
    home: add,
    agent: btn('agentEdit', '新建档案', 'plus', 'primary'),
    logs: add,
    costs: add,
    reports: btn('summary', '生成摘要', 'calendar') + btn('add', '新增报告', 'plus', 'primary', 'report'),
    backup: '',
  };
  $('#intro').innerHTML =
    `<div><h1>${title}</h1><p class="sub">${desc[page]}</p></div><div class="actions">${actions[page]}</div>`;
  $('#content').innerHTML = {
    home: overview,
    agent: agentTable,
    logs: listPage,
    reports: listPage,
    costs,
    backup,
  }[page]();
  if ($('#list')) updateList();
  if ($('#costList')) costList();
  updateMetrics();
}

function show(title, body, submit) {
  modal.innerHTML = `${panelHead(`<span id="modalTitle">${title}</span>`, btn('close', icon('x', 20) + '<span hidden>关闭</span>', '', 'iconBtn'))}<${submit ? 'form' : 'div class="detail"'}>${body}<p role="alert" id="err"></p></${submit ? 'form' : 'div'}>`;
  if (submit)
    modal.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      submit(new FormData(e.currentTarget));
    };
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector('input:not([type=file]),textarea')?.focus();
}
const endForm = (label, extra = '') =>
  `<div class="end">${extra}${btn('close', '取消')}<button class="primary" type="submit">${label}</button></div>`;
const delButton = (id, action = 'delete') => btn(action, '删除', '', 'link red left', id);
function editAgent(id) {
  const a = agent(id) ?? { name: '', note: '', status: '未登记' };
  show(
    id ? '编辑档案' : '新建档案',
    `<label>名称<input name="name" required maxlength="36" placeholder="Agent 名称" value="${esc(a.name)}"></label><label>手动状态<select name="status">${states(statuses, a.status)}</select></label><label>备注<textarea name="note" maxlength="400" placeholder="记录版本或使用情况">${esc(a.note)}</textarea></label><small>${a.updated ? '上次登记于 ' + a.updated + '。' : ''}此处只修改档案，不会操作任何程序。</small>${endForm('保存档案', id ? delButton(id, 'deleteAgent') : '')}`,
    (f) => {
      const name = f.get('name').trim();
      if (!name || data.agents.some((a) => a.id !== id && a.name.toLowerCase() === name.toLowerCase()))
        return error('名称不能为空或重复。');
      if (!id && data.agents.length >= 200) return error('已达到 200 个档案上限。');
      const next = structuredClone(data);
      const obj = {
        id: id || uid(),
        name,
        status: f.get('status'),
        note: f.get('note').trim(),
        updated: day(),
        color: a.color ?? next.agents.length % colors.length,
      };
      if (!id) next.agents.push(obj);
      else next.agents = next.agents.map((v) => (v.id === id ? obj : v));
      save(next);
    },
  );
}
function editEntry(kind = 'log', id = '', draft = {}) {
  const e = entry(id) ?? {
    kind: kind || 'log',
    date: day(),
    agent: filter || data.agents[0].id,
    title: '',
    body: '',
    cents: 0,
    tokens: 0,
    ...draft,
  };
  const rep = e.kind === 'report';
  show(
    id ? '编辑记录' : '新增记录',
    `
 <div class="pair"><label>类型<select id="kind" name="kind" ${id ? 'disabled' : ''}>${choices(
   [
     ['log', '日志'],
     ['report', '报告'],
   ],
   e.kind,
 )}</select></label><label>Agent<select name="agent">${agentOpts(e.agent)}</select></label></div>
 <label>标题<input id="title" name="title" maxlength="100" required placeholder="简要描述本条记录" value="${esc(e.title)}"></label>
 <label>日期<input name="date" type="date" required value="${e.date}" min="0001-01-01" max="9999-12-31"></label>
 <div id="amounts" class="pair" ${rep ? 'hidden' : ''}>
 <label>Token 数<input name="tokens" type="number" min="0" max="100000000000" step="1" value="${e.tokens}"></label>
 <label>费用（HK$）<input name="amount" type="number" min="0" max="100000000" step="0.01" value="${(e.cents / 100).toFixed(2)}"></label></div>
 <label>正文<textarea name="body" id="body" maxlength="200000" placeholder="粘贴文字，或从下方导入文件。请先移除凭据和个人信息。">${esc(e.body)}</textarea></label>
 <div class="actions">${btn('template', profiles[current.type][0] + '模板', 'reports')}<input type="file" id="importText" accept=".log,.txt,.md" hidden>${btn('import', '导入文本', 'upload')} <span class="hint">TXT / LOG / MD · UTF-8，最大 200 KB</span></div>
 <p class="hint" id="repHint" ${rep ? '' : 'hidden'}>报告保存后进入待审核列表。费用仅按日志统计。</p>
 ${endForm('保存记录')}`,
    (f) => {
      const type = id ? e.kind : f.get('kind'),
        title = f.get('title').trim();
      if (!title) return error('请填写标题。');
      const obj = {
        id: id || uid(),
        kind: type,
        agent: f.get('agent'),
        title,
        date: f.get('date'),
        body: f.get('body'),
        time: Date.now(),
        cents: type === 'log' ? Math.round(Number(f.get('amount')) * 100) : 0,
        tokens: type === 'log' ? Number(f.get('tokens')) : 0,
        review: '待审核',
        reason: '',
      };
      if (id && type === 'report' && ['title', 'agent', 'body', 'date'].every((k) => e[k] === obj[k])) {
        obj.review = e.review;
        obj.reason = e.reason;
      }
      const next = structuredClone(data);
      if (id) next.entries = next.entries.map((v) => (v.id === id ? obj : v));
      else next.entries.push(obj);
      if (['reports', 'logs', 'costs'].includes(page)) {
        page = type === 'report' ? 'reports' : page === 'costs' ? 'costs' : 'logs';
        offset = 0;
        query = filter = reviewFilter = monthFilter = '';
        month = obj.date.slice(0, 7);
      }
      save(next, '记录已保存');
    },
  );
  function switchFields() {
    const isRep = $('#kind').value === 'report';
    $('#amounts').hidden = isRep;
    $('#amounts')
      .querySelectorAll('input')
      .forEach((i) => (i.disabled = isRep));
    $('#repHint').hidden = !isRep;
  }
  $('#kind').onchange = switchFields;
  switchFields();
  $('#importText').onchange = async (ev) => {
    const input = ev.target,
      file = input.files[0];
    input.value = '';
    if (!file) return;
    if (file.size > 200000 || !/\.(md|txt|log)$/i.test(file.name))
      return error('请选择 200 KB 以内的 TXT、MD 或 LOG 文件。');
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (input !== $('#importText')) return;
      if (text.includes('\0')) throw Error();
      const field = $('#body'),
        joined = field.value ? field.value + '\n' + text : text;
      if (joined.length > 200000) return error('合并后的正文超过 20 万字符。');
      field.value = joined;
      if (!$('#title').value) $('#title').value = file.name.slice(0, 100);
      $('#err').textContent = '';
    } catch {
      error('无法读取，请检查是否为 UTF-8 纯文本。');
    }
  };
}
function view(id) {
  const e = entry(id),
    a = agent(e.agent),
    rep = e.kind === 'report';
  show(
    rep ? '报告详情' : '日志详情',
    `<div class="between"><span class="row">${avatar(a)}<b style="overflow-wrap:anywhere">${esc(a.name)}</b></span>${rep ? tag(e.review) : ''}</div>
 <h3>${esc(e.title)}</h3><small>${e.date}${rep ? '' : '　·　' + fmt(e.tokens) + ' tokens　·　HK$ ' + money(e.cents)}</small>
 <div class="pre">${esc(e.body) || '（无正文）'}</div>
 ${rep && e.reason ? `<h3>审核意见</h3><div class="pre">${esc(e.reason)}</div>` : ''}
 <div class="end">${delButton(id)}${btn('exportText', '导出', 'download', 'btn', id)}${btn('edit', '编辑', 'edit', 'btn', id)}${rep ? btn('review', '登记审核', 'check', 'primary', id) : ''}</div>`,
  );
}
function review(id) {
  const e = entry(id);
  show(
    '登记审核',
    `<strong>${esc(e.title)}</strong><label>审核结果<select name="review">${states(reviews, e.review)}</select></label><label>审核意见<textarea maxlength="1000" name="reason">${esc(e.reason)}</textarea></label><small>结果只保存在此报告中，不触发外部操作。修改报告内容后需重新审核。</small>${endForm('保存结果')}`,
    (f) => {
      const next = structuredClone(data),
        obj = next.entries.find((e) => e.id === id);
      obj.review = f.get('review');
      obj.reason = f.get('reason');
      save(next, '审核已登记');
    },
  );
}
function summary() {
  show(
    '生成摘要',
    `<label>Agent<select name="agent">${agentOpts(data.agents[0].id)}</select></label><div class="pair"><label>周期<select name="period"><option>日报</option><option>周报</option></select></label><label>结束日期<input type="date" name="end" required min="0001-01-07" max="9999-12-31" value="${day()}"></label></div><small>周报包括结束日在内的最近 7 天。只汇总该档案下的日志标题、Token 和费用，可在保存前编辑。</small>${endForm('预览草稿')}`,
    (f) => {
      const id = f.get('agent'),
        to = f.get('end'),
        period = f.get('period'),
        d = new Date(to + 'T12:00:00');
      if (period === '周报') d.setDate(d.getDate() - 6);
      const from = day(d),
        rows = sorted(logs().filter((e) => e.agent === id && e.date >= from && e.date <= to)),
        s = totals(rows);
      if (!rows.length) return error('该时段没有日志，请更换档案或日期。');
      const details = rows
        .slice(0, 800)
        .map((e) => `- ${e.date}  ${e.title}  ·  ${fmt(e.tokens)} tokens  ·  HK$ ${money(e.cents)}`);
      const body = [
        from === to ? to : from + ' 至 ' + to,
        `共 ${rows.length} 条日志，${fmt(s.tokens)} tokens，费用 HK$ ${money(s.cents)}。`,
        '',
        ...details,
        rows.length > 800 ? '（仅列出最近 800 条，统计包含全部日志。）' : '',
      ].join('\n');
      editEntry('report', '', {
        agent: id,
        title: agent(id).name + ' · ' + period + ' · ' + to,
        body,
        date: to,
      });
    },
  );
}
function confirmAction(title, desc, label, cb) {
  show(
    title,
    `<p style="overflow-wrap:anywhere">${esc(desc)}</p><div class="end">${btn('close', '取消')}<button class="danger" type="submit">${label}</button></div>`,
    cb,
  );
}
function remove(id, isAgent = false) {
  if (isAgent && data.agents.length === 1) return error('至少保留一个档案。');
  if (isAgent && data.entries.some((e) => e.agent === id))
    return error('该档案下仍有日志或报告，可将状态设为已停用。');
  const subject = isAgent ? agent(id).name : entry(id).title;
  confirmAction('确认删除', '将删除「' + subject + '」，此操作无法撤销。', '确认删除', () => {
    const next = structuredClone(data),
      key = isAgent ? 'agents' : 'entries';
    next[key] = next[key].filter((obj) => obj.id !== id);
    if (filter === id) filter = '';
    save(next, '已删除');
  });
}
function download(filename, text, type) {
  const a = document.createElement('a'),
    url = URL.createObjectURL(new Blob([text], { type }));
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
function exportText(id) {
  const e = entry(id);
  const text = [
    '\ufeff' + e.title,
    agent(e.agent).name + ' · ' + e.date,
    '',
    e.body,
    '',
    e.kind === 'log'
      ? fmt(e.tokens) + ' tokens · HK$ ' + money(e.cents)
      : '审核结果　' + e.review + '\n' + e.reason,
  ].join('\r\n');
  download(
    'Oxygen-' + e.kind + '-' + e.date + '-' + e.id.slice(0, 6) + '.txt',
    text,
    'text/plain;charset=utf-8',
  );
}
async function restore(ev) {
  const file = ev.target.files[0];
  ev.target.value = '';
  if (!file) return;
  if (file.size > 100 * 1024 * 1024) return error('备份文件超过 100 MiB。');
  try {
    const destination = current;
    const next = JSON.parse(await file.text());
    if (current !== destination || locked || modal.open) return error('操作已变更，请重新选择备份。');
    if (!valid(next)) throw Error();
    confirmAction(
      '恢复备份',
      `将以 ${next.agents.length} 个档案、${next.entries.length} 条记录替换「${current.name}」的数据。未备份的内容将丢失。`,
      '确认替换',
      () => save(next, '备份已恢复'),
    );
  } catch {
    error('文件无效或格式不兼容，当前数据未修改。');
  }
}
const handlers = {
  spaceNew: () => spaceEdit(true),
  spaceEdit: () => spaceEdit(false),
  template,
  nav,
  statLink: (to) => {
    nav(to);
    if (to === 'reports') reviewFilter = '待审核';
    if (to === 'logs') monthFilter = monthNow();
    render();
  },
  add: (kind) => editEntry(kind),
  agentEdit: editAgent,
  edit: (id) => editEntry('', id),
  view,
  review,
  summary,
  exportText,
  agentLogs: (id) => {
    nav('logs');
    filter = id;
    render();
  },
  delete: (id) => remove(id),
  deleteAgent: (id) => remove(id, true),
  import: () => $('#importText').click(),
  close: () => modal.close(),
  prev: () => {
    offset = Math.max(0, offset - 15);
    page === 'costs' ? costList() : updateList();
  },
  next: () => {
    offset += 15;
    page === 'costs' ? costList() : updateList();
  },
  backup: () =>
    download(
      'Oxygen-' + current.name.replace(/[^a-zA-Z0-9_\u4e00-\u9fff-]/g, '_') + '-backup-' + day() + '.json',
      JSON.stringify(data),
      'application/json',
    ),
  restore: () => $('#restore').click(),
};
function start() {
  if (!valid(data)) throw Error('invalid');
  $('#restore').onchange = restore;
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-action]');
    if (!b || locked) return;
    $('#notice').hidden = true;
    handlers[b.dataset.action](b.dataset.id);
  });
  document.addEventListener('input', (ev) => {
    if (ev.target.id === 'query') {
      query = ev.target.value;
      offset = 0;
      updateList();
    }
  });
  document.addEventListener('change', (ev) => {
    const { id, value } = ev.target;
    if (id === 'agentFilter') {
      filter = value;
      offset = 0;
      updateList();
    }
    if (id === 'reviewFilter') {
      reviewFilter = value;
      offset = 0;
      updateList();
    }
    if (id === 'logMonth') {
      monthFilter = value;
      offset = 0;
      updateList();
    }
    if (id === 'month') {
      month = /^\d{4}-\d{2}$/.test(value) ? value : monthNow();
      offset = 0;
      render();
    }
  });
  let today = day();
  const tick = () => {
    $('#clock').textContent = new Date().toTimeString().slice(0, 8);
    if (day() !== today && page === 'home' && !modal.open) {
      today = day();
      render();
    }
  };
  tick();
  setInterval(tick, 1000);
  render();
  poll();
}
openDB()
  .then(start)
  .catch(() =>
    error(
      '无法载入本地档案。请使用新版 Edge 或 Chrome 的普通窗口，并允许此站点保存数据。如果已有记录，请勿直接清除浏览器数据。',
    ),
  );
