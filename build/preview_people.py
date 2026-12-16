# -*- coding: utf-8 -*-
"""生成 people-preview.html：人物名册 + 发型/姿势/上衣/道具一览，用于替换前目检。
运行：python build/preview_people.py   （输出到仓库根目录的 people-preview.html）"""
import os
from people import person, PEOPLE_CSS
from cast import CAST, char
from logos import VENDORS, has_logo

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def cell(svg_inner, label, w=110, h=120, fy=108):
    return ('<figure><svg viewBox="0 0 %d %d" width="%d" height="%d"><g transform="translate(%d %d)">%s</g></svg>'
            '<figcaption>%s</figcaption></figure>' % (w, h, w, h, w // 2, fy, svg_inner, label))


cards = "".join(cell(char(k, 0, 0, s=1.0, wave=("always" if v.get("wave") else False)),
                     "%s<br><small>%s · %s</small>" % (v["name"][0], v["room"], (v["logo"] or "（留空）") + ("" if not v["logo"] or has_logo(v["logo"]) else " ·占位")))
                for k, v in CAST.items())
hairs = ["short", "side", "spiky", "buzz", "curly", "afro", "bun", "pony", "long", "bob", "twin", "hijab", "cap", "beanie"]
hair_cells = "".join(cell(person(0, 0, skin=i, hair=h, hc=["#2b1d16", "#6b3e1f", "#d4a24c", "#111827", "#7c3aed"][i % 5],
                                 shirt="#64748b", logo=list(VENDORS)[i % len(VENDORS)], cap="#1e3a8a", blink=i * .3), h) for i, h in enumerate(hairs))
poses = ["stand", "walk", "sit", "type", "point", "cheer"]
pose_cells = "".join(cell(person(0, 0, skin=1, hair="side", shirt="#0f766e", pose=p, prop={"type": "laptop", "point": "pointer"}.get(p),
                                 logo="openai", wave=("always" if p == "stand" else False)), p) for p in poses)
tops = ["tee", "hoodie", "blazer", "coat"]
top_cells = "".join(cell(person(0, 0, skin=2, hair="bob", shirt="#c2410c", top=t, inner="#fde68a", logo="deepseek"), t) for t in tops)
props = ["laptop", "tablet", "pointer", "coffee", "clipboard", "headset", "magnifier", "wrench", "book"]
prop_cells = "".join(cell(person(0, 0, skin=4, hair="short", shirt="#2563eb", prop=p, logo="qwen"), p) for p in props)
logo_rows = "".join("<tr><td><code>%s</code></td><td>%s</td><td>%s</td></tr>" % (k, v[0], "已配置外链（需联网）" if has_logo(k) else "未配置")
                    for k, v in VENDORS.items())

html = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI 大楼人物预览</title><style>
body{margin:0;padding:24px;font:15px/1.6 "Segoe UI","Microsoft YaHei",sans-serif;background:#f6f3ec;color:#1d2736}
h1{margin:0 0 4px}h2{margin:28px 0 10px;font-size:18px}p{color:#5b6577;margin:0}
.grid{display:flex;flex-wrap:wrap;gap:10px}
figure{margin:0;background:#fff;border:1px solid #e3dccd;border-radius:14px;padding:6px 6px 8px;text-align:center}
figcaption{font-size:13px;font-weight:600}small{color:#5b6577;font-weight:400}
table{border-collapse:collapse;background:#fff}td{border:1px solid #e3dccd;padding:4px 10px;font-size:14px}
.room-demo:hover{}
%s
html.lang-zh .en,html.lang-en .zh{display:none}
</style></head><body>
<h1>AI 大楼人物 v4 · 预览</h1><p>头身比约 1:1.6 · 14 种发型 · 4 种上衣 · 6 种姿势 · 9 种道具 · 胸前统一 Logo 位。悬停在房间里时才挥手的人物，这里统一改成常驻挥手方便查看。</p>
<h2>人物名册（cast.py）</h2><div class="grid">%s</div>
<h2>发型</h2><div class="grid">%s</div>
<h2>姿势</h2><div class="grid">%s</div>
<h2>上衣</h2><div class="grid">%s</div>
<h2>道具</h2><div class="grid">%s</div>
<h2>胸前 Logo 状态</h2><table>%s</table>
</body></html>""" % (PEOPLE_CSS, cards, hair_cells, pose_cells, top_cells, prop_cells, logo_rows)

out = os.path.join(ROOT, "people-preview.html")
open(out, "w", encoding="utf-8").write(html)
print(out, len(html.encode("utf-8")))
