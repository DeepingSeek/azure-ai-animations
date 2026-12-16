# -*- coding: utf-8 -*-
"""官方品牌图标：构建时从本机 Azure 图标库读取 SVG（按 aliases.json 的短名），内联进页面。

- 库路径只由环境变量 AZURE_ICON_LIB 指定；未设置时不读取图标库，页面使用原创替代画面。
  公开仓库默认不包含 Microsoft 官方图标，避免把官方图标随页面发布到 GitHub。
- 不复制图标文件进本仓库；产物仍是自包含 HTML（无外部请求）。
- 别名不存在或库不可用时返回空串，调用方回退到原有画面。
- 同一页面多次内联同一图标时，给 SVG 内部的 id 加唯一前缀，避免渐变引用冲突。
"""
import os, re, json, html, sys

LIB = os.environ.get("AZURE_ICON_LIB", "")
_aliases_cache = None
_svg_cache = {}
_seq = [0]


def _aliases():
    global _aliases_cache
    if _aliases_cache is None:
        if not LIB:
            _aliases_cache = {}
            return _aliases_cache
        p = os.path.join(LIB, "aliases.json")
        try:
            with open(p, encoding="utf-8") as f:
                _aliases_cache = json.load(f)
        except OSError:
            print("warning: 找不到图标库 aliases.json（%s），品牌图标回退为原画面" % p, file=sys.stderr)
            _aliases_cache = {}
    return _aliases_cache


def brand_svg(key, size=24, extra="", label=""):
    """返回内联 <svg>。key 为 aliases.json 中的短名；找不到时返回 ""。
    extra 可放 x / y / style 等属性；viewBox 保持原样，等比缩放，不裁剪、不变形。"""
    entry = _aliases().get(key)
    if not entry:
        return ""
    if key not in _svg_cache:
        path = os.path.join(LIB, "icons", entry["path"])  # aliases.json 的 path 相对于库内 icons/
        with open(path, encoding="utf-8") as f:
            src = f.read()
        m = re.search(r'<svg[^>]*?viewBox="([^"]+)"[^>]*>(.*)</svg>', src, re.S)
        if not m:
            raise ValueError("无法解析 SVG：%s" % path)
        _svg_cache[key] = (m.group(1), m.group(2))
    vb, inner = _svg_cache[key]
    _seq[0] += 1
    pfx = "b%d-" % _seq[0]
    for i in set(re.findall(r'\bid="([^"]+)"', inner)):
        inner = (inner.replace('id="%s"' % i, 'id="%s%s"' % (pfx, i))
                 .replace("url(#%s)" % i, "url(#%s%s)" % (pfx, i))
                 .replace('href="#%s"' % i, 'href="#%s%s"' % (pfx, i)))
    return ('<svg class="brand" %s width="%s" height="%s" viewBox="%s" role="img" aria-label="%s">%s</svg>'
            % (extra, size, size, vb, html.escape(label or key, quote=True), inner))
