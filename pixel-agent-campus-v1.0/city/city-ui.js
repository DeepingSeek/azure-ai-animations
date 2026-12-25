/* city-ui.js · 城市总览的交互层：相机、悬停、浮层列表、进入公司动画。
 * 绘制沿用 campus（core.js + city.js）；布局改为整屏地图 + 叠在上面的浮层，参考 campus 的城市卡片与公司列表。 */
(function () {
  'use strict';
  const G = window.PAC, City = G.City, D = window.EDEN_DATA;
  const cv = document.getElementById('city'), ctx = cv.getContext('2d'), tip = document.getElementById('tip');
  const $ = s => document.querySelector(s), esc = G.esc;
  G.ctx = ctx;
  const S = { cam: { zoom: 1, cx: 0, cy: 0 }, anim: null };

  // 每家公司的 Agent 与楼层（与沙盘用的 eden-floors 保持一致）
  const info = co => { const z = Object.assign({}, D.base, co.zones); const f = window.EDEN_FLOORS(co, z);
    return { n: f.reduce((s, fl) => s + fl.zones.reduce((a, k) => a + z[k][1].length, 0), 0), floors: f.length, stories: co.stories.length }; };
  City.build(D.companies);

  // ---------- 相机 ----------
  function fit(b, pt, pb, pl, pr) {
    const w = cv.clientWidth, h = cv.clientHeight, aw = Math.max(200, w - pl - pr);
    S.cam.zoom = Math.max(.15, Math.min(aw / (b.x1 - b.x0), (h - pt - pb) / (b.y1 - b.y0)) * .97);
    S.cam.cx = pl + aw / 2 - (b.x0 + b.x1) / 2 * S.cam.zoom;
    S.cam.cy = pt + (h - pt - pb) / 2 - (b.y0 + b.y1) / 2 * S.cam.zoom;
  }
  const fitView = () => { const margin = cv.clientWidth <= 760 ? 12 : 40; fit(City.fitBounds(), 40, 40, margin, margin); };
  function zoomBy(k, mx, my) {
    const c = S.cam, nz = Math.max(.15, Math.min(6, c.zoom * k));
    mx = mx == null ? cv.clientWidth / 2 : mx; my = my == null ? cv.clientHeight / 2 : my;
    c.cx = mx - (mx - c.cx) * nz / c.zoom; c.cy = my - (my - c.cy) * nz / c.zoom; c.zoom = nz;
  }

  // ---------- 进入公司：镜头推进到大楼，淡出后跳转到沙盘 ----------
  const fade = on => document.getElementById('fade').classList.toggle('on', on);
  function enterCompany(co, b) {
    const go = () => { location.href = 'web/index.html?company=' + co.id + '&floor=2'; };
    if (!b) return go();
    const c = City.center(b), from = Object.assign({}, S.cam), w = cv.clientWidth, h = cv.clientHeight, tz = from.zoom * 2.4;
    S.anim = { t0: G.t, dur: .55, from, to: { zoom: tz, cx: w / 2 - c[0] * tz, cy: h / 2 - c[1] * tz },
      done: () => { fade(true); setTimeout(go, 180); } };
  }

  // ---------- 悬停与提示 ----------
  const toWorld = (mx, my) => [(mx - S.cam.cx) / S.cam.zoom, (my - S.cam.cy) / S.cam.zoom];
  const pick = (mx, my) => { const [wx, wy] = toWorld(mx, my); return City.pick(wx, wy); };
  function setHover(b) {
    if (City.hover === b) return; City.hover = b;
    document.querySelectorAll('#city-list button').forEach(n => n.classList.toggle('on', !!b && n.dataset.id === b.ind.id));
  }
  function showTip(b, mx, my) {
    if (!b) { tip.hidden = true; return; }
    const co = b.ind, x = info(co);
    tip.style.setProperty('--c', co.theme);
    tip.innerHTML = `<div class="tt-h"><i></i><b>${esc(co.company)}</b><span>${esc(co.name)}</span></div>
      <p>${esc(co.desc || '')}</p>
      <div class="tt-g"><span><b>${x.floors}</b>层楼</span><span><b>${x.n}</b>名 Agent</span><span><b>${x.stories}</b>条故事线</span></div>
      <div class="tt-go">点击进入大楼 →</div>`;
    tip.hidden = false;
    tip.style.left = Math.max(12, Math.min(mx + 16, cv.clientWidth - tip.offsetWidth - 12)) + 'px';
    tip.style.top = Math.max(12, Math.min(my + 16, cv.clientHeight - tip.offsetHeight - 12)) + 'px';
  }

  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: S.cam.cx, cy: S.cam.cy, moved: 0 }; cv.setPointerCapture(e.pointerId); });
  let drag = null;
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      if (drag.moved > 4) { S.cam.cx = drag.cx + dx; S.cam.cy = drag.cy + dy; } }
    const b = pick(mx, my); setHover(b); showTip(b, mx, my);
    cv.style.cursor = drag && drag.moved > 4 ? 'grabbing' : b ? 'pointer' : 'grab';
  });
  cv.addEventListener('pointerup', e => {
    const r = cv.getBoundingClientRect();
    if (drag && drag.moved <= 4) { const b = pick(e.clientX - r.left, e.clientY - r.top); if (b && !S.anim) enterCompany(b.ind, b); }
    drag = null;
  });
  cv.addEventListener('pointerleave', () => { setHover(null); showTip(null); });
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });

  // ---------- 浮层 ----------
  function renderPanels() {
    const total = D.companies.reduce((n, co) => n + info(co).n, 0);
    $('#stats').innerHTML = `<div><span>公司</span><b>${D.companies.length}</b></div><div><span>楼层</span><b>${D.companies.length * 3}</b></div><div><span>Agent</span><b>${total}</b></div><div><span>技能</span><b>${D.catalog.list.length}</b></div>`;
    $('#city-list').innerHTML = D.companies.map(co => `<button type="button" data-id="${co.id}" style="--c:${co.theme}"><i></i><b>${esc(co.company)}</b><span>${esc(co.name)} · ${info(co).n} 名 Agent</span></button>`).join('');
  }
  $('#city-list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    const co = D.companies.find(c => c.id === b.dataset.id); enterCompany(co, City.buildings.find(x => x.ind === co)); });
  $('#city-list').addEventListener('mouseover', e => { const b = e.target.closest('button'); setHover(b ? City.buildings.find(x => x.ind.id === b.dataset.id) : null); });
  $('#city-list').addEventListener('mouseleave', () => setHover(null));
  $('#z-in').addEventListener('click', () => zoomBy(1.2));
  $('#z-out').addEventListener('click', () => zoomBy(1 / 1.2));
  $('#z-fit').addEventListener('click', fitView);

  // ---------- 主循环 ----------
  function frame(now) {
    const dt = Math.min(.05, (now - (frame.last || now)) / 1000); frame.last = now; G.t += dt;
    if (S.anim) { const a = S.anim, k = Math.min(1, (G.t - a.t0) / a.dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ['zoom', 'cx', 'cy'].forEach(p => { S.cam[p] = a.from[p] + (a.to[p] - a.from[p]) * e; });
      if (k >= 1) { S.anim = null; a.done(); } }
    City.update(dt);
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#93D86D'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr * S.cam.zoom, 0, 0, dpr * S.cam.zoom, dpr * S.cam.cx, dpr * S.cam.cy); ctx.imageSmoothingEnabled = false;
    G.zoom = S.cam.zoom; G.cx = S.cam.cx; G.cy = S.cam.cy;
    City.draw();
    requestAnimationFrame(frame);
  }

  renderPanels();
  window.addEventListener('resize', fitView);
  fitView();
  requestAnimationFrame(frame);
})();
