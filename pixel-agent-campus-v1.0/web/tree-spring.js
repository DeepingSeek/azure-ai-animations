/* tree-spring.js · 园区沙盘春季街道树：樱花造型（v1.0）
   用 city/tree-styles.js 的「樱花·飘落」绘制函数，替换春季精灵 iso-tree-blossom。
   做法与 v0.7 的 tree-sprites.js 相同：在离屏画布上按原精灵的尺寸（81×148，锚点 40,107）
   绘制两帧动画，颜色量化后写入引擎的精灵表。夏季与冬季的树不受影响。
   必须在 engine/app.js 之后、edenRequire('web/main') 之前加载。 */
(function () {
  'use strict';
  const G = window.PAC;
  if (!G || !G.treeVariants || !window.edenRequire) return;

  const W = 81, H = 148, AX = 40, AY = 107;   // 与原精灵相同的尺寸与锚点（树干底部）
  const SCALE = 1.5;                           // 树冠高度接近原精灵（约 100 px）
  const QUANT = 8;                             // 颜色量化步长
  const draw = G.treeVariants.blossom;
  const SPRITES = edenRequire('web/sprites/index').SPRITES;

  // 在离屏画布上绘制一帧，t 控制花瓣飘落与树冠摆动，返回 RGBA 像素
  function paint(t) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const prevCtx = G.ctx, prevT = G.t;
    G.ctx = ctx; G.t = t;
    ctx.save(); ctx.translate(AX, AY);
    draw(0, 0, SCALE);
    ctx.restore();
    G.ctx = prevCtx; G.t = prevT;
    return ctx.getImageData(0, 0, W, H).data;
  }

  function install(name, note) {
    const palette = {}, letters = new Map();
    let next = 0x100;   // 从 U+0100 起分配字符，避开透明符 '.'
    const letterOf = (r, g, b) => {
      const hex = '#' + [r, g, b].map(v => Math.min(255, Math.round(v / QUANT) * QUANT).toString(16).padStart(2, '0')).join('');
      let ch = letters.get(hex);
      if (!ch) { ch = String.fromCharCode(next++); letters.set(hex, ch); palette[ch] = hex; }
      return ch;
    };
    const rows = data => {
      const out = [];
      for (let y = 0; y < H; y++) {
        let row = '';
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          row += data[i + 3] < 128 ? '.' : letterOf(data[i], data[i + 1], data[i + 2]);
        }
        out.push(row);
      }
      return out;
    };
    const frames = [rows(paint(0)), rows(paint(0.6))];
    SPRITES.set(name, { name, anchor: [AX, AY], fps: 1, note, frames, palette });
  }

  install('iso-tree-blossom', 'Spring street tree: blossom style (v1.0 spring override, see web/tree-spring.js).');
})();
