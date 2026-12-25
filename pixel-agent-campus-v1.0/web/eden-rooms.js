/* 房间中文名牌：鼠标移到某个房间上才显示，移开即隐藏；地板上的英文房间名保持原样。
 * 名牌固定在房间上方，位置由引擎的"画面坐标 → 地板格子"换算反解得到，镜头平移缩放时跟着房间走。 */
(function () {
  const E = window.EDEN, U = E.ui;
  const PUBLIC = { boss: '总经理室', meet1: '会议室', canteen1: '餐厅', lobby: '接待大厅' };
  const stage = document.getElementById('stage'), wrap = stage.parentNode, modal = document.getElementById('eg-modal');
  const tag = document.createElement('div');
  tag.id = 'eg-sign'; tag.className = 'eg-sign'; tag.hidden = true;
  wrap.appendChild(tag);
  let mouse = null, raf = 0, shown = '';

  // 画面上某个房间对应哪个团队；公共房间（会议室、餐厅等）只有名称
  function info(room) {
    const z = U.roomZone(room);
    if (z && E.floor.zones.includes(z)) return { z, name: E.zones[z][0], n: E.zones[z][1].length };
    return PUBLIC[room.id] ? { name: PUBLIC[room.id] } : null;
  }
  // 地板格子 → 画面坐标：引擎只给了反方向的换算，它是线性的，取三个点即可反解
  function toScreen(tx, ty) {
    const S = window.__EDEN_STAGE__, box = wrap.getBoundingClientRect();
    const o = S.tileAt(box.left, box.top), x = S.tileAt(box.left + 100, box.top), y = S.tileAt(box.left, box.top + 100);
    const a = (x[0] - o[0]) / 100, b = (y[0] - o[0]) / 100, c = (x[1] - o[1]) / 100, d = (y[1] - o[1]) / 100, det = a * d - b * c;
    const u = tx + U.OFF_X - o[0], v = ty + U.OFF_Y - o[1];
    return [(d * u - b * v) / det, (a * v - c * u) / det];
  }
  const hide = () => { tag.hidden = true; shown = ''; cancelAnimationFrame(raf); raf = 0; };

  function update() {
    raf = 0;
    const room = mouse && modal.hidden && U.roomAtPoint(mouse.x, mouse.y), it = room && info(room);
    if (!it) return hide();
    const state = it.z ? E.all.filter(a => a.zone === it.z).map(a => (U.status[a.ref] || {}).k) : [];
    const flag = state.includes('err') ? '告警' : state.includes('wait') ? '待批' : '';
    const key = [E.floorNo, room.id, flag].join('|');
    if (key !== shown) {
      shown = key;
      tag.classList.toggle('plain', !it.z);
      tag.style.setProperty('--c', it.z ? U.zoneColor(it.z) : '#8a94a3');
      tag.innerHTML = (it.z ? '<i></i>' : '') + '<b>' + U.esc(it.name) + '</b>' + (it.z ? '<small>' + it.n + ' 名</small>' : '') + (flag ? '<em class="' + (flag === '告警' ? 'bad' : 'wait') + '">' + flag + '</em>' : '');
    }
    tag.hidden = false;
    const q = room.rects[0], p = toScreen(q.x + q.w / 2, q.y + q.h / 2);
    const unit = Math.abs(toScreen(1, 0)[1] - toScreen(0, 0)[1]);
    const half = tag.offsetWidth / 2 + 6;
    const left = Math.min(wrap.clientWidth - half, Math.max(half, p[0]));
    const top = Math.min(wrap.clientHeight - 20, Math.max(20, p[1] - unit * 6));
    tag.style.transform = 'translate(' + left.toFixed(1) + 'px, ' + top.toFixed(1) + 'px) translate(-50%, -50%)';
    raf = requestAnimationFrame(update);   // 悬停期间持续跟随镜头
  }

  stage.addEventListener('pointermove', e => {
    if (e.buttons) return hide();   // 正在拖动平移
    mouse = { x: e.clientX, y: e.clientY };
    if (!raf && window.__EDEN_STAGE__) raf = requestAnimationFrame(update);
  });
  stage.addEventListener('pointerleave', () => { mouse = null; hide(); });
  E.onFloor(hide);
})();
