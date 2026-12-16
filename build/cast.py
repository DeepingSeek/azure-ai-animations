# -*- coding: utf-8 -*-
"""首页人物名册：外观预设 + 房间分配。位置坐标仍由 rooms.py / build.py 决定。

在 rooms.py 里用法：
    from cast import char
    o += char("lin", 86, 148)                 # 用预设
    o += char("lin", 86, 148, pose="type")    # 临时覆盖任意参数

换胸前 Logo：只改下面 CAST 里的 logo 字段（slug 见 logos.VENDORS），或设为 None 留空自己替换。
"""
from people import person

CAST = {
    # ---- 开发区 ----
    "lin":    dict(name=("小林 · AI 工程师", "Lin · AI engineer"), room="foundry", logo="openai",
                   skin=1, hair="side", hc="#2b1d16", shirt="#6d28d9", top="hoodie", pose="type", prop="laptop", glasses=True, wave=True, blink=.4),
    "an":     dict(name=("安安 · 模型研究", "An · model research"), room="foundry", logo="anthropic",
                   skin=0, hair="bob", hc="#5b3a24", shirt="#c96442", top="tee", pose="point", prop="pointer", blink=1.7),
    "qiao":   dict(name=("小乔 · 知识工程", "Qiao · knowledge eng."), room="rag", logo="qwen",
                   skin=4, hair="long", hc="#1f1712", shirt="#0369a1", top="tee", pose="stand", prop="book", wave=True, blink=.9),
    "jie":    dict(name=("阿杰 · 智能体开发", "Jie · agent dev"), room="agents", logo="deepseek",
                   skin=2, hair="spiky", hc="#111827", shirt="#0f766e", top="hoodie", pose="stand", prop="tablet", glasses=True, wave=True, blink=1.1),
    "dou":    dict(name=("豆豆 · 语音与视觉", "Dou · speech & vision"), room="ai-services", logo="doubao",
                   skin=0, hair="twin", hc="#3b2412", shirt="#2563eb", top="tee", pose="stand", prop="headset", wave=True, blink=2.3),
    # ---- 平台区 ----
    "max":    dict(name=("老马 · 平台运维", "Max · platform ops"), room="capacity", logo="mistral",
                   skin=3, hair="beanie", cap="#ea580c", shirt="#c2410c", top="tee", pose="stand", prop="wrench", wave=True, blink=.6),
    "zhi":    dict(name=("智慧 · 评测与治理", "Zhi · eval & governance"), room="eval", logo="zhipu",
                   skin=1, hair="bun", hc="#2b1d16", shirt="#4338ca", top="coat", inner="#c7d2fe", pose="stand", prop="clipboard", glasses=True, wave=True, blink=1.4),
    # ---- 落地区 ----
    "wen":    dict(name=("文姐 · 交付经理", "Wen · delivery lead"), room="fde", logo="ernie",
                   skin=4, hair="pony", hc="#6b3e1f", shirt="#1e3a8a", top="blazer", inner="#dbeafe", pose="point", prop="pointer", wave=False, blink=.2),
    "kai":    dict(name=("凯凯 · 案例与学习", "Kai · cases & paths"), room="oss", logo="kimi",
                   skin=5, hair="afro", hc="#1f1712", shirt="#b45309", top="tee", pose="stand", prop="magnifier", wave=True, blink=2.0),
    "wang":   dict(name=("王姐 · 业务主管", "Wang · business lead"), room="m365", logo="meta",
                   skin=0, hair="long", hc="#d4a24c", shirt="#1d4ed8", top="blazer", inner="#ffffff", pose="type", prop="laptop", wave=True, blink=1.8),
    "x":      dict(name=("小 X · 开发者", "X · developer"), room="github", logo="xai",
                   skin=2, hair="cap", cap="#111827", shirt="#15803d", top="hoodie", pose="stand", prop="coffee", wave=True, blink=2.6),
    # ---- 走廊 ----
    "gemi":   dict(name=("双子 · 路人", "Gemi · visitor"), room="hall", logo="gemini",
                   skin=3, hair="hijab", hc="#7c3aed", shirt="#f59e0b", pose="walk", blink=.3),
    "yuan":   dict(name=("混元 · 路人", "Yuan · visitor"), room="hall", logo="hunyuan",
                   skin=1, hair="buzz", hc="#111", shirt="#0891b2", pose="walk", glasses=True, blink=1.2),
    "daniel": dict(name=("Daniel · 迎宾吉祥物", "Daniel · mascot"), room="hall", logo="openai",
                   skin=0, hair="spiky", hc="#1f2937", shirt="#2563eb", top="hoodie", pose="walk", glasses=True, s=.85, blink=.8),
}

# 每个房间默认出场的人物（顺序 = 画面里从左到右）
ROOM_CAST = {}
for k, v in CAST.items():
    ROOM_CAST.setdefault(v["room"], []).append(k)


def room_logo(room):
    """该房间第一位名册角色的胸前 Logo；没有名册角色时返回 None。"""
    keys = ROOM_CAST.get(room) or []
    return CAST[keys[0]]["logo"] if keys else None


def char(key, x, y, **override):
    p = {k: v for k, v in CAST[key].items() if k not in ("name", "room")}
    p.update(override)
    return person(x, y, **p)
