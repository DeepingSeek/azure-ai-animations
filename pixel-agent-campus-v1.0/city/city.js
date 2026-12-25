/* city.js · L0 城市总览：Eden 集团的像素城区，每栋楼是一家公司 */
(function () {
  'use strict';
  const G = window.PAC, P = G.P;
  // 明亮的白天游戏城：鲜绿草地、蓝色水域和各行业独立的标识色。
  const C = {
    ground: '#93D86D', road: '#586B7C', roadMark: '#FFF5D6',
    pavement: '#F2E0BE', lawn: '#B8EC88', parkLawn: '#A6E47A', soil: '#EAC99A',
    water: '#58C9F0', stone: '#F9EFD9', metal: '#9BB6BE', wood: '#D99557',
    ink: '#354A5F', warmWhite: '#FFFEF7', sign: '#2276B7'
  };
  const BLK = 10, ROAD = 2, NX = 4, NY = 3, SX = NX * BLK + ROAD, SY = NY * BLK + ROAD, SIZE = Math.max(SX, SY);   // 42×32 格，4×3 个街区
  // 街区：9 栋公司楼；(1,1) 为总部广场，(2,2) 为公园，(3,2) 为建设中的预留地块
  const SLOTS = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [2, 1], [3, 1], [0, 2], [1, 2]];
  const HQ = [1, 1], PARK = [2, 2], SITE = [3, 2];
  const City = G.City = { SIZE, buildings: [], cars: [], peds: [], hover: null };

  City.build = (inds) => {
    const PREF = { tower: [0, 0], chip: [1, 0], mall: [2, 0], studio: [3, 0], hospital: [0, 1], factory: [2, 1], warehouse: [3, 1], campus: [0, 2], power: [1, 2] };
    const used = new Set(); const slotFor = ind => { let s = PREF[ind.building]; if (!s || used.has(s + '')) s = SLOTS.find(x => !used.has(x + '')); used.add(s + ''); return s; };
    City.buildings = inds.map((ind, i) => {
      const [bx, by] = slotFor(ind), lx = ROAD + bx * BLK + 1, ly = ROAD + by * BLK + 1;
      return { ind, lx, ly, w: 6, d: 6, h: 0, rect: null };
    });
    // 车辆：沿道路循环
    City.cars = [];
    const colors = ['#F05A55', '#369DE5', '#FFF9E9', '#F8C845', '#36B96B', '#6F6C99', '#CE66D3', '#FF9850'];
    for (let i = 0; i < 18; i++) {
      const axis = i % 2 ? 'x' : 'y', len = axis === 'x' ? SX : SY, lane = Math.floor(i / 2) % ((axis === 'x' ? NY : NX) + 1), dir = (i >> 2) % 2 ? 1 : -1;
      City.cars.push({ axis, len, fixed: lane * BLK + (dir > 0 ? 1.45 : .55), pos: (i * 7.3) % len, dir, speed: 2.2 + (i % 3) * .6, color: colors[i % colors.length] });
    }
    City.peds = [];
    for (let i = 0; i < 18; i++) {
      const bx = i % NX, by = Math.floor(i / NX) % NY, x0 = ROAD + bx * BLK + .35, y0 = ROAD + by * BLK + .35;
      City.peds.push({ x0, y0, s: 7.3, t: (i * 3.7) % 29.2, speed: .7 + (i % 4) * .12,
        look: G.makeLook('ped' + i, ['#4C80F0', '#F16E8A', '#22B99E', '#F5B845', '#956EE2', '#F48D52'][i % 6]) });
    }
  };

  City.update = dt => {
    City.cars.forEach(c => { c.pos += c.dir * c.speed * dt; if (c.pos > c.len + 1) c.pos = -1; if (c.pos < -1) c.pos = c.len + 1; });
    City.peds.forEach(p => { p.t = (p.t + p.speed * dt) % (p.s * 4); });
  };
  const pedPos = p => { const s = p.s, t = p.t; let x, y, dx = 0, dy = 0;
    if (t < s) { x = p.x0 + t; y = p.y0; dx = 1; } else if (t < 2 * s) { x = p.x0 + s; y = p.y0 + (t - s); dy = 1; }
    else if (t < 3 * s) { x = p.x0 + s - (t - 2 * s); y = p.y0 + s; dx = -1; } else { x = p.x0; y = p.y0 + s - (t - 3 * s); dy = -1; }
    return { x, y, dx, dy }; };

  // ---------- 建筑 ----------
  const box = G.box, faceRect = G.faceRect, front = G.front, side = G.side, px = G.px;
  function windows(x, y, w, d, z0, z1, rows, cols, lit, seed, glass) {
    const rh = (z1 - z0) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const on = ((G.hash(seed + r * 31 + c) + Math.floor(G.t / 3 + r * c)) % 10) < lit;
        const col = on ? '#FFE8A3' : (glass || '#9EC5E8');
        const u0 = (c + .2) / cols, u1 = (c + .8) / cols, v0 = z0 + r * rh + rh * .25, v1 = z0 + r * rh + rh * .8;
        faceRect(front, x, y, w, d, u0, u1, v0, v1, col);
      }
      const sc = Math.max(1, Math.round(cols * d / w));
      for (let c = 0; c < sc; c++) {
        const on = ((G.hash(seed + 7 + r * 17 + c) + Math.floor(G.t / 3 + r + c)) % 10) < lit;
        const u0 = (c + .2) / sc, u1 = (c + .8) / sc, v0 = z0 + r * rh + rh * .25, v1 = z0 + r * rh + rh * .8;
        faceRect(side, x, y, w, d, u0, u1, v0, v1, on ? '#F5D98A' : G.dark(glass || '#9EC5E8', .12));
      }
    }
  }
  const T = {
    tower(b, th) { const { lx, ly } = b; box(lx + .4, ly + .4, 5.2, 5.2, 22, '#D5DBE5'); windows(lx + .4, ly + .4, 5.2, 5.2, 4, 20, 1, 6, 3, 11, '#B7D3EE');
      box(lx + 1, ly + 1, 4, 4, 150, '#5B7DB1', 22); windows(lx + 1, ly + 1, 4, 4, 30, 166, 13, 5, 4, 23, '#7FA6D6');
      box(lx + 1.5, ly + 1.5, 3, 3, 14, '#3C557F', 172); const t = P(lx + 3, ly + 3); px(t[0] - 1, t[1] - 216, 2, 30, '#ADB5BD'); px(t[0] - 2, t[1] - 218, 4, 3, G.blink(0, 1) ? '#FF6B6B' : '#C92A2A');
      faceRect(front, lx + 1, ly + 1, 4, 4, .15, .85, 156, 166, th); return 186; },
    hospital(b, th) { const { lx, ly } = b; box(lx + .3, ly + .9, 5.4, 4.2, 74, '#F1F3F5'); windows(lx + .3, ly + .9, 5.4, 4.2, 8, 70, 6, 7, 3, 5);
      faceRect(front, lx + .3, ly + .9, 5.4, 4.2, .36, .64, 0, 12, '#A5D8FF'); box(lx + 2, ly + 5.1, 2, .6, 4, th, 14);
      const c = P(lx + 3, ly + 3); px(c[0] - 3, c[1] - 104, 6, 18, th); px(c[0] - 9, c[1] - 98, 18, 6, th);
      G.shadow(lx + 1.4, ly + 1.8, 9, 4, .0); const hp = P(lx + 1.5, ly + 2); G.ctx.beginPath(); G.ctx.ellipse(hp[0], hp[1] - 74, 10, 5, 0, 0, Math.PI * 2); G.ctx.strokeStyle = '#FFD43B'; G.ctx.lineWidth = 1.5; G.ctx.stroke();
      box(lx + 4.2, ly + 5.5, 1.2, .5, 9, '#FFFFFF'); px(P(lx + 4.8, ly + 6)[0] - 2, P(lx + 4.8, ly + 6)[1] - 8, 4, 2, th); return 110; },
    chip(b, th) { const { lx, ly } = b; box(lx + .4, ly + .4, 5.2, 5.2, 34, '#354B6B'); windows(lx + .4, ly + .4, 5.2, 5.2, 5, 30, 2, 6, 3, 81, '#65B5F1');
      box(lx + 1, ly + 1, 4, 4, 12, '#E9ECEF', 34); box(lx + 1.6, ly + 1.6, 2.8, 2.8, 6, th, 46);
      for (let i = 0; i < 6; i++) { box(lx + .55 + i * .85, ly + 5.6, .3, .3, 8, '#ADB5BD'); box(lx + 5.6, ly + .55 + i * .85, .3, .3, 8, '#ADB5BD'); }
      const t = P(lx + 3, ly + 3); px(t[0] - 2, t[1] - 58, 4, 4, G.blink(0, 1) ? '#4DD4AC' : '#2B8A6B'); faceRect(front, lx + .4, ly + .4, 5.2, 5.2, .35, .65, 0, 10, th); return 66; },
    studio(b, th) { const { lx, ly } = b; box(lx + .3, ly + .8, 5.4, 4.4, 40, '#F3E3EA'); box(lx + .3, ly + .8, 5.4, 4.4, 6, th, 40);
      faceRect(front, lx + .3, ly + .8, 5.4, 4.4, .08, .56, 4, 26, '#2B2F3A'); faceRect(front, lx + .3, ly + .8, 5.4, 4.4, .11, .53, 7, 23, G.blink(0, 1) ? '#FFE273' : '#FF90B2');
      faceRect(front, lx + .3, ly + .8, 5.4, 4.4, .64, .92, 4, 18, '#CFE3F5');
      box(lx + 1.2, ly + 1.5, 2.8, .6, 10, '#212529', 46); for (let i = 0; i < 4; i++) faceRect(front, lx + 1.2, ly + 1.5, 2.8, .6, i * .25 + .04, i * .25 + .16, 1, 9, i % 2 ? '#F8F9FA' : th);
      for (const dx of [.6, 4.6]) { const a = P(lx + dx, ly + 1.2); G.ctx.fillStyle = 'rgba(255,240,150,.22)'; G.ctx.beginPath(); G.ctx.moveTo(a[0], a[1] - 60); G.ctx.lineTo(a[0] + (dx < 2 ? -18 : 18), a[1] - 118); G.ctx.lineTo(a[0] + (dx < 2 ? 4 : -4), a[1] - 124); G.ctx.closePath(); G.ctx.fill(); px(a[0] - 2, a[1] - 62, 4, 4, '#868E96'); }
      return 74; },
    campus(b, th) { const { lx, ly } = b; G.quad(lx + .3, ly + 3.7, lx + 5.7, ly + 5.7, '#6FC85D'); const c = P(lx + 3, ly + 4.7); G.ctx.beginPath(); G.ctx.ellipse(c[0], c[1], 34, 15, 0, 0, Math.PI * 2); G.ctx.strokeStyle = '#EF7042'; G.ctx.lineWidth = 3; G.ctx.stroke();
      box(lx + .3, ly + .3, 4, 3, 44, '#F2E3CF'); windows(lx + .3, ly + .3, 4, 3, 6, 40, 3, 5, 3, 51, '#B9D7F0');
      box(lx + .3, ly + .3, 4, 3, 5, '#C0603F', 44); box(lx + 4.4, ly + .5, 1.2, 1.2, 82, '#E9D5BC'); box(lx + 4.3, ly + .4, 1.4, 1.4, 6, '#A1453A', 82);
      const k = front(lx + 4.4, ly + .5, 1.2, 1.2, .5, 66); G.ctx.beginPath(); G.ctx.ellipse(k[0], k[1], 5, 5.5, 0, 0, Math.PI * 2); G.ctx.fillStyle = '#fff'; G.ctx.fill(); G.ctx.strokeStyle = '#495057'; G.ctx.lineWidth = 1; G.ctx.stroke();
      G.ctx.beginPath(); G.ctx.moveTo(k[0], k[1]); G.ctx.lineTo(k[0] + Math.cos(G.t / 3) * 4, k[1] + Math.sin(G.t / 3) * 4); G.ctx.stroke();
      box(lx + 4.6, ly + 2.6, 1, .5, 8, '#FAB005'); return 100; },
    mall(b, th) { const { lx, ly } = b; box(lx + .3, ly + .7, 5.4, 4.6, 50, '#FFF4E6'); faceRect(front, lx + .3, ly + .7, 5.4, 4.6, .04, .96, 2, 18, '#A5D8FF'); faceRect(side, lx + .3, ly + .7, 5.4, 4.6, .05, .95, 2, 18, '#91C4EE');
      windows(lx + .3, ly + .7, 5.4, 4.6, 22, 40, 1, 6, 4, 61, '#FFE8CC'); box(lx + .3, ly + .7, 5.4, 4.6, 8, th, 42); box(lx + 2, ly + 5.3, 2, .5, 3, G.dark(th, .1), 18);
      for (let i = 0; i < 3; i++) { const c = P(lx + .8 + i * .5, ly + 5.8); px(c[0] - 3, c[1] - 6, 6, 4, '#ADB5BD'); px(c[0] - 2, c[1] - 2, 1, 2, '#495057'); }
      box(lx + 4.4, ly + 1, 1, 1, 10, '#ADB5BD', 50); return 74; },
    factory(b, th) { const { lx, ly } = b; box(lx + .3, ly + .8, 4.2, 4.6, 34, '#CED4DA');
      for (let i = 0; i < 4; i++) { const x0 = lx + .3 + i * 1.05, x1 = x0 + 1.05, y0 = ly + .8, y1 = ly + 5.4;
        G.poly([G.U(P(x0, y0), 34), G.U(P(x0, y1), 34), G.U(P(x0, y1), 50), G.U(P(x0, y0), 50)], '#9FB4C8');
        G.poly([G.U(P(x0, y0), 50), G.U(P(x0, y1), 50), G.U(P(x1, y1), 34), G.U(P(x1, y0), 34)], i % 2 ? '#DEE2E6' : '#E9ECEF'); }
      faceRect(front, lx + .3, ly + .8, 4.2, 4.6, .1, .4, 0, 18, '#868E96'); faceRect(front, lx + .3, ly + .8, 4.2, 4.6, .55, .9, 0, 18, '#868E96');
      faceRect(front, lx + .3, ly + .8, 4.2, 4.6, 0, 1, 24, 28, th);
      box(lx + 4.8, ly + 1, .7, .7, 78, '#868E96'); box(lx + 4.75, ly + .95, .8, .8, 6, '#C92A2A', 64);
      const s = P(lx + 5.15, ly + 1.35); for (let i = 0; i < 4; i++) { const a = (G.t * .4 + i / 4) % 1; G.ctx.fillStyle = `rgba(222,226,230,${.8 * (1 - a)})`; G.ctx.beginPath(); G.ctx.arc(s[0] + a * 14, s[1] - 82 - a * 40, 4 + a * 7, 0, Math.PI * 2); G.ctx.fill(); }
      box(lx + 4.7, ly + 3.4, 1, 1, 16, '#ADB5BD'); box(lx + 4.7, ly + 4.6, 1, .8, 10, '#D9A86C'); return 90; },
    warehouse(b, th) { const { lx, ly } = b; box(lx + .3, ly + .4, 5.4, 3.6, 34, '#E9ECEF');
      for (let i = 0; i < 4; i++) faceRect(front, lx + .3, ly + .4, 5.4, 3.6, .06 + i * .235, .24 + i * .235, 0, 18, '#495057');
      faceRect(front, lx + .3, ly + .4, 5.4, 3.6, 0, 1, 24, 30, th); box(lx + .3, ly + .4, 5.4, 3.6, 3, '#ADB5BD', 34);
      [[.6, '#F5A735'], [2.4, '#459EE4']].forEach(([dx, c]) => { box(lx + dx, ly + 4.4, 1.4, .7, 14, '#F8F9FA'); box(lx + dx + 1.4, ly + 4.45, .5, .6, 10, c); });
      [['#EC6860', 0], ['#459EE4', 1], ['#4ABD76', 2]].forEach(([c, i]) => box(lx + 4.3, ly + 4.2 + (i % 2) * .7, 1.3, .6, 10, c, i > 1 ? 10 : 0)); return 60; },
    power(b, th) { const { lx, ly } = b; box(lx + .3, ly + .3, 3.6, 3, 40, '#E6F4EA'); windows(lx + .3, ly + .3, 3.6, 3, 6, 36, 3, 4, 3, 71, '#B2DFC0');
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = lx + .5 + i * 1.1, y = ly + .5 + j * 1.3; G.poly([G.U(P(x, y), 42), G.U(P(x + .9, y), 42), G.U(P(x + .9, y + 1), 46), G.U(P(x, y + 1), 46)], '#1C3D6E'); }
      for (let i = 0; i < 4; i++) { const x = lx + .5 + i * 1.3, y = ly + 4.2; G.poly([G.U(P(x, y), 2), G.U(P(x + 1.1, y), 2), G.U(P(x + 1.1, y + .8), 8), G.U(P(x, y + .8), 8)], '#264E86'); }
      const t = P(lx + 5, ly + 1.4); px(t[0] - 1, t[1] - 100, 3, 100, '#F1F3F5'); const hub = [t[0] + .5, t[1] - 100];
      for (let i = 0; i < 3; i++) { const a = G.t * 1.6 + i * Math.PI * 2 / 3; G.ctx.strokeStyle = '#FFFFFF'; G.ctx.lineWidth = 2.5; G.ctx.beginPath(); G.ctx.moveTo(hub[0], hub[1]); G.ctx.lineTo(hub[0] + Math.cos(a) * 26, hub[1] + Math.sin(a) * 26); G.ctx.stroke(); }
      px(hub[0] - 2, hub[1] - 2, 5, 5, '#ADB5BD'); box(lx + 4.4, ly + 2.6, .9, .9, 14, '#868E96'); faceRect(front, lx + 4.4, ly + 2.6, .9, .9, .25, .75, 5, 10, '#FAB005'); return 120; }
  };

  // ---------- 绘制 ----------
  // 草地细节预先生成，保证画面稳定，不在每一帧重新计算随机位置。
  const grassDetails = [];
  for (let x = -6; x <= SX + 5; x += 2) for (let y = -6; y <= SY + 5; y += 2) {
    if (x >= 0 && x <= SX && y >= 0 && y <= SY) continue;
    if ((x + 6) % 10 < 2 || (y + 6) % 10 < 2) continue;
    const n = G.hash(`${x},${y}`);
    grassDetails.push([x + (n % 5) * .1, y + ((n >>> 3) % 5) * .1, n]);
  }
  // 地面：整块鲜绿草地铺满画面，外围只保留草地细节，不再画海岛。
  function island() {
    G.quad(-40, -40, SX + 40, SY + 40, C.ground);
    grassDetails.forEach(([x, y, n]) => {
      const p = P(x, y);
      G.px(p[0], p[1], 3, 2, n % 3 ? '#76C960' : '#B6EB85');
      if (n % 7 === 0) G.px(p[0] + 4, p[1] - 3, 3, 3, ['#FFE16C', '#FF8EB0', '#FFFFFF'][n % 3]);
    });
  }
  // 沿外缘布置树丛、花坛和长椅，统一参与深度排序。
  function scenery(items) {
    const treePositions = [
      [-4.6, -4.1], [2.4, -4.7], [5.4, -4.3], [12.4, -4.7], [15.2, -4.2], [22.8, -4.6], [26, -4.1], [33, -4.5], [38, -4.1], [45, -4.2],
      [-4.6, 3], [-4.3, 7], [-4.5, 13.2], [-4.4, 17], [-4.5, 23], [-4.4, 28], [-4.1, 35],
      [46, 3.8], [46.3, 8], [46.1, 13], [46.4, 18], [46.2, 24], [46, 28.5], [45, 35],
      [4.5, 36], [8, 36.1], [13.5, 36.2], [17.6, 36], [24, 36.1], [28.2, 36], [34, 36.2], [38, 36]
    ];
    treePositions.forEach(([x, y], i) => items.push({ d: x + y, fn: () => G.tree(x, y, .68 + (i % 3) * .1) }));
    const flowers = [[3.3, -3.1], [13.3, -3.1], [23.3, -3.1], [33.3, -3.1], [-3.1, 4], [-3.1, 14], [-3.1, 24], [44.8, 4], [44.8, 14], [44.8, 24], [4, 34.8], [14, 34.8], [24, 34.8], [34, 34.8]];
    flowers.forEach(([x, y], i) => items.push({ d: x + y, fn: () => flowerbed(x, y, i) }));
    [[6, -2.7], [16, -2.7], [26, -2.7], [36, -2.7], [44.7, 7], [44.7, 17], [-2.7, 7], [-2.7, 17]].forEach(([x, y]) => items.push({ d: x + y, fn: () => bench(x, y) }));
  }
  function flowerbed(x, y, n) {
    G.quad(x, y, x + 1.4, y + .65, '#58B94E');
    for (let i = 0; i < 5; i++) { const p = P(x + .18 + i * .24, y + .25 + (i % 2) * .2);
      G.px(p[0] - 1, p[1] - 2, 3, 3, ['#FF78A0', '#FFD94D', '#FDF8E4', '#B47BEE'][(i + n) % 4]); }
  }
  function bench(x, y) {
    G.box(x, y, 1, .32, 3, '#DD9853');
    G.box(x, y, 1, .12, 4, '#BC773F', 3);
  }
  const blockOrigin = ([bx, by]) => [ROAD + bx * BLK, ROAD + by * BLK];
  City.draw = () => {
    const R = ROAD, items = [];
    island();
    scenery(items);
    for (let i = 0; i <= NX; i++) G.quad(i * BLK, -6, i * BLK + R, SY + 6, C.road);
    for (let j = 0; j <= NY; j++) G.quad(-6, j * BLK, SX + 6, j * BLK + R, C.road);
    for (let i = 0; i <= NX; i++) { const o = i * BLK + 1; for (let k = -6; k < SY + 6; k += 2) G.quad(o - .05, k, o + .05, k + 1, C.roadMark); }
    for (let j = 0; j <= NY; j++) { const o = j * BLK + 1; for (let k = -6; k < SX + 6; k += 2) G.quad(k, o - .05, k + 1, o + .05, C.roadMark); }
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) { const x = i * BLK, y = j * BLK; G.quad(x, y, x + R, y + R, C.road);
      for (let k = 0; k < 4; k++) { G.quad(x + R + .1, y + .2 + k * .45, x + R + .9, y + .45 + k * .45, C.roadMark); G.quad(x + .2 + k * .45, y + R + .1, x + .45 + k * .45, y + R + .9, C.roadMark); } }
    const is = (a, b) => a[0] === b[0] && a[1] === b[1];
    for (let bx = 0; bx < NX; bx++) for (let by = 0; by < NY; by++) { const x = R + bx * BLK, y = R + by * BLK, c = [bx, by];
      G.quad(x, y, x + BLK - R, y + BLK - R, C.pavement); G.quad(x + .7, y + .7, x + BLK - R - .7, y + BLK - R - .7, is(c, HQ) || is(c, PARK) ? C.parkLawn : is(c, SITE) ? C.soil : C.lawn); }
    // 总部广场
    const [hx, hy] = blockOrigin(HQ), cx = hx + (BLK - R) / 2, cy = hy + (BLK - R) / 2;
    items.push({ d: cx + cy, fn: () => plaza(cx, cy) });
    [[hx + 1.3, hy + 1.3], [hx + BLK - R - 1.3, hy + 1.3], [hx + 1.3, hy + BLK - R - 1.3], [hx + BLK - R - 1.3, hy + BLK - R - 1.3]].forEach(([x, y]) => items.push({ d: x + y, fn: () => G.tree(x, y, .9) }));
    // 公园：水塘、树与长椅
    const [px0, py0] = blockOrigin(PARK);
    items.push({ d: px0 + py0 + 1, fn: () => park(px0, py0) });
    [[1.2, 1.4], [6.4, 1.3], [1.4, 6.3], [6.3, 6.4], [3.1, 6.6], [6.6, 3.7]].forEach(([dx, dy], i) => items.push({ d: px0 + dx + py0 + dy, fn: () => G.tree(px0 + dx, py0 + dy, .8 + (i % 3) * .1) }));
    // 建设中的预留地块
    const [sx0, sy0] = blockOrigin(SITE);
    items.push({ d: sx0 + sy0 + 2, fn: () => site(sx0, sy0) });
    City.buildings.forEach((b, i) => {
      // 街区边缘的小花坛和树，不侵入楼体和路面。
      items.push({ d: b.lx + b.ly - .2, fn: () => flowerbed(b.lx - .35, b.ly - .2, i) });
      items.push({ d: b.lx + b.ly + 6, fn: () => drawBuilding(b) });
      items.push({ d: b.lx + b.ly + 6.7, fn: () => G.tree(b.lx + 6.4, b.ly + .3, .46) });
    });
    City.cars.forEach(c => { const x = c.axis === 'x' ? c.pos : c.fixed, y = c.axis === 'x' ? c.fixed : c.pos; items.push({ d: x + y, fn: () => car(c, x, y) }); });
    City.peds.forEach(p => { const q = pedPos(p); items.push({ d: q.x + q.y, fn: () => { const s = P(q.x, q.y);
      G.drawPerson(p.look, Math.floor(G.t * 5 + p.t) % 2 ? 'walk0' : 'walk1', q.dx < 0 || q.dy < 0, q.dy !== 0 ? q.dy > 0 : q.dx < 0, s[0], s[1], false, .55); } }); });
    for (let i = 0; i <= NX; i++) for (let j = 0; j < NY; j++) { const x = i * BLK + (i < NX ? R + .3 : -.3), y = j * BLK + R + 4; if (i > 0 && i < NX) items.push({ d: x + y, fn: () => lamp(x, y) }); }
    items.sort((a, b) => a.d - b.d).forEach(it => it.fn());
    City.buildings.forEach(b => label(b));
    tag(P(hx + (BLK - R) / 2, hy + (BLK - R) / 2 + 1.2), 'Eden 总部', C.sign, -34);
    tag(P(px0 + 4, py0 + 4), '公园', '#29A858', -30);
    tag(P(sx0 + 4, sy0 + 4), '建设中 · 预留地块', '#D98C24', -64);
  };
  // 与公司标签同样式的小标牌（非公司，不可点击）
  function tag(p, text, color, dy) { const g = G.ctx; g.font = '700 10px ' + G.FONT; const w = g.measureText(text).width + 18, y = p[1] + dy;
    g.fillStyle = 'rgba(0,0,0,.22)'; G.rr(p[0] - w / 2 + 1.5, y + 1.5, w, 17, 8.5); g.fill(); g.fillStyle = C.warmWhite; G.rr(p[0] - w / 2, y, w, 17, 8.5); g.fill();
    g.fillStyle = color; g.beginPath(); g.arc(p[0] - w / 2 + 8, y + 8.5, 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#242424'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, p[0] - w / 2 + 14, y + 9); g.textBaseline = 'alphabetic'; }
  function park(x, y) { G.quad(x + 2.2, y + 2.2, x + 5.8, y + 5.2, C.water, C.metal, 2); G.quad(x + 2.8, y + 2.8, x + 3.6, y + 3.4, 'rgba(255,252,244,.48)');
    G.box(x + .8, y + 4.2, 1, .4, 4, C.wood); G.box(x + 6, y + 2, .4, 1, 4, C.wood); }
  function site(x, y) { G.quad(x + .6, y + .6, x + 7.4, y + 7.4, '#CBBBA0');
    for (let i = 0; i < 8; i++) { G.box(x + .6 + i * .95, y + .6, .2, .2, 8, '#F4AB38'); G.box(x + .6, y + .6 + i * .95, .2, .2, 8, '#F4AB38'); }
    G.box(x + 1.6, y + 3, 2.6, 2.4, 22, C.metal); G.box(x + 1.8, y + 3.2, 2.2, 2, 4, '#84928C', 22);
    for (let i = 0; i < 3; i++) G.box(x + 5.2 + i * .6, y + 5.8, .5, .5, 6, C.wood);
    const b = P(x + 5.6, y + 2), g = G.ctx; G.px(b[0] - 2, b[1] - 92, 4, 92, '#F4AB38'); const sw = Math.sin(G.t * .5) * 8;
    g.strokeStyle = '#F4AB38'; g.lineWidth = 3; g.beginPath(); g.moveTo(b[0] - 34 + sw, b[1] - 92); g.lineTo(b[0] + 14 + sw, b[1] - 92); g.stroke();
    g.strokeStyle = '#495057'; g.lineWidth = 1; g.beginPath(); g.moveTo(b[0] - 26 + sw, b[1] - 90); g.lineTo(b[0] - 26 + sw, b[1] - 52); g.stroke(); G.px(b[0] - 29 + sw, b[1] - 52, 6, 5, '#868E96'); }
  function plaza(x, y) { const c = P(x, y), g = G.ctx;
    g.beginPath(); g.ellipse(c[0], c[1], 44, 22, 0, 0, Math.PI * 2); g.fillStyle = C.stone; g.fill();
    g.beginPath(); g.ellipse(c[0], c[1], 26, 13, 0, 0, Math.PI * 2); g.fillStyle = C.water; g.fill(); g.strokeStyle = C.metal; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 6; i++) { const a = (G.t * 1.2 + i / 6) % 1; g.fillStyle = `rgba(255,255,255,${.9 * (1 - a)})`; g.fillRect(c[0] - 1 + Math.cos(i) * a * 10, c[1] - 6 - Math.sin(a * Math.PI) * 18, 2, 2); }
    G.px(c[0] - 2, c[1] - 12, 4, 10, '#CED4DA');
    G.box(x + 2.2, y - 2.6, 1.6, .5, 16, C.sign); g.font = `700 6px ${G.FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center'; const s = G.front(x + 2.2, y - 2.6, 1.6, .5, .5, 9); g.fillText('Eden', s[0], s[1]); }
  function lamp(x, y) { const c = P(x, y); G.px(c[0] - 1, c[1] - 30, 2, 30, C.ink); G.px(c[0] - 3, c[1] - 33, 6, 3, C.ink); G.px(c[0] - 2, c[1] - 31, 4, 1, '#F5DDA6'); }
  function car(c, x, y) { const w = c.axis === 'x' ? 1 : .55, d = c.axis === 'x' ? .55 : 1;
    G.shadow(x + w / 2, y + d / 2, 9, 4, .2); G.box(x, y, w, d, 6, c.color); G.box(x + (c.axis === 'x' ? .25 : .08), y + (c.axis === 'x' ? .08 : .25), c.axis === 'x' ? .5 : .4, c.axis === 'x' ? .4 : .5, 4, '#CFE3F5', 6); }
  function drawBuilding(b) {
    const hov = City.hover === b;
    if (hov) { G.quad(b.lx - .2, b.ly - .2, b.lx + 6.2, b.ly + 6.2, G.rgba(b.ind.theme, .2), b.ind.theme, 2); }
    b.h = T[b.ind.building](b, b.ind.theme);
    const top = P(b.lx + 3, b.ly + 3), a = P(b.lx, b.ly + 6), c = P(b.lx + 6, b.ly);
    b.wrect = { x0: a[0], x1: c[0], y0: top[1] - b.h - 30, y1: P(b.lx + 6, b.ly + 6)[1] };
  }
  function label(b) {
    const g = G.ctx, top = P(b.lx + 3, b.ly + 3), y = top[1] - b.h - 18, hov = City.hover === b;
    g.font = `700 ${hov ? 11 : 10}px ${G.FONT}`; const t = b.ind.company, w = g.measureText(t).width + 18;
    g.fillStyle = 'rgba(0,0,0,.22)'; G.rr(top[0] - w / 2 + 1.5, y + 1.5, w, 17, 8.5); g.fill();
    g.fillStyle = hov ? G.dark(b.ind.theme, .28) : C.warmWhite; G.rr(top[0] - w / 2, y, w, 17, 8.5); g.fill();
    g.fillStyle = hov ? '#fff' : b.ind.theme; g.beginPath(); g.arc(top[0] - w / 2 + 8, y + 8.5, 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = hov ? '#fff' : '#242424'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, top[0] - w / 2 + 14, y + 9);
    g.textBaseline = 'alphabetic';
  }
  City.fitBounds = () => { const pts = [P(-1, -1), P(SX + 1, -1), P(SX + 1, SY + 1), P(-1, SY + 1)];
    return { x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])) - 170, y1: Math.max(...pts.map(p => p[1])) }; };
  City.pick = (wx, wy) => { let best = null;
    City.buildings.forEach(b => { const r = b.wrect; if (r && wx >= r.x0 && wx <= r.x1 && wy >= r.y0 && wy <= r.y1) { if (!best || b.lx + b.ly > best.lx + best.ly) best = b; } });
    return best; };
  City.center = b => { const c = P(b.lx + 3, b.ly + 3); return [c[0], c[1] - (b.h || 60) / 2]; };
})();
