# -*- coding: utf-8 -*-
"""8 个房间的场景（局部 228x190），每个房间：主题地砖 + 主题道具 + 1~2 个有职业特征的人物 + 悬停气泡。"""
from people import person, bubble
from brand import brand_svg
from new_art import art_rag,art_eval,art_fde

INK = "#2b2a33"
W = 'stroke="%s" stroke-width="1.8" stroke-linejoin="round"' % INK


def rack(x, y, h=78, c="#2d3748"):
    out = '<rect x="%s" y="%s" width="34" height="%s" rx="4" fill="%s" %s/>' % (x, y, h, c, W)
    for i in range(int((h - 8) // 14)):
        yy = y + 7 + i * 14
        out += '<rect x="%s" y="%s" width="26" height="9" rx="2" fill="#4a5568"/>' % (x + 4, yy)
        out += '<circle class="led" cx="%s" cy="%s" r="1.7" fill="%s" style="animation-delay:%ss"/>' % (
            x + 25, yy + 4.5, ["#4ade80", "#60a5fa", "#fbbf24"][i % 3], (i * .37) % 1.3)
    return out


def desk(x, y, w=74, mon=True, scr="#7cc4ff"):
    out = '<rect x="%s" y="%s" width="%s" height="12" rx="4" fill="#d9a066" %s/>' % (x, y, w, W)
    out += '<rect x="%s" y="%s" width="%s" height="20" fill="#c38b52" %s/>' % (x + 6, y + 12, w - 12, W)
    if mon:
        out += ('<rect x="%s" y="%s" width="30" height="20" rx="3" fill="%s" %s/><rect x="%s" y="%s" width="4" height="6" fill="%s"/>'
                % (x + w / 2 - 15, y - 26, scr, W, x + w / 2 - 2, y - 6, INK))
    return out


def plant(x, y, s=1):
    return ('<g transform="translate(%s %s) scale(%s)"><path d="M-7 0 L-5 -12 H5 L7 0Z" fill="#d97b4a" %s/>'
            '<ellipse cx="-5" cy="-18" rx="5" ry="8" fill="#5fae6e" transform="rotate(-25 -5 -18)" %s/>'
            '<ellipse cx="5" cy="-18" rx="5" ry="8" fill="#4f9d5f" transform="rotate(25 5 -18)" %s/>'
            '<ellipse cx="0" cy="-22" rx="4.5" ry="8" fill="#6cc07c" %s/></g>' % (x, y, s, W, W, W, W))


def tiles(color, kind="grid"):
    if kind == "check":
        return ('<pattern id="p-%s" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="%s"/>'
                '<rect width="12" height="12" fill="#fff" fill-opacity=".35"/><rect x="12" y="12" width="12" height="12" fill="#fff" fill-opacity=".35"/></pattern>'
                % (color.strip("#"), color))
    if kind == "wood":
        return ('<pattern id="p-%s" width="40" height="14" patternUnits="userSpaceOnUse"><rect width="40" height="14" fill="%s"/>'
                '<path d="M0 13.5 H40 M20 0 V14" stroke="#000" stroke-opacity=".07"/></pattern>' % (color.strip("#"), color))
    return ('<pattern id="p-%s" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="%s"/>'
            '<path d="M20 0 H0 V20" fill="none" stroke="#fff" stroke-opacity=".6"/></pattern>' % (color.strip("#"), color))


# ---------------- 各房间画面 ----------------
def art_foundry():
    o = rack(10, 20) + rack(48, 20)
    orb = brand_svg("foundry", 60, 'x="-30" y="-30"', "Microsoft Foundry")
    if not orb:  # 图标库不可用时回退到原来的手绘球体
        orb = ('<circle r="30" fill="#8b5cf6" %s/><circle r="30" fill="url(#gl)"/>'
               '<g stroke="#fff" stroke-width="1.6" opacity=".9"><path d="M-14 -8 L4 -16 L14 4 L-4 14 Z M-14 -8 L14 4 M4 -16 L-4 14"/></g>'
               '<g fill="#fff"><circle cx="-14" cy="-8" r="2.6"/><circle cx="4" cy="-16" r="2.6"/><circle cx="14" cy="4" r="2.6"/><circle cx="-4" cy="14" r="2.6"/></g>' % W)
    o += ('<g transform="translate(172 62)"><ellipse cx="0" cy="44" rx="34" ry="8" fill="#c4b5fd" opacity=".5"/>'
          '<rect x="-14" y="30" width="28" height="14" rx="4" fill="#6d28d9" %s/>'
          '<g class="float">%s<ellipse class="orbit" rx="42" ry="12" fill="none" stroke="#a78bfa" stroke-width="1.6" stroke-dasharray="4 5"/></g></g>' % (W, orb))
    o += person(86, 148, logo="openai", skin=1, hair="bun", hc="#2b1d16", shirt="#7c3aed", pose="sit", prop="laptop", blink=.4, wave=True)
    o += person(176, 184, logo="anthropic", skin=0, hair="bob", hc="#5b3a24", shirt="#c96442", pose="stand", prop="pointer", blink=1.7)
    o += desk(30, 140, 110, mon=False)
    o += bubble(98, 92, "部署完成！", "Deployed!", 84)
    o += plant(214, 186, .9)
    return o


def art_agents():
    o = ('<rect x="14" y="8" width="200" height="74" rx="6" fill="#fff" %s/><rect x="20" y="82" width="188" height="5" fill="#9ca3af"/>' % W)
    o += ('<rect x="26" y="22" width="44" height="14" rx="4" fill="#14b8a6" %s/><path d="M70 29 H92" stroke="%s" stroke-width="1.8" stroke-dasharray="4 3" class="dash"/>'
          '<path d="M104 18 L116 29 L104 40 L92 29Z" fill="#fbbf24" %s/><path d="M116 29 H138" stroke="%s" stroke-width="1.8" stroke-dasharray="4 3" class="dash"/>'
          '<rect x="138" y="22" width="44" height="14" rx="4" fill="#3b82f6" %s/>'
          '<path d="M104 40 V60 H70" stroke="%s" stroke-width="1.8" stroke-dasharray="4 3" fill="none" class="dash"/>'
          '<rect x="26" y="53" width="44" height="14" rx="4" fill="#22c55e" %s/>' % (W, INK, W, INK, W, INK, W))
    o += person(62, 180, logo="deepseek", skin=2, hair="short", hc="#3b2a20", shirt="#0d9488", glasses=True, pose="stand", blink=1.1, wave=True)
    o += ('<g class="bulb" transform="translate(88 104)"><circle r="7" fill="#fde047" %s/><rect x="-3" y="6" width="6" height="4" fill="#9ca3af"/>'
          '<path d="M-12 -6 l-4 -2 M12 -6 l4 -2 M0 -12 v-4" stroke="#f59e0b" stroke-width="1.8"/></g>' % W)
    o += ('<g class="hop" transform="translate(162 182)"><ellipse cx="0" cy="0" rx="16" ry="3" fill="rgba(40,30,10,.16)"/>'
          '<rect x="-12" y="-30" width="24" height="24" rx="8" fill="#fff" %s/><circle cx="0" cy="-18" r="5" fill="#14b8a6"/>'
          '<rect x="-15" y="-60" width="30" height="26" rx="9" fill="#fff" %s/><rect x="-10" y="-54" width="20" height="13" rx="5" fill="#1e293b"/>'
          '<g class="eyes"><circle cx="-4.5" cy="-47.5" r="2.3" fill="#5eead4"/><circle cx="4.5" cy="-47.5" r="2.3" fill="#5eead4"/></g>'
          '<path d="M0 -60 V-68" stroke="%s" stroke-width="1.8"/><circle cx="0" cy="-70" r="3" fill="#f43f5e" class="led"/>'
          '<rect x="-20" y="-27" width="6" height="14" rx="3" fill="#fff" %s/><rect x="14" y="-27" width="6" height="14" rx="3" fill="#fff" %s/></g>' % (W, W, INK, W, W))
    o += bubble(112, 112, "我来调用工具", "I'll call a tool", 96)
    return o


def art_m365():
    o = ""
    # 应用图标按 aliases.json 的别名取官方 SVG；库里没有该别名时保留彩色方块
    apps = [("teams", "#6264a7", "Microsoft Teams"), ("outlook", "#0078d4", "Outlook"), ("word", "#2b579a", "Word"),
            ("excel", "#217346", "Excel"), ("powerpoint", "#d24726", "PowerPoint"), ("sharepoint", "#038387", "SharePoint")]
    for i, (key, c, label) in enumerate(apps):
        x = 20 + i * 33
        logo = brand_svg(key, 24, 'x="%s" y="10"' % x, label)
        if logo:
            o += '<g class="tile" style="animation-delay:%ss">%s</g>' % (i * .2, logo)
            continue
        o += ('<g class="tile" style="animation-delay:%ss"><rect x="%s" y="10" width="24" height="24" rx="6" fill="%s" %s/>'
              '<rect x="%s" y="17" width="12" height="2.6" rx="1" fill="#fff" opacity=".9"/><rect x="%s" y="23" width="8" height="2.6" rx="1" fill="#fff" opacity=".7"/></g>'
              % (i * .2, x, c, W, x + 6, x + 6))
    o += person(56, 138, logo="meta", skin=0, hair="long", hc="#d4a24c", shirt="#f97316", pose="sit", blink=.2)
    o += desk(18, 130, 76, scr="#bfdbfe")
    o += person(160, 138, skin=3, hair="curly", hc="#1f1712", shirt="#2563eb", pose="sit", glasses=True, blink=1.8, wave=True)
    o += desk(122, 130, 76, scr="#bbf7d0")
    o += ('<g class="spark-c" transform="translate(112 74)"><path d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="#f472b6" %s/></g>' % W)
    o += bubble(118, 92, "帮我总结邮件", "Summarize my mail", 100)
    o += plant(214, 186, .9)
    return o


def art_github():
    o = '<rect x="10" y="10" width="150" height="84" rx="6" fill="#fff" %s/>' % W
    cols = [("#fde68a", 3), ("#bfdbfe", 2), ("#bbf7d0", 3)]
    for ci, (c, n) in enumerate(cols):
        x = 18 + ci * 47
        o += '<rect x="%s" y="16" width="40" height="7" rx="3" fill="%s"/>' % (x, ["#f59e0b", "#3b82f6", "#22c55e"][ci])
        for k in range(n):
            o += '<rect class="%s" x="%s" y="%s" width="40" height="17" rx="3" fill="%s" stroke="%s" stroke-width="1.2"/>' % (
                "card-move" if (ci, k) == (1, 0) else "", x, 28 + k * 21, c, INK)
    gh = brand_svg("github", 28, 'x="-14" y="-14"', "GitHub")
    o += ('<g transform="translate(176 52)"><circle r="20" fill="#fff" %s/>' % W
          + (gh if gh else '<text x="0" y="6" text-anchor="middle" style="font:700 16px Consolas,monospace;fill:#16a34a">(x)</text>')
          + '</g>')
    o += ('<rect x="96" y="150" width="124" height="16" rx="8" fill="#334155" %s/>' % W)
    o += '<g class="belt"><circle cx="106" cy="158" r="5" fill="#94a3b8"/><circle cx="210" cy="158" r="5" fill="#94a3b8"/></g>'
    o += '<g class="ship">%s</g>' % "".join('<rect x="%s" y="134" width="16" height="16" rx="2" fill="#d9a066" %s/>' % (x, W) for x in (110, 140, 170))
    o += person(60, 182, logo="xai", skin=4, hair="cap", cap="#1e3a8a", shirt="#16a34a", pose="stand", prop="tablet", blink=2.2, wave=True)
    o += bubble(80, 118, "PR 已合并", "PR merged", 80)
    return o


def art_academy():
    o = ('<rect x="14" y="10" width="150" height="70" rx="6" fill="#2f5d50" stroke="#8a5a2b" stroke-width="5"/>'
         '<path d="M36 42 a9 9 0 0 1 8 -14 a12 12 0 0 1 22 -2 a9 9 0 0 1 8 16z" fill="none" stroke="#fff" stroke-width="2"/>'
         '<path class="chalk" d="M86 38 l7 7 l14 -16" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>'
         '<path d="M118 32 H150 M118 44 H144 M118 56 H150 M30 62 H96" stroke="#e5e7eb" stroke-width="2" stroke-linecap="round"/>')
    o += person(196, 148, skin=1, hair="pony", hc="#6b3e1f", shirt="#b45309", pose="stand", prop="pointer", flip=True, blink=.9, wave=True)
    for i in range(3):
        o += ('<rect x="%s" y="118" width="40" height="14" rx="3" fill="#d9a066" %s/><rect x="%s" y="132" width="5" height="10" fill="%s"/>'
              '<rect x="%s" y="132" width="5" height="10" fill="%s"/>' % (20 + i * 50, W, 24 + i * 50, INK, 51 + i * 50, INK))
    o += ('<g transform="translate(26 172)"><rect width="26" height="7" rx="2" fill="#ef4444" %s/><rect x="2" y="-7" width="22" height="7" rx="2" fill="#3b82f6" %s/>'
          '<rect x="4" y="-14" width="18" height="7" rx="2" fill="#facc15" %s/></g>' % (W, W, W))
    o += ('<g class="float" transform="translate(184 62)"><circle r="12" fill="#facc15" %s/><path d="M0 -6 l2 4 4.4 .6 -3.2 3 .8 4.4 -4 -2.1 -4 2.1 .8 -4.4 -3.2 -3 4.4 -.6Z" fill="#fff"/></g>' % W)
    o += bubble(102, 104, "交付清单 ✓", "Delivery checklist ✓", 90)
    return o


def art_data():
    o = ""
    for i, x in enumerate((20, 62)):
        o += ('<g transform="translate(%s 30)"><path d="M0 8 V62 a18 7 0 0 0 36 0 V8" fill="#60a5fa" %s/>'
              '<ellipse cx="18" cy="8" rx="18" ry="7" fill="#93c5fd" %s/><path d="M0 26 a18 7 0 0 0 36 0 M0 44 a18 7 0 0 0 36 0" fill="none" %s/></g>'
              % (x, W, W, W))
    o += '<rect x="118" y="14" width="96" height="74" rx="6" fill="#fff" %s/>' % W
    for i, h in enumerate((22, 36, 28, 48)):
        o += '<rect class="barg" style="animation-delay:%ss" x="%s" y="%s" width="14" height="%s" rx="2" fill="%s"/>' % (
            i * .25, 128 + i * 21, 80 - h, h, ["#38bdf8", "#818cf8", "#34d399", "#f59e0b"][i])
    o += '<path d="M124 52 L146 42 L168 50 L192 28 L208 24" fill="none" stroke="#ef4444" stroke-width="2"/>'
    o += person(150, 186, skin=5, hair="short", hc="#1f1712", shirt="#0ea5e9", pose="stand", prop="tablet", glasses=True, blink=1.5, wave=True)
    o += ('<g class="flowdots">%s</g>' % "".join('<circle cx="%s" cy="112" r="3" fill="#60a5fa" style="animation-delay:%ss"/>' % (40 + k * 22, k * .2) for k in range(4)))
    o += bubble(40, 140, "数据入湖", "Data landed", 80)
    o += plant(18, 186, .9)
    return o


def art_security():
    o = ('<g class="float" transform="translate(40 70)"><path d="M0 -44 L34 -32 V2 C34 24 18 38 0 46 C-18 38 -34 24 -34 2 V-32Z" fill="#a78bfa" %s/>'
         '<path d="M-14 0 L-4 10 L16 -12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>' % W)
    o += ('<rect x="140" y="20" width="76" height="96" rx="8" fill="#94a3b8" %s/><rect x="148" y="28" width="60" height="80" rx="6" fill="#cbd5e1" %s/>'
          '<g transform="translate(178 68)"><g class="spin-s"><circle r="22" fill="#e2e8f0" %s/>%s<circle r="5" fill="#6d28d9"/></g></g>' % (
              W, W, W, "".join('<path d="M0 0 L%s %s" stroke="%s" stroke-width="2"/>' % (x, y, INK) for x, y in ((0, -20), (17, -10), (17, 10), (0, 20), (-17, 10), (-17, -10)))))
    o += ('<g class="keyhop" transform="translate(102 28)"><circle r="6" fill="none" stroke="#f59e0b" stroke-width="3"/><path d="M6 0 H20 M16 0 V5 M20 0 V5" stroke="#f59e0b" stroke-width="3"/></g>')
    o += person(104, 182, skin=2, hair="cap", cap="#111827", shirt="#7c3aed", pose="stand", prop="badge", blink=.6, wave=True)
    o += bubble(122, 120, "护栏已开启", "Guardrails on", 84)
    return o


def art_ai_services():
    o = ('<rect x="14" y="20" width="60" height="80" rx="6" fill="#fff" %s/>'
         '<rect x="24" y="34" width="40" height="5" rx="2" fill="#94a3b8"/><rect x="24" y="46" width="34" height="5" rx="2" fill="#94a3b8"/>'
         '<rect x="24" y="58" width="40" height="5" rx="2" fill="#94a3b8"/><rect x="24" y="70" width="26" height="5" rx="2" fill="#94a3b8"/>') % W
    speech = brand_svg("speech", 40, 'x="100" y="24"', "Azure AI Speech")
    if speech:
        o += '<g class="float">%s</g>' % speech
    else:
        o += ('<g class="float" transform="translate(120 40)"><rect x="-10" y="0" width="20" height="32" rx="10" fill="#38bdf8" %s/>'
              '<path d="M-18 14 a18 18 0 0 0 36 0 M0 32 V42" fill="none" stroke="%s" stroke-width="2"/></g>' % (W, INK))
    translator = brand_svg("translator", 38, 'x="162" y="26"', "Azure AI Translator")
    if translator:
        o += translator
    else:
        o += ('<g transform="translate(160 40)"><rect width="56" height="30" rx="8" fill="#fff" %s/><text x="28" y="20" text-anchor="middle" '
              'style="font:700 13px Consolas,monospace;fill:#a16207">文 → EN</text></g>' % W)
    o += brand_svg("vision", 38, 'x="162" y="76"', "Azure AI Vision")
    o += person(150, 186, logo="doubao", skin=3, hair="short", hc="#2a1d14", shirt="#ca8a04", pose="stand", prop="tablet", blink=1.2, wave=True)
    o += bubble(70, 120, "语音已接入", "Speech connected", 96)
    o += plant(214, 186, .9)
    return o


def art_ops():
    o = rack(16, 22, 70, "#334155")
    o += ('<g transform="translate(110 70)"><path d="M-44 0 A44 44 0 0 1 44 0" fill="#fff" stroke="%s" stroke-width="2"/>'
          '<path d="M-36 0 A36 36 0 0 1 -12 -34" stroke="#22c55e" stroke-width="8" fill="none"/>'
          '<path d="M-12 -34 A36 36 0 0 1 22 -28" stroke="#facc15" stroke-width="8" fill="none"/>'
          '<path d="M22 -28 A36 36 0 0 1 36 0" stroke="#ef4444" stroke-width="8" fill="none"/>'
          '<g class="needle"><path d="M0 0 L-4 -2 L0 -32 L4 -2Z" fill="%s"/></g><circle r="5" fill="%s"/></g>' % (INK, INK, INK))
    o += ('<g transform="translate(166 34)"><rect width="50" height="24" rx="5" fill="#fff" %s/><text x="25" y="17" text-anchor="middle" '
          'style="font:700 13px Consolas,monospace;fill:#dc2626">429</text></g>' % W)
    o += ('<g transform="translate(160 110)"><path d="M0 12 H54 M27 0 V24" stroke="#94a3b8" stroke-width="2"/>'
          '<rect x="16" y="2" width="22" height="20" rx="4" fill="#0ea5e9" %s/><circle cx="0" cy="12" r="4" fill="#94a3b8"/><circle cx="54" cy="12" r="4" fill="#94a3b8"/></g>' % W)
    o += person(80, 186, logo="mistral", skin=0, hair="spiky", hc="#7c2d12", shirt="#ea580c", pose="stand", prop="coffee", blink=2.6, wave=True)
    o += bubble(100, 122, "限流已生效", "Throttling on", 88)
    o += plant(214, 186, .9)
    return o


def art_oss():
    o = ('<rect x="12" y="18" width="110" height="78" rx="6" fill="#1e293b" %s/>'
         '<circle cx="22" cy="28" r="3" fill="#f87171"/><circle cx="32" cy="28" r="3" fill="#fbbf24"/><circle cx="42" cy="28" r="3" fill="#4ade80"/>'
         '<text x="20" y="56" style="font:700 15px Consolas,monospace;fill:#7dd3fc">&lt;/&gt;</text>'
         '<path d="M20 68 H96 M20 80 H74" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>') % W
    o += ('<g class="float" transform="translate(176 30)"><path d="M0 -12 l3 7 7.5 .8 -5.6 5 1.6 7.4 -6.5 -3.8 -6.5 3.8 1.6 -7.4 -5.6 -5 7.5 -.8Z" fill="#facc15" %s/></g>' % W)
    o += ('<rect x="146" y="64" width="70" height="30" rx="6" fill="#fff" %s/><rect x="154" y="72" width="30" height="5" rx="2" fill="#94a3b8"/>'
          '<rect x="154" y="82" width="46" height="5" rx="2" fill="#cbd5e1"/>' % W)
    o += person(120, 186, logo="kimi", skin=5, hair="bun", hc="#1f1712", shirt="#16a34a", pose="stand", prop="laptop", glasses=True, blink=1.8, wave=True)
    o += bubble(40, 118, "开源可复用", "Open and reusable", 100)
    o += plant(214, 186, .9)
    return o


ART = {"foundry": art_foundry, "agents": art_agents, "m365": art_m365, "github": art_github,
       "capacity": art_ops, "rag": art_rag, "eval": art_eval, "fde": art_fde,
       "ai-services": art_ai_services, "oss": art_oss}

ROOM_CSS = """
.led{animation:led 1.3s steps(2) infinite}
@keyframes led{50%{opacity:.25}}
.float{animation:float 3s ease-in-out infinite}
.float>*{}
@keyframes float{50%{translate:0 -4px}}
.orbit{transform-box:fill-box;transform-origin:center;animation:spinr 6s linear infinite}
@keyframes spinr{to{rotate:360deg}}
.dash{animation:dsh 1s linear infinite}
@keyframes dsh{to{stroke-dashoffset:-14}}
.bulb{opacity:.35;transition:opacity .3s}
.room:hover .bulb,.room.is-active .bulb{opacity:1}
.hop{animation:hop 1.6s ease-in-out infinite}
@keyframes hop{50%{translate:0 -4px}}
.tile{animation:tile 3s ease-in-out infinite}
@keyframes tile{0%,80%,100%{translate:0 0}90%{translate:0 -4px}}
.ship{animation:ship 3s linear infinite}
@keyframes ship{from{translate:-8px 0}to{translate:30px 0}}
.card-move{animation:cmove 4s ease-in-out infinite}
@keyframes cmove{0%,30%{translate:0 0}60%,100%{translate:47px 42px}}
.barg{transform-box:fill-box;transform-origin:bottom;animation:barg 2.4s ease-in-out infinite}
@keyframes barg{50%{scale:1 .7}}
.flowdots circle{animation:fd 1.2s ease-in-out infinite}
@keyframes fd{50%{opacity:.2}}
.spin-s,.needle{transform-box:view-box;transform-origin:0 0}
.spin-s{animation:spins 8s linear infinite}
@keyframes spins{to{rotate:360deg}}
.keyhop{animation:hop 2s ease-in-out infinite}
.needle{transform-box:view-box;transform-origin:0 0;animation:needle 3s ease-in-out infinite}
@keyframes needle{0%,100%{rotate:-50deg}60%{rotate:55deg}}
.chalk{stroke-dasharray:40;animation:chalk 3s ease-in-out infinite}
@keyframes chalk{0%{stroke-dashoffset:40}40%,100%{stroke-dashoffset:0}}
"""
