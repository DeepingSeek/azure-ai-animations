# -*- coding: utf-8 -*-
"""站点画面：10 种通用图示模板 + 3 个 Foundry 专属画面。画布 960x540。
每个模板返回若干 <g class="s" data-n="k">，k = 画面序号；画面数量必须与该站字幕条数一致。
文字一律用 '中文|English'。"""
from route_common import T, ICO, PKT, bi

W, Hh = 960, 540


def S(n, body):
    return '<g class="s" data-n="%d">%s</g>' % (n, body)


def pack(groups):
    return "".join(S(i, g) for i, g in enumerate(groups))


def _card(x, y, w, h, cls="card", rx=16):
    return '<rect class="%s" x="%s" y="%s" width="%s" height="%s" rx="%s"/>' % (cls, x, y, w, h, rx)


def _banner(text, kind="warn", y=462, x=60, w=840):
    cls = {"warn": "card-w", "ok": "card-ok", "info": "card-c"}[kind]
    ic = {"warn": "warn", "ok": "check", "info": "spark"}[kind]
    col = {"warn": "var(--warn)", "ok": "var(--ok)", "info": "var(--c)"}[kind]
    return ('<g class="pop">' + _card(x, y, w, 54, cls, 14) + ICO(ic, x + 16, y + 13, 28, col)
            + T(x + 56, y + 33, text, "t", "start", ' style="font-size:16px"') + '</g>')


def _title(text, y=24):
    return ('<g class="pop"><rect class="card-c" x="250" y="%d" width="460" height="50" rx="25"/>' % y
            + T(480, y + 32, text, "th", "middle") + '</g>')


def _step_of(i, steps):
    for k, grp in enumerate(steps):
        if i in grp:
            return k
    return 0


# ------------------------------------------------------------------ flow：横向流水线
def flow(nodes, steps, note=None, title=None, back=False):
    n = len(nodes)
    gap = 30
    w = min(150, (900 - (n - 1) * gap) / n)
    x0 = (W - (n * w + (n - 1) * gap)) / 2
    h = 150
    top = 150 if title else (150 if note else 185)
    cy = top + 62
    groups = [""] * len(steps)
    if title:
        groups[0] += _title(title)
    for i, nd in enumerate(nodes):
        ic, lab = nd[0], nd[1]
        sub = nd[2] if len(nd) > 2 else None
        k = _step_of(i, steps)
        x = x0 + i * (w + gap)
        d = 0.15 * steps[k].index(i)
        g = ('<g class="pop" style="--d:%.2fs">' % d + _card(x, top, w, h, "card", 18)
             + ICO(ic, x + w / 2 - 22, top + 18, 44) + T(x + w / 2, top + 92, lab, "tb", "middle", ' style="font-size:16px"'))
        if sub:
            g += T(x + w / 2, top + 118, sub, "ts", "middle", ' style="font-size:13px"')
        g += '<text class="no" x="%s" y="%s">%d</text></g>' % (x + 12, top + 22, i + 1)
        if i > 0:
            px = x0 + (i - 1) * (w + gap) + w
            p = "M%.1f %.1f L%.1f %.1f" % (px + 3, cy, x - 5, cy)
            g = '<path class="flow" marker-end="url(#ar)" d="%s"/>' % p + PKT(p, 0.9, d + .1, r=5) + g
        groups[k] += g
    if back:
        xa, xb = x0 + w / 2, x0 + (n - 1) * (w + gap) + w / 2
        p = "M%.1f %d C %.1f %d %.1f %d %.1f %d" % (xb, top + h + 4, xb, top + h + 70, xa, top + h + 70, xa, top + h + 6)
        groups[-1] += ('<path class="back" marker-end="url(#ar-ok)" d="%s"/>' % p + PKT(p, 2.2, .3, "pkt okp", 6)
                       + T(480, top + h + 62, back, "ts tok", "middle"))
    if note:
        groups.append(_banner(note[1], note[0]))
    return pack(groups)


# ------------------------------------------------------------------ seq：时序图
def seq(actors, msgs, steps, note=None):
    k = len(actors)
    xs = [130 + i * (700 / (k - 1)) for i in range(k)]
    head = ""
    for i, (ic, lab) in enumerate(actors):
        head += ('<g class="pop" style="--d:%.2fs">' % (i * .1) + _card(xs[i] - 92, 22, 184, 54, "card", 14)
                 + ICO(ic, xs[i] - 78, 35, 28) + T(xs[i] - 42, 56, lab, "tb", "start", ' style="font-size:16px"') + '</g>'
                 + '<path class="life" d="M%s 80 V%d"/>' % (xs[i], 440 if note else 520))
    groups = [""] * len(steps)
    groups[0] += head
    gap = min(64, (400 if note else 450) / max(1, len(msgs)))
    for j, m in enumerate(msgs):
        a, b, lab = m[0], m[1], m[2]
        kind = m[3] if len(m) > 3 else "req"
        y = 120 + j * gap
        x1, x2 = xs[a], xs[b]
        dirn = 1 if x2 > x1 else -1
        cls, mk, pc = {"req": ("flow", "ar", "pkt"), "ret": ("back", "ar-ok", "pkt okp"), "err": ("wline", "ar-w", "pkt wp")}[kind]
        p = "M%.1f %.1f L%.1f %.1f" % (x1 + 6 * dirn, y, x2 - 8 * dirn, y)
        g = ('<path class="%s" marker-end="url(#%s)" d="%s"/>' % (cls, mk, p) + PKT(p, 1.2, .1, pc, 5)
             + '<g class="pop">' + T((x1 + x2) / 2, y - 10, lab, "tm", "middle") + '</g>')
        groups[_step_of(j, steps)] += g
    if note:
        groups.append(_banner(note[1], note[0], 466))
    return pack(groups)


# ------------------------------------------------------------------ tree：决策
def tree(q, opts, rec=None, warn=None, detail=True):
    k = len(opts)
    gap = 26
    w = (880 - (k - 1) * gap) / k
    groups = [_title(q, 20)]
    det = ""
    for i, o in enumerate(opts):
        ic, lab, sub = o[0], o[1], o[2]
        x = 40 + i * (w + gap)
        groups[0] += ('<path class="conn draw" style="--len:200;--d:%.2fs" d="M480 70 C 480 100 %.1f 96 %.1f 126"/>' % (i * .08, x + w / 2, x + w / 2)
                      + '<g class="pop" style="--d:%.2fs">' % (.15 + i * .12) + _card(x, 128, w, 150, "card", 18)
                      + ICO(ic, x + w / 2 - 22, 144, 44) + T(x + w / 2, 214, lab, "tb", "middle")
                      + T(x + w / 2, 244, sub, "ts mono", "middle", ' style="font-size:13px"') + '</g>')
        if detail and len(o) > 3:
            lines = bi(o[3])
            zl, el = lines[0].split("/"), lines[1].split("/")
            det += '<g class="pop" style="--d:%.2fs">' % (i * .12) + _card(x, 296, w, 30 + 24 * len(zl), "card-c", 14)
            for li in range(len(zl)):
                det += T(x + w / 2, 322 + li * 24, (zl[li].strip() + "|" + (el[li].strip() if li < len(el) else "")), "t", "middle", ' style="font-size:15px"')
            det += '</g>'
    if det:
        groups.append(det)
    if rec:
        i, lab = rec
        x = 40 + i * (w + gap)
        groups.append('<rect class="ring pop" x="%.1f" y="120" width="%.1f" height="166" rx="22"/>' % (x - 8, w + 16)
                      + '<g class="pop" style="--d:.25s"><circle cx="%.1f" cy="124" r="18" fill="var(--c)"/>' % (x + w - 6)
                      + ICO("star", x + w - 17, 113, 22, "#fff") + '</g>'
                      + '<g class="pop" style="--d:.4s"><rect x="%.1f" y="88" width="%.1f" height="28" rx="14" fill="var(--c)"/>' % (x + 14, w - 28)
                      + T(x + w / 2, 107, lab, "on-c", "middle", ' style="font-size:14px"') + '</g>')
    if warn:
        groups.append(_banner(warn[1], warn[0]))
    return pack(groups)


# ------------------------------------------------------------------ compare：对比表
def compare(cols, rows, steps, hi=None):
    k = len(cols)
    lw = 190
    cw = (880 - lw - 10 * k) / k
    xs = [40 + lw + 10 + i * (cw + 10) for i in range(k)]
    rh = min(66, 330 / len(rows))
    groups = [""] * len(steps)
    hd = ""
    for i, (ic, lab) in enumerate(cols):
        hd += ('<g class="pop" style="--d:%.2fs">' % (i * .1) + _card(xs[i], 24, cw, 64, "card-c", 16)
               + ICO(ic, xs[i] + 16, 40, 32) + T(xs[i] + 58, 62, lab, "tb", "start", ' style="font-size:17px"') + '</g>')
    groups[0] += hd
    for r, (lab, cells) in enumerate(rows):
        y = 104 + r * (rh + 8)
        g = '<g class="pop">' + _card(40, y, lw, rh, "card", 12) + T(58, y + rh / 2 + 6, lab, "tb", "start", ' style="font-size:15px"') + '</g>'
        for i, c in enumerate(cells):
            zh, en = bi(c)
            cls = "tok" if zh.strip() in ("✓",) else ("ts" if zh.strip() in ("—", "-") else "t")
            g += ('<g class="pop" style="--d:%.2fs">' % (.1 + i * .1) + _card(xs[i], y, cw, rh, "card", 12)
                  + T(xs[i] + cw / 2, y + rh / 2 + 6, c, cls, "middle", ' style="font-size:15px"') + '</g>')
        groups[_step_of(r, steps)] += g
    if hi:
        i, note = hi
        bottom = 104 + len(rows) * (rh + 8)
        g = '<rect class="ring pop" x="%.1f" y="16" width="%.1f" height="%.1f" rx="20"/>' % (xs[i] - 7, cw + 14, bottom - 10)
        if note:
            g += _banner(note[1], note[0], min(462, bottom + 18))
        groups.append(g)
    return pack(groups)


# ------------------------------------------------------------------ loop：循环 / 放射
def loop(center, nodes, steps, close=None, spokes=False, note=None):
    import math
    n = len(nodes)
    banner = bool(note) or isinstance(close, tuple)
    cx, cy, rx, ry = 480, (240 if banner else 270), 320, (158 if banner else 190)
    pos = []
    for i in range(n):
        a = -math.pi / 2 + 2 * math.pi * i / n
        pos.append((cx + rx * math.cos(a), cy + ry * math.sin(a)))
    groups = [""] * len(steps)
    ic, lab, sub = center
    groups[0] += ('<circle class="spin" cx="%d" cy="%d" r="88" fill="none" stroke="var(--c)" stroke-width="1.5" stroke-dasharray="3 9"/>' % (cx, cy)
                  + '<g class="pop"><circle class="card-c" cx="%d" cy="%d" r="74"/>' % (cx, cy) + ICO(ic, cx - 22, cy - 52, 44)
                  + T(cx, cy + 14, lab, "tb", "middle") + (T(cx, cy + 38, sub, "ts", "middle", ' style="font-size:13px"') if sub else "") + '</g>')
    chei = 58
    def _w(nd):
        zh, en = bi(nd)
        return max(150, 58 + max(len(zh) * 16, len(en) * 8.6))
    for i, nd in enumerate(nodes):
        x, y = pos[i]
        cwid = _w(nd)
        k = _step_of(i, steps)
        d = .15 * steps[k].index(i)
        g = ""
        if spokes:
            ang = math.atan2(y - cy, x - cx)
            sx, sy = cx + 78 * math.cos(ang), cy + 78 * math.sin(ang)
            g += '<path class="flow" d="M%.1f %.1f L%.1f %.1f"/>' % (sx, sy, x - (cwid / 2 - 6) * math.cos(ang) * .9, y - (chei / 2) * math.sin(ang) * .9)
        elif i > 0:
            x0, y0 = pos[i - 1]
            g += '<path class="flow" marker-end="url(#ar)" d="%s"/>' % _arc(x0, y0, x, y, max(cwid, _w(nodes[i - 1])), chei)
        g += ('<g class="pop" style="--d:%.2fs">' % d + _card(x - cwid / 2, y - chei / 2, cwid, chei, "card", 16)
              + '<circle cx="%.1f" cy="%.1f" r="13" fill="var(--c)"/>' % (x - cwid / 2 + 22, y)
              + '<text class="on-c" x="%.1f" y="%.1f" text-anchor="middle" style="font-size:13px">%d</text>' % (x - cwid / 2 + 22, y + 4.5, i + 1)
              + T(x - cwid / 2 + 44, y + 6, nd, "tb", "start", ' style="font-size:15px"') + '</g>')
        groups[k] += g
    if close:
        x0, y0 = pos[-1]
        x1, y1 = pos[0]
        orbit = "M%d %d a%d %d 0 1 1 0.1 0 z" % (cx, cy - ry, rx, ry)
        _ = 0
        groups.append('<path class="back" marker-end="url(#ar-ok)" d="%s"/>' % _arc(x0, y0, x1, y1, max(_w(nodes[-1]), _w(nodes[0])), chei)
                      + PKT(orbit, 5, 0, "pkt okp", 7) + (_banner(close[1], close[0]) if isinstance(close, tuple) else ""))
    if note:
        groups.append(_banner(note[1], note[0]))
    return pack(groups)


def _arc(x0, y0, x1, y1, cw, ch):
    import math
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy) or 1
    ux, uy = dx / L, dy / L
    def edge(ux, uy):
        tx = (cw / 2 + 4) / abs(ux) if ux else 1e9
        ty = (ch / 2 + 4) / abs(uy) if uy else 1e9
        return min(tx, ty)
    e = edge(ux, uy)
    sx, sy = x0 + ux * e, y0 + uy * e
    ex, ey = x1 - ux * (e + 4), y1 - uy * (e + 4)
    mx, my = (sx + ex) / 2, (sy + ey) / 2
    # 向外弯
    ox, oy = mx - 480, my - 272
    ol = math.hypot(ox, oy) or 1
    return "M%.1f %.1f Q %.1f %.1f %.1f %.1f" % (sx, sy, mx + ox / ol * 28, my + oy / ol * 28, ex, ey)


# ------------------------------------------------------------------ layers：分层 / 阶梯
def layers(bands, steps, axis=None, title=None):
    n = len(bands)
    bh, gap = (78 if n >= 4 else 92), 14
    top0 = 90 if title else 40
    total = n * bh + (n - 1) * gap
    ybot = top0 + total
    x0 = 110 if axis else 60
    groups = [""] * len(steps)
    if title:
        groups[0] += _title(title, 20)
    for i, (ic, lab, chips) in enumerate(bands):
        y = ybot - (i + 1) * bh - i * gap
        k = _step_of(i, steps)
        inset = (n - 1 - i) * 0 if not axis else i * 18
        bx, bw = x0 + inset, 900 - x0 - inset * 2 + (60 if not axis else 0)
        g = ('<g class="pop">' + _card(bx, y, bw, bh, "card band", 16) + '<rect x="%.1f" y="%.1f" width="8" height="%d" rx="4" fill="var(--c)"/>' % (bx, y, bh)
             + ICO(ic, bx + 24, y + bh / 2 - 18, 36) + T(bx + 72, y + bh / 2 + 6, lab, "tb", "start", ' style="font-size:17px"') + '</g>')
        cx = bx + 300
        for j, c in enumerate(chips):
            zh, en = bi(c)
            cw = max(len(zh) * 15 + 28, 70)
            g += ('<g class="pop" style="--d:%.2fs"><rect class="chip" x="%.1f" y="%.1f" width="%d" height="32" rx="16"/>' % (.15 + j * .1, cx, y + bh / 2 - 16, cw)
                  + T(cx + cw / 2, y + bh / 2 + 5, c, "t", "middle", ' style="font-size:14px"') + '</g>')
            cx += cw + 10
        groups[k] += g
    if axis:
        groups.append('<path class="flow draw" style="--len:400" marker-end="url(#ar)" d="M70 %d V%d"/>' % (ybot, top0 + 6)
                      + _banner(axis, "info", min(ybot + 16, 470)))
    return pack(groups)


# ------------------------------------------------------------------ hub：中心分发（路由 / 网关 / 编排）
def hub(src, center, spokes, ret=None, modes=None):
    groups = []
    ic, lab, sub = src
    g = ('<g class="pop">' + _card(30, 186, 210, 112, "card", 18) + ICO(ic, 48, 202, 30) + T(88, 224, lab, "tb")
         + (T(48, 270, sub, "mono tc", "start", ' style="font-size:15px"') if sub else "") + '</g>'
         + '<path class="flow" marker-end="url(#ar)" d="M240 242 L322 242"/>' + PKT("M240 242 L322 242", 1, .3))
    cic, clab, csub = center
    g += ('<circle class="spin" cx="420" cy="242" r="94" fill="none" stroke="var(--c)" stroke-width="1.6" stroke-dasharray="3 9"/>'
          + '<g class="pop" style="--d:.3s"><circle class="card-c" cx="420" cy="242" r="78"/>' + ICO(cic, 395, 182, 50)
          + T(420, 258, clab, "tb", "middle") + (T(420, 282, csub, "ts", "middle", ' style="font-size:13px"') if csub else "") + '</g>')
    groups.append(g)
    k = len(spokes)
    sh = 56
    gap = min(20, (370 - k * sh) / max(1, k - 1))
    y0 = 242 - (k * sh + (k - 1) * gap) / 2
    ys = []
    g = '<rect class="bound pop" x="616" y="%.1f" width="314" height="%.1f" rx="20"/>' % (y0 - 16, k * sh + (k - 1) * gap + 32)
    for i, sp in enumerate(spokes):
        sic, slab = sp[0], sp[1]
        y = y0 + i * (sh + gap)
        ys.append(y)
        p = "M498 242 C 560 242 570 %.1f 632 %.1f" % (y + sh / 2, y + sh / 2)
        g += ('<path class="conn draw" style="--len:240;--d:%.2fs" d="%s"/>' % (.1 + i * .1, p)
              + '<g class="pop" style="--d:%.2fs">' % (.2 + i * .1) + _card(634, y, 280, sh, "card", 14) + ICO(sic, 650, y + 13, 30)
              + T(694, y + sh / 2 + 6, slab, "tb", "start", ' style="font-size:15px"') + '</g>')
        if i < 2:
            g += PKT(p, 1.3, .5 + i * .3, r=5)
    groups.append(g)
    if modes:
        labs, desc = modes
        g = '<g class="pop">' + _card(40, 452, 120 * len(labs) + 10, 52, "card", 26)
        for i, m in enumerate(labs):
            if i == 0:
                g += '<rect x="45" y="457" width="120" height="42" rx="21" fill="var(--c)"/>'
            g += T(105 + i * 120, 484, m, "on-c" if i == 0 else "t", "middle", ' style="font-size:15px"')
        g += '</g>' + T(70 + 120 * len(labs), 484, desc, "ts", "start", ' style="font-size:14px"')
        groups.append(g)
    if ret:
        idx, rlab, rsub = ret
        y = ys[idx]
        p = "M632 %.1f C 560 %.1f 540 368 246 368" % (y + sh / 2 + 6, y + sh / 2 + 30)
        groups.append('<rect class="ring pop" x="626" y="%.1f" width="296" height="%d" rx="18"/>' % (y - 8, sh + 16)
                      + '<path class="back" marker-end="url(#ar-ok)" d="%s"/>' % p + PKT(p, 1.6, .3, "pkt okp")
                      + '<g class="pop" style="--d:.5s">' + _card(30, 330, 210, 92, "card-ok", 18) + T(48, 362, rlab, "tb")
                      + T(48, 396, rsub, "tok", "start", ' style="font-size:14px"') + '</g>')
    return pack(groups)


# ------------------------------------------------------------------ lanes：泳道
def lanes(names, boxes, steps, note=None):
    k = len(names)
    top, hgt = 30, (400 if note else 470)
    lh = hgt / k
    groups = [""] * len(steps)
    lane_g = ""
    for i, nm in enumerate(names):
        y = top + i * lh
        lane_g += ('<g class="pop" style="--d:%.2fs"><rect class="lane" x="30" y="%.1f" width="900" height="%.1f" rx="14"/>' % (i * .1, y + 3, lh - 6)
                   + '<rect x="30" y="%.1f" width="150" height="%.1f" rx="14" fill="var(--c-soft)"/>' % (y + 3, lh - 6)
                   + T(105, y + lh / 2 + 6, nm, "tb", "middle", ' style="font-size:16px"') + '</g>')
    groups[0] += lane_g
    ncol = max(b[1] for b in boxes) + 1
    cw = 730 / ncol
    bw = min(156, cw - 12)
    cen = []
    for i, (ln, col, lab) in enumerate(boxes):
        x = 195 + col * cw + (cw - bw) / 2
        y = top + ln * lh + lh / 2 - 26
        cen.append((x, y, ln))
        k = _step_of(i, steps)
        g = ""
        if i > 0:
            px, py, pl = cen[i - 1]
            if pl == ln:
                p = "M%.1f %.1f L%.1f %.1f" % (px + bw + 3, py + 26, x - 6, y + 26)
            else:
                p = "M%.1f %.1f C %.1f %.1f %.1f %.1f %.1f %.1f" % (px + bw / 2, py + (52 if ln > pl else 0), px + bw / 2, (py + y) / 2 + 26,
                                                                  x + bw / 2, (py + y) / 2 + 26, x + bw / 2, y + (0 if ln > pl else 52) + (-5 if ln > pl else 5))
            g += '<path class="flow" marker-end="url(#ar)" d="%s"/>' % p + PKT(p, 1.1, .2, r=5)
        g += ('<g class="pop" style="--d:%.2fs">' % (.15 * steps[k].index(i)) + _card(x, y, bw, 52, "card", 12)
              + T(x + bw / 2, y + 32, lab, "tb", "middle", ' style="font-size:14px"') + '</g>')
        groups[k] += g
    if note:
        groups.append(_banner(note[1], note[0], 462))
    return pack(groups)


# ------------------------------------------------------------------ quad：四象限
def quad(xlab, ylab, qnames, points, hi, note=None):
    x0, y0, w, h = 150, 40, 640, 380
    g = ('<g class="pop"><rect class="card" x="%d" y="%d" width="%d" height="%d" rx="18"/>' % (x0, y0, w, h)
         + '<path d="M%d %d V%d M%d %d H%d" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 6"/>' % (x0 + w / 2, y0 + 10, y0 + h - 10, x0 + 10, y0 + h / 2, x0 + w - 10)
         + '</g><path class="flow" marker-end="url(#ar)" d="M%d %d H%d"/>' % (x0, y0 + h + 22, x0 + w)
         + '<path class="flow" marker-end="url(#ar)" d="M%d %d V%d"/>' % (x0 - 22, y0 + h, y0)
         + T(x0 + w, y0 + h + 48, xlab, "tb", "end") + T(x0 - 34, y0 + 20, ylab, "tb", "end"))
    for i, qn in enumerate(qnames):  # 左上 右上 左下 右下
        qx = x0 + (w / 2 if i % 2 else 0) + w / 4
        qy = y0 + (h / 2 if i >= 2 else 0) + h / 2 - 16
        g += T(qx, qy, qn, "ts", "middle")
    groups = [g]
    pg = ""
    for i, (px, py, lab) in enumerate(points):
        cx, cy = x0 + px * w, y0 + (1 - py) * h
        pg += ('<g class="pop" style="--d:%.2fs"><circle cx="%.1f" cy="%.1f" r="11" fill="var(--c)"/>' % (i * .15, cx, cy)
               + T(cx + 18, cy + 5, lab, "tb", "start", ' style="font-size:15px"') + '</g>')
    groups.append(pg)
    qi, ql = hi
    hx = x0 + (w / 2 if qi % 2 else 0)
    hy = y0 + (h / 2 if qi >= 2 else 0)
    groups.append('<rect class="ring pop" x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="16"/>' % (hx + 6, hy + 6, w / 2 - 12, h / 2 - 12)
                  + '<g class="pop" style="--d:.3s"><rect x="%.1f" y="%.1f" width="150" height="30" rx="15" fill="var(--c)"/>' % (hx + w / 4 - 75, hy + 16)
                  + T(hx + w / 4, hy + 36, ql, "on-c", "middle", ' style="font-size:14px"') + '</g>')
    if note:
        groups.append(_banner(note[1], note[0], 470, 820 - 760, 840))
    return pack(groups)


# ------------------------------------------------------------------ check：清单
def check(items, steps, note=None, title=None):
    n = len(items)
    rh = min(52, (350 if note else 420) / n)
    top = 90 if title else 34
    groups = [""] * len(steps)
    if title:
        groups[0] += _title(title, 20)
    for i, (ic, lab) in enumerate(items):
        col, row = (i % 2, i // 2) if n > 5 else (0, i)
        x = 60 + col * 430
        w = 410 if n > 5 else 840
        y = top + row * (rh + 10)
        k = _step_of(i, steps)
        groups[k] += ('<g class="pop" style="--d:%.2fs">' % (.12 * steps[k].index(i)) + _card(x, y, w, rh, "card", 12)
                      + ICO(ic, x + 16, y + rh / 2 - 13, 26) + T(x + 56, y + rh / 2 + 6, lab, "tb", "start", ' style="font-size:16px"')
                      + '<circle cx="%.1f" cy="%.1f" r="14" fill="var(--ok)"/>' % (x + w - 30, y + rh / 2)
                      + '<path class="draw" style="--len:30;--d:%.2fs" d="M%.1f %.1f l5 5 l9 -10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>'
                      % (.12 * steps[k].index(i) + .3, x + w - 37, y + rh / 2))
    if note:
        groups.append(_banner(note[1], note[0]))
    return pack(groups)


# ------------------------------------------------------------------ funnel：漏斗
def funnel(stages, steps, note=None):
    n = len(stages)
    sh = min(66, (380 if note else 450) / n - 10)
    groups = [""] * len(steps)
    for i, (ic, lab, sub) in enumerate(stages):
        w = 860 - i * (500 / max(1, n - 1))
        x = 480 - w / 2
        y = 30 + i * (sh + 10)
        k = _step_of(i, steps)
        groups[k] += ('<g class="pop" style="--d:%.2fs"><rect class="card-c" x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%.1f" style="fill-opacity:%.2f"/>'
                      % (.12 * steps[k].index(i), x, y, w, sh, sh / 2, .55 + .45 * i / max(1, n - 1))
                      + ICO(ic, x + 26, y + sh / 2 - 15, 30) + T(x + 70, y + sh / 2 + 6, lab, "tb", "start", ' style="font-size:16px"')
                      + T(x + w - 26, y + sh / 2 + 6, sub, "ts", "end", ' style="font-size:13px"') + '</g>')
        if i > 0:
            groups[k] = groups[k] + PKT("M480 %.1f L480 %.1f" % (y - 10 - sh, y + sh / 2), 1.2, .1, r=5)
    if note:
        groups.append(_banner(note[1], note[0]))
    return pack(groups)


# ================================================================== Foundry 专属画面（沿用原版）
def scene_rpd():
    s0 = ('<rect class="bound pop" x="40" y="26" width="880" height="374" rx="26"/>' + ICO("foundry", 62, 44, 30)
          + T(102, 67, "Foundry 资源 · 管理与安全边界|Foundry resource · management &amp; security boundary".replace("&amp;", "&"), "tc t")
          + '<g class="pop" style="--d:.15s">' + _card(90, 180, 330, 198) + ICO("folder", 112, 198, 30) + T(152, 219, "项目 A|Project A", "tb")
          + T(152, 243, "组织工作与访问控制|Work & access control", "ts") + '</g>'
          + '<g class="pop" style="--d:.3s">' + _card(540, 180, 330, 198) + ICO("folder", 562, 198, 30) + T(602, 219, "项目 B|Project B", "tb")
          + T(602, 243, "组织工作与访问控制|Work & access control", "ts") + '</g>')
    s1 = ('<g class="pop"><rect class="card-c" x="350" y="92" width="260" height="58" rx="29"/>' + ICO("aoai", 368, 103, 36)
          + T(414, 127, "模型部署|Deployment", "tb") + T(512, 127, "· 在资源上|· on resource", "ts") + '</g>'
          + '<path class="flow" marker-end="url(#ar)" d="M410 150 C 380 170 290 160 255 176"/>'
          + '<path class="flow" marker-end="url(#ar)" d="M550 150 C 580 170 670 160 705 176"/>'
          + PKT("M410 150 C 380 170 290 160 255 176", 1.4, .2) + PKT("M550 150 C 580 170 670 160 705 176", 1.4, .2)
          + T(480, 176, "同一资源下的项目共享|Shared by projects", "ts", "middle"))
    s2 = ('<g class="pop"><circle class="card-c" cx="172" cy="318" r="34"/>' + ICO("agentsvc", 155, 300, 34) + '</g>'
          + T(172, 370, "智能体|Agent", "ts", "middle") + '<g class="pop" style="--d:.2s">' + ICO("file", 322, 292, 50, "var(--mute)") + '</g>'
          + T(347, 370, "项目文件|Project files", "ts", "middle") + '<path class="wline" d="M210 318 L318 318"/>'
          + '<g class="pop" style="--d:.35s"><circle cx="264" cy="318" r="15" class="card-w"/>'
          + '<path d="M257 311l14 14M271 311l-14 14" stroke="var(--warn)" stroke-width="2.6" stroke-linecap="round"/></g>'
          + T(264, 292, "角色不隔离文件|Role ≠ file isolation", "ts tw", "middle")
          + '<g class="pop" style="--d:.6s">' + _card(572, 286, 266, 62, "card-ok", 14) + ICO("lock", 586, 302, 30, "var(--ok)")
          + T(626, 312, "需要隔离文件？|Need file isolation?", "tok", "start", ' style="font-size:15px"')
          + T(626, 334, "→ 使用独立项目|→ Use a separate project", "ts") + '</g>')
    s3 = ""
    for i, (x, lab, ic) in enumerate([(60, "项目端点|Project endpoint", "link"), (355, "OpenAI 兼容端点|OpenAI-compatible", "aoai"),
                                      (650, "Anthropic 端点|Anthropic endpoint", "link")]):
        s3 += '<path class="conn draw" style="--len:40;--d:%ss" d="M%d 400 L%d 428"/>' % (i * .15, x + 125, x + 125)
        s3 += ('<g class="pop" style="--d:%ss">' % (i * .15 + .1) + _card(x, 430, 250, 56, "card", 28) + ICO(ic, x + 18, 444, 28)
               + T(x + 56, 465, lab, "tb", "start", ' style="font-size:16px"') + '</g>')
    s3 += T(480, 520, "排错先定位层级：资源 · 项目 · 智能体|Troubleshoot by layer: resource · project · agent", "ts", "middle")
    return pack([s0, s1, s2, s3])


def scene_deploy_choice():
    s0 = _title("数据必须留在哪里？|Where must data stay?", 22)
    for i, (x, ic, lab, m) in enumerate([(45, "globe", "任意区域|Any region", "Global"), (345, "zone", "数据区内|Within a data zone", "Data Zone"),
                                         (645, "pin", "地理区域内|Within a geography", "Standard / Regional")]):
        s0 += '<path class="conn draw" style="--len:120;--d:%ss" d="M480 72 L%d 118"/>' % (i * .1, x + 135)
        s0 += ('<g class="pop" style="--d:%ss">' % (.2 + i * .15) + _card(x, 120, 270, 132, "card", 18) + ICO(ic, x + 115, 134, 40)
               + T(x + 135, 202, lab, "tb", "middle") + T(x + 135, 230, m, "ts mono", "middle") + '</g>')
    s0 += ('<path class="pop" style="--d:.7s;fill:var(--c);fill-opacity:.28" d="M330 262 L910 268 L910 272 L330 278 Z"/>'
           + T(330, 296, "范围由宽到窄 →|Scope narrows →", "ts"))
    s1 = T(915, 332, "流量形态 → 计费与配额池|Traffic shape → billing & quota pool", "tb", "end", ' style="font-size:16px"')
    s1 += ('<g class="pop" style="--d:.1s">' + _card(45, 344, 270, 110, "card", 18)
           + '<path class="draw" style="--len:260;--d:.4s" fill="none" stroke="var(--c)" stroke-width="2.6" stroke-linejoin="round" d="M62 430 L76 404 L88 420 L100 372 L113 414 L125 388 L139 424 L152 376 L162 410"/>'
           + T(178, 382, "按令牌计费|Pay-per-token", "tb", "start", ' style="font-size:16px"') + T(178, 405, "波动流量|Variable traffic", "ts")
           + T(178, 430, "Standard", "ts mono") + '</g>')
    s1 += ('<g class="pop" style="--d:.25s">' + _card(345, 344, 270, 110, "card", 18)
           + '<rect x="362" y="376" width="98" height="38" rx="6" fill="var(--c-soft)" stroke="var(--c)" stroke-dasharray="4 3"/>'
           + '<path class="draw" style="--len:100;--d:.5s" d="M362 396 H460" stroke="var(--c)" stroke-width="2.6" fill="none"/>'
           + T(478, 382, "预留吞吐|Provisioned", "tb", "start", ' style="font-size:16px"') + T(478, 405, "稳定流量|Steady traffic", "ts")
           + T(478, 430, "Provisioned", "ts mono") + '</g>')
    s1 += ('<g class="pop" style="--d:.4s">' + _card(645, 344, 270, 110, "card", 18)
           + '<rect x="662" y="406" width="28" height="22" rx="4" fill="var(--c)" opacity=".75"/><rect x="694" y="406" width="28" height="22" rx="4" fill="var(--c)" opacity=".5"/>'
           + '<rect x="678" y="380" width="28" height="22" rx="4" fill="var(--c)" opacity=".35"/>' + ICO("clock", 728, 372, 26)
           + T(778, 382, "批处理|Batch", "tb", "start", ' style="font-size:16px"') + T(778, 405, "可异步|Asynchronous", "ts")
           + T(778, 430, "Batch", "ts mono") + '</g>')
    s2 = ('<rect class="ring pop" x="37" y="112" width="286" height="148" rx="22"/>'
          '<rect class="ring pop" style="--d:.2s" x="37" y="336" width="286" height="126" rx="22"/>'
          '<g class="pop" style="--d:.4s"><circle cx="318" cy="116" r="20" fill="var(--c)"/>' + ICO("star", 306, 104, 24, "#fff") + '</g>'
          '<g class="pop" style="--d:.55s"><rect x="45" y="282" width="270" height="34" rx="17" fill="var(--c)"/>'
          + T(180, 304, "默认起点 · Global Standard|Default start · Global Standard", "on-c", "middle", ' style="font-size:15px"') + '</g>')
    s3 = _banner("配额超限时：换区域不会增加 Global Standard 配额；换数据区会改变数据处理范围。|Quota hit? Changing region adds no Global Standard quota; changing data zone changes where data is processed.", "warn", 470, 45, 870)
    return pack([s0, s1, s2, s3])


def scene_router():
    return hub(("chat", "请求|Request", 'model: "auto"'), ("route", "模型路由|Model router", "逐个请求选模型|Picks per request"),
               [("cube", "模型 A|Model A"), ("cube", "模型 B|Model B"), ("cube", "模型 C|Model C"), ("cube", "模型 D|Model D")],
               ret=(1, "响应|Response", "model: 模型 B|model: Model B"),
               modes=(["平衡|Balanced", "质量|Quality", "成本|Cost"], "默认平衡：接近最佳质量里选最省的|Default: cheapest among near-best"))


BESPOKE = {"rpd": scene_rpd, "deploy": scene_deploy_choice, "router": scene_router}
TEMPLATES = dict(flow=flow, seq=seq, tree=tree, compare=compare, loop=loop, layers=layers, hub=hub,
                 lanes=lanes, quad=quad, check=check, funnel=funnel)


def render(spec):
    if isinstance(spec, str):
        return BESPOKE[spec]()
    name, kw = spec
    return TEMPLATES[name](**kw)
