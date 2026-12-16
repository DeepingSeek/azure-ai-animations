# -*- coding: utf-8 -*-
"""Regenerate the complete standalone animations module: python build/build.py.
All HTML, CSS, JS and SVG are embedded. Does not require icons, a CDN or storage.
"""
import html, json, os, pathlib
from routes import ROUTES as SUB_ROUTES
from route_common import bi
from build_routes import build_all
from people import person, PEOPLE_CSS
from rooms import ART, ROOM_CSS, tiles, plant
from brand import brand_svg
from cast import char, room_logo

ROOT=pathlib.Path(__file__).resolve().parent.parent
ORDER=['foundry','rag','agents','ai-services','capacity','eval','fde','oss','m365','github']
COLORS={'foundry':'#6150c4','rag':'#067f99','agents':'#078b76','ai-services':'#ae7417',
        'capacity':'#c26428','eval':'#b33c83','fde':'#545bc0','oss':'#568823','m365':'#336cd1','github':'#247c57'}
STATUS={'foundry':('已上线','Live'),'rag':('新制作','New'),'agents':('新制作','New'),
'ai-services':('新制作','New'),'capacity':('新制作','New'),'eval':('新制作','New'),
'fde':('新制作','New'),'oss':('新制作','New'),'m365':('新制作','New'),'github':('内容预览','Content preview')}
ROOM_NAME={'foundry':('Foundry 与模型','Foundry & models'),'rag':('RAG 与知识','RAG & knowledge'),
'agents':('智能体工程','Agent engineering'),'ai-services':('专用 AI 服务','Specialized AI'),
'capacity':('容量网关&成本优化','Capacity, gateway & cost optimization'),'eval':('AI评测与治理','AI evaluation & governance'),
'fde':('FDE 企业落地','FDE delivery'),'oss':('案例与学习路径','Cases & learning paths'),
'm365':('M365 Copilot','M365 Copilot'),'github':('GitHub Copilot','GitHub Copilot')}
# 房间 -> 学习路线目录（routes.py 中的 id）。案例房间的路线目录是 cases/。
ROUTE_ID={mid:mid for mid in ORDER};ROUTE_ID['oss']='cases'
SUB={r['id']:r for r in SUB_ROUTES}

CORE_CSS=r'''*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:#20344a;background:#f8fbff;font:16px/1.55 "Segoe UI","Microsoft YaHei","PingFang SC",system-ui,sans-serif}
a{color:#2356b7}button{font:inherit}button:focus-visible,a:focus-visible{outline:3px solid #0b74d4;outline-offset:3px}button{cursor:pointer}.wrap{max-width:1210px;margin:auto;padding:0 24px}
.topbar{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.96);backdrop-filter:blur(12px);border-bottom:1px solid #d7e2f0}
.topbar .wrap{min-height:65px;display:flex;align-items:center;gap:22px}.brand{display:flex;align-items:center;gap:9px;color:#1c3260;text-decoration:none;font-weight:850;letter-spacing:-.02em}.brand .mark{display:inline-grid;place-items:center;width:33px;height:33px;border-radius:11px;color:white;background:#5364c8}
.links{display:flex;gap:18px;align-items:center;margin-left:auto;flex-wrap:wrap}.links a{font-size:14px;color:#546678;text-decoration:none}.links a:hover{text-decoration:underline}
.langbar{display:flex;gap:4px;border:1px solid #ceddec;background:#eff4fb;padding:3px;border-radius:22px}.langbar button{padding:5px 12px;border:0;background:none;border-radius:18px;font-size:13px;color:#52687b}.langbar button[aria-pressed=true]{background:#fff;color:#2356b7;box-shadow:0 1px 6px #abbfd6}
.lang-en .zh,.lang-zh .en{display:none!important}.kicker{font-size:13px;font-weight:800;letter-spacing:.1em;color:#596bc1;text-transform:uppercase}.muted{color:#66788e}.hero h1{line-height:1.18;letter-spacing:-.035em;font-size:clamp(31px,4.6vw,54px);margin:12px 0 15px}.hero p{max-width:770px;font-size:17px;color:#566a83}
.pill{display:inline-flex;align-items:center;gap:7px;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:750;color:#425c78;background:#eef3fc;border:1px solid #d8e3f1}
.box{background:white;border-radius:20px;border:1px solid #dbe5f1;box-shadow:0 14px 45px rgba(43,72,115,.07)}
.footer{margin-top:50px;padding:24px 0 42px;border-top:1px solid #dbe5f1;color:#687b8d;font-size:13px}.footer .wrap{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap}
@media(max-width:650px){.wrap{padding:0 15px}.links a{display:none}.topbar .wrap{gap:10px}.hero h1{font-size:29px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0s!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important}}
''' + PEOPLE_CSS + ROOM_CSS

HUB_CSS=r'''.homehero{padding:44px 0 20px;background:radial-gradient(ellipse at 80% 10%,#e5e9ff,transparent 55%)}
.homehero .hero p{margin:0}
.floor-wrap{margin-top:16px;padding:18px;border-radius:25px;background:#fff;border:1px solid #dbe5f1;box-shadow:0 15px 48px #d1dcf1a6;position:relative}
.floor-wrap svg{display:block;width:100%;height:auto;font-family:inherit}.building{fill:#faf2e1;stroke:#c9b99d;stroke-width:4}.hallway{fill:#eee1c2}
.floor-room{cursor:pointer;outline:none}.floor-room .floor-wall{fill:none;stroke:#fff;stroke-width:8}.floor-room .floor-edge{fill:none;stroke:#ccb998;stroke-width:2.5}.floor-room:hover .floor-edge,.floor-room:focus-visible .floor-edge{stroke:var(--rc);stroke-width:5}.floor-room .room-bg{stroke:#b6a8a1;stroke-width:1.3}
.floor-room .room-art{transition:transform .24s;transform-origin:center}.floor-room:hover .room-art,.floor-room:focus-visible .room-art{transform:translateY(-3px)}
.floor-room .plate{fill:var(--rc);stroke:#243142;stroke-width:1.3}.floor-room .plate-label{fill:#fff;font-size:15px;font-weight:800}.floor-room .plate-label.en{font-size:13px}
.floor-room .door{fill:#efe2c4}.walkway{stroke:#d9c8a4;stroke-width:2;stroke-dasharray:5 8;fill:none}.zone-label{font-size:14px;font-weight:800;letter-spacing:.15em;fill:#665c61}
.walkR{animation:walkR 18s ease-in-out infinite alternate}.walkL{animation:walkL 24s ease-in-out infinite alternate}.walkC{animation:walkC 20s ease-in-out infinite alternate}@keyframes walkR{to{translate:90px 0}}@keyframes walkL{to{translate:-90px 0}}@keyframes walkC{from{translate:-45px 0}to{translate:45px 0}}
.popover{position:absolute;z-index:9;width:min(340px,calc(100% - 20px));background:white;border:1px solid #b9cce6;border-radius:19px;padding:16px;box-shadow:0 12px 40px #50668655;display:none}.popover.open{display:block}.popover h3{margin:4px 0;font-size:19px}.popover p{margin:4px 0 12px;color:#556d83;font-size:13px}.popover .poplink{display:inline-block;background:#415bc5;color:#fff;padding:8px 15px;border-radius:20px;text-decoration:none;font-size:14px;font-weight:700}.popover ul{margin:9px 0;padding-left:23px;max-height:190px;overflow:auto;font-size:13px}
.section{padding:43px 0}.section h2{font-size:27px;letter-spacing:-.02em;margin:0 0 10px}.routes{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:13px;margin-top:21px}.r-card{padding:19px;text-decoration:none;color:inherit;position:relative;border-top:5px solid var(--rc);transition:transform .15s}.r-card:hover{transform:translateY(-4px);box-shadow:0 15px 36px #b4c3d940}.r-card h3{font-size:18px;margin:7px 0}.r-card p{font-size:13px;color:#637589;margin:0 0 12px}.r-card .go{font-size:14px;font-weight:800;color:var(--rc)}.r-card .svc-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.r-card .svc-row svg{width:24px;height:24px;display:block}
.how{display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:15px;margin-top:19px}.how article{padding:17px}.how .round{display:grid;place-items:center;color:#fff;background:#5364c8;border-radius:11px;width:34px;height:34px;font-weight:800}.how h3{margin:13px 0 7px;font-size:17px}.how p{font-size:14px;color:#65778c;margin:0}
.zone-legend{display:flex;gap:12px;flex-wrap:wrap;margin:10px 0 0;color:#51647b;font-size:13px}.zone-legend span:before{content:'';display:inline-block;width:11px;height:11px;border-radius:50%;background:var(--zone);margin-right:6px}.floorhint{font-size:14px;color:#66788e;margin:16px 0 0}
@media(max-width:800px){.floor-wrap{padding:6px}.popover{font-size:12px}.floorhint{font-size:12px}}
'''

def txt(pair):return f'<span class="zh">{pair[0]}</span><span class="en">{pair[1]}</span>'
def escape_pair(pair):return '<span class="zh">'+html.escape(pair[0])+'</span><span class="en">'+html.escape(pair[1])+'</span>'
def page(title,description,body,css='',script='',color='#5963c2'):
    return f'''<!doctype html><html lang="zh-CN" class="lang-zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{html.escape(description,quote=True)}"><title>{html.escape(title)}</title><style>:root{{--rc:{color}}}{CORE_CSS}{css}</style></head><body>{body}<script>{LANG_JS}\n{script}</script></body></html>'''
def header(inner=False):
    back='../index.html' if inner else 'index.html'
    navigation=(f'<a href="{back}#floor">{txt(("AI 大楼","AI building"))}</a><a href="{back}#routes">{txt(("学习路线","Learning routes"))}</a><a href="{back}#how">{txt(("怎么用","How to use"))}</a>')
    return f'''<header class="topbar"><div class="wrap"><a class="brand" href="{back}" data-base="{back}"><span class="mark">▶</span>{txt(('Azure 动画学习站','Azure Animations'))}</a><nav class="links">{navigation}</nav><div class="langbar" aria-label="Language"><button data-lang="zh" aria-pressed="true">中文</button><button data-lang="en" aria-pressed="false">EN</button></div></div></header>'''
def footer():return f'<footer class="footer"><div class="wrap"><span>{txt(("原创 SVG 动画 · 静态双语 · 不保存学习记录","Original SVG · static, bilingual · no saved progress"))}</span><span>{txt(("以文档中心及官方资料为准；价格、配额、区域和版本请实时核对。","Verify facts in docs and official sources; pricing, quotas, regions and versions change."))}</span></div></footer>'
LANG_JS=r'''(function(){var p=new URLSearchParams(location.search),lang=p.get('lang')==='en'?'en':'zh',root=document.documentElement;
function set(l,update){lang=l;root.classList.toggle('lang-en',l==='en');root.classList.toggle('lang-zh',l==='zh');root.lang=l==='en'?'en':'zh-CN';document.querySelectorAll('[data-lang]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.lang===l))});document.querySelectorAll('[data-base]').forEach(function(a){a.href=a.dataset.base+(l==='en'?'?lang=en':'')});if(update){var u=new URL(location.href);if(l==='en')u.searchParams.set('lang','en');else u.searchParams.delete('lang');history.replaceState(null,'',u)}document.dispatchEvent(new CustomEvent('languagechange',{detail:l}))}
document.querySelectorAll('[data-lang]').forEach(function(b){b.addEventListener('click',function(){set(b.dataset.lang,true)})});set(lang,false);window.CURRENT_LANG=function(){return lang}})();'''

def room_image(mid,x,y,slot):
    rx=228;ry=250;defcolor=COLORS[mid];art=ART[mid]().replace('data-room=""','data-room="%s"' % mid) if mid in ART else ''
    room=ROOM_NAME[mid]
    if slot=='top':dx,dy,dw,dh=83,245,62,11;platey=12;artdy=52
    elif slot=='bottom':dx,dy,dw,dh=83,-5,62,11;platey=206;artdy=7
    elif slot=='left':dx,dy,dw,dh=223,92,11,65;platey=13;artdy=45
    else:dx,dy,dw,dh=-6,92,11,65;platey=13;artdy=45
    # The logo is a replaceable chest-area <g class="logo-slot" data-room>.
    return f'''<g class="floor-room" data-room="{mid}" tabindex="0" role="link" aria-label="{html.escape(room[0],quote=True)}" style="--rc:{defcolor}"><g transform="translate({x} {y})"><rect class="room-bg" width="228" height="250" rx="13" fill="url(#p-{FLOOR_TILE[mid][0].strip('#')})"/><g class="room-art" transform="translate(0 {artdy})">{art}</g><rect class="floor-wall" x="0" y="0" width="228" height="250" rx="13"/><rect class="floor-edge" x="-5" y="-5" width="238" height="260" rx="17"/><rect class="door" x="{dx}" y="{dy}" width="{dw}" height="{dh}" rx="3"/><rect class="plate" x="14" y="{platey}" width="200" height="30" rx="12"/><text class="plate-label zh" x="114" y="{platey+21}" text-anchor="middle">{html.escape(room[0])}</text><text class="plate-label en" x="114" y="{platey+21}" text-anchor="middle">{html.escape(room[1])}</text></g></g>'''
# 每个房间的地板：底色 + 格纹（与旧版一致：grid / check / wood）
FLOOR_TILE={'foundry':('#e4dcf7','grid'),'rag':('#d0eef5','check'),'agents':('#d3eee7','grid'),
    'ai-services':('#f5ecc8','check'),'capacity':('#f8e0d0','grid'),'eval':('#f8dbe8','grid'),
    'fde':('#e0e3f8','wood'),'oss':('#e4f2cc','wood'),'m365':('#d6e4f5','grid'),'github':('#d8efd6','grid')}
TILE_DEFS=''.join(tiles(c,k) for c,k in FLOOR_TILE.values())
# 每个学习路线卡片展示的组件图标（短名见 Azure 图标库 aliases.json）
MODULE_SERVICES={'foundry':['foundry','model','agent','aoai'],'rag':['search'],
    'agents':['agent','foundry'],'ai-services':['speech','translator','vision','language','safety'],
    'capacity':['apim','monitor'],'eval':['appinsights','monitor'],
    'fde':['monitor','appinsights'],'oss':['foundry','search'],
    'm365':['teams','outlook','word','excel','powerpoint','sharepoint'],'github':['github']}

def svc_row(mid):
    """路线卡片底部的组件图标行（取自 Azure 图标库，按原比例缩放）。"""
    icons=''.join(brand_svg(k,24,'',k) for k in MODULE_SERVICES.get(mid,[]))
    return f'<span class="svc-row" aria-hidden="true">{icons}</span>' if icons else ''

def build_hub():
    rooms='';slots=[(22,22,'top'),(266,22,'top'),(510,22,'top'),(754,22,'top'),(22,298,'left'),(754,298,'right'),(22,574,'bottom'),(266,574,'bottom'),(510,574,'bottom'),(754,574,'bottom')]
    for mid,(x,y,side) in zip(ORDER,slots):rooms+=room_image(mid,x,y,side)
    # Hallway and walking characters are positioned behind the rooms.
    walkers=f'''<g transform="translate(298 502)" class="walkR">{person(0,0,logo='gemini',shirt='#4c71cb',hair='bun',pose='walk',s=.85,room='hall')}</g><g transform="translate(715 513)" class="walkL">{person(0,0,logo='hunyuan',shirt='#dc9141',hair='undercut',pose='walk',s=.8,room='hall')}</g>'''
    mascot=f'<g class="walkC" data-character="mascot">{char("daniel",500,521,shirt="#495fc0")}</g>'
    floor=f'''<svg viewBox="0 0 1000 850" role="img" aria-labelledby="floor-title"><defs><radialGradient id="gl"><stop stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>{TILE_DEFS}</defs><title id="floor-title">Azure AI 大楼：开发区、平台区、落地区，十大模块</title><rect class="building" x="6" y="6" width="988" height="838" rx="32"/><rect class="hallway" x="14" y="267" width="972" height="315" rx="10"/><path class="walkway" d="M252 296H742 M252 559H742"/><text class="zone-label zh" x="500" y="287" text-anchor="middle">平台区 · PLATFORM</text><text class="zone-label en" x="500" y="287" text-anchor="middle">PLATFORM ZONE</text><rect x="385" y="353" width="228" height="59" rx="26" fill="#ede8fc" stroke="#b4a0e5" stroke-width="2" stroke-dasharray="5 5"/><text x="499" y="378" text-anchor="middle" fill="#6b55ac" font-weight="850" font-size="15">AZURE</text><text x="499" y="396" text-anchor="middle" fill="#6b55ac" font-weight="700" font-size="12">AI ANIMATIONS</text>{walkers}{mascot}{rooms}</svg>'''
    cards=''
    for mid in ORDER:
        r=SUB[ROUTE_ID[mid]];cards+=f'''<a href="{ROUTE_ID[mid]}/index.html" data-route="{ROUTE_ID[mid]}" class="box r-card" style="--rc:{COLORS[mid]}"><span class="pill">{escape_pair(STATUS[mid])}</span><h3>{escape_pair(ROOM_NAME[mid])}</h3><p>{escape_pair(bi(r['role']))} · {escape_pair((str(len(r['stations']))+' 站',str(len(r['stations']))+' stations'))}</p><span class="go">{txt(('进入学习路线 →','Open learning route →'))}</span>{svc_row(mid)}</a>'''
    how=[(('找到你的模块','Find your module'),('做开发去开发区，管平台去平台区，做交付去落地区。','Development, platform and delivery each have their zone.')),
         (('按阶段看','Follow the acts'),('从第一阶段开始，也可以跳到任意一站。','Start with Act 1 or jump to any stop.')),
         (('看动画和字幕','Watch frames and captions'),('每站 2–5 个画面自动轮播，同步中英字幕。','Each stop loops through 2–5 captioned frames.')),
         (('去文档中心读全文','Read full documentation'),('站内资料链接对应文档章节及官方入口。','Each stop links its docs section and official sources.'))]
    howcards=''.join(f'<article class="box"><span class="round">{i+1}</span><h3>{escape_pair(x)}</h3><p>{escape_pair(y)}</p></article>' for i,(x,y) in enumerate(how))
    body=header()+f'''<main><section class="homehero"><div class="wrap hero"><div class="kicker">{txt(('10 大模块 · 按角色学 · 中英双语','10 major modules · role-based · bilingual'))}</div><h1>{txt(('一次一个动画，<br>看懂 Azure AI 与 Copilot','Learn Azure AI and Copilot,<br>one animation at a time'))}</h1><p>{txt(('进门选学习路线，点一站，动画自动播。把难懂的 AI 技术，放进日常的故事里。','Enter a room, choose a stop, and watch the concept unfold as a story.'))}</p></div></section><section class="wrap" id="floor"><div class="zone-legend"><span style="--zone:#5e75c3">{txt(('开发区 · 上排','Development · top'))}</span><span style="--zone:#d68b47">{txt(('平台区 · 中排','Platform · middle'))}</span><span style="--zone:#52a28a">{txt(('落地区 · 下排','Delivery · bottom'))}</span></div><p class="floorhint">{txt(('悬停或点击模块查看介绍；点击第二次可进入路线。键盘与触屏也能使用。','Hover or tap a module for a preview; tap again to enter. Keyboard and touch supported.'))}</p><div class="floor-wrap">{floor}<div class="popover" id="popover" role="dialog" aria-label="Room information"></div></div></section><section class="section wrap" id="routes"><h2>{txt(('10 条学习路线','10 learning routes'))}</h2><p class="muted">{txt(('按文档中心阅读逻辑排列：开发 → 平台 → 交付；所有模块都可进入。','Ordered by the docs journey: develop → platform → deliver. All routes are available.'))}</p><div class="routes">{cards}</div></section><section class="section wrap" id="how"><h2>{txt(('怎么用','How to use'))}</h2><div class="how">{howcards}</div></section></main>{footer()}'''
    data={mid:dict(dir=ROUTE_ID[mid],name=ROOM_NAME[mid],role=bi(SUB[ROUTE_ID[mid]]['role']),story=bi(SUB[ROUTE_ID[mid]]['story']),stops=[dict(t=bi(s['title']),slug=s['slug']) for s in SUB[ROUTE_ID[mid]]['stations']]) for mid in ORDER}
    out=page('Azure 动画学习站 · Azure Animations','十大 AI 学习模块：Foundry、RAG、智能体、AI 服务、平台、评测、交付、案例、M365 Copilot、GitHub Copilot。',body,HUB_CSS,HUB_JS.replace('__ROOM_DATA__',json.dumps(data,ensure_ascii=False)))
    (ROOT/'index.html').write_text(out,encoding='utf-8')
    return 'index.html',len(out.encode('utf-8'))

HUB_JS=r'''(function(){var M=__ROOM_DATA__,rooms=document.querySelectorAll('.floor-room'),pop=document.getElementById('popover'),floor=document.querySelector('.floor-wrap'),current=null,timeout=0;function pair(p){return '<span class="zh">'+p[0]+'</span><span class="en">'+p[1]+'</span>'}
function show(room){clearTimeout(timeout);var mid=room.dataset.room,m=M[mid],fr=floor.getBoundingClientRect(),rect=room.getBoundingClientRect();current=mid;pop.innerHTML='<div class="kicker">'+pair(m.role)+'</div><h3>'+pair(m.name)+'</h3><p>'+pair(m.story)+'</p><ul>'+m.stops.map(function(s,k){return '<li><a href="'+m.dir+'/index.html'+(CURRENT_LANG()==='en'?'?lang=en':'')+'#'+s.slug+'">'+(k+1)+'. '+pair(s.t)+'</a></li>'}).join('')+'</ul><a class="poplink" href="'+m.dir+'/index.html'+(CURRENT_LANG()==='en'?'?lang=en':'')+'">'+pair(['进入学习路线 →','Open learning route →'])+'</a>';pop.classList.add('open');var w=pop.offsetWidth,h=pop.offsetHeight;var x=rect.left-fr.left+rect.width+8;if(x+w>fr.width-6)x=rect.left-fr.left-w-8;pop.style.left=Math.max(5,Math.min(x,fr.width-w-5))+'px';pop.style.top=Math.max(5,Math.min(rect.top-fr.top,fr.height-h-5))+'px';}
function hide(){timeout=setTimeout(function(){pop.classList.remove('open');current=null},180)}
rooms.forEach(function(r){r.addEventListener('mouseenter',function(){show(r)});r.addEventListener('mouseleave',hide);r.addEventListener('focus',function(){show(r)});r.addEventListener('click',function(e){var mid=r.dataset.room;if(matchMedia('(hover:none)').matches&&current!==mid){e.preventDefault();show(r);return}location.href=M[mid].dir+'/index.html'+(CURRENT_LANG()==='en'?'?lang=en':'')});r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();if(current!==r.dataset.room)show(r);else location.href=M[r.dataset.room].dir+'/index.html'+(CURRENT_LANG()==='en'?'?lang=en':'')}})});
pop.addEventListener('mouseenter',function(){clearTimeout(timeout)});pop.addEventListener('mouseleave',hide);document.addEventListener('keydown',function(e){if(e.key==='Escape'){pop.classList.remove('open');current=null}});document.addEventListener('click',function(e){if(!e.target.closest('.floor-room')&&!e.target.closest('#popover')){pop.classList.remove('open');current=null}});document.addEventListener('languagechange',function(){document.querySelectorAll('.r-card').forEach(function(a){a.href=a.dataset.route+'/index.html'+(CURRENT_LANG()==='en'?'?lang=en':'')})});})();'''

def main():
    outputs=[build_hub()]+build_all()
    print('Built',len(outputs),'standalone pages /',sum(len(r['stations']) for r in SUB_ROUTES),'stations /',sum(len(s['caps']) for r in SUB_ROUTES for s in r['stations']),'frames')
    for name,size in outputs:print(name,size,'bytes')
if __name__=='__main__':main()
