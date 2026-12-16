# -*- coding: utf-8 -*-
"""AI 大楼人物 v4（替换包）。

改进（按已确认方案）：
- 头身比约 1:1.6，头更大；统一 1.6 描边 + 浅投影；眼睛带高光、眉毛、腮红
- 发型 14 种：short side spiky buzz curly afro bun pony long bob twin hijab cap beanie
- 上衣 4 种：tee hoodie blazer coat；胸前统一的 Logo 位 <g class="logo-slot" data-logo="slug">
- 姿势 6 种：stand walk sit type point cheer；挥手 wave=True（悬停房间时）或 "always"
- 道具 9 种：laptop tablet pointer coffee clipboard headset magnifier wrench book
坐标：脚底 (0,0)，头心 (0,-63)，总高约 80。

与旧版兼容：person(x, y, skin, hair, hc, shirt, pants, pose, s, flip, glasses, prop, cap, wave, blink, extra_cls)
旧发型名、旧参数仍可用；未知参数忽略。新增参数：logo, top, inner, mood, shoes。
"""
from logos import logo_mark

SKIN = ["#f8d5b8", "#eebb93", "#d39a6c", "#a86d45", "#f3c9a2", "#6b432c"]
INK = "#2b2a33"
SW = 1.6
ST = 'stroke="%s" stroke-width="%s" stroke-linejoin="round"' % (INK, SW)

# ---------------- 发型（以头心为原点，头半径 15） ----------------
# 返回 (后层, 前层)
def _hair(kind, hc, cap):
    b = f = ""
    if kind in ("short",):
        f = '<path d="M-15 1 Q-17 -19 0 -18.5 Q17 -19 15 1 Q13.5 -8 6 -9.5 Q-2 -5 -13 -6Z" fill="%s" %s/>' % (hc, ST)
    elif kind in ("side", "side_part"):
        f = ('<path d="M-15 3 Q-18 -19 -1 -18.5 Q17 -19 15.2 3 Q14 -6 10 -9 Q2 -4 -9 -9 Q-13 -5 -15 3Z" fill="%s" %s/>'
             '<path d="M-6 -15 Q2 -12 9 -14" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>' % (hc, ST))
    elif kind == "spiky":
        f = ('<path d="M-15 1 L-16 -11 L-10 -10 L-9 -20 L-3 -14 L1 -22 L5 -14 L11 -19 L11 -10 L16 -11 L15 1 '
             'Q12 -8 0 -8.5 Q-12 -8 -15 1Z" fill="%s" %s/>' % (hc, ST))
    elif kind == "buzz":
        f = '<path d="M-14.6 -2 Q-15 -16.5 0 -16.6 Q15 -16.5 14.6 -2 Q13 -10.5 0 -11.5 Q-13 -10.5 -14.6 -2Z" fill="%s" %s/>' % (hc, ST)
    elif kind == "curly":
        pts = [(-13, -5), (-12, -12), (-7, -17), (0, -19), (7, -17), (12, -12), (13, -5), (-15, 2), (15, 2)]
        f = "".join('<circle cx="%s" cy="%s" r="6" fill="%s" %s/>' % (x, y, hc, ST) for x, y in pts)
        f += '<path d="M-12 -6 Q0 -14 12 -6 Q0 -10 -12 -6Z" fill="%s"/>' % hc
    elif kind == "afro":
        b = '<circle cx="0" cy="-5" r="21" fill="%s" %s/>' % (hc, ST)
        f = '<path d="M-14 -3 Q-10 -13 0 -13 Q10 -13 14 -3 Q7 -8 0 -8 Q-7 -8 -14 -3Z" fill="%s"/>' % hc
    elif kind == "bun":
        f = ('<circle cx="0" cy="-20" r="7" fill="%s" %s/>'
             '<path d="M-15 2 Q-17 -18 0 -17.5 Q17 -18 15 2 Q12 -9 0 -9.5 Q-12 -9 -15 2Z" fill="%s" %s/>' % (hc, ST, hc, ST))
    elif kind in ("pony",):
        b = '<path d="M11 -12 Q27 -8 21 14 Q18 2 10 -3Z" fill="%s" %s/>' % (hc, ST)
        f = '<path d="M-15 1 Q-17 -18.5 0 -18 Q17 -18.5 15 1 Q11 -9 0 -9.5 Q-11 -9 -15 1Z" fill="%s" %s/>' % (hc, ST)
    elif kind == "long":
        b = '<path d="M-16.5 4 Q-19 -20 0 -19 Q19 -20 16.5 4 L18 26 Q10 28 4 22 L-4 22 Q-10 28 -18 26Z" fill="%s" %s/>' % (hc, ST)
        f = '<path d="M-15 3 Q-17 -18 0 -17.5 Q17 -18 15 3 Q12 -9 3 -10 Q-1 -6 -6 -9 Q-12 -8 -15 3Z" fill="%s" %s/>' % (hc, ST)
    elif kind == "bob":
        b = '<path d="M-17 8 Q-19 -20 0 -19 Q19 -20 17 8 Q12 11 9 7 L-9 7 Q-12 11 -17 8Z" fill="%s" %s/>' % (hc, ST)
        f = '<path d="M-15 0 Q-16 -18 0 -17.5 Q16 -18 15 0 Q14 -8 9 -9 L-9 -9 Q-14 -8 -15 0Z" fill="%s" %s/>' % (hc, ST)
    elif kind in ("twin", "twin_tails"):
        b = ('<path d="M-13 -4 Q-26 0 -22 18 Q-16 10 -12 4Z" fill="%s" %s/>'
             '<path d="M13 -4 Q26 0 22 18 Q16 10 12 4Z" fill="%s" %s/>' % (hc, ST, hc, ST))
        f = ('<path d="M-15 1 Q-17 -18.5 0 -18 Q17 -18.5 15 1 Q11 -8 0 -9 Q-11 -8 -15 1Z" fill="%s" %s/>'
             '<circle cx="-13" cy="-4" r="2.4" fill="#f472b6" %s/><circle cx="13" cy="-4" r="2.4" fill="#f472b6" %s/>' % (hc, ST, ST, ST))
    elif kind == "hijab":
        b = '<path d="M-19 0 Q-20 -22 0 -22 Q20 -22 19 0 L22 24 Q0 31 -22 24Z" fill="%s" %s/>' % (hc, ST)
        f = '<path d="M-15.5 3 Q-16 -18 0 -18 Q16 -18 15.5 3 Q14 -11 0 -12 Q-14 -11 -15.5 3Z" fill="%s" %s/>' % (hc, ST)
    elif kind == "cap":
        f = ('<path d="M-11 -11 Q-6 -6 8 -10" fill="none" stroke="%s" stroke-width="3"/>'
             '<path d="M-15.5 -6 Q-16 -21 0 -21 Q16 -21 15.5 -6Z" fill="%s" %s/>'
             '<path d="M2 -7 H22 Q23 -4 20 -3 H2Z" fill="%s" %s/><circle cx="0" cy="-15" r="2.8" fill="#ffd166" %s/>'
             % ("#3b2a20", cap, ST, cap, ST, ST))
    elif kind == "beanie":
        f = ('<path d="M-15.5 -5 Q-16 -22 0 -22 Q16 -22 15.5 -5Z" fill="%s" %s/>'
             '<rect x="-16.5" y="-8" width="33" height="6" rx="3" fill="%s" %s/><circle cx="0" cy="-24" r="3.6" fill="#fff" %s/>'
             % (cap, ST, cap, ST, ST))
    else:
        return _hair("short", hc, cap)
    return b, f


def _arm(side, shirt, sk, rot=0, cls="", held=""):
    x = 11.5 if side == "r" else -18.5
    px = x + 3.5
    inner = ('<g class="arm arm-%s %s"><rect x="%s" y="-45" width="7" height="21" rx="3.5" fill="%s" %s/>'
             '%s<circle cx="%s" cy="-24" r="3.7" fill="%s" %s/></g>' % (side, cls, x, shirt, ST, held, px, sk, ST))
    return '<g transform="rotate(%s %s -43)">%s</g>' % (rot, px, inner) if rot else inner


def _prop(prop, pose):
    if prop == "laptop" and pose in ("sit", "type"):
        return ('<g class="prop"><rect x="-15" y="-27" width="30" height="16" rx="2.5" fill="#d6dce6" %s/>'
                '<circle cx="0" cy="-19" r="2.2" fill="#fff"/></g>' % ST)
    if prop == "laptop":
        return '<g class="prop"><rect x="16" y="-33" width="12" height="17" rx="2" fill="#d6dce6" %s/></g>' % ST
    if prop == "tablet":
        return ('<g class="prop"><rect x="15" y="-36" width="13" height="18" rx="2.5" fill="#1e2433" %s/>'
                '<rect x="17" y="-34" width="9" height="12" rx="1.3" fill="#7cc4ff"/></g>' % ST)
    if prop == "clipboard":
        return ('<g class="prop"><rect x="-29" y="-36" width="13" height="17" rx="2" fill="#d9a066" %s/>'
                '<rect x="-27" y="-33" width="9" height="12" fill="#fff"/><path d="M-26 -30h7M-26 -27h7M-26 -24h5" stroke="#9aa3b2" stroke-width="1"/></g>' % ST)
    if prop == "pointer":
        return '<path class="prop" d="M17 -26 L34 -50" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><circle cx="34" cy="-50" r="2" fill="#ef4444"/>'
    if prop == "coffee":
        return ('<g class="prop"><rect x="13" y="-30" width="9" height="10" rx="1.6" fill="#fff" %s/>'
                '<path class="steam" d="M16 -33 q2.5 -3 0 -6 M19.5 -33 q2.5 -3 0 -6" stroke="#b7b7b7" stroke-width="1.2" fill="none"/></g>' % ST)
    if prop == "magnifier":
        return ('<g class="prop"><path d="M17 -24 L23 -31" stroke="%s" stroke-width="3" stroke-linecap="round"/>'
                '<circle cx="26" cy="-35" r="6" fill="#dbeafe" fill-opacity=".7" %s/></g>' % (INK, ST))
    if prop == "wrench":
        return ('<g class="prop"><path d="M16 -24 L27 -36" stroke="#94a3b8" stroke-width="3.4" stroke-linecap="round"/>'
                '<path d="M25 -41 a5 5 0 1 0 6 6 l-3 -1 -2 -2z" fill="#94a3b8" %s/></g>' % ST)
    if prop == "book":
        return '<g class="prop"><rect x="-29" y="-34" width="12" height="15" rx="1.5" fill="#ef4444" %s/><path d="M-26 -34 V-19" stroke="#fff" stroke-width="1.2"/></g>' % ST
    return ""


def _top(top, shirt, inner):
    torso = '<path d="M-13.5 -20 Q-15.5 -44 -8 -46.5 H8 Q15.5 -44 13.5 -20Z" fill="%s" %s/>' % (shirt, ST)
    deco = ""
    if top == "hoodie":
        deco = ('<path d="M-9 -46.5 Q0 -40 9 -46.5" fill="none" %s/>'
                '<path d="M-3 -41 v6 M3 -41 v6" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>'
                '<rect x="-8" y="-27" width="16" height="6" rx="2" fill="none" stroke="%s" stroke-opacity=".35" stroke-width="1.2"/>' % (ST, INK))
    elif top in ("blazer", "coat"):
        fill = "#ffffff" if top == "coat" else shirt
        torso = '<path d="M-13.5 -20 Q-15.5 -44 -8 -46.5 H8 Q15.5 -44 13.5 -20Z" fill="%s" %s/>' % (fill, ST)
        deco = ('<path d="M-8 -46 L-8 -20 H8 L8 -46Z" fill="%s"/>'
                '<path d="M-8 -46.5 L-9.5 -30 M8 -46.5 L9.5 -30" fill="none" %s/>' % (inner, ST))
    else:  # tee
        deco = '<path d="M-5 -46.4 Q0 -42.5 5 -46.4" fill="none" %s/>' % ST
    return torso + deco


def person(x, y, skin=0, hair="short", hc="#3b2a20", shirt="#2f80ed", pants="#334155", pose="stand",
           s=1.0, flip=False, glasses=False, prop=None, cap="#1f3a68", wave=False, blink=0.0, extra_cls="",
           logo=None, top="tee", inner="#ffffff", mood="smile", shoes=INK, **_ignored):
    logo = logo or _ignored.get("logo_slot") or _ignored.get("brand")
    sk = SKIN[skin % len(SKIN)]
    sx = -s if flip else s
    sitting = pose in ("sit", "type")
    o = ['<g class="ppl %s %s" transform="translate(%s %s) scale(%s %s)">' % (pose, extra_cls, x, y, sx, s)]
    if not sitting:
        o.append('<ellipse cx="0" cy="1" rx="15" ry="3.4" fill="rgba(40,30,10,.18)"/>')
    o.append('<g class="body">')
    hb, hf = _hair(hair, hc, cap)
    # 后层头发（长发、马尾等）在身体之后
    o.append('<g transform="translate(0 -63)">%s</g>' % hb)
    if not sitting:
        for side, lx in (("l", -9.5), ("r", 2.5)):
            o.append('<g class="leg leg-%s"><rect x="%s" y="-22" width="7" height="20" rx="3.4" fill="%s" %s/>'
                     '<ellipse cx="%s" cy="-1.8" rx="5.4" ry="3" fill="%s"/></g>' % (side, lx, pants, ST, lx + 3.5 + (-1 if side == "l" else 1), shoes))
    # 手臂姿势
    rl = rr = 0
    cl = cr = ""
    if pose == "point":
        rr = -105
    elif pose == "cheer":
        rl, rr = 155, -155
        cl = cr = "up"
    elif pose == "type":
        rl, rr = -28, 28
        cl = cr = "typing"
    o.append(_arm("l", shirt if top != "coat" else "#ffffff", sk, rl, cl))
    o.append(_top(top, shirt, inner))
    # 胸前 Logo 位
    o.append('<g class="logo-slot" data-logo="%s"><rect x="-7.5" y="-42.5" width="15" height="15" rx="4" fill="#fff" %s/>%s</g>'
             % (logo or "", 'stroke="%s" stroke-width="1.2"' % INK, logo_mark(logo, -5.5, -40.5, 11)))
    held = ""
    if pose == "point" and prop == "pointer":
        held = '<path d="M15.5 -26 L18.5 -2" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><circle cx="18.5" cy="-2" r="2" fill="#ef4444"/>'
    o.append(_arm("r", shirt if top != "coat" else "#ffffff", sk, rr, (cr + (" wave" if wave else "") + (" wave-always" if wave == "always" else "")).strip(), held))
    if not held:
        o.append(_prop(prop, pose))
    # 头
    o.append('<g class="head"><rect x="-4" y="-50" width="8" height="5" fill="%s"/>' % sk)
    o.append('<g transform="translate(0 -63)">')
    o.append('<circle cx="-15" cy="1" r="3.4" fill="%s" %s/><circle cx="15" cy="1" r="3.4" fill="%s" %s/>' % (sk, ST, sk, ST))
    o.append('<circle cx="0" cy="0" r="15" fill="%s" %s/>' % (sk, ST))
    o.append('<g class="eyes" style="animation-delay:%ss">'
             '<ellipse cx="-5.2" cy="0" rx="2" ry="2.5" fill="%s"/><ellipse cx="5.2" cy="0" rx="2" ry="2.5" fill="%s"/>'
             '<circle cx="-4.5" cy="-.9" r=".75" fill="#fff"/><circle cx="5.9" cy="-.9" r=".75" fill="#fff"/></g>' % (blink, INK, INK))
    o.append('<path d="M-8 -5 Q-5.5 -6.4 -3 -5.2 M3 -5.2 Q5.5 -6.4 8 -5" fill="none" stroke="%s" stroke-width="1.3" stroke-linecap="round"/>' % INK)
    o.append('<circle cx="-9" cy="5" r="2.4" fill="#ff8a8a" opacity=".45"/><circle cx="9" cy="5" r="2.4" fill="#ff8a8a" opacity=".45"/>')
    if mood == "open" or pose == "cheer":
        o.append('<path class="mouth" d="M-3.6 5.2 Q0 10.5 3.6 5.2Z" fill="#9b2c2c" stroke="%s" stroke-width="1.2" stroke-linejoin="round"/>' % INK)
    elif mood == "focus":
        o.append('<path class="mouth" d="M-2.5 6.5 H2.5" stroke="%s" stroke-width="1.4" stroke-linecap="round"/>' % INK)
    else:
        o.append('<path class="mouth" d="M-3.6 5.3 Q0 8.8 3.6 5.3" fill="none" stroke="%s" stroke-width="1.5" stroke-linecap="round"/>' % INK)
    if glasses:
        o.append('<g fill="rgba(255,255,255,.25)" stroke="%s" stroke-width="1.3"><circle cx="-5.4" cy="0" r="4.3"/><circle cx="5.4" cy="0" r="4.3"/>'
                 '<path d="M-1.1 0 H1.1"/></g>' % INK)
    o.append(hf)
    if prop == "headset":
        o.append('<path d="M-16 1 Q-17 -20 0 -20 Q17 -20 16 1" fill="none" stroke="%s" stroke-width="2.4"/>'
                 '<rect x="-19" y="-3" width="6" height="9" rx="2.5" fill="#334155" %s/><rect x="13" y="-3" width="6" height="9" rx="2.5" fill="#334155" %s/>'
                 '<path d="M-16 5 Q-14 12 -5 11" fill="none" stroke="%s" stroke-width="1.6"/><circle cx="-5" cy="11" r="1.8" fill="#334155"/>' % (INK, ST, ST, INK))
    o.append('</g></g></g></g>')
    return "".join(o)


def bubble(x, y, text_zh, text_en, w=96, cls="bub"):
    return ('<g transform="translate(%s %s)"><g class="%s"><rect x="0" y="-26" width="%d" height="26" rx="13" fill="#fff" stroke="%s" stroke-width="1.6"/>'
            '<path d="M14 -1 L10 8 L22 -1Z" fill="#fff" stroke="%s" stroke-width="1.6" stroke-linejoin="round"/>'
            '<rect x="11" y="-3" width="12" height="4" fill="#fff"/>'
            '<text class="zh" x="%s" y="-8.5" text-anchor="middle">%s</text><text class="en" x="%s" y="-8.5" text-anchor="middle">%s</text></g></g>'
            % (x, y, cls, w, INK, INK, w / 2, text_zh, w / 2, text_en))


PEOPLE_CSS = """
.ppl{filter:drop-shadow(0 1.5px 0 rgba(40,30,10,.12))}
.ppl .eyes{transform-box:fill-box;transform-origin:center;animation:pp-blink 4.8s infinite}
@keyframes pp-blink{0%,93%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.ppl .body{animation:pp-breathe 3.4s ease-in-out infinite}
@keyframes pp-breathe{50%{transform:translateY(-.9px)}}
.ppl .arm{transform-box:fill-box;transform-origin:50% 8%}
.ppl .head{transform-box:fill-box;transform-origin:50% 92%}
.room:hover .ppl .arm-r.wave,.room:focus-visible .ppl .arm-r.wave,.room.is-active .ppl .arm-r.wave,.ppl .arm-r.wave-always{animation:pp-wave .9s ease-in-out infinite}
@keyframes pp-wave{0%,100%{transform:rotate(-150deg)}50%{transform:rotate(-118deg)}}
.room:hover .ppl .head,.room.is-active .ppl .head{animation:pp-nod 1.3s ease-in-out infinite}
@keyframes pp-nod{50%{transform:rotate(-5deg)}}
.ppl .arm.typing{animation:pp-type .35s ease-in-out infinite alternate}
.ppl .arm-r.typing{animation-delay:-.17s}
@keyframes pp-type{to{transform:translateY(-2px)}}
.ppl.cheer .body{animation:pp-jump .8s ease-in-out infinite}
@keyframes pp-jump{50%{transform:translateY(-4px)}}
.ppl .arm.up{animation:pp-up .8s ease-in-out infinite}
@keyframes pp-up{50%{transform:rotate(8deg)}}
.ppl.point .prop{animation:pp-tap 1.6s ease-in-out infinite}
@keyframes pp-tap{50%{transform:translate(1px,-1px)}}
.ppl.walk .leg{transform-box:fill-box;transform-origin:50% 0}
.ppl.walk .leg-l{animation:pp-step .5s ease-in-out infinite alternate}
.ppl.walk .leg-r{animation:pp-step .5s ease-in-out infinite alternate-reverse}
.ppl.walk .arm-l{animation:pp-step .5s ease-in-out infinite alternate-reverse}
.ppl.walk .arm-r{animation:pp-step .5s ease-in-out infinite alternate}
@keyframes pp-step{from{transform:rotate(-18deg)}to{transform:rotate(18deg)}}
.ppl.walk .body{animation:pp-bounce .25s ease-in-out infinite alternate}
@keyframes pp-bounce{to{transform:translateY(-1.8px)}}
.steam{animation:pp-steam 2s ease-in-out infinite}
@keyframes pp-steam{50%{opacity:.2;transform:translateY(-2px)}}
.bub text{font-size:12px;font-weight:700;fill:#2b2a33}
.room .bub,.floor-room .bub{opacity:0;transform:translateY(4px);transition:opacity .25s,transform .25s;pointer-events:none}
.room:hover .bub,.room:focus-visible .bub,.room.is-active .bub,.floor-room:hover .bub,.floor-room:focus-visible .bub,.floor-room.is-active .bub{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.ppl *,.ppl{animation:none!important}}
"""
