# -*- coding: utf-8 -*-
"""首页服务图标：外链 Azure-Icon-Library 的固定版本，不复制 SVG 资源。"""
import html
from urllib.parse import quote

# 路径与 Azure-Icon-Library 对应版本的 aliases.json 一致。
ICON_REVISION = "8dd410fc8c8a834ae2a79198f053b3f4e1ec7ad1"
ICON_BASE = "https://raw.githubusercontent.com/DeepingSeek/Azure-Icon-Library/" + ICON_REVISION + "/icons/"
ICON_PATHS = {
    "agent": "azure/ai + machine learning/038470523-icon-service-Foundry-Agent-Service.svg",
    "model": "azure/ai + machine learning/038470614-icon-service-Foundry-Models.svg",
    "foundry": "azure/ai + machine learning/035746832-icon-service-AI-Foundry.svg",
    "search": "azure/general/10834-icon-service-Search.svg",
    "safety": "azure/ai + machine learning/03390-icon-service-Content-Safety.svg",
    "language": "azure/ai + machine learning/02876-icon-service-Language.svg",
    "translator": "azure/ai + machine learning/00800-icon-service-Translator-Text.svg",
    "speech": "azure/ai + machine learning/00797-icon-service-Speech-Services.svg",
    "vision": "azure/ai + machine learning/00792-icon-service-Computer-Vision.svg",
    "aoai": "azure/ai + machine learning/03438-icon-service-Azure-OpenAI.svg",
    "appinsights": "azure/devops/00012-icon-service-Application-Insights.svg",
    "apim": "azure/devops/10042-icon-service-API-Management-Services.svg",
    "monitor": "azure/management + governance/00001-icon-service-Monitor.svg",
    "teams": "office/teams_48x1.svg",
    "outlook": "office/outlook_48x1.svg",
    "word": "office/word_48x1.svg",
    "excel": "office/excel_48x1.svg",
    "powerpoint": "office/powerpoint_48x1.svg",
    "sharepoint": "office/sharepoint_48x1.svg",
    "github": "github/github-mark.svg",
}


def brand_url(key):
    """返回原始 SVG 的固定版本 URL；未知别名返回空字符串。"""
    path = ICON_PATHS.get(key)
    return ICON_BASE + quote(path, safe="/") if path else ""


def brand_svg(key, size=24, extra="", label=""):
    """返回带外链图片的 SVG；在 HTML 和 SVG 场景中均保持图标原始比例。"""
    url = brand_url(key)
    if not url:
        return ""
    label = html.escape(label or key, quote=True)
    return (
        '<svg class="brand" %s width="%s" height="%s" viewBox="0 0 %s %s" '
        'role="img" aria-label="%s"><image href="%s" width="%s" height="%s" '
        'preserveAspectRatio="xMidYMid meet"/></svg>'
        % (extra, size, size, size, size, label, html.escape(url, quote=True), size, size)
    )
