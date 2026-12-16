# -*- coding: utf-8 -*-
"""胸前 Logo 注册表 + 在线引用工具。

使用固定版本的公开 SVG 地址，不把第三方图标下载或内联进项目；
字符头像离线时不会显示这些远程徽标。
"""
import html

# 固定版本避免 latest 更新后图标形状或文件名发生变化。
CDN = "https://unpkg.com/@lobehub/icons-static-svg@1.107.0/icons/%s.svg"
# 用户提供的 ernie.svg 已失效；同一图标库将文心一言收录为 wenxin.svg。
ASSET_NAMES = {"ernie": "wenxin"}

# slug: (显示名, 原预览缩写, 原预览底色)；渲染使用显示名与 SVG 外链。
VENDORS = {
    "openai":    ("OpenAI", "AI", "#111111"),
    "anthropic": ("Anthropic / Claude", "A", "#c96442"),
    "gemini":    ("Google Gemini", "G", "#3b6fe0"),
    "meta":      ("Meta Llama", "M", "#1466d8"),
    "mistral":   ("Mistral", "Mi", "#f0581c"),
    "deepseek":  ("DeepSeek", "DS", "#4d6bfe"),
    "qwen":      ("阿里 Qwen / 通义千问", "Q", "#615ced"),
    "ernie":     ("百度文心一言", "文", "#2c5bf6"),
    "doubao":    ("字节豆包", "豆", "#2f6bff"),
    "zhipu":     ("智谱 GLM / 清言", "智", "#3859ff"),
    "kimi":      ("Kimi 月之暗面", "K", "#1b1b1b"),
    "hunyuan":   ("腾讯混元", "混", "#0a63e8"),
    "xai":       ("xAI Grok", "x", "#111111"),
}

def logo_url(slug):
    """返回已注册厂商的公开 SVG 地址；未知或空 slug 不生成外链。"""
    if slug not in VENDORS:
        return None
    return CDN % ASSET_NAMES.get(slug, slug)


def has_logo(slug):
    """是否配置了 Logo 地址；不在构建时联网检查链接。"""
    return logo_url(slug) is not None


def logo_mark(slug, x, y, size):
    """在 (x,y) 左上角放一个 size×size 的 Logo；未配置时保留空位。"""
    url = logo_url(slug)
    if not url:
        return ('<rect class="logo-empty" x="%s" y="%s" width="%s" height="%s" rx="2" fill="none" '
                'stroke="#9aa3b2" stroke-width=".8" stroke-dasharray="2 1.5"/>' % (x, y, size, size))
    name = html.escape(VENDORS[slug][0], quote=True)
    return ('<image href="%s" x="%s" y="%s" width="%s" height="%s" '
            'preserveAspectRatio="xMidYMid meet" role="img" aria-label="%s"><title>%s</title></image>'
            % (html.escape(url, quote=True), x, y, size, size, name, name))
