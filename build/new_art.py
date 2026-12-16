# -*- coding:utf-8 -*-
"""Dedicated SVG room vignettes — RAG library, QA lab, and delivery board."""
from people import person, bubble

def art_rag():
    p=['<rect x="11" y="12" width="121" height="96" rx="9" fill="#1f6274" stroke="#17414f" stroke-width="3"/>']
    for row in range(3):
        for col in range(5):
            p.append(f'<rect x="{20+col*22}" y="{22+row*27}" width="14" height="22" rx="2" fill="{["#fbbf24","#7dd3fc","#6ee7b7","#fda4af","#a7b7ff"][(row+col)%5]}" stroke="#20394a" stroke-width="1"/>')
    p += ['<rect x="153" y="23" width="61" height="66" rx="6" fill="#f8fafc" stroke="#38566c" stroke-width="2"/>',
          '<circle cx="178" cy="49" r="15" fill="none" stroke="#0284c7" stroke-width="4"/><path d="M188 61l16 15" stroke="#0284c7" stroke-width="5" stroke-linecap="round"/>',
          '<path class="dash" d="M134 53H161" stroke="#22c55e" stroke-width="3" stroke-dasharray="5 4"/>',
          person(87,185,logo="qwen",hair="curly",shirt="#0e7490",prop="tablet",room="rag",s=1.12,glasses=True,wave=True),
          bubble(116,134,'检索有来源','Cited results',88)]
    return ''.join(p)

def art_eval():
    p=['<rect x="12" y="12" width="206" height="106" rx="9" fill="#f8f9ff" stroke="#a6b7d6" stroke-width="2"/>',
       '<rect x="21" y="24" width="182" height="19" rx="6" fill="#aabdec"/>',
       '<path d="M27 102l32 -25l29 14l32 -34l31 17l38 -19" fill="none" stroke="#2563eb" stroke-width="4"/>']
    for i,h in enumerate((31,42,25,57,46)):
        p.append(f'<rect x="{30+i*31}" y="{105-h}" width="18" height="{h}" rx="3" fill="{["#10b981","#f59e0b","#6b7ce8"][i%3]}" opacity=".8"/>')
    p += ['<rect x="174" y="77" width="29" height="33" rx="5" fill="#fef3c7" stroke="#ba7d19" stroke-width="2"/><path d="M179 96l6 5l11 -15" fill="none" stroke="#087f67" stroke-width="3"/>',
          person(104,186,logo="zhipu",hair="bob",skin=3,shirt="#be185d",prop="badge",room="eval",s=1.1,wave=True),
          bubble(86,142,'先测再上线','Test first',90)]
    return ''.join(p)

def art_fde():
    p=['<rect x="12" y="12" width="207" height="107" rx="9" fill="#284e65" stroke="#a1733c" stroke-width="5"/>',
       '<path class="dash" d="M35 88l42 -32l38 20l35 -41l45 18" fill="none" stroke="#6ee7b7" stroke-width="3" stroke-dasharray="6 4"/>']
    for x,y,t in [(32,86,'1'),(76,55,'2'),(115,74,'3'),(150,35,'4'),(194,52,'5')]:
        p.append(f'<circle cx="{x}" cy="{y}" r="13" fill="#fbbf24" stroke="#fff" stroke-width="2"/><text x="{x}" y="{y+5}" font-size="13" font-weight="bold" fill="#284e65" text-anchor="middle">{t}</text>')
    p += ['<rect x="15" y="131" width="68" height="42" rx="7" fill="#fff" stroke="#7b91a6" stroke-width="2"/>',
          '<path d="M22 143h44m-44 10h39m-39 10h33" stroke="#5b7c9b" stroke-width="3"/>',
          person(158,184,logo="ernie",hair="side",shirt="#4f46e5",prop="pointer",s=1.1,wave=True,room="fde"),
          bubble(91,141,'交付可复盘','Repeatable delivery',103)]
    return ''.join(p)
