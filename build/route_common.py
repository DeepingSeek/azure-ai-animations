# -*- coding: utf-8 -*-
"""共享设计系统：颜色令牌、图标、SVG 文本辅助。产物为自包含 HTML（无外部请求、无本地存储）。"""
import os, re

LAST_CHECKED = "2026-12-15"
HERE = os.path.dirname(os.path.abspath(__file__))
BRAND_DIR = os.path.join(HERE, "brand_icons")   # 放官方图标 <key>.svg 即可替换下方的线条图标

TOKENS = """
:root{
  --bg:#f6f3ec;--surface:#ffffff;--surface-2:#fbf8f1;--ink:#1d2736;--mute:#5b6577;--line:#e3dccd;
  --ok:#0f8a5f;--ok-soft:#e3f5ec;--warn:#b45309;--warn-soft:#fdf1e2;
  --shadow:0 1px 2px rgba(60,45,20,.05),0 12px 32px rgba(60,45,20,.09);
  --c:#0b62c4;--c-soft:#e7f0fb;--c-faint:rgba(11,98,196,.05);--code-bg:#1e2433;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#15181d;--surface:#1f242c;--surface-2:#252b34;--ink:#e9edf3;--mute:#a3aebf;--line:#353e4b;
  --ok:#4cd6a0;--ok-soft:#173329;--warn:#f5b547;--warn-soft:#33281a;
  --shadow:0 1px 2px rgba(0,0,0,.3),0 12px 32px rgba(0,0,0,.35);
  --c:#78bdff;--c-soft:#1b2a3f;--c-faint:rgba(120,189,255,.06);--code-bg:#0f131a;
}}
*{box-sizing:border-box}
html{background:var(--bg)}
body{margin:0;color:var(--ink);background:var(--bg);font:16px/1.65 "Segoe UI","Microsoft YaHei","PingFang SC",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--c);text-decoration:none}
a:hover{text-decoration:underline}
:focus-visible{outline:2px solid var(--c);outline-offset:3px;border-radius:6px}
html.lang-zh .en,html.lang-en .zh{display:none!important}
.wrap{max-width:1180px;margin:0 auto;padding:0 20px}
.topbar{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--surface) 90%,transparent);backdrop-filter:saturate(1.4) blur(10px);border-bottom:1px solid var(--line)}
.topbar .wrap{display:flex;align-items:center;gap:16px;height:58px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;color:var(--ink);white-space:nowrap}
.brand:hover{text-decoration:none}
.logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#0b62c4,#0e8a7e);display:grid;place-items:center;color:#fff;font-size:13px}
.crumbs{color:var(--mute);font-size:14px;display:flex;gap:8px;align-items:center;min-width:0;overflow:hidden;white-space:nowrap}
.crumbs a{color:var(--mute)}
.spacer{flex:1}
.seg{display:inline-flex;background:var(--surface-2);border:1px solid var(--line);border-radius:999px;padding:3px;gap:2px}
.seg button{white-space:nowrap;font:inherit;font-size:13px;border:0;background:transparent;color:var(--ink);border-radius:999px;padding:4px 12px;cursor:pointer}
.seg button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.chip-tag{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;border-radius:999px;padding:2px 10px;border:1px solid var(--line);color:var(--mute);background:var(--surface)}
.chip-tag.opt{color:var(--warn);border-color:color-mix(in srgb,var(--warn) 40%,transparent);background:var(--warn-soft)}
footer.foot{border-top:1px solid var(--line);color:var(--mute);font-size:14px;padding:22px 0;margin-top:40px}
footer.foot .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
"""

# 24 栅格线条图标（currentColor）
ICONS = {
    "shield": '<path d="M12 3l7 3v5c0 4.6-3 8-7 10-4-2-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    "cube": '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    "folder": '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "bot": '<rect x="4.5" y="8" width="15" height="11" rx="3.5"/><path d="M12 4v4"/><circle cx="12" cy="3.5" r="1"/><circle cx="9.2" cy="13.5" r="1.1"/><circle cx="14.8" cy="13.5" r="1.1"/>',
    "file": '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    "key": '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    "pin": '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    "zone": '<rect x="3" y="5" width="18" height="14" rx="4" stroke-dasharray="3 2.5"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="12" cy="9" r="1.6"/>',
    "link": '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    "tag": '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/>',
    "route": '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><circle cx="5" cy="19" r="2"/><path d="M6.5 6.5l3.3 3.3M17.5 6.5l-3.3 3.3M17.5 17.5l-3.3-3.3M6.5 17.5l3.3-3.3"/>',
    "check": '<path d="M5 12.5l4.5 4.5L19 7"/>',
    "warn": '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.3v.2"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    "code": '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13"/>',
    "star": '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
    "lock": '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    "chat": '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    "people": '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.6 4.6 0 0 1 21 19"/>',
    "user": '<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    "play": '<path d="M8 5.5v13l10.5-6.5z"/>',
    "spark": '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
    "search": '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    "db": '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    "mic": '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
    "speaker": '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    "eye": '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    "translate": '<path d="M4 5h9M8.5 3v2M6 5c.5 3 2.5 6 6 7.5M11 5c-.5 3-3 6.5-7 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>',
    "gauge": '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.4"/>',
    "server": '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
    "git": '<circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M6 8.2v7.6M18 11.2c0 3-3 4-7 4.8"/>',
    "pr": '<circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M6 8.2v7.6M18 15.8V9a3 3 0 0 0-3-3h-4M12.5 3.5L10 6l2.5 2.5"/>',
    "flask": '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>',
    "list": '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>',
    "layers": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    "coin": '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    "bell": '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    "rocket": '<path d="M12 3c4 2 6 6 6 10l-3 3H9l-3-3c0-4 2-8 6-10z"/><circle cx="12" cy="10" r="2"/><path d="M9 16l-2 5 3-2M15 16l2 5-3-2"/>',
    "book": '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    "filter": '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    "cut": '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5L20 19M8.5 15.5L20 5"/>',
    "vector": '<circle cx="5" cy="18" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="19" cy="15" r="2"/><path d="M6.5 16.5l4.5-8.6M13.6 7.4l4.4 6"/>',
    "tool": '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5L15 12l-3-3z"/>',
    "grid": '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    "chart": '<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
    "brain": '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3V4z"/>',
    "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    "image": '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
    "terminal": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>',
    "map": '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
}

# 产品图标：若 build/brand_icons/<key>.svg 存在则用官方图标，否则用右侧线条图标
BRAND = {
    "foundry": "spark", "aoai": "brain", "aisearch": "search", "agentsvc": "bot", "speech": "mic",
    "docint": "file", "translator": "translate", "vision": "eye", "safety": "shield", "apim": "route",
    "monitor": "chart", "entra": "key", "m365": "grid", "copilot": "chat", "copilotstudio": "bot",
    "github": "git", "vscode": "code", "teams": "people", "outlook": "mail", "word": "file",
    "excel": "grid", "ppt": "image", "graph": "vector", "fabric": "layers",
}


def _symbol(sid, inner, vb="0 0 24 24", stroke=True):
    if stroke:
        inner = ('<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
                 'stroke-linejoin="round">%s</g>' % inner)
    return '<symbol id="i-%s" viewBox="%s">%s</symbol>' % (sid, vb, inner)


def _brand_file(key):
    p = os.path.join(BRAND_DIR, key + ".svg")
    if not os.path.exists(p):
        return None
    raw = open(p, encoding="utf-8").read()
    vb = re.search(r'viewBox="([^"]+)"', raw)
    inner = re.sub(r"(?s)^.*?<svg[^>]*>", "", raw, count=1)
    inner = re.sub(r"(?s)</svg>\s*$", "", inner)
    inner = re.sub(r"(?s)<title>.*?</title>|<script.*?</script>", "", inner)
    for i in set(re.findall(r'id="([^"]+)"', inner)):
        inner = inner.replace('id="%s"' % i, 'id="b-%s-%s"' % (key, i)).replace("#%s)" % i, "#b-%s-%s)" % (key, i))
    return (vb.group(1) if vb else "0 0 24 24"), inner


def icon_defs():
    out = [_symbol(n, p) for n, p in ICONS.items()]
    for k, fb in BRAND.items():
        f = _brand_file(k)
        out.append(_symbol(k, f[1], f[0], stroke=False) if f else _symbol(k, ICONS[fb]))
    return "".join(out)


def icon_svg(name, size=20):
    return ('<svg class="ic" width="%d" height="%d" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" '
            'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">%s</g></svg>'
            % (size, size, ICONS.get(name, ICONS[BRAND.get(name, "spark")])))


def bi(s):
    """'中文|English' -> (zh, en)"""
    if isinstance(s, tuple):
        return s
    if "|" in s:
        a, b = s.split("|", 1)
        return a.strip(), b.strip()
    return s, s


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def T(x, y, s, cls="t", anchor="start", extra=""):
    zh, en = bi(s)
    a = ' text-anchor="%s"' % anchor if anchor != "start" else ""
    if zh == en:
        return '<text class="%s" x="%s" y="%s"%s%s>%s</text>' % (cls, x, y, a, extra, esc(zh))
    return ('<text class="%s zh" x="%s" y="%s"%s%s>%s</text><text class="%s en" x="%s" y="%s"%s%s>%s</text>'
            % (cls, x, y, a, extra, esc(zh), cls, x, y, a, extra, esc(en)))


def ICO(name, x, y, size=28, color="var(--c)"):
    return '<use href="#i-%s" x="%s" y="%s" width="%s" height="%s" style="color:%s"/>' % (name, x, y, size, size, color)


def PKT(path, dur=1.6, delay=0.0, cls="pkt", r=7):
    return ('<circle class="%s" r="%s" style="--d:%ss"><animateMotion dur="%ss" begin="indefinite" '
            'repeatCount="indefinite" path="%s" data-d="%s"/></circle>' % (cls, r, delay, dur, path, delay))


def H(s, tag="span"):
    zh, en = bi(s)
    if zh == en:
        return esc(zh)
    return '<%s class="zh">%s</%s><%s class="en">%s</%s>' % (tag, esc(zh), tag, tag, esc(en), tag)
