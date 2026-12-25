/* Eden 沙盘外壳（白色）：顶栏（行业、故事线、播放、任务协作路线图）、左上浮动楼层导航、右侧可收起抽屉（名册 / Agent 档案标签页 / 事件流）。
 * 引擎自带的会话抽屉用 CSS 隐藏；点人物时从它的标题取到 Agent，再在这里的抽屉里打开档案。 */
(function () {
  const E = window.EDEN, D = E.data, co = E.co, SK = D.catalog;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = id => document.getElementById(id);
  const st = co.stories[E.story];
  const GENERAL = new Set(['hub', 'know', 'lobby', 'admin', 'fin', 'legal', 'it', 'data', 'gov']);
  const ROLES = D.roles, AUTH = D.auth;
  const GEN_COL = { hub: '#2563eb', know: '#0891b2', lobby: '#64748b', admin: '#7c8aa5', fin: '#4f6fd1', legal: '#6d5bd0', it: '#3b82f6', data: '#0ea5e9', gov: '#0d9488' };
  const DEFAULT_WF = ['接收任务（来自组长或调度中枢）', '检索资料与上下文', '执行本团队职责', '自检，必要时提交审批', '交付并回写记录'];
  const TABS = [['overview', '概览'], ['soul', 'soul.md'], ['skills', '技能'], ['tools', '工具'], ['flow', '工作流程'], ['rel', '关系']];
  const STATUS = { idle: ['空闲', '#94a3b8'], work: ['处理中', '#3b82f6'], wait: ['等待审批', '#eab308'], err: ['告警', '#ef4444'], done: ['已完成', '#22c55e'], plan: ['二期规划', '#cbd5e1'] };
  const KIND = { ticket: ['工单', '#f59e0b'], doc: ['文档', '#94a3b8'], data: ['数据', '#06b6d4'] };
  const mix = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * f)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  // 行业部门：第一个部门用公司主题色，其余沿色相错开（邻近色），这样同一层的几个部门一眼能分开
  const toHsl = hex => { const n = parseInt(hex.slice(1), 16), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
  const fromHsl = (h, s, l) => { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join(''); };
  const HUE_SHIFT = [0, 34, -34, 68, -68, 102];
  const zoneColor = z => { if (GENERAL.has(z)) return GEN_COL[z]; const i = Object.keys(co.zones).indexOf(z); if (i <= 0) return co.theme; const [h, s, l] = toHsl(co.theme); return fromHsl(h + (HUE_SHIFT[i] || 0), Math.min(Math.max(s, .55), .8), Math.min(Math.max(l, .4), .5)); };
  // 部门配色：solid 实色、tint 浅底、ink 深色文字、edge 描边。深色文字保证在浅底上清晰可读
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v * (1 - f))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  const lum = hex => { const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f((n >> 16) & 255) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); };
  // 选中态：整块实色 + 文字。先看原色配白字或深字能否 ≥ 4.5；不行就把底色逐步压深，直到够清晰
  const solidOn = c => { for (let f = 0; f < .5; f += .03) { const s = f ? shade(c, f) : c, L = lum(s), k = shade(s, .8);
      if (1.05 / (L + .05) >= 4.5) return [s, '#fff']; if ((L + .05) / (lum(k) + .05) >= 4.5) return [s, k]; } return [c, '#fff']; };
  const zoneVars = z => { const c = zoneColor(z), [sc, on] = solidOn(c); return `--c:${c};--t:${mix(c, .86)};--d:${shade(c, .5)};--b:${mix(c, .55)};--s:${sc};--o:${on}`; };
  const zoneInk = z => shade(zoneColor(z), .38);
  const isGen = z => GENERAL.has(z);
  const meta = z => (co.meta && co.meta[z]) || {};
  const count = f => f.zones.reduce((s, z) => s + E.zones[z][1].length, 0);
  const short = s => String(s).replace(/\|/g, ' / ');
  document.documentElement.style.setProperty('--co', co.theme);

  // 引擎不回传内部状态，Agent 的状态只能按故事线推断：最近一次涉及它的步骤
  const status = {}, pings = new Set();
  const stateOf = a => status[a.ref] || { k: a.phase ? 'plan' : 'idle' };
  function applyStep(i, s) {
    const mark = (ref, k, text) => { if (ref && ref[0] !== '@') status[ref] = { k, text: short(text), i }; };
    if (s[1][0] === '@') mark(s[0], s[1] === '@approve' ? 'wait' : (s[4] || s[1] === '@fail') ? 'err' : s[1] === '@done' ? 'done' : 'work', s[2]);
    else { mark(s[0], s[4] ? 'err' : 'work', s[2]); mark(s[1], 'work', '收到：' + s[2]); }
  }

  // ---------- 顶栏 ----------
  $('eg-top').innerHTML = `
    <a class="eg-home" href="../index.html" title="返回 Eden 城市">←</a>
    <div class="eg-title"><b>Pixel Agent Campus</b><span>像素 Agent 园区沙盘 · ${esc(co.company)}</span></div>
    <nav class="eg-chips" aria-label="切换行业公司">${D.companies.map(c => `<a href="#" data-co="${c.id}" class="${c.id === co.id ? 'on' : ''}" style="--c:${c.theme}"><i></i>${esc(c.name)}</a>`).join('')}</nav>
    <div class="eg-ctl"><label>故事线 <select id="eg-story">${co.stories.map((s, i) => `<option value="${i}" ${i === E.story ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      <button type="button" id="eg-play">${E.playing ? '暂停' : '播放'}</button><button type="button" id="eg-next">下一步 →</button></div>`;
  document.querySelectorAll('[data-co]').forEach(a => a.onclick = e => { e.preventDefault(); location.href = E.url({ company: a.dataset.co, story: 0, step: 0, floor: 2 }); });
  $('eg-story').onchange = e => location.href = E.url({ story: e.target.value, step: 0 });
  $('eg-play').onclick = () => { E.setPlay(!E.playing); $('eg-play').textContent = E.playing ? '暂停' : '播放'; };
  $('eg-next').onclick = () => E.next();

  // ---------- 左上浮动楼层导航 ----------
  const U = E.ui = { afterRender: [] };
  const floorNav = $('eg-floors');
  floorNav.innerHTML = '<div id="eg-floors-in" style="display:contents"></div><div class="eg-demo"><label class="chk"><input type="checkbox" id="eg-follow" checked><span>跟随任务</span><small>故事走到哪层就切到哪层</small></label></div>';
  document.getElementById('eg-follow').onchange = e => { E.follow = e.target.checked; };
  const floorIn = $('eg-floors-in');
  function renderFloors() {
    floorIn.innerHTML = `<a class="eg-back" href="../index.html">← 城市总览</a>
      <div class="eg-panel"><div class="eg-h">园区楼层 <small>点击切换</small></div>
      ${E.floors.slice().reverse().map(f => {
        const here = E.all.filter(a => a.floor === f.no);
        const err = here.some(a => status[a.ref] && status[a.ref].k === 'err'), wait = here.some(a => status[a.ref] && status[a.ref].k === 'wait');
        return `<a href="#" class="eg-fl ${f.no === E.floorNo ? 'on' : ''}" data-f="${f.no}">
          <b>${f.no}F</b><div><span>${esc(f.title.split(' · ')[0])} <em class="${f.kind === 'industry' ? 'ind' : 'gen'}">${f.kind === 'industry' ? '行业' : '通用'}</em></span>
          <i class="bars">${f.zones.map(z => `<u style="background:${zoneColor(z)}"></u>`).join('')}</i></div>
          <small>${count(f)} 名</small>${err ? '<b class="bad">告警</b>' : wait ? '<b class="wait">待批</b>' : ''}${pings.has(f.no) ? '<s class="ping"></s>' : ''}</a>`;
      }).join('')}
      </div>
      <div class="eg-legend"><div><i style="background:#3b82f6"></i>1F / 3F 通用（可复用）</div><div><i style="background:${co.theme}"></i>2F 行业主营（按行业整层替换）</div></div>`;
    floorIn.querySelectorAll('[data-f]').forEach(a => a.onclick = e => { e.preventDefault(); if (+a.dataset.f !== E.floorNo) E.setFloor(+a.dataset.f); });
    (U.afterRender || []).forEach(fn => fn());
  }

  // ---------- 右侧抽屉：名册 / Agent 档案 / 事件流 ----------
  const drawerEl = $('eg-drawer');
  drawerEl.innerHTML = `<button type="button" class="eg-dr-toggle" id="eg-dr-toggle" aria-label="展开或收起面板">›</button>
    <div class="eg-dr-in"><div class="eg-depts" id="eg-depts" role="tablist" aria-label="部门"></div><div class="eg-dr-body" id="eg-dr-body"></div>
    <div class="eg-dr-log"><div class="eg-dr-h"><b>事件流</b><span id="eg-stepn"></span></div><ol id="eg-ev"><li class="eg-wait">Agent 正在进场，故事线马上开始…</li></ol></div></div>`;
  // dept：右侧当前选中的部门（本层的分区）；view：名册 / 某个 Agent 的档案
  let dept = E.floor.zones[0], view = { mode: 'roster' }, drawerOpen = true, lastStep = null;
  const onFloor = z => E.floor.zones.includes(z);
  const link = ref => `<a href="#" data-ref="${ref}">${esc(E.agentOf(ref).name)}</a>`;
  const curZone = () => view.mode === 'agent' ? E.agentOf(view.ref).zone : dept;

  // 引擎自带的会话抽屉在点人物时被打开，同时镜头会跟随这个人；回到名册时关掉它，镜头恢复自由
  const engineDrawer = $('drawer');
  const releaseCamera = () => { const x = engineDrawer && !engineDrawer.hidden && engineDrawer.querySelector('[data-drawer-close]'); if (x) x.click(); };
  function showDept(z) { if (!onFloor(z)) return; dept = z; view = { mode: 'roster' }; drawerOpen = true; releaseCamera(); renderDrawer(); }
  function showAgent(ref) { const a = E.agentOf(ref); if (!a) return; if (onFloor(a.zone)) dept = a.zone; view = { mode: 'agent', ref, tab: 'overview' }; drawerOpen = true; renderDrawer(); }

  function deptsHTML() {
    const z0 = curZone();
    return E.floor.zones.map(z => `<button type="button" role="tab" class="${z === z0 ? 'on' : ''}" aria-selected="${z === z0}" data-dept="${z}" style="${zoneVars(z)}"><i></i><span>${esc(E.zones[z][0])}</span><small>${E.zones[z][1].length}</small></button>`).join('');
  }

  const badges = a => `<u class="rb" style="--k:${ROLES[a.role].color}">${ROLES[a.role].name}</u><u class="au" style="--k:${AUTH[a.auth].color}">${AUTH[a.auth].name}</u>`;
  // 名册有两种看法：关系图（默认）和列表
  let rosterView = 'graph';
  function rosterHTML() {
    const z = dept, m = E.all.filter(a => a.zone === z), d = meta(z).desc;
    const list = () => m.map(a => { const s = stateOf(a);
      return `<button type="button" class="eg-row" data-ref="${a.ref}"><b>${ROLES[a.role].mark ? ROLES[a.role].mark + ' ' : ''}${esc(a.name)}</b><span>${esc(a.duty)}</span><em style="--s:${STATUS[s.k][1]}">${STATUS[s.k][0]}</em><span class="eg-bd">${badges(a)}</span></button>`; }).join('') +
      `<p class="eg-lg"><b>★</b> 组长（编排者） <b>✓</b> 校验者（不通过就退回） 工具型：固定流程<br>授权：${Object.values(AUTH).map(x => `<i style="background:${x.color}"></i>${x.name}`).join(' ')}</p>`;
    return `<div class="eg-zhead" style="${zoneVars(z)}"><i></i><b>${esc(E.zones[z][0])}</b><span>${isGen(z) ? '通用' : '行业'} · ${m.length} 人</span></div>
      ${d ? `<p class="eg-zdesc">${esc(d)}</p>` : ''}${co.skin[z] ? `<p class="eg-skin">${esc(co.skin[z])}</p>` : ''}
      <div class="eg-seg">${[['graph', '关系图'], ['list', '列表']].map(([k, n]) => `<button type="button" data-view="${k}" class="${k === rosterView ? 'on' : ''}" aria-pressed="${k === rosterView}">${n}</button>`).join('')}</div>` +
      (rosterView === 'graph' ? graphHTML(z, m) : list());
  }

  // ---------- 团队关系图 ----------
  // 团队内部按角色连线：组长分派 → 成员执行 → 校验者检查（不通过退回）→ 组长汇总；团队之间的来往取自本公司全部故事线
  const linksOf = z => { const inn = new Map(), out = new Map();
    const add = (map, k, text) => { if (!map.has(k)) map.set(k, []); map.get(k).push(short(text)); };
    co.stories.forEach(S => S.steps.forEach(x => { if (x[1][0] === '@') return; const a = x[0].split(':')[0], b = x[1].split(':')[0];
      if (a === b) return; if (b === z) add(inn, a, x[2]); if (a === z) add(out, b, x[2]); }));
    return { inn, out }; };
  const textW = (s, px) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? px : px * .6), 0);
  const clip = (s, max, px) => { if (textW(s, px) <= max) return s; let t = s; while (t && textW(t + '…', px) > max) t = t.slice(0, -1); return t + '…'; };
  // 节点上的短名：去掉 " Agent" 后缀和括号里的补充说明，全名仍在提示气泡和档案里
  const bare = a => a.name.replace(/ Agent$/, '').replace(/（[^）]*）/g, '');

  // 带 process 定义的团队（如质量检验部）画业务流程图，而不是按角色推出的组内关系图
  const procZone = co.floorDefs[1].zones.find(z => meta(z).process);
  const storyHasProc = () => !!procZone && st.steps.some(s => s[5]);
  function procSVG(z, compact, k) {
    const steps = st.steps.slice(0, k == null ? 0 : k + 1), now = k == null ? null : st.steps[k];
    return window.EDEN_PROCESS.render(meta(z).process, { compact, id: compact ? 'pfs' : 'pfl',
      cur: now && storyHasProc() ? now[5] : null, done: new Set(storyHasProc() ? steps.map(s => s[5]).filter(x => x && x !== (now && now[5])) : []),
      busy: new Set(now ? [now[0], now[1]] : []),
      agent: i => { const a = E.agentOf(z + ':' + i), s = STATUS[stateOf(a).k];
        return { ref: a.ref, name: a.name, duty: a.duty, phase: a.phase, color: ROLES[a.role].color, roleName: ROLES[a.role].name, auth: AUTH[a.auth].name, state: s }; } });
  }

  function graphHTML(z, m) {
    if (meta(z).process) return `<p class="eg-pbtn"><button type="button" data-process="${z}">放大看完整流程图</button></p>${procSVG(z, true, lastStep)}
      <p class="eg-note">实线是业务主流程，虚线是 Agent 支撑。点 Agent 看档案。</p>`;
    const W = 312, C = W / 2;
    const lead = m[0], checkers = m.filter(a => !a.lead && a.role === 'V'), workers = m.filter(a => !a.lead && a.role !== 'V');
    const step = lastStep == null ? null : st.steps[lastStep];
    const busy = new Set(step ? [step[0], step[1]] : []);
    const { inn, out } = linksOf(z);
    let y = 0, edges = '', nodes = '';
    const line = (d, cls) => { edges += `<path d="${d}" class="ge ${cls || ''}" marker-end="url(#gm${String(cls).startsWith('back') ? '-back' : ''})"/>`; };
    const bar = d => { edges += `<path d="${d}" class="ge"/>`; };
    const label = (x, ty, s, cls, anchor) => { nodes += `<text x="${x}" y="${ty}" class="gl ${cls || ''}" text-anchor="${anchor || 'start'}">${esc(s)}</text>`; };

    // 上下游团队：小胶囊，居中换行
    function chips(map, fallback) {
      const items = [...map.keys()].map(k => ({ k, text: (E.floorOfZone(k) !== E.floorNo ? E.floorOfZone(k) + 'F ' : '') + E.zones[k][0], tip: map.get(k).join('；') }));
      if (!items.length) items.push(fallback);
      const rows = [[]]; let used = 0;
      for (const it of items) { it.w = Math.ceil(textW(it.text, 11)) + 18; if (used + it.w > W && rows[rows.length - 1].length) { rows.push([]); used = 0; } rows[rows.length - 1].push(it); used += it.w + 6; }
      for (const row of rows) { let x = C - (row.reduce((n, it) => n + it.w + 6, -6)) / 2;
        for (const it of row) { nodes += `<g class="gc${it.k ? '' : ' plain'}"${it.k ? ` data-gozone="${it.k}"` : ''}><title>${esc(it.tip)}</title><rect x="${x}" y="${y}" width="${it.w}" height="22" rx="11"/><text x="${x + it.w / 2}" y="${y + 15}">${esc(it.text)}</text></g>`; x += it.w + 6; }
        y += 27; }
      y -= 5;
    }

    function node(a, x, top, w, cls) {
      const s = stateOf(a),name = (ROLES[a.role].mark ? ROLES[a.role].mark + ' ' : '') + bare(a);
      nodes += `<g class="gn ${cls || ''}${busy.has(a.ref) ? ' cur' : ''}" data-ref="${a.ref}" style="--k:${ROLES[a.role].color}" tabindex="0" role="button" aria-label="${esc(a.name)}">
        <title>${esc(a.name)}｜${esc(a.duty)}｜${ROLES[a.role].name}｜${AUTH[a.auth].name}｜${STATUS[s.k][0]}</title>
        <rect x="${x}" y="${top}" width="${w}" height="42" rx="8"/>
        <text x="${x + w / 2}" y="${top + 18}" class="gn-t">${esc(clip(name, w - 10, 12))}</text>
        <text x="${x + w / 2}" y="${top + 33}" class="gn-s">${esc(clip(ROLES[a.role].name + '·' + AUTH[a.auth].name, w - 6, 9.5))}</text>
        <circle cx="${x + w - 3}" cy="${top + 3}" r="4.5" fill="${STATUS[s.k][1]}"/></g>`;
    }
    // 子 Agent：挂在所属成员下面的虚线小框
    function subs(a, x, top, w) {
      let sy = top;
      a.subs.forEach(n => { bar(`M${x + w / 2},${sy - 6}V${sy}`); nodes += `<g class="gs"><title>${esc(n)}（按需派生）</title><rect x="${x + 4}" y="${sy}" width="${w - 8}" height="19" rx="5"/><text x="${x + w / 2}" y="${sy + 13}">${esc(clip(n, w - 16, 10))}</text></g>`; sy += 25; });
      return a.subs.length ? sy - 6 : top - 6;
    }

    // 故事线里没有来往的团队，回落到组织上的上级（调度中枢；调度中枢的上级是人工负责人）
    const boss = tip => z === 'hub' ? { text: '人工负责人（总经理）', tip } : { k: 'hub', text: (E.floorOfZone('hub') !== E.floorNo ? E.floorOfZone('hub') + 'F ' : '') + E.zones.hub[0], tip };
    label(C, 10, inn.size ? '来自' : '上级', 'sec', 'middle'); y = 16;
    chips(inn, boss('接收派单'));

    line(`M${C},${y}V${y + 18}`); y += 20;
    const lw = 156; node(lead, C - lw / 2, y, lw, 'lead');
    let leadBottom = y + 42;
    if (lead.subs.length) leadBottom = subs(lead, C - lw / 2, leadBottom + 6, lw);
    y = leadBottom;

    let tops = null, x0 = 0, ww = 0, workerY = 0;
    if (workers.length) {
      // 有校验者时左右各留 16，给退回线让位，同时保持成员居中
      const cols = workers.length, pad = checkers.length ? 16 : 0, gap = 8;
      ww = Math.min(150, (W - 2 * pad - gap * (cols - 1)) / cols); x0 = C - (ww * cols + gap * (cols - 1)) / 2;
      const busY = y + 20; workerY = busY + 14;
      const cx = workers.map((_, i) => x0 + i * (ww + gap) + ww / 2);
      bar(`M${C},${y}V${busY}`); bar(`M${Math.min(C, cx[0])},${busY}H${Math.max(C, cx[cx.length - 1])}`);
      label(C + 6, y + 14, '分派');
      cx.forEach(x => line(`M${x},${busY}V${workerY - 1}`));
      tops = cx.map((x, i) => { node(workers[i], x - ww / 2, workerY, ww); const bottom = workers[i].subs.length ? subs(workers[i], x - ww / 2, workerY + 48, ww) : workerY + 42; return { x, bottom }; });
      y = Math.max(...tops.map(t => t.bottom));
    }

    if (checkers.length) {
      let fromY = leadBottom;
      if (tops) {   // 成员交付汇到一条线，再进校验者
        const busY = y + 12;
        tops.forEach(t => bar(`M${t.x},${t.bottom}V${busY}`));
        bar(`M${Math.min(C, tops[0].x)},${busY}H${Math.max(C, tops[tops.length - 1].x)}`);
        fromY = busY;
      }
      const vy = fromY + 30;
      line(`M${C},${fromY}V${vy - 1}`); label(C + 6, fromY + 18, '提交检查');
      const vw = 130, vx = C - ((checkers.length * vw) + (checkers.length - 1) * 8) / 2;
      checkers.forEach((a, i) => node(a, vx + i * (vw + 8), vy, vw, 'check'));
      // 退回：从校验者左侧绕回成员（没有成员时绕回组长）
      const hot = step && step[4] && checkers.some(a => a.ref === step[0]) && m.some(a => a.ref === step[1]);
      const toY = tops ? workerY + 21 : leadBottom - 21, toX = tops ? x0 : C - lw / 2;
      line(`M${vx},${vy + 21}H5V${toY}H${toX - 1}`, 'back' + (hot ? ' hot' : ''));
      label(10, vy + 16, '不通过退回', 'back');
      y = vy + 42;
    }

    const up = y + 22;
    if (tops && !checkers.length) { const busY = y + 12; tops.forEach(t => bar(`M${t.x},${t.bottom}V${busY}`)); bar(`M${Math.min(C, tops[0].x)},${busY}H${Math.max(C, tops[tops.length - 1].x)}`); y = busY; }
    line(`M${C},${y}V${up + 2}`); label(C + 6, y + 15, checkers.length ? '通过' : '汇总');
    y = up + 16; label(C, y, out.size ? '组长汇总后送往' : '组长汇总后回报', 'sec', 'middle'); y += 7;
    chips(out, boss('结果回报'));

    const flow = meta(z).workflow || DEFAULT_WF;
    return `<svg class="eg-graph" viewBox="-1 -2 ${W + 6} ${Math.ceil(y) + 6}" style="${zoneVars(z)}" aria-label="${esc(E.zones[z][0])}的协作关系图">
        <defs><marker id="gm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1L9,5L0,9z" class="gm"/></marker><marker id="gm-back" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1L9,5L0,9z" class="gm-back"/></marker></defs>${edges}${nodes}</svg>
      <p class="eg-wfl"><b>本团队流程</b>${flow.map(w => `<span>${esc(w)}</span>`).join('<i>›</i>')}</p>
      <p class="eg-note">点节点看 Agent 档案，点上下游团队可跳转；节点右上角圆点是当前状态。</p>`;
  }

  function agentHTML(ref, tab) {
    const a = E.agentOf(ref); if (!a) return rosterHTML();
    const z = meta(a.zone), s = stateOf(a);
    const skills = D.skillsOf(co, a.zone, a.role);
    const others = E.zones[a.zone][1].map((_, i) => a.zone + ':' + i).filter(r => r !== ref);
    let body = '';
    if (tab === 'overview') body = `<div class="eg-grid">
        <div><label>状态</label><span style="color:${STATUS[s.k][1]}">${STATUS[s.k][0]}</span></div>
        <div><label>位置</label><span>${a.floor}F · ${esc(a.zoneName)}</span></div>
        <div class="w"><label>当前任务（按故事线）</label><span>${esc(s.text || '故事线尚未涉及')}</span></div>
        <div><label>角色</label><span>${ROLES[a.role].name}</span></div>
        <div><label>授权级别</label><span style="color:${AUTH[a.auth].color}">${AUTH[a.auth].name}</span></div>
        <div><label>上级</label><span>${a.lead ? esc(a.boss) : link(a.zone + ':0')}</span></div>
        <div><label>技能 / 工具</label><span>${skills.length} / ${a.tools.length}</span></div></div>
      <p class="eg-duty">${esc(a.duty)}</p>
      <div class="eg-chips2">${skills.slice(0, 6).map(sk => `<span>${esc(sk.name)}</span>`).join('')}</div>`;
    if (tab === 'soul') body = `<pre>${esc(`# ${a.name}\n\n## 身份\n${co.company} · ${a.zoneName} · ${ROLES[a.role].name}\n\n## 角色\n- ${ROLES[a.role].name}：${ROLES[a.role].desc}\n\n## 授权级别\n- ${AUTH[a.auth].name}：${AUTH[a.auth].desc}\n\n## 目标\n- ${a.duty}\n\n## 行为原则\n- ${z.principle || '只在职责范围内行动，结论注明依据与来源'}\n- ${a.role === 'V' ? '检查不通过时必须写明退回原因，并退回给上游重做' : '无法确定时向' + (a.lead ? '调度中枢' : '组长') + '说明，不自行猜测'}\n\n## 边界\n- ${z.boundary || '涉及金额、对外发布或权限变更，提交人工审批'}${z.sensitive ? '\n- 敏感团队：仅访问脱敏数据，访问全程留痕' : ''}`)}</pre><p class="eg-note">由配置生成；接入真实平台后读取真实的 soul.md。</p>`;
    if (tab === 'skills') { const groups = {}; skills.forEach(sk => (groups[sk.cat] = groups[sk.cat] || []).push(sk));
      body = Object.keys(groups).map(cat => `<h4>${esc(cat)}</h4>` + groups[cat].map(sk => `<div class="eg-sk"><div><b>${esc(sk.name)}</b><em class="ty-${sk.type}">${{ official: '官方', community: '社区', sample: '行业示例' }[sk.type]}</em></div><p>${esc(sk.brief)}</p>${sk.src ? `<a href="${esc(sk.src)}" target="_blank" rel="noopener">来源：${esc(sk.src.replace('https://github.com/', '').split('/tree/')[0])} ↗</a>` : '<span class="eg-muted">本演示虚构，无外部来源</span>'}</div>`).join('')).join('') || '<p class="eg-muted">该团队暂未配置技能</p>'; }
    if (tab === 'tools') { const tools = a.tools.slice(); if (!tools.some(t => /检索/.test(t))) tools.push('知识检索');
      const rows = tools.map(t => { const type = /远程执行/.test(t) ? 'MCP 工具' : /检索/.test(t) ? '知识检索' : /系统|平台|台账|库|池|目录|通道|仓库|CI|日志|引擎/.test(t) ? '业务系统 API' : '内置能力';
        return { t, type, perm: type === '业务系统 API' ? ({ s: '只读', p: '读 + 提交审批', a: '读写（限额内）' }[a.auth]) : type === '知识检索' ? '只读' : '调用' }; });
      body = `<table class="eg-tb"><thead><tr><th>工具</th><th>类型</th><th>权限</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.t)}</td><td>${r.type}</td><td>${r.perm}</td></tr>`).join('')}</tbody></table>${z.sensitive ? '<p class="eg-warn">敏感分区：仅访问脱敏数据</p>' : ''}`; }
    if (tab === 'flow') body = `<ol class="eg-wf">${(z.workflow || DEFAULT_WF).map(w => `<li>${esc(w)}</li>`).join('')}</ol>`;
    if (tab === 'rel') { const count = {};
      co.stories.forEach(S => S.steps.forEach(x => { if (x[1][0] === '@') return; if (x[0] === ref) count[x[1]] = (count[x[1]] || 0) + 1; if (x[1] === ref) count[x[0]] = (count[x[0]] || 0) + 1; }));
      const collab = Object.entries(count).filter(([r]) => r !== ref).sort((x, y) => y[1] - x[1]).slice(0, 5);
      body = `<ul class="eg-list2"><li>上级：${a.lead ? esc(a.boss) : link(a.zone + ':0')}</li>${a.lead ? `<li>下属：${others.map(link).join('、') || '无'}</li>` : ''}${a.role === 'V' ? `<li>校验对象：${others.map(link).join('、') || '无'}</li>` : ''}${a.subs.length ? `<li>子 Agent：${a.subs.map(esc).join('、')}</li>` : ''}</ul>
        <h4>常协作</h4><ul class="eg-list2">${collab.map(([r, n]) => `<li>${link(r)}<span>${n} 次</span></li>`).join('') || '<li class="eg-muted">故事线中暂无</li>'}</ul>`; }
    return `<button type="button" class="eg-back-btn" data-roster>← ${esc(onFloor(a.zone) ? a.zoneName : E.zones[dept][0])}</button>${onFloor(a.zone) ? '' : `<p class="eg-note">该 Agent 在 ${a.floor}F，<a href="#" data-gofloor="${a.floor}">切换到 ${a.floor}F</a> 才能在沙盘里看到。</p>`}
      <div class="eg-pf"><i class="sq big" style="background:${zoneColor(a.zone)}"></i><div><h3>${ROLES[a.role].mark ? ROLES[a.role].mark + ' ' : ''}${esc(a.name)}</h3>
        <div class="eg-tags"><span style="background:${ROLES[a.role].color}">${ROLES[a.role].name}</span><span style="background:${AUTH[a.auth].color}">${AUTH[a.auth].name}</span><span class="zt" style="background:${zoneColor(a.zone)}">${esc(a.zoneName)}</span><span>${isGen(a.zone) ? '通用' : '行业'}</span><span style="background:${STATUS[s.k][1]}">${STATUS[s.k][0]}</span></div></div></div>
      <nav class="eg-tabs">${TABS.map(([k, n]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</nav>
      <div class="eg-tab-b">${body}</div>`;
  }

  // 抽屉展开时，沙盘让出它的宽度（否则办公室最右边的房间被盖住，点不到）；引擎收到 resize 后会把整栋楼重新适配到可见区域
  const center = document.querySelector('.eg-center'); let reserved = null;
  function reserveStage() {
    const shown = drawerOpen && getComputedStyle(drawerEl).display !== 'none', w = shown ? drawerEl.offsetWidth + 18 : 0;
    if (w === reserved) return; reserved = w; center.style.setProperty('--dr', w + 'px'); requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }
  window.addEventListener('resize', () => { if (reserved !== null) { const shown = drawerOpen && getComputedStyle(drawerEl).display !== 'none'; if ((shown ? 1 : 0) !== (reserved ? 1 : 0)) reserveStage(); } });

  // 流程图比抽屉高：播放时把当前步骤滚到看得见的位置
  function followProc() {
    const b = $('eg-dr-body'), n = b.querySelector('.eg-proc .pn.cur'); if (!n) return;
    const r = n.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (r.top < br.top || r.bottom > br.bottom) b.scrollTop += r.top - br.top - br.height / 3;
  }

  function renderDrawer() {
    drawerEl.classList.toggle('closed', !drawerOpen);
    reserveStage();
    $('eg-depts').innerHTML = deptsHTML();
    drawerEl.classList.toggle('graph', view.mode === 'roster' && rosterView === 'graph');
    const b = $('eg-dr-body'), keep = b.scrollTop;
    b.innerHTML = view.mode === 'agent' ? agentHTML(view.ref, view.tab) : rosterHTML();
    b.scrollTop = keep;
  }
  drawerEl.addEventListener('click', e => {
    if (e.target.closest('#eg-dr-toggle')) { drawerOpen = !drawerOpen; renderDrawer(); return; }
    const dp = e.target.closest('[data-dept]'), back = e.target.closest('[data-roster]'), tab = e.target.closest('[data-tab]'), ref = e.target.closest('[data-ref]'), gf = e.target.closest('[data-gofloor]'), vw = e.target.closest('[data-view]'), gz = e.target.closest('[data-gozone]'), pr = e.target.closest('[data-process]');
    if (!(dp || back || tab || ref || gf || vw || gz || pr)) return;
    e.preventDefault();
    if (pr) openProcess(pr.dataset.process);
    else if (vw){ rosterView = vw.dataset.view; renderDrawer(); }
    else if (gz) { const z = gz.dataset.gozone; if (!onFloor(z)) E.setFloor(E.floorOfZone(z)); $('eg-dr-body').scrollTop = 0; showDept(z); }
    else if (gf) E.setFloor(+gf.dataset.gofloor);
    else if (dp) showDept(dp.dataset.dept);
    else if (back) showDept(onFloor(curZone()) ? curZone() : dept);
    else if (tab) { view = Object.assign({}, view, { tab: tab.dataset.tab }); renderDrawer(); }
    else showAgent(ref.dataset.ref);
  });

  // 点沙盘：人物 → 该 Agent 的档案；部门地板 → 该部门的名册。
  // 人物由引擎判定（它自己的点击处理会先跑，镜头会跟随这个人）；地板用引擎暴露的坐标换算 + 房间矩形判定。
  const stage = $('stage'), ST = () => window.__EDEN_STAGE__;
  let down = null;
  stage.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; }, true);
  // 部门房间的 id 是 z-<部门>；接待大厅的房间 id 是 lobby（对应 lobby 部门）
  const roomZone = r => /^z-/.test(r.id) ? r.id.slice(2) : r.id === 'lobby' ? 'lobby' : null;
  // 引擎的地板坐标比布局坐标偏 (1, 2)，换算后再判断落在哪个房间
  const OFF_X = 1, OFF_Y = 2;
  const roomAtPoint = (cx, cy) => { if (!ST()) return null; const [tx, ty] = ST().tileAt(cx, cy), x = tx - OFF_X, y = ty - OFF_Y;
    return ((E.floor.doc && E.floor.doc.rooms) || []).find(r => (r.rects || []).some(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h)) || null; };
  stage.addEventListener('click', e => {
    if (!ST() || modal.hidden === false) return;
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;   // 拖动平移，不算点击
    const h = ST().hovered(), a = h && E.bySid[h.sid];
    if (a) return showAgent(a.ref);
    // 点到的不是名册里的人（如临时子 Agent）：按所站的地板处理，引擎自己的反馈照常
    const r = roomAtPoint(e.clientX, e.clientY), z = r && roomZone(r);
    if (z) showDept(z);
  });

  E.onFloor(() => { dept = E.floor.zones[0]; view = { mode: 'roster' }; drawerOpen = true; releaseCamera();
    document.title = `${co.company} ${E.floorNo}F · Pixel Agent Campus`; try { history.replaceState(null, '', E.url({})); } catch (e) {}
    renderFloors(); renderDrawer(); });

  // ---------- 事件流 ----------
  const who = a => `<i>${a.floor}F</i><em class="zn" style="color:${zoneInk(a.zone)}">${esc(a.zoneName)}</em> · ${esc(a.name)}`;
  E.onStep((i, s) => {
    lastStep = i;
    applyStep(i, s);
    const list = $('eg-ev'); const w = list.querySelector('.eg-wait'); if (w) w.remove();
    const a = E.agentOf(s[0]); let html, fl = [a.floor];
    if (s[1][0] === '@') html = `${who(a)}<b>${esc(short(s[2]))}</b>`;
    else { const b = E.agentOf(s[1]); fl.push(b.floor); html = `${who(a)} → ${who(b)}<b class="${s[4] ? 'err' : ''}">${esc(s[2])}</b>`; }
    const k = s[4] ? ['告警', '#ef4444'] : (KIND[s[3]] || (s[1] === '@approve' ? ['等待', '#eab308'] : s[1] === '@done' ? ['完成', '#22c55e'] : ['处理', '#3b82f6']));
    const away = !fl.includes(E.floorNo);
    const li = document.createElement('li'); li.className = away ? 'other' : '';
    li.innerHTML = `<span class="dot" style="background:${k[1]}"></span><div>${html}<small>${i + 1}/${st.steps.length} · ${k[0]}${fl.length > 1 && fl[0] !== fl[1] ? ` · ${fl[0]}F→${fl[1]}F` : ''}${away ? ' · 其他楼层' : ''}</small></div>`;
    list.prepend(li); while (list.children.length > 30) list.lastChild.remove();
    $('eg-stepn').textContent = `${i + 1}/${st.steps.length}`;
    pings.clear(); fl.forEach(f => { if (f !== E.floorNo) pings.add(f); });
    renderFloors(); renderDrawer(); followProc();
    const fn = $('eg-fab-n'); if (fn) fn.textContent = `步骤 ${i + 1}/${st.steps.length} · 点击查看`;
    if (!modal.hidden && body.querySelector('svg.flow')) flow(i, true);
  });

  // ---------- 任务协作路线图弹窗 ----------
  const modal = $('eg-modal'), body = modal.querySelector('.eg-body');
  const open = (html, keep) => { const t = body.scrollTop; body.innerHTML = html; modal.hidden = false; body.scrollTop = keep ? t : 0; };
  modal.querySelector('.eg-x').onclick = () => modal.hidden = true;
  modal.onclick = e => { if (e.target === modal) modal.hidden = true; };

  // 横向分层泳道（每层楼一行，3F 在上、1F 在下，和大楼一致）：部门沿行排开，线条是跨团队送文件，圆点编号是步骤
  const ACT_NAME = { '@kb': '知识检索', '@cmd': '执行命令', '@plan': '更新计划', '@archive': '归档', '@approve': '人工审批', '@done': '完成', '@fail': '失败', '@skill': '使用技能', '@tool': '调用工具', '@spawn': '派生子 Agent' };
  const actName = tag => { const [k, v] = tag.split(':'); return (ACT_NAME[k] || k) + (v ? (k === '@spawn' ? ' × ' + v : ' · ' + v) : ''); };
  const zoneOf = ref => ref.split(':')[0];
  const KIND_TAG = { ticket: '工单', doc: '文档', data: '数据' };
  // 路线图有两种画法：业务流程图（当前故事线带流程步骤时默认）和各层团队泳道图
  let flowView = 'proc';
  const PROC_LEGEND = '<div class="eg-flowlg"><span><i class="l-done"></i>已完成</span><span><i class="l-act"></i>进行中</span><span><i class="l-todo"></i>待执行</span><em>实线 = 业务主流程 · 虚线 = Agent 支撑 · 点 Agent 看档案</em></div>';
  // 当前故事线和流程无关时，单独打开静态流程图
  function openProcess(z) {
    if (storyHasProc()) { flowView = 'proc'; return flow(curStep()); }
    open(`<h2>业务流程图 · ${esc(E.zones[z][0])}</h2><p class="eg-m">${esc(meta(z).desc)}</p>${PROC_LEGEND}${procSVG(z, false, null).replace(' flow"', '"')}`);
  }
  function flow(cur, keep) {
    const steps = st.steps, Wd = 1000, labelW = 124, laneH = 100, top = 6, nh = 54;
    const floors = E.floors.slice().reverse();
    const slots = Math.max(...E.floors.map(f => f.zones.length)), sp = (Wd - labelW - 16) / slots, nw = Math.min(150, sp - 10), H = top + floors.length * laneH + 6;
    const state = k => cur == null ? 'todo' : k === cur ? 'active' : k < cur ? 'done' : 'todo';
    const hot = new Set(); if (cur != null) { hot.add(zoneOf(steps[cur][0])); if (steps[cur][1][0] !== '@') hot.add(zoneOf(steps[cur][1])); }
    const pos = {}; let lanes = '', nodes = '', edges = '', badges = '';
    floors.forEach((f, fi) => {
      const y = top + fi * laneH, col = f.kind === 'industry' ? co.theme : f.kind === 'core' ? '#2563eb' : '#64748b', pad = (slots - f.zones.length) * sp / 2, here = f.no === E.floorNo;
      lanes += `<rect x="0" y="${y}" width="${Wd}" height="${laneH}" class="lane${fi % 2 ? ' alt' : ''}"/><rect x="0" y="${y}" width="5" height="${laneH}" fill="${col}"/>
        <text x="20" y="${y + laneH / 2 - 6}" class="ln-l" fill="${col}">${f.no}F</text><text x="20" y="${y + laneH / 2 + 14}" class="ln-s">${esc(f.title.split(' · ')[0])}</text>${here ? `<text x="20" y="${y + laneH / 2 + 30}" class="ln-here" fill="${col}">● 当前楼层</text>` : ''}`;
      f.zones.forEach((z, i) => {
        const x = labelW + pad + sp * i + (sp - nw) / 2, yy = y + (laneH - nh) / 2; pos[z] = { x, y: yy, cx: x + nw / 2, fi };
        nodes += `<g class="node${hot.has(z) ? ' cur' : ''}" data-zone="${z}" style="${zoneVars(z)}"><rect x="${x}" y="${yy}" width="${nw}" height="${nh}" rx="9" class="nb"/><rect x="${x}" y="${yy}" width="6" height="${nh}" rx="3" class="nbar"/>
          <text x="${x + 18}" y="${yy + 23}" class="n-t">${esc(E.zones[z][0])}</text><text x="${x + 18}" y="${yy + 40}" class="n-s">${isGen(z) ? '通用' : '行业'} · ${E.zones[z][1].length} 名 Agent</text></g>`; }); });
    const loops = {};
    steps.forEach((s, k) => {
      const za = zoneOf(s[0]), A = pos[za], stt = state(k), bad = (s[4] || s[1] === '@fail') ? ' err' : '';
      if (s[1][0] === '@' || zoneOf(s[1]) === za) {
        const n = (loops[za] = (loops[za] || 0) + 1) - 1, bx = A.x + nw - 16 - (n % 4) * 20, by = A.y + nh + 2 + Math.floor(n / 4) * 20;   // 圆点落在节点下沿，不压住节点上的文字
        badges += `<g class="bd ${stt}${bad}" data-k="${k}"><title>${esc(s[1][0] === '@' ? actName(s[1]) : '组内流转')}：${esc(short(s[2]))}</title><circle cx="${bx}" cy="${by}" r="8.5"/><text x="${bx}" y="${by + 3.5}">${k + 1}</text></g>`; return; }
      const zb = zoneOf(s[1]), B = pos[zb], off = ((k % 5) - 2) * 22; let d, mx, my;
      if (A.fi === B.fi) { const sy = A.y, cy = sy - 30 - (k % 3) * 5, x1 = A.cx + off, x2 = B.cx + off; d = `M${x1},${sy} C${x1},${cy} ${x2},${cy} ${x2},${sy - 2}`; mx = x1; my = sy - 13; }
      else { const down = B.fi > A.fi, y1 = down ? A.y + nh : A.y, y2 = down ? B.y - 2 : B.y + nh + 2, x1 = A.cx + off, x2 = B.cx + off, ym = (y1 + y2) / 2; d = `M${x1},${y1} C${x1},${ym} ${x2},${ym} ${x2},${y2}`; mx = x1; my = y1 + (down ? 13 : -13); }
      edges += `<path class="edge ${stt}${bad}" data-k="${k}" d="${d}" marker-end="url(#ah-${stt === 'todo' ? 'todo' : bad && stt !== 'active' ? 'err' : stt})"/>`;
      badges += `<g class="bd ${stt}${bad}" data-k="${k}"><circle cx="${mx}" cy="${my}" r="9.5"/><text x="${mx}" y="${my + 3.5}">${k + 1}</text></g>`; });
    const rows = steps.map((s, k) => { const A = E.agentOf(s[0]), act = s[1][0] === '@', B = act ? null : E.agentOf(s[1]), bad = (s[4] || s[1] === '@fail') ? ' err' : '', back = !act && s[4] && /退回/.test(s[2]);
      return `<li class="${state(k)}${bad}" data-k="${k}"><span class="no">${k + 1}</span><div class="sb"><span class="sr"><em class="zn" style="color:${zoneInk(A.zone)}">${esc(A.zoneName)}</em> · ${esc(A.name)}${act ? ` <em class="ac">${esc(actName(s[1]))}</em>` : ` → <em class="zn" style="color:${zoneInk(B.zone)}">${esc(B.zoneName)}</em> · ${esc(B.name)}`}</span>
        <b>${esc(short(s[2]))}</b><span class="meta">${act ? '<em class="k-act">动作</em>' : `<em class="k-${s[3] || 'doc'}">${KIND_TAG[s[3] || 'doc']}</em>`}${!act && A.floor !== B.floor ? `<em class="xf">跨层 ${A.floor}F→${B.floor}F</em>` : ''}${bad ? `<em class="ex">${back ? '退回' : '异常'}</em>` : ''}</span></div></li>`; }).join('');
    const cnt = { par: steps.filter(s => /并行|@spawn/.test(s[2] + s[1])).length, back: steps.filter(s => s[1][0] !== '@' && s[4] && /退回/.test(s[2])).length, appr: steps.filter(s => s[1] === '@approve').length, arch: steps.filter(s => s[1] === '@archive').length };
    const hasProc = storyHasProc(), proc = hasProc && flowView === 'proc';
    const tabs = hasProc ? `<div class="eg-seg">${[['proc', '业务流程图'], ['lane', '团队泳道图']].map(([v, n]) => `<button type="button" data-fv="${v}" class="${v === flowView ? 'on' : ''}">${n}</button>`).join('')}</div>` : '';
    const lane = `<div class="eg-flowlg"><span><i class="l-done"></i>已完成</span><span><i class="l-act"></i>进行中</span><span><i class="l-todo"></i>待执行</span><span><i class="l-err"></i>异常</span><em>线条 = 跨团队送文件 · 节点上的编号 = 团队内的动作 · 点击部门可跳转</em></div>
      <svg class="flow" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Agent 流转泳道图"><defs>${['todo', 'done', 'active', 'err'].map(c => `<marker id="ah-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1L9,5L0,9z" class="mk-${c}"/></marker>`).join('')}</defs>${lanes}${edges}${nodes}${badges}</svg>`;
    open(`<h2>任务协作路线图 · ${esc(st.name)}</h2><p class="eg-m">${esc(st.desc)}</p>
      <div class="eg-sum"><span><b>${steps.length}</b> 步</span><span><b>${cnt.par}</b> 处并行</span><span><b>${cnt.back}</b> 次校验退回</span><span><b>${cnt.appr}</b> 次人工审批</span><span><b>${cnt.arch}</b> 次归档回写</span></div>
      ${tabs}${proc ? PROC_LEGEND + procSVG(procZone, false, cur) : lane}
      <h3 class="eg-sth">步骤 <small>与沙盘同步高亮</small></h3><ol class="eg-steps">${rows}</ol>`, keep);
    const act = body.querySelector(proc ? '.eg-proc .pn.cur' : '.eg-steps li.active'); if (act && keep) act.scrollIntoView({ block: 'nearest' });
  }
  body.addEventListener('click', e => {
    const v = e.target.closest('[data-fv]'); if (v) { flowView = v.dataset.fv; return flow(curStep(), true); }
    const a = e.target.closest('[data-ref]');   // 流程图上的 Agent：打开档案
    if (a) { modal.hidden = true; const zone = E.agentOf(a.dataset.ref).zone; if (!onFloor(zone)) E.setFloor(E.floorOfZone(zone)); return showAgent(a.dataset.ref); }
    const g = e.target.closest('.node'); if (!g) return; const z = g.dataset.zone;
    modal.hidden = true; if (!onFloor(z)) E.setFloor(E.floorOfZone(z)); showDept(z); });

  // 左下角悬浮按钮：循环发光 + 流动箭头，提示这里能看任务流转；播放后显示当前步骤进度
  const fab = document.createElement('button'); fab.type = 'button'; fab.id = 'eg-fab'; fab.className = 'eg-fab'; fab.title = '查看任务在各团队之间如何流转';
  fab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="7" height="5" rx="1.5"/><rect x="15" y="3" width="7" height="5" rx="1.5"/><rect x="8.5" y="16" width="7" height="5" rx="1.5"/><path class="fl" d="M9 5.5h6M5.5 8v3.5a2 2 0 0 0 2 2H16a2 2 0 0 0 2-2V8M12 13.5V16"/></svg><span class="t"><b>任务协作路线图</b><small id="eg-fab-n">看任务如何流转</small></span>`;
  center.appendChild(fab);
  const curStep = () => E.started ? (E.step + st.steps.length - 1) % st.steps.length : null;
  fab.onclick = () => flow(curStep());

  // ---------- 快捷键 ----------
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,select,textarea')) return;
    if (e.key === 'Escape') { if (!modal.hidden) modal.hidden = true; else if (view.mode === 'agent') showDept(onFloor(curZone()) ? curZone() : dept); }
    else if (e.key === ' ') { e.preventDefault(); $('eg-play').click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); E.next(); }
    else if (/^[1-3]$/.test(e.key) && +e.key !== E.floorNo) E.setFloor(+e.key);
  }, true);

  const emp = $('empty'); if (emp) emp.innerHTML = '<p class="big">Agent 正在进场…</p>';
  document.title = `${co.company} ${E.floorNo}F · Pixel Agent Campus`;
  Object.assign(U, { status, STATUS, KIND, esc, short, zoneColor, zoneInk, isGen, roomAtPoint, roomZone, OFF_X, OFF_Y,
    curStep: () => E.started ? (E.step + st.steps.length - 1) % st.steps.length : null,
    reset() { lastStep = null; Object.keys(status).forEach(k => delete status[k]); pings.clear();const l = $('eg-ev'); l.innerHTML = '<li class="eg-wait">导览开始，故事线马上走起…</li>'; $('eg-stepn').textContent = ''; renderFloors(); renderDrawer(); } });
  renderFloors(); renderDrawer();
})();
