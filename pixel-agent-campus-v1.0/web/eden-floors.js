/* Eden 楼层生成：每家公司 3 层（1F 前台与调度 / 2F 行业主营 / 3F 支持与治理），输出 pixel-coworkers v3 布局文档。
 * 房间主题与英文名来自团队数据（co.meta）。房间名写英文，因为引擎地板上的像素字体只有英文字母；中文名在界面里显示。 */
(function (G) {
  const W = 42, H = 26, TOP = { y: 0, h: 11 }, BOT = { y: 15, h: 11 };
  const FLOOR = { shop: 'iso-floor-vinyl', support: 'iso-floor-carpet-sage', creative: 'iso-floor-oak', warehouse: 'iso-floor-terrazzo', plan: 'iso-floor-carpet-sage',
    lab: 'iso-floor-vinyl', machine: 'iso-floor-vinyl', data: 'iso-floor-carpet-forest', finance: 'iso-floor-carpet-warm', docs: 'iso-floor-carpet-warm', care: 'iso-floor-vinyl',
    class: 'iso-floor-oak', hotel: 'iso-floor-carpet-warm', food: 'iso-floor-terrazzo', lounge: 'iso-floor-carpet-warm', library: 'iso-floor-oak', office: 'iso-floor-carpet-sage' };
  const WALLSET = {
    shop: ['materialShelf', 'logoWall', 'materialShelf'], support: ['tvStand', 'shelf', 'cooler'], creative: ['easel', 'materialShelf', 'drawingDesk'],
    warehouse: ['archiveRow', 'sortingCounter', 'parcels', 'parcels'], plan: ['tvStand'], lab: ['materialShelf', 'coolingCabinet', 'coolingCabinet', 'tvStand'],
    machine: ['tvStand', 'materialShelf', 'cooler'], data: ['tvStand', 'bookstack'], finance: ['archiveRow', 'printer', 'bookstack'], docs: ['bookcase', 'archiveRow', 'bookstack'],
    care: ['coolingCabinet', 'bookcase', 'cooler', 'planter'], class: ['bookcase', 'tvStand'], hotel: ['logoWall', 'floorLamp', 'bookcase'], food: ['fridge', 'cooler', 'materialShelf'],
    lounge: ['bookcase', 'floorLamp', 'tvStand'], library: ['shelf', 'shelf', 'bookstack'], office: ['printer', 'lockers', 'coatrack']
  };
  const SIDE = { machine: 'rack', warehouse: 'lockers', finance: 'cabinet', docs: 'cabinet', data: 'cabinet', lab: 'cabinet', library: 'bookcase' };
  const LOWSET = { shop: ['parcels', 'parcels', 'roundTable'], support: ['sofa', 'roundTable'], creative: ['drawingDesk', 'rug', 'beanbag'], warehouse: ['parcels', 'parcels', 'parcels', 'sortingCounter'],
    plan: ['roundTable', 'roundTable'], lab: ['studyDesk', 'coolingCabinet'], machine: ['lockers', 'parcels'], data: ['roundTable', 'studyDesk'], finance: ['printer', 'roundTable'],
    docs: ['studyDesk', 'bookstack'], care: ['bench', 'planter', 'cooler'], class: ['studyDesk', 'studyDesk'], hotel: ['sofa', 'rug', 'armchair'], food: ['roundTable', 'cooler'],
    lounge: ['sofa', 'armchair', 'rug'], library: ['studyDesk', 'studyDesk', 'bookstack'], office: ['roundTable', 'recycleBins'] };
  const SIZE = { desk: [3, 1], deskBack: [3, 1], whiteboard: [5, 1], cabinet: [1, 4], shelf: [4, 1], terminal: [1, 2], easel: [3, 1], archive: [3, 1], coffee: [4, 1], kiosk: [1, 1],
    mail: [2, 1], printer: [2, 1], coatrack: [1, 1], table: [6, 2], roundTable: [2, 2], huddleTable: [1, 1], canteenTable: [3, 1], studyDesk: [2, 1], pingpong: [3, 2], arcade: [1, 1],
    rack: [1, 2], reception: [4, 1], sofa: [3, 1], sofaBack: [3, 1], coffeeTable: [2, 1], rug: [3, 2], lockers: [4, 1], bookcase: [3, 1], tvStand: [2, 1], credenza: [3, 1],
    coolingCabinet: [1, 1], bench: [2, 1], sortingCounter: [2, 1], parcels: [1, 1], archiveRow: [4, 1], drawingDesk: [2, 1], materialShelf: [3, 1], logoWall: [4, 1], armchair: [1, 1],
    beanbag: [1, 1], vending: [1, 1], fridge: [1, 1], cooler: [1, 1], plant: [1, 1], planter: [1, 1], floorLamp: [1, 1], bookstack: [1, 1], mat: [2, 1], umbrellaStand: [1, 1], bin: [1, 1],
    bossDesk: [3, 1], recycleBins: [1, 1], dogbed: [1, 1] };
  // 家具的使用位：right = 右侧一格，below = 前方一格
  const FRONT = { cabinet: 'right', terminal: 'right', coatrack: 'right', shelf: 'below', easel: 'below', archive: 'below', coffee: 'below', kiosk: 'below', mail: 'below', printer: 'below',
    bossDesk: 'below', pingpong: 'below', arcade: 'below', sofa: 'below', reception: 'below', bookcase: 'below', materialShelf: 'below', lockers: 'below', archiveRow: 'below', tvStand: 'below',
    logoWall: 'below', sortingCounter: 'below', drawingDesk: 'below', fridge: 'below', vending: 'below', cooler: 'below', coolingCabinet: 'below', credenza: 'below', studyDesk: 'below' };
  const BACKCHAIR = { archive: 1, reception: 1, bossDesk: 1 };

  function build(co, zones, floorNo, def, top, bottom) {
    const rooms = [], walls = [], doorways = [], furniture = [], windows = [], deskZone = {};
    const occ = new Set(), keep = new Set(), k = (x, y) => x + ',' + y;
    let pid = 0, entrance = null;
    const free = (x, y, w, h, r) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) if (occ.has(k(i, j)) || keep.has(k(i, j)) || i < r.x || j < r.y || i >= r.x + r.w || j >= r.y + r.h) return false; return true; };
    const mark = (x, y, w, h) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) occ.add(k(i, j)); };
    const hold = (x, y) => keep.add(k(x, y));
    function put(kind, x, y, r, extra) {
      const [w, h] = (extra && extra.size) || SIZE[kind];
      if (!free(x, y, w, h, r)) return false;
      const fr = FRONT[kind];
      if (fr === 'right') { for (let j = y; j < y + h; j++) if (occ.has(k(x + w, j)) || x + w >= r.x + r.w) return false; }
      else if (fr === 'below') { for (let i = x; i < x + w; i++) if (occ.has(k(i, y + h)) || keep.has(k(i, y + h)) || y + h >= r.y + r.h) return false; }
      if (BACKCHAIR[kind]) { if (occ.has(k(x + 1, y - 1)) || keep.has(k(x + 1, y - 1)) || y - 1 < r.y) return false; }
      mark(x, y, w, h);
      if (fr === 'right') for (let j = y; j < y + h; j++) hold(x + w, j);
      if (fr === 'below') for (let i = x; i < x + w; i++) hold(i, y + h);
      if (BACKCHAIR[kind]) hold(x + 1, y - 1);
      const p = { id: 'p' + (++pid), kind, x, y, w, h }; if (extra && extra.chairs) p.chairs = true;
      furniture.push(p); return p;
    }
    function wallRow(list, r, y, fromX, toX) {
      let x = fromX;
      for (const kind of list) { const [w] = SIZE[kind]; while (x + w <= toX && !free(x, y, w, 1, r)) x++; if (x + w > toX) break; if (put(kind, x, y, r)) { for (let i = x; i < x + w; i++) hold(i, y + 1); x += w + 1; } }
    }
    function scan(list, r, y0, y1) {
      for (const kind of list) { let done = false; for (let y = y0; y <= y1 && !done; y++) for (let x = r.x + 1; x < r.x + r.w - 1 && !done; x++) {
        const [w, h] = SIZE[kind]; let nb = false;
        for (let i = x - 1; i <= x + w; i++) for (let j = y - 1; j <= y + h; j++) if (occ.has(k(i, j))) nb = true;
        if (!nb && put(kind, x, y, r)) done = true; } }
    }
    function deskBlock(r, zoneId, n, people) {
      const cols = []; for (let x = r.x + 1; x + 3 <= r.x + r.w - 2; x += 4) cols.push(x);
      let made = 0;
      const desk = (kind, cx, yy) => { if (put(kind, cx, yy, r)) { const seat = kind === 'desk' ? [cx + 1, yy + 1] : [cx + 1, yy - 1]; hold(seat[0], seat[1]); hold(seat[0], kind === 'desk' ? seat[1] + 1 : seat[1] - 1); deskZone[k(seat[0], seat[1])] = zoneId; made++; } };
      for (const cx of cols) for (const [kind, yy] of [['deskBack', r.y + 4], ['desk', r.y + 5]]) { if (made >= n) break; desk(kind, cx, yy); }
      // 人多坐不下时（超过两排）再加一排
      for (const cx of cols) if (made < Math.min(n, people)) desk('desk', cx, r.y + 8);
    }
    function layoutRow(list, row, isTop) {
      let x = 0;
      list.forEach((spec, i) => {
        const r = { x, y: row.y, w: spec.w, h: row.h };
        const doorX = x + Math.floor(spec.w / 2) - 1, wallY = isTop ? row.y + row.h : row.y - 1;
        doorways.push({ x: doorX, y: wallY }, { x: doorX + 1, y: wallY });
        for (const dx of [doorX, doorX + 1]) { hold(dx, isTop ? wallY - 1 : wallY + 1); hold(dx, isTop ? wallY - 2 : wallY + 2); }
        if (i < list.length - 1) walls.push({ x: x + spec.w, y: row.y, len: row.h, axis: 'y', kind: spec.glass ? 'glass' : 'wall' });
        spec.r = r; spec.isTop = isTop; x += spec.w + 1;
      });
    }
    function fillZone(spec) {
      const r = spec.r, z = spec.zone, zm = (co.meta && co.meta[z]) || {}, theme = zm.theme || 'office', zd = zones[z];
      rooms.push({ id: 'z-' + z, name: zm.en || z.toUpperCase(), type: z === 'know' ? 'library' : theme === 'creative' ? 'studio' : 'work', rects: [r], floor: FLOOR[theme] });
      if (spec.board && put('whiteboard', r.x + 3, r.y, r)) for (let i = r.x + 2; i < r.x + 9; i++) hold(i, r.y + 1);
      wallRow(WALLSET[theme] || [], r, r.y, r.x, r.x + r.w - 1);
      deskBlock(r, z, Math.max(2, zd[1].length + 1), zd[1].length);
      const side = SIDE[theme];
      if (side === 'rack') { for (const y of [r.y + 2, r.y + 5]) if (put('rack', r.x + r.w - 2, y, r)) hold(r.x + r.w - 1, y); }
      else if (side === 'bookcase') put('bookcase', r.x + r.w - 1, r.y + 3, r, { size: [1, 3] });
      else if (side) { if (put(side, r.x + r.w - 2, r.y + 3, r, { size: [1, 4] })) for (let y = r.y + 3; y < r.y + 7; y++) hold(r.x + r.w - 1, y); }
      if (theme === 'machine' || theme === 'lab' || theme === 'data') put('terminal', r.x + r.w - 2, r.y + 7, r);
      scan(LOWSET[theme] || [], r, r.y + 8, r.y + r.h - 2);
      for (const [kind, x, y] of [['plant', r.x, r.y + r.h - 1], ['plant', r.x + r.w - 1, r.y + r.h - 1], ['bin', r.x, r.y + 1], ['floorLamp', r.x + r.w - 1, r.y + 1]]) put(kind, x, y, r);
    }
    function fillSpecial(spec) {
      const r = spec.r, t = spec.kind;
      if (t === 'lobby') {
        rooms.push({ id: 'lobby', name: 'LOBBY', type: 'lobby', rects: [r], floor: 'iso-floor-terrazzo' });
        const ex = r.x + Math.floor(r.w / 2); entrance = { x: ex, y: r.y + r.h - 1 };
        for (let y = r.y + r.h - 3; y < r.y + r.h; y++) { hold(ex, y); hold(ex - 1, y); hold(ex + 1, y); }
        wallRow(r.w >= 14 ? ['logoWall', 'mail', 'printer'] : ['mail', 'printer'], r, r.y, r.x, r.x + r.w);
        if (r.w >= 14) { put('reception', ex - 2, r.y + 4, r); hold(ex - 1, r.y + 5); hold(ex, r.y + 5); put('kiosk', r.x + 1, r.y + 6, r, { size: [3, 1] }); put('archive', r.x + 1, r.y + 9, r);
          if (spec.agents) { const dx = r.x + r.w - 4; [['deskBack', r.y + 4, -1], ['desk', r.y + 5, 1], ['desk', r.y + 8, 1]].forEach(([kd, yy, o]) => { if (put(kd, dx, yy, r)) { hold(dx + 1, yy + o); hold(dx + 1, yy + 2 * o); deskZone[k(dx + 1, yy + o)] = 'lobby'; } }); put('plant', r.x + r.w - 1, r.y + 3, r); }
          else { put('sofa', r.x + r.w - 4, r.y + 6, r); put('coffeeTable', r.x + r.w - 4, r.y + 8, r); } }
        else { put('kiosk', r.x + 1, r.y + 4, r); put('archive', r.x + 1, r.y + 7, r); put('bench', r.x + r.w - 2, r.y + 5, r); }
        scan(['coatrack'], r, r.y + 1, r.y + r.h - 2); put('umbrellaStand', r.x + r.w - 1, r.y + r.h - 2, r); put('plant', r.x + r.w - 1, r.y + r.h - 1, r); put('plant', r.x, r.y + r.h - 1, r);
      } else if (t === 'boss') {
        rooms.push({ id: 'boss', name: spec.en || 'OFFICE', type: 'boss', rects: [r], floor: 'iso-floor-oak' });
        wallRow(['bookcase', 'credenza'], r, r.y, r.x, r.x + r.w);
        const bx = r.x + Math.floor(r.w / 2) - 1; put('bossDesk', bx, r.y + 4, r); for (const [dx, dy] of [[1, -1], [0, 1], [2, 1], [1, 2]]) hold(bx + dx, r.y + 4 + dy);
        put('rug', bx, r.y + 7, r); put('armchair', r.x + 1, r.y + 8, r); put('plant', r.x, r.y + r.h - 1, r); put('plant', r.x + r.w - 1, r.y + r.h - 1, r); put('floorLamp', r.x + r.w - 1, r.y + 2, r);
      } else if (t === 'meeting') {
        rooms.push({ id: 'meet' + floorNo, name: 'MEETING', type: 'meeting', rects: [r], floor: 'iso-floor-carpet-warm' });
        put('tvStand', r.x + 1, r.y + 1, r, { size: [1, 3] }); put('table', r.x + 3, r.y + 3, r, { size: [6, 2], chairs: true });
        put('plant', r.x + r.w - 1, r.y, r); put('plant', r.x, r.y + r.h - 1, r); put('huddleTable', r.x + 3, r.y + 8, r); put('huddleTable', r.x + 7, r.y + 8, r);
      } else if (t === 'canteen') {
        rooms.push({ id: 'canteen' + floorNo, name: 'CANTEEN', type: 'canteen', rects: [r], floor: 'iso-floor-terrazzo' });
        wallRow(['coffee', 'fridge', 'vending', 'cooler'], r, r.y, r.x, r.x + r.w);
        put('canteenTable', r.x + 2, r.y + 4, r); put('canteenTable', r.x + 7, r.y + 4, r); put('canteenTable', r.x + 2, r.y + 8, r); put('canteenTable', r.x + 7, r.y + 8, r);
        put('recycleBins', r.x + r.w - 1, r.y + r.h - 1, r); put('plant', r.x, r.y + r.h - 1, r);
      } else if (t === 'lounge') {
        rooms.push({ id: 'lounge' + floorNo, name: 'LOUNGE', type: 'lounge', rects: [r], floor: 'iso-floor-carpet-warm' });
        wallRow(['coffee', 'arcade', 'vending'], r, r.y, r.x, r.x + r.w);
        put('rug', r.x + 2, r.y + 4, r); put('sofa', r.x + 2, r.y + 3, r); put('beanbag', r.x + 6, r.y + 5, r); put('beanbag', r.x + 6, r.y + 7, r);
        put('easel', r.x + 1, r.y + 8, r); put('plant', r.x + r.w - 1, r.y + r.h - 1, r); put('dogbed', r.x + r.w - 1, r.y + 4, r);
      }
    }
    layoutRow(top, TOP, true); layoutRow(bottom, BOT, false);
    walls.push({ x: 0, y: 11, len: W, axis: 'x', kind: 'wall' }, { x: 0, y: 14, len: W, axis: 'x', kind: 'glass' });
    rooms.push({ id: 'hall', name: 'HALL', type: 'corridor', rects: [{ x: 0, y: 12, w: W, h: 2 }], floor: 'iso-floor-vinyl' });
    for (const s of [...top, ...bottom]) s.zone ? fillZone(s) : fillSpecial(s);
    // 每层都要有的工作站（读档、查资料、规划、汇报等动作会走到这些位置）
    const zoneSpecs = [...top, ...bottom].filter(s => s.zone);
    const has = kind => furniture.some(p => p.kind === kind);
    for (const kind of ['cabinet', 'terminal', 'shelf', 'easel', 'coffee', 'archive', 'kiosk', 'mail', 'printer', 'coatrack']) {
      if (has(kind)) continue;
      for (const s of [...zoneSpecs, ...[...top, ...bottom].filter(q => !q.zone)]) { if (has(kind)) break; scan([kind], s.r, s.zone ? s.r.y + 7 : s.r.y + 1, s.r.y + s.r.h - 2); }
    }
    top.forEach(s => { const wb = furniture.find(p => p.kind === 'whiteboard' && p.x >= s.r.x && p.x < s.r.x + s.r.w);
      const len = Math.min(4, s.r.w - 4); if (!wb && len >= 2) windows.push({ x: s.r.x + 2, y: 0, len, side: 'north' }); });
    const doc = { version: 3, name: (co.company + ' ' + floorNo + 'F').slice(0, 60), orientation: 0, footprint: [{ x: 0, y: 0, w: W, h: H }], rooms, walls, doorways, windows, entrance, walkways: [{ x: 0, y: 12, w: W, h: 2 }], furniture };
    return { no: floorNo, title: def.title, kind: def.kind, hint: def.hint, zones: def.zones.slice(), doc, deskZone };
  }

  G.EDEN_FLOORS = function (co, zones) {
    const [f1, f2, f3] = co.floorDefs, ind = f2.zones, sup = f3.zones;
    const top = z => [{ zone: z[0], w: 14, board: true }, { zone: z[1], w: 13 }, { zone: z[2], w: 13 }];
    const bottom = z => [{ zone: z[3], w: 10 }, { zone: z[4], w: 10 }, { zone: z[5], w: 10 }, { kind: 'lobby', w: 9 }];
    return [
      build(co, zones, 1, f1, [{ zone: 'hub', w: 14, board: true }, { zone: 'know', w: 13 }, { kind: 'boss', en: 'CEO', w: 13, glass: true }],
        [{ kind: 'meeting', w: 12, glass: true }, { kind: 'lobby', w: 16, agents: true }, { kind: 'canteen', w: 12 }]),
      build(co, zones, 2, f2, top(ind), bottom(ind)),
      build(co, zones, 3, f3, top(sup), bottom(sup))
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
