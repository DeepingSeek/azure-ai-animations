/* Eden 本地事件源：把演示故事线转换成 pixel-coworkers 的 AgentEvent 流，替代 WebSocket，所以不接任何真实 Agent 也能看到人物工作、走动。
 * 接真实 Agent 平台时：地址带 ?token= 引擎会改连 WebSocket；或在这里把平台事件映射成同样的 AgentEvent。 */
(function () {
  // 默认 10:00、春季。网址参数优先；用户在场景面板里选过季节（非 auto）则保留其选择
  try { const u0 = new URL(location.href), saved = localStorage.getItem('bullpen.scene'); let sc = null, ch = false;
    try { sc = saved ? JSON.parse(saved) : null; } catch (e) {}
    if (!u0.searchParams.has('hour') && !saved) { u0.searchParams.set('hour', '10'); ch = true; }
    if (!u0.searchParams.has('month') && (!sc || !sc.season || sc.season === 'auto')) { u0.searchParams.set('month', '4'); ch = true; }
    if (ch) history.replaceState(null, '', u0); } catch (e) {}
  const D = window.EDEN_DATA, q = new URLSearchParams(location.search);
  const co = D.companies.find(c => c.id === q.get('company')) || D.companies[0];
  const zones = Object.assign({}, D.base, co.zones);
  const floors = window.EDEN_FLOORS(co, zones);
  let floorNo = Math.min(floors.length, Math.max(1, +(q.get('floor') || 2) || 2));   // 默认先看 2F 行业主营层
  let floor = floors[floorNo - 1];
  const floorOfZone = z => (floors.find(f => f.zones.includes(z)) || floors[0]).no;
  const leadName = z => zones[z][1][0][0];
  const agentOf = ref => { const [z, i] = ref.split(':'), zz = zones[z]; const a = zz && zz[1][+i];
    return a && { ref, zone: z, zoneName: zz[0], name: a[0], duty: a[1], tools: a[2], role: a[3], auth: a[4], subs: a[5] || [], phase: a[6] || '', lead: +i === 0, boss: +i === 0 ? (z === 'hub' ? '人工负责人（总经理）' : '调度中枢 · 主调度 Agent') : zz[0] + ' · ' + leadName(z), floor: floorOfZone(z) }; };
  const all = []; floors.forEach(f => f.zones.forEach(z => zones[z][1].forEach((_, i) => all.push(agentOf(z + ':' + i)))));
  // 规划中的 Agent 只出现在名册和关系图里，沙盘里不进场
  const onSite = n => all.filter(a => a.floor === n && !a.phase);
  let here = onSite(floorNo);
  const sid = ref => 'eden-' + co.id + '-' + ref.replace(':', '-');
  const bySid = {}; all.forEach(a => bySid[sid(a.ref)] = a);
  const storyIdx = Math.min(co.stories.length - 1, Math.max(0, +(q.get('story') || 0) || 0));
  let emit = () => {}, seq = 0, step = (+(q.get('step') || 0) || 0) % co.stories[storyIdx].steps.length;
  let playing = q.get('play') !== '0', timer = null;
  const now = () => Date.now() + (seq++);
  const ev = e => emit({ type: 'event', event: Object.assign({ ts: now() }, e) });
  const later = (ms, fn) => setTimeout(fn, ms);
  const tool = (s, name, kind, label, ok, dur, extra) => { const id = 't' + (++seq); ev(Object.assign({ t: 'tool_start', sid: s, id, tool: name, kind, label, lines: [] }, extra || {})); later(dur || 2600, () => ev({ t: 'tool_end', sid: s, id, ok: ok !== false, output: [ok === false ? '失败' : '完成'] })); };
  const diff = t => [{ sign: '+', text: t }, { sign: '+', text: '状态：处理中' }];
  const on = ref => { const a = agentOf(ref); return !!a && a.floor === floorNo; };
  function run(st) {
    const A = sid(st[0]), tag = st[1], label = st[2], a = agentOf(st[0]);
    if (tag[0] !== '@') {
      const b = agentOf(tag), B = sid(tag), err = !!st[4];
      const work = () => err ? tool(B, 'Bash', 'bash', 'run test：' + label, false, 2800) : tool(B, 'Edit', 'edit', label, true, 3200, { lines: diff(label) });
      if (on(st[0]) && on(tag)) { tool(A, 'SendMessage', 'agent', label, true, 2400, { target: B }); later(2600, () => { ev({ t: 'notice', sid: B, kind: 'peer', text: label }); later(1800, work); }); }
      else if (on(st[0])) tool(A, 'mcp__eden__route', 'mcp', '→ ' + b.floor + 'F ' + b.zoneName + '：' + label, true, 2600);
      else if (on(tag)) { ev({ t: 'notice', sid: B, kind: 'peer', text: '来自 ' + a.floor + 'F ' + a.zoneName + '：' + label }); later(1600, work); }
      return;
    }
    if (!on(st[0])) return;
    const k = tag.split(':')[0], arg = tag.split(':')[1];
    if (k === '@kb') tool(A, 'WebSearch', 'web', label);
    else if (k === '@skill') tool(A, 'Skill', 'skill', arg + ' · ' + label);
    else if (k === '@tool') tool(A, 'mcp__eden__' + arg, 'mcp', label);
    else if (k === '@cmd') tool(A, 'Bash', 'bash', label, true, 3000);
    else if (k === '@plan') { const items = label.split('|'); ev({ t: 'todos', sid: A, items: items.map((text, i) => ({ text, status: i === 0 ? 'in_progress' : 'pending' })) }); tool(A, 'TodoWrite', 'plan', '拆解：' + items.join(' / '), true, 2600); }
    else if (k === '@archive') ev({ t: 'compact', sid: A });
    else if (k === '@approve') { ev({ t: 'say', sid: A, text: label }); ev({ t: 'waiting', sid: A, reason: 'permission' }); later(6500, () => tool(A, 'Edit', 'edit', '已获人工批准：' + label, true, 2000, { lines: diff('已批准') })); }
    else if (k === '@done') { tool(A, 'Bash', 'bash', 'run test 验收：' + label, true, 2600); later(3000, () => { ev({ t: 'say', sid: A, text: label }); ev({ t: 'turn_end', sid: A }); }); }
    else if (k === '@fail') tool(A, 'Bash', 'bash', 'run test：' + label, false, 2600);
    else if (k === '@spawn') { const n = +arg || 2; for (let i = 0; i < n; i++) { const s = A + '-sub' + i + '-' + seq;
      ev({ t: 'subagent_start', sid: s, parent: A, label: label + ' · ' + (i + 1), role: '子 Agent' });
      later(1500 + i * 800, () => tool(s, 'Edit', 'edit', '子任务 ' + (i + 1) + '：' + label, true, 5000, { lines: diff(label) }));
      later(9000 + i * 900, () => { ev({ t: 'say', sid: s, text: '子任务 ' + (i + 1) + ' 已交付' }); ev({ t: 'turn_end', sid: s }); later(500, () => ev({ t: 'session_end', sid: s })); }); } }
  }
  const listeners = [];
  // ---------- 原地切层：不刷新页面。引擎收到 layout 消息换布局，再用 hello（replay）整体替换会话名单，新楼层的人直接坐到工位上 ----------
  const floorListeners = []; let wantFloor = null, follow = true, hold = false, ready = false;
  function switchFloor(n) {
    n = Math.min(floors.length, Math.max(1, +n || 1));
    if (!ready) { wantFloor = n; return; }
    if (n === floorNo) return;
    floorNo = n; floor = floors[n - 1]; here = onSite(n);
    const t0 = Date.now();
    emit({ type: 'layout', key: 'default', doc: floor.doc });
    emit({ type: 'hello', mode: 'replay', sessions: here.map((a, i) => ({ t: 'session', sid: sid(a.ref), project: '/eden/' + co.id + '/' + a.zoneName, lastActive: t0, title: a.name, ts: t0 + i })) });
    floorListeners.forEach(fn => fn(n));
  }
  // 手动切层（点楼层、按 1–3、点名册跳转等）后，跟随任务暂停 30 秒：故事照常播放，但不把画面拉回故事所在的楼层。
  // 30 秒内再次手动切层会重新计时；到期后恢复跟随。
  const HOLD_MS = 30000; let holdTimer = 0;
  function manualFloor(n) {
    n = Math.min(floors.length, Math.max(1, +n || 1));
    if (n === floorNo) return;
    switchFloor(n);
    hold = true; clearTimeout(holdTimer);
    holdTimer = setTimeout(() => { hold = false; }, HOLD_MS);
  }
  // 跟随任务：这一步由谁发起，就切到他所在的楼层
  const followFloor = st => { const a = agentOf(st[0]); return a ? a.floor : floorNo; };
  function next() { const st = co.stories[storyIdx].steps; const cur = step, s = st[cur];
    if (follow && !hold) { const tf = followFloor(s); if (tf !== floorNo) { switchFloor(tf); later(1100, () => run(s)); } else run(s); } else run(s);
    listeners.forEach(f => f(cur, s)); step = (cur + 1) % st.length; }
  function schedule() { clearInterval(timer); if (playing) timer = setInterval(next, 5600); }
  // 故事线之外的日常工作：看资料、写东西、思考，保证画面一直有人在动
  function ambient() { setInterval(() => { if (!here.length) return; const a = here[Math.floor(Math.random() * here.length)], r = Math.random();
    if (r < .3) tool(sid(a.ref), 'Read', 'read', a.zoneName + ' 工作资料.md', true, 1800);
    else if (r < .5) tool(sid(a.ref), 'Edit', 'edit', a.duty, true, 2400, { lines: diff(a.duty) });
    else if (r < .62) tool(sid(a.ref), 'WebSearch', 'web', '查阅：' + a.duty, true, 2200);
    else ev({ t: 'thinking', sid: sid(a.ref), durationMs: 1500 }); }, 3000); }
  let started = false;
  window.EDEN = { co, zones, floors, get floor() { return floor; }, get floorNo() { return floorNo; }, all, get here() { return here; }, sid, bySid, agentOf, floorOfZone, data: D, story: storyIdx,
    setFloor: manualFloor, onFloor(f) { floorListeners.push(f); }, get follow() { return follow; }, set follow(v) { follow = !!v; }, get hold() { return hold; }, set hold(v) { hold = !!v; },
    reset() { step = 0; },
    get step() { return step; }, get playing() { return playing; }, get started() { return started; },
    onStep(f) { listeners.push(f); }, next() { if (started) next(); }, setPlay(v) { playing = v; if (started) schedule(); },
    url(o) { const u = new URL(location.href); const p = Object.assign({ company: co.id, floor: floorNo, story: storyIdx, step, play: playing ? 1 : 0 }, o || {});
      Object.entries(p).forEach(([k, v]) => u.searchParams.set(k, v)); return u.toString(); } };
  window.__EDEN__ = { get doc() { return floor.doc; },
    deskFor(s, DESKS, placed) { const a = bySid[s]; if (!a) return null; const used = new Set(placed.map(p => p.desk));
      // 引擎的工位坐标比布局坐标偏 (1, 2)
      for (let i = 0; i < DESKS.length; i++) { const t = DESKS[i].seat; if (!used.has(i) && floor.deskZone[(t.x - 1) + ',' + (t.y - 2)] === a.zone) return i; } return null; },
    start(e, state) {
      emit = e; ready = true; state('open'); const t0 = Date.now();
      emit({ type: 'hello', mode: 'live', sessions: [] });
      here.forEach((a, i) => later(600 + i * 380, () => { if (a.floor !== floorNo) return; ev({ t: 'session', sid: sid(a.ref), project: '/eden/' + co.id + '/' + a.zoneName, lastActive: t0, title: a.name });
        later(1200, () => { if (a.floor === floorNo) ev({ t: 'prompt', sid: sid(a.ref), text: a.zoneName + '：' + a.duty }); }); }));
      later(here.length * 380 + 3500, () => { started = true; schedule(); if (wantFloor && wantFloor !== floorNo) { const w = wantFloor; wantFloor = null; switchFloor(w); } if (playing) next(); ambient(); });
    } };
})();
