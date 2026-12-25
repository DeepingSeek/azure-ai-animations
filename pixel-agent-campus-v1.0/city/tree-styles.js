/* tree-styles.js · 城市树木的五种造型（v0.7 测试）
   与 G.tree 同签名 (x, y, s, tone)，城市绘制代码不需要改动。
   切换：城市总览加 ?tree=classic | pine | blossom | crystal | circuit，默认 classic（即原版树）。
   tree-lab.html 会把五种并排画出来，带动画，便于比较。 */
(function () {
  'use strict';
  const G = window.PAC, P = G.P;
  const classic = G.tree; // 原版（core.js）

  // 稳定的伪随机：同一棵树在每一帧里的位置保持一致
  const seedOf = (x, y) => Math.round(x * 100) + ',' + Math.round(y * 100);
  const rnd = (seed, k) => (G.hash(seed + '#' + k) % 10000) / 10000;
  const disc = (x, y, r, col) => { const g = G.ctx; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); };
  // 折线上取比例 f 处的点（用于让脉冲沿电路走线移动）
  function along(pts, f) {
    const segs = []; let total = 0;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push([a, b, L]); total += L;
    }
    let d = f * total;
    for (const [a, b, L] of segs) {
      if (d <= L) { const t = L ? d / L : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
      d -= L;
    }
    return pts[pts.length - 1];
  }

  // ---------- 1. 松树：层叠三角，左亮右暗，顶端挂雪，随风轻摆 ----------
  function pine(x, y, s) {
    s = s || 1;
    G.shadow(x, y, 12 * s, 5 * s);
    const c = P(x, y), seed = seedOf(x, y);
    G.px(c[0] - 2 * s, c[1] - 16 * s, 4 * s, 16 * s, '#7A4B2A');
    const sway = Math.sin(G.t * 1.2 + rnd(seed, 0) * 6.28) * .9 * s;
    // [底边高度, 半宽, 层高, 亮面, 暗面]，从下往上逐层变窄
    const tiers = [
      [-12, 17, 22, '#3DBB6A', '#23874C'],
      [-26, 14, 20, '#4ACB74', '#2A9456'],
      [-39, 10.5, 17, '#58D882', '#31A361'],
      [-50, 6.5, 13, '#6CE692', '#3AAE6C']
    ];
    tiers.forEach(([by, hw, h, lit, dk], i) => {
      const ox = c[0] + sway * ((i + 1) / tiers.length);   // 越高摆动越大
      const apex = [ox, c[1] + (by - h) * s];
      const bl = [ox - hw * s, c[1] + by * s], bm = [ox, c[1] + (by + 2.2) * s], br = [ox + hw * s, c[1] + by * s];
      G.poly([apex, bl, bm], lit);
      G.poly([apex, bm, br], dk);
    });
    // 顶端雪帽
    const top = tiers[tiers.length - 1], ox = c[0] + sway;
    const apexY = c[1] + (top[0] - top[2]) * s;
    G.poly([[ox, apexY], [ox - top[1] * .42 * s, apexY + top[2] * .42 * s], [ox + top[1] * .42 * s, apexY + top[2] * .42 * s]], '#EFFFF5');
  }

  // ---------- 2. 樱花：弯曲树干 + 粉色花团 + 持续飘落的花瓣 ----------
  function blossom(x, y, s) {
    s = s || 1;
    G.shadow(x, y, 12 * s, 5 * s);
    const c = P(x, y), g = G.ctx, seed = seedOf(x, y);
    const sway = Math.sin(G.t * .9 + rnd(seed, 1) * 6.28) * 1.2 * s;
    g.beginPath();
    g.moveTo(c[0] - 2.6 * s, c[1]);
    g.quadraticCurveTo(c[0] - 1 * s, c[1] - 22 * s, c[0] + sway * .5, c[1] - 36 * s);
    g.lineTo(c[0] + sway * .5 + 2.6 * s, c[1] - 36 * s);
    g.quadraticCurveTo(c[0] + 2 * s, c[1] - 20 * s, c[0] + 2.6 * s, c[1]);
    g.closePath(); g.fillStyle = '#8A5A44'; g.fill();
    // 花团：[dx, dy, 半径, 颜色]
    const cx = c[0] + sway, cy = c[1] - 38 * s;
    const cl = [[-11, 2, 11, '#F7A8C8'], [10, 3, 11, '#FF9BBE'], [0, -8, 13, '#FFC2DA'], [-12, -10, 9, '#FF9BBE'],
      [11, -12, 9, '#FFD3E6'], [0, 6, 12, '#F58FB7'], [-2, -17, 8, '#FFE0EE']];
    cl.forEach(([dx, dy, r, col]) => disc(cx + dx * s, cy + dy * s, r * s, col));
    cl.forEach(([dx, dy, r]) => disc(cx + (dx - r * .3) * s, cy + (dy - r * .35) * s, r * .35 * s, 'rgba(255,255,255,.4)'));
    // 飘落的花瓣：从花团下方落到地面，首尾淡入淡出
    for (let i = 0; i < 9; i++) {
      const sd = seed + i, life = (G.t * (.12 + rnd(sd, 2) * .1) + rnd(sd, 3)) % 1;
      const px = c[0] + (rnd(sd, 4) * 2 - 1) * 26 * s + Math.sin(G.t * 1.5 + i) * 4 * s;
      const py = cy - 4 * s + life * (c[1] + 4 * s - cy);
      g.save(); g.translate(px, py); g.rotate(G.t * 2 + i);
      g.globalAlpha = Math.sin(Math.PI * life) * .95;
      g.fillStyle = i % 2 ? '#FFFFFF' : '#FFB6D1';
      g.beginPath(); g.ellipse(0, 0, 2.4 * s, 1.3 * s, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }

  // ---------- 3. 水晶：半透明晶体簇 + 呼吸光晕 + 环绕的光点（数据之树） ----------
  function crystal(x, y, s) {
    s = s || 1;
    G.shadow(x, y, 12 * s, 5 * s, .2);
    const c = P(x, y), g = G.ctx, seed = seedOf(x, y);
    const pulse = .5 + .5 * Math.sin(G.t * 2.2 + rnd(seed, 0) * 6.28);
    const cx = c[0], cy = c[1] - 30 * s;
    // 中心光晕（叠加混合）
    g.save(); g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(cx, cy, 2 * s, cx, cy, 38 * s);
    halo.addColorStop(0, `rgba(120,220,255,${.45 * pulse})`); halo.addColorStop(1, 'rgba(120,220,255,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, 38 * s, 0, Math.PI * 2); g.fill();
    g.restore();
    // 地面光环
    g.save(); g.strokeStyle = `rgba(91,200,255,${.35 + .4 * pulse})`; g.lineWidth = 1.3;
    g.beginPath(); g.ellipse(c[0], c[1], 13 * s, 5.5 * s, 0, 0, Math.PI * 2); g.stroke(); g.restore();
    // 半透明的细晶柱作为树干，连接地面与晶体簇
    G.poly([[c[0] - 2 * s, c[1]], [c[0] + 2 * s, c[1]], [c[0] + 1.2 * s, c[1] - 24 * s], [c[0] - 1.2 * s, c[1] - 24 * s]], 'rgba(96,180,240,.8)');
    G.poly([[c[0] - .6 * s, c[1] - 2 * s], [c[0] + .4 * s, c[1] - 2 * s], [c[0] + .3 * s, c[1] - 22 * s], [c[0] - .3 * s, c[1] - 22 * s]], 'rgba(220,250,255,.85)');
    // 晶体：[dx, 底部dy, 半宽, 高度, 亮面, 暗面]，每个晶片左右两面分色
    const shards = [
      [-10, -14, 6, 22, '#7FD8FF', '#3A92D8'],
      [9, -16, 6.5, 24, '#8BDCFF', '#3A8FDC'],
      [-4, -30, 5, 16, '#C8F3FF', '#6CC4F4'],
      [0, -18, 7, 30, '#A8ECFF', '#4FB6EE'],
      [5, -6, 4, 12, '#5BBCF5', '#2E7FD6']
    ];
    shards.forEach(([dx, by, w, h, L, D]) => {
      const bx = c[0] + dx * s, bY = c[1] + by * s, ap = [bx, bY - h * s];
      const left = [bx - w * s, bY - h * s * .55], right = [bx + w * s, bY - h * s * .55], bot = [bx, bY];
      G.poly([ap, left, bot], L);
      G.poly([ap, bot, right], D);
    });
    // 最高晶片顶端闪光
    const sp = Math.max(0, Math.sin(G.t * 3 + rnd(seed, 5) * 6.28));
    g.save(); g.globalCompositeOperation = 'lighter';
    disc(c[0], c[1] - 48 * s, (1.5 + 3 * sp) * s, `rgba(255,255,255,${.8 * sp})`);
    g.restore();
    // 环绕的光点
    for (let i = 0; i < 4; i++) {
      const a = G.t * .9 + i * Math.PI / 2 + rnd(seed, 9) * 6.28;
      disc(cx + Math.cos(a) * 24 * s, cy + Math.sin(a) * 9 * s, 1.6 * s, 'rgba(255,255,255,.9)');
    }
  }

  // ---------- 4. 电路：深色基座 + 直角走线 + 沿线流动的数据脉冲（Azure 蓝） ----------
  function circuit(x, y, s) {
    s = s || 1;
    G.shadow(x, y, 11 * s, 4.6 * s);
    const c = P(x, y), g = G.ctx, seed = seedOf(x, y);
    const at = (dx, dy) => [c[0] + dx * s, c[1] + dy * s];
    // 主干：深色基座 + 一条亮边
    G.px(c[0] - 2.5 * s, c[1] - 18 * s, 5 * s, 18 * s, '#2C3E55');
    G.px(c[0] + 1.5 * s, c[1] - 18 * s, 1 * s, 18 * s, '#5EE6FF');
    // 走线：相对基点的折线
    const traces = [
      [[0, -18], [0, -30], [-11, -30], [-11, -42]],
      [[0, -30], [11, -30], [11, -40]],
      [[0, -22], [-7, -22], [-16, -22], [-16, -28]],
      [[0, -22], [8, -22], [17, -22], [17, -28]]
    ];
    traces.forEach((tr, i) => {
      const pts = tr.map(([dx, dy]) => at(dx, dy));
      g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
      g.strokeStyle = 'rgba(94,230,255,.35)'; g.lineWidth = 4 * s; g.stroke();   // 外发光
      g.strokeStyle = '#2276B7'; g.lineWidth = 1.6 * s; g.stroke();               // 线芯
      // 拐点：白色小方块
      g.fillStyle = '#FFFFFF';
      pts.slice(1, -1).forEach(p => g.fillRect(p[0] - 1.6 * s, p[1] - 1.6 * s, 3.2 * s, 3.2 * s));
      // 末端：发光圆环节点
      const e = pts[pts.length - 1];
      disc(e[0], e[1], 4.4 * s, 'rgba(94,230,255,.3)');
      g.beginPath(); g.arc(e[0], e[1], 4.4 * s, 0, Math.PI * 2); g.strokeStyle = '#5EE6FF'; g.lineWidth = 1.2 * s; g.stroke();
      // 沿线流动的脉冲
      const f = (G.t * .45 + i * .23 + rnd(seed, i)) % 1, p = along(pts, f);
      g.save(); g.globalCompositeOperation = 'lighter';
      disc(p[0], p[1], 5 * s, 'rgba(94,230,255,.55)');
      g.restore();
      disc(p[0], p[1], 2 * s, '#FFFFFF');
    });
  }

  // ---------- 5. 注册与切换 ----------
  const VARIANTS = { classic, pine, blossom, crystal, circuit };
  const LABELS = { classic: '经典（原版）', pine: '松树·层叠', blossom: '樱花·飘落', crystal: '水晶·数据之树', circuit: '电路·脉冲' };
  const pick = new URLSearchParams(location.search).get('tree');
  G.treeStyle = VARIANTS[pick] ? pick : 'classic';
  G.treeVariants = VARIANTS;
  G.treeLabels = LABELS;
  G.tree = (x, y, s, tone) => VARIANTS[G.treeStyle](x, y, s, tone);
})();
