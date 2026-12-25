/* core.js · 通用绘图工具 + 像素角色部件系统 */
(function () {
  'use strict';
  const G = window.PAC = { ctx: null, t: 0, TW: 32, TH: 16 };
  const TW = 32, TH = 16;

  // ---------- 颜色与工具 ----------
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  G.dark = (c, t) => mix(c, '#000000', t); G.light = (c, t) => mix(c, '#ffffff', t); G.mix = mix;
  G.rgba = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
  G.hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  G.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  G.FONT = '"Segoe UI Variable Text","Segoe UI","Microsoft YaHei UI","PingFang SC",sans-serif';
  G.MONO = '"Cascadia Mono",Consolas,"Microsoft YaHei UI",monospace';

  // ---------- 等轴绘图 ----------
  const P = G.P = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
  G.U = (p, h) => [p[0], p[1] - h];
  const poly = G.poly = (pts, fill, stroke, lw) => {
    const c = G.ctx; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  };
  G.quad = (x0, y0, x1, y1, f, s, lw) => poly([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], f, s, lw);
  G.box = (x, y, w, d, h, col, z0, noEdge) => {
    z0 = z0 || 0;
    const up = p => [p[0], p[1] - h - z0], dn = p => [p[0], p[1] - z0];
    const p00 = P(x, y), p10 = P(x + w, y), p11 = P(x + w, y + d), p01 = P(x, y + d);
    poly([dn(p10), dn(p11), up(p11), up(p10)], G.dark(col, .2));
    poly([dn(p01), dn(p11), up(p11), up(p01)], G.dark(col, .08));
    poly([up(p00), up(p10), up(p11), up(p01)], col);
    if (!noEdge) { const c = G.ctx; c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = .6; c.beginPath(); c.moveTo(...up(p01)); c.lineTo(...up(p11)); c.lineTo(...up(p10)); c.stroke(); }
  };
  // 正面（y+d 面）与右侧面（x+w 面）上的点：u 沿面宽 0..1，v 为高度
  G.front = (x, y, w, d, u, v) => { const a = P(x, y + d), b = P(x + w, y + d); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - v]; };
  G.side = (x, y, w, d, u, v) => { const a = P(x + w, y), b = P(x + w, y + d); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - v]; };
  G.faceRect = (fn, x, y, w, d, u0, u1, v0, v1, col) => poly([fn(x, y, w, d, u0, v0), fn(x, y, w, d, u1, v0), fn(x, y, w, d, u1, v1), fn(x, y, w, d, u0, v1)], col);
  G.px = (x, y, w, h, c) => { G.ctx.fillStyle = c; G.ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  G.blink = (k, f) => Math.floor(G.t * (f || 2) + k) % 2 === 0;
  G.shadow = (x, y, rx, ry, a) => { const c = P(x, y), g = G.ctx; g.beginPath(); g.ellipse(c[0], c[1], rx, ry, 0, 0, Math.PI * 2); g.fillStyle = `rgba(30,35,45,${a || .16})`; g.fill(); };
  G.rr = (x, y, w, h, r) => { const c = G.ctx; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  G.tree = (x, y, s, tone) => {
    s = s || 1; G.shadow(x, y, 13 * s, 5.5 * s); const c = P(x, y), px = G.px;
    px(c[0] - 2, c[1] - 16 * s, 4, 16 * s, '#9A6037');
    const g = tone || ['#36A851', '#62D45E', '#49BE51', '#298C4C', '#8AE974'];
    [[-12, -38, 24, g[0]], [-9, -48, 18, g[1]], [-15, -28, 14, g[2]], [2, -30, 13, g[3]], [-5, -54, 10, g[4]]].forEach(([dx, dy, w, col]) => px(c[0] + dx * s, c[1] + dy * s, w * s, w * s * .8, col));
  };

  // ---------- 像素角色部件系统 ----------
  // 画布单位：10 列 × 18 行，每单位 2px；头 2-7 行，躯干 8-12，腿 13-16，鞋 17
  const HAIR_STYLES = ['short', 'part', 'spiky', 'bob', 'long', 'bun', 'pony', 'curly', 'buzz', 'scarf'];
  const HAIR_COLORS = ['#2A1E17', '#4A3426', '#1C2230', '#7A4A22', '#B07A2A', '#5A5F6B', '#8C3B2E', '#D9D9D9'];
  const SKINS = ['#F6D3B8', '#EBC3A2', '#D8A47E', '#B9805A', '#8D5A3B'];
  const COMMON_OUTFITS = ['shirt', 'hoodie', 'blazer', 'sweater', 'suit'];
  G.HAIR_STYLES = HAIR_STYLES; G.HAIR_COLORS = HAIR_COLORS;
  G.OUTFIT_NAMES = { shirt: '衬衫', hoodie: '连帽衫', blazer: '休闲西装', sweater: '针织衫', suit: '西装领带', coat: '白大褂', workwear: '工装与安全帽', apron: '围裙', vest: '反光背心', uniform: '酒店制服' };
  G.makeLook = (seed, color, outfit, opts) => {
    const h = G.hash(seed), o = opts || {};
    const look = {
      hair: HAIR_STYLES[h % HAIR_STYLES.length], hairColor: HAIR_COLORS[(h >>> 4) % HAIR_COLORS.length], skin: SKINS[(h >>> 8) % SKINS.length],
      outfit: outfit || COMMON_OUTFITS[(h >>> 11) % COMMON_OUTFITS.length], color, acc: ['none', 'none', 'glasses', 'headset', 'lanyard', 'none'][(h >>> 14) % 6],
      hat: o.hat || null, small: !!o.small
    };
    if (look.outfit === 'workwear') look.hat = o.hat || '#FFD43B';
    if (look.hair === 'scarf' && look.hat) look.hair = 'short';
    look.key = [look.hair, look.hairColor, look.skin, look.outfit, look.color, look.acc, look.hat, look.small].join('|');
    return look;
  };

  const cache = new Map();
  // pose: stand | walk0 | walk1 | sit | type0 | type1 | raise | cheer | palm | carry0 | carry1 | sleep | read
  G.sprite = (look, pose, back, mouth) => {
    const key = look.key + '|' + pose + '|' + (back ? 1 : 0) + '|' + (mouth ? 1 : 0);
    let c = cache.get(key); if (c) return c;
    const S = 2, W = 10, H = 18, base = document.createElement('canvas');
    base.width = W * S; base.height = H * S;
    const b = base.getContext('2d');
    const P_ = (x, y, col, w, h) => { b.fillStyle = col; b.fillRect(x * S, y * S, (w || 1) * S, (h || 1) * S); };
    const sitting = /^(sit|type|sleep|read)/.test(pose);
    const walk = pose === 'walk0' ? 1 : pose === 'walk1' ? 2 : pose === 'carry0' ? 1 : pose === 'carry1' ? 2 : 0;
    const col = look.color, skin = look.skin, dk = G.dark;
    let shirt = col, pants = '#3B4252', sleeve = col;
    const o = look.outfit;
    if (o === 'suit') { shirt = '#2B3445'; sleeve = '#2B3445'; pants = '#2B3445'; }
    if (o === 'blazer') { shirt = dk(col, .25); sleeve = shirt; }
    if (o === 'coat') { shirt = '#F8F9FA'; sleeve = '#F1F3F5'; pants = '#495057'; }
    if (o === 'apron') { shirt = '#F1F3F5'; sleeve = '#E9ECEF'; pants = '#343A40'; }
    if (o === 'vest') { shirt = '#495057'; sleeve = '#495057'; pants = '#343A40'; }
    if (o === 'uniform') { shirt = dk(col, .35); sleeve = '#F8F9FA'; pants = '#212529'; }
    // 腿与鞋
    if (!sitting) {
      const l = walk === 1 ? -1 : 0, r = walk === 2 ? -1 : 0;
      P_(3, 13, pants, 2, 4 + l); P_(5, 13, pants, 2, 4 + r);
      P_(3, 17 + l, '#1E222A', 2, 1); P_(5, 17 + r, '#1E222A', 2, 1);
      if (o === 'coat') { P_(2, 13, '#F8F9FA', 6, 2); P_(2, 15, '#E9ECEF', 1, 1); P_(7, 15, '#E9ECEF', 1, 1); }
    } else { P_(3, 13, pants, 4, 1); }
    // 躯干
    P_(2, 8, shirt, 6, 5);
    const arms = pose === 'raise' ? 'raise' : pose === 'cheer' ? 'cheer' : pose === 'palm' ? 'palm' : /^carry|read/.test(pose) ? 'front' : /^type/.test(pose) ? 'type' : 'down';
    const swing = walk === 1 ? 1 : walk === 2 ? -1 : 0;
    if (arms === 'down') { P_(1, 9 + (swing > 0 ? 0 : 0), sleeve, 1, 3); P_(8, 9, sleeve, 1, 3); P_(1, 12 + (swing > 0 ? 1 : 0), skin); P_(8, 12 + (swing < 0 ? 1 : 0), skin); }
    if (arms === 'front' || arms === 'type') { P_(1, 9, sleeve, 1, 2); P_(8, 9, sleeve, 1, 2); P_(2, 11, sleeve, 1, 1); P_(7, 11, sleeve, 1, 1);
      const tt = pose === 'type1'; P_(3, tt ? 11 : 12, skin); P_(6, tt ? 12 : 11, skin); }
    if (arms === 'raise') { P_(1, 9, sleeve, 1, 3); P_(1, 12, skin); P_(8, 4, sleeve, 1, 4); P_(8, 3, skin); }
    if (arms === 'cheer') { P_(1, 4, sleeve, 1, 4); P_(1, 3, skin); P_(8, 4, sleeve, 1, 4); P_(8, 3, skin); }
    if (arms === 'palm') { P_(1, 9, sleeve, 1, 3); P_(1, 12, skin); P_(7, 7, sleeve, 2, 2); P_(6, 5, skin, 2, 2); }
    // 服装细节
    if (!back) {
      if (o === 'shirt') { P_(4, 8, '#FFFFFF', 2, 1); P_(5, 9, G.dark(col, .2), 1, 3); }
      if (o === 'hoodie') { P_(2, 8, dk(col, .2), 2, 1); P_(6, 8, dk(col, .2), 2, 1); P_(4, 9, '#FFFFFF', 1, 2); P_(5, 9, '#FFFFFF', 1, 2); P_(3, 11, dk(col, .15), 4, 1); }
      if (o === 'suit') { P_(4, 8, '#FFFFFF', 2, 2); P_(4, 9, col, 1, 3); }
      if (o === 'blazer') { P_(4, 8, '#FFFFFF', 2, 3); }
      if (o === 'sweater') { P_(3, 8, G.light(col, .35), 4, 1); P_(2, 11, G.light(col, .25), 6, 1); }
      if (o === 'coat') { P_(3, 8, '#DEE2E6', 1, 4); P_(6, 8, '#DEE2E6', 1, 4); P_(4, 8, G.light(col, .5), 2, 1); P_(6, 9, col, 1, 1); }
      if (o === 'workwear') { P_(2, 11, '#FFE066', 6, 1); P_(4, 8, dk(col, .2), 2, 1); }
      if (o === 'apron') { P_(3, 9, col, 4, sitting ? 4 : 6); P_(3, 8, col, 1, 1); P_(6, 8, col, 1, 1); P_(4, 10, G.light(col, .4), 2, 1); }
      if (o === 'vest') { P_(2, 8, '#FF922B', 2, 5); P_(6, 8, '#FF922B', 2, 5); P_(2, 10, '#FFE066', 2, 1); P_(6, 10, '#FFE066', 2, 1); P_(2, 12, '#FFE066', 2, 1); P_(6, 12, '#FFE066', 2, 1); }
      if (o === 'uniform') { P_(4, 8, '#F8F9FA', 2, 3); P_(4, 8, '#FAB005', 2, 1); P_(3, 10, '#FAB005', 1, 1); P_(6, 10, '#FAB005', 1, 1); }
      if (look.acc === 'lanyard' && o !== 'vest') { P_(4, 8, '#1F2430', 1, 2); P_(4, 10, '#FFFFFF', 2, 2); P_(4, 11, col, 2, 1); }
    } else {
      if (o === 'workwear' || o === 'vest') P_(2, 11, '#FFE066', 6, 1);
      if (o === 'hoodie') P_(3, 8, dk(col, .2), 4, 2);
    }
    // 头
    P_(4, 8, skin, 2, 0);
    P_(2, 2, skin, 6, 6);
    if (!back) {
      const closed = pose === 'sleep';
      P_(3, 5, closed ? dk(skin, .3) : '#1F2430', 1, closed ? 0.5 : 1); P_(6, 5, closed ? dk(skin, .3) : '#1F2430', 1, closed ? 0.5 : 1);
      if (mouth) P_(4, 7, '#9C3D3D', 2, 1); else P_(4, 7, dk(skin, .18), 2, 0.5);
      if (look.acc === 'glasses') { P_(2, 5, '#1F2430', 6, 0.5); P_(3, 5, '#A5D8FF', 1, 1); P_(6, 5, '#A5D8FF', 1, 1); }
    }
    // 头发
    const hc = look.hairColor, hl = G.light(hc, .2), st = look.hair;
    if (back) {
      if (st === 'scarf') { P_(1, 1, col, 8, 8); }
      else { P_(2, 1, hc, 6, 7); P_(3, 1, hl, 4, 1);
        if (st === 'long' || st === 'pony') P_(2, 8, hc, 6, 3);
        if (st === 'bob') P_(1, 3, hc, 8, 5);
        if (st === 'bun') P_(4, 0, hc, 2, 1);
        if (st === 'curly') { P_(1, 1, hc, 8, 6); P_(2, 0, hc, 6, 1); } }
    } else {
      if (st === 'scarf') { P_(1, 1, col, 8, 7); P_(2, 8, col, 6, 1); P_(3, 3, skin, 4, 5); P_(3, 5, '#1F2430'); P_(6, 5, '#1F2430'); if (mouth) P_(4, 7, '#9C3D3D', 2, 1); }
      else {
        P_(3, 1, hc, 4, 1); P_(2, 2, hc, 6, 1); P_(3, 1, hl, 3, 1);
        if (st === 'short') { P_(2, 3, hc, 1, 2); P_(7, 3, hc, 1, 2); }
        if (st === 'part') { P_(2, 3, hc, 3, 1); P_(2, 4, hc, 1, 1); P_(7, 3, hc, 1, 2); }
        if (st === 'spiky') { P_(2, 0, hc); P_(4, 0, hc); P_(6, 0, hc); P_(2, 3, hc); P_(7, 3, hc); }
        if (st === 'bob') { P_(1, 2, hc, 1, 6); P_(8, 2, hc, 1, 6); P_(2, 3, hc, 1, 4); P_(7, 3, hc, 1, 4); P_(3, 3, hc, 4, 1); }
        if (st === 'long') { P_(1, 3, hc, 1, 8); P_(8, 3, hc, 1, 8); P_(2, 3, hc, 1, 3); P_(7, 3, hc, 1, 3); }
        if (st === 'bun') { P_(4, 0, hc, 2, 1); P_(2, 3, hc, 1, 1); P_(7, 3, hc, 1, 1); }
        if (st === 'pony') { P_(2, 3, hc, 1, 2); P_(7, 3, hc, 1, 1); P_(8, 3, hc, 1, 5); }
        if (st === 'curly') { P_(1, 1, hc, 8, 2); P_(2, 0, hc, 6, 1); P_(1, 3, hc, 1, 3); P_(8, 3, hc, 1, 3); P_(2, 3, hc, 1, 1); P_(7, 3, hc, 1, 1); P_(3, 0, hl, 2, 1); }
        if (st === 'buzz') { b.clearRect(3 * S, 1 * S, 4 * S, S); P_(2, 2, G.mix(hc, skin, .35), 6, 1); }
      }
    }
    if (look.hat) { P_(2, 0, look.hat, 6, 2); P_(1, 2, look.hat, 8, 1); P_(3, 0, G.light(look.hat, .3), 2, 1); }
    if (look.acc === 'headset' && !look.hat) { P_(2, 1, '#1F2430', 6, 0.5); P_(1, 4, '#1F2430', 1, 2); P_(8, 4, '#1F2430', 1, 2); if (!back) P_(7, 6, '#1F2430', 1, 1); }
    // 手持物
    if (/^carry/.test(pose) && !back) { P_(3, 10, '#F8F9FA', 4, 3); P_(3, 10, '#ADB5BD', 4, 0.5); P_(4, 11, '#ADB5BD', 2, 0.5); }
    if (pose === 'read' && !back) { P_(3, 10, '#4C6EF5', 4, 2); P_(3, 10, '#FFFFFF', 2, 2); }
    // 描边
    const out = document.createElement('canvas'); out.width = base.width + 2; out.height = base.height + 2;
    const o2 = out.getContext('2d');
    const sil = document.createElement('canvas'); sil.width = base.width; sil.height = base.height;
    const s2 = sil.getContext('2d'); s2.drawImage(base, 0, 0); s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#23262E'; s2.fillRect(0, 0, sil.width, sil.height);
    [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(([dx, dy]) => o2.drawImage(sil, dx, dy));
    o2.drawImage(base, 1, 1);
    out.sitOffset = sitting ? 6 : 0;
    cache.set(key, out);
    return out;
  };
  // 在世界坐标绘制角色：脚底在 (sx, sy)
  G.drawPerson = (look, pose, back, flip, sx, sy, mouth, scale) => {
    const spr = G.sprite(look, pose, back, mouth), c = G.ctx, k = scale || (look.small ? .85 : 1);
    const w = spr.width * k, h = spr.height * k;
    c.save(); c.translate(Math.round(sx), Math.round(sy + (spr.sitOffset || 0) * k));
    if (flip) c.scale(-1, 1);
    c.drawImage(spr, Math.round(-w / 2), Math.round(-h), w, h);
    c.restore();
    return { w, h };
  };
  // 头像（DOM canvas）
  G.portrait = (look, size) => {
    const spr = G.sprite(look, 'stand', false, false), cv = document.createElement('canvas');
    cv.width = size; cv.height = size; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const k = size / 22; c.drawImage(spr, 0, 0, spr.width, 28, (size - spr.width * k) / 2, size * .06, spr.width * k, 28 * k);
    return cv;
  };
})();
