/* 业务流程图：左列是主流程步骤，右列是挂在步骤上的 Agent（虚线）。
 * 数据见团队定义里的 process 字段。compact 用于右侧抽屉（窄），否则用于弹窗（宽，连线带说明）。 */
window.EDEN_PROCESS = (function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const textW = (s, px) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? px : px * .6), 0);
  // 按宽度折行：'|' 强制换行；优先在 '/' 后断开；英文单词和数字不拆开
  function wrap(s, max, px) {
    const lines = [];
    s.split('|').forEach(part => {
      let line = '';
      const add = tok => { if (line && textW(line + tok, px) > max) { lines.push(line.trim()); line = tok; } else line += tok; };
      (part.match(/[^\/]+\/?/g) || []).forEach(phrase => {
        if (textW(phrase, px) <= max) add(phrase); else (phrase.match(/[A-Za-z0-9\-–]+|./g) || []).forEach(add); });
      if (line.trim()) lines.push(line.trim());
    });
    return lines;
  }
  const texts = (x, y, lines, cls, gap) => lines.map((l, i) => `<text x="${x}" y="${y + i * gap}" class="${cls}">${esc(l)}</text>`).join('');

  /* o = { compact, agent(i) → {ref, name, role, roleName, color, auth, phase, state:[文字,颜色]}, cur:步骤id, done:Set(步骤id), busy:Set(ref), id:标记前缀 } */
  function render(spec, o) {
    const c = !!o.compact;
    const G = c ? { W: 312, px: 0, pw: 134, ax: 170, aw: 134, row: 58, nh: 44, pf: 11, gh: 24 } : { W: 930, px: 12, pw: 260, ax: 610, aw: 270, row: 68, nh: 46, pf: 12.5, gh: 26 };
    const id = o.id || 'pf', pcx = G.px + G.pw / 2, gm = spec.group.members;
    const firstMember = spec.rows.findIndex(r => gm.includes(r[1])), lastMember = spec.rows.reduce((n, r, i) => gm.includes(r[1]) ? i : n, 0);
    const top = i => 4 + i * G.row + (i >= firstMember ? G.gh : 0) + (i > lastMember ? 10 : 0);
    const stepY = {}, agentY = {};
    spec.rows.forEach(([s, a], i) => { if (s) stepY[s] = top(i); if (a != null) agentY[a] = top(i); });
    const ids = spec.rows.map(r => r[0]).filter(Boolean);
    const gTop = top(firstMember) - G.gh, gBottom = top(lastMember) + G.nh + 8, H = top(spec.rows.length - 1) + G.nh + 8;

    let under = '', lines = '', boxes = '', labels = '';
    // 前置支撑分组框
    under += `<rect x="${G.ax - 6}" y="${gTop}" width="${G.aw + 12}" height="${gBottom - gTop}" rx="8" class="pg"/><text x="${G.ax + G.aw / 2}" y="${gTop + 15}" class="pg-t">${esc(spec.group.name)}</text>`;

    // 主流程
    ids.forEach((s, i) => {
      const y = stepY[s], state = s === o.cur ? 'cur' : o.done && o.done.has(s) ? 'done' : '';
      const l = wrap(spec.steps[s], G.pw - 12, G.pf), gap = G.pf + 2;
      boxes += `<g class="pn ${state}"><title>${esc(spec.steps[s].replace('|', ' '))}</title><rect x="${G.px}" y="${y}" width="${G.pw}" height="${G.nh}" rx="7"/>${texts(pcx, y + G.nh / 2 + G.pf * .36 - (l.length - 1) * gap / 2, l, 'pn-t', gap)}</g>`;
      if (i) { const prev = stepY[ids[i - 1]] + G.nh, on = state || (o.done && o.done.has(s)); lines += `<path d="M${pcx},${prev}V${y - 1}" class="pm${on ? ' on' : ''}" marker-end="url(#${id}-m)"/>`;
        if (!c && spec.mainNotes && spec.mainNotes[s]) labels += `<text x="${pcx + 10}" y="${(prev + y) / 2 + 4}" class="pl start">${esc(spec.mainNotes[s])}</text>`; }
    });

    // Agent 节点
    Object.keys(agentY).forEach(k => {
      const i = +k, a = o.agent(i), y = agentY[k], link = spec.links.find(l => l.from === i);
      const name = a.name.replace(/ Agent$/, '');
      const first = c && spec.short ? spec.short[i] : name;
      let head = first; while (head && textW(head + (head === first ? '' : '…'), c ? 11 : 12.5) > G.aw - 14) head = head.slice(0, -1);
      if (head !== first) head += '…';
      const sub = c ? (a.phase ? a.phase + '规划 · ' : '') + (link ? link.note : a.roleName) : a.roleName + ' · ' + a.auth + (a.phase ? ' · ' + a.phase + '规划' : '');
      boxes += `<g class="pa${o.busy && o.busy.has(a.ref) ? ' cur' : ''}${a.phase ? ' planned' : ''}" data-ref="${a.ref}" style="--k:${a.color}" tabindex="0" role="button" aria-label="${esc(a.name)}"><title>${esc(a.name)}｜${esc(a.duty)}｜${esc(a.roleName)}｜${esc(a.auth)}｜${esc(a.state[0])}</title>
        <rect x="${G.ax}" y="${y}" width="${G.aw}" height="${G.nh}" rx="7"/><text x="${G.ax + G.aw / 2}" y="${y + 19}" class="pa-t">${esc(head)}</text><text x="${G.ax + G.aw / 2}" y="${y + 35}" class="pa-s">${esc(sub)}</text>
        <circle cx="${G.ax + G.aw - 3}" cy="${y + 3}" r="4.5" fill="${a.state[1]}"/></g>`;
    });

    // Agent 到步骤 / 分组 / 另一个 Agent 的虚线
    spec.links.forEach(l => {
      const a = o.agent(l.from), y = agentY[l.from], mid = y + G.nh / 2, on = o.busy && o.busy.has(a.ref) ? ' on' : '';
      const cls = `pd${on}${a.phase ? ' planned' : ''}`, end = `marker-end="url(#${id}-d)"`;
      if (l.to === 'group' || typeof l.to === 'number') {   // 右列内部：竖直向下
        const x = G.ax + G.aw / 2, to = l.to === 'group' ? gTop : agentY[l.to];
        lines += `<path d="M${x},${y + G.nh}V${to - 2}" class="${cls}" ${end}/>`;
        if (!c) labels += `<text x="${x + 8}" y="${(y + G.nh + to) / 2 + 4}" class="pl start">${esc(l.text)}</text>`;
        return;
      }
      const sy = stepY[l.to] + G.nh / 2, x2 = G.px + G.pw + 2, y2 = sy + (mid - sy) * .22;
      lines += `<path d="M${G.ax - (gm.includes(l.from) ? 6 : 0)},${mid}L${x2},${y2}" class="${cls}" ${end}/>`;
      if (!c) { const lx = (G.ax + x2) / 2, ly = (mid + y2) / 2, w = textW(l.text, 11) + 12;
        labels += `<rect x="${lx - w / 2}" y="${ly - 10}" width="${w}" height="19" rx="4" class="pl-bg"/><text x="${lx}" y="${ly + 4}" class="pl">${esc(l.text)}</text>`; }
    });

    return `<svg class="eg-proc${c ? ' compact' : ' flow'}" viewBox="-2 -4 ${G.W + 4} ${H + 6}" role="img" aria-label="业务流程与 Agent 关系图">
      <defs><marker id="${id}-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,1L9,5L0,9z" class="pm-h"/></marker><marker id="${id}-d" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,1L9,5L0,9z" class="pd-h"/></marker></defs>
      ${under}${lines}${boxes}${labels}</svg>`;
  }
  return { render };
})();
