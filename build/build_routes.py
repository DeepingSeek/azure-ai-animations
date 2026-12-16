# -*- coding: utf-8 -*-
"""生成 10 个学习路线子页面：<id>/index.html。由 python build/build.py 统一调用（build_all）。
页面结构（原版风格）：阶段分组的站点条 → 悬停说明卡 → 点击展开：架构/流程图动画 + 字幕 + 要点 + 参考。
子页面不出现人物形象。"""
import os, json, re
from route_common import TOKENS, LAST_CHECKED, icon_defs, icon_svg, H, bi, esc
from scenes import render
from routes import ROUTES

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STAGE_COLORS = ["#8b5cf6", "#2563eb", "#0d9488", "#db2777"]

CSS = """
.hero{padding:26px 0 6px}
.eyebrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;color:var(--c);font-weight:700;font-size:14px;margin:0 0 4px}
.hero h1{font-size:clamp(26px,3.4vw,38px);line-height:1.15;margin:0 0 8px}
.story{display:flex;gap:10px;align-items:flex-start;margin:0;color:var(--mute);max-width:80ch}
.story b{flex:none;font-size:12px;color:var(--c);background:var(--c-soft);border-radius:999px;padding:2px 10px;margin-top:2px}
.progress{margin-left:auto;display:flex;align-items:center;gap:10px;color:var(--mute);font-size:14px;white-space:nowrap}
.progress svg{width:38px;height:38px}
.hero-row{display:flex;gap:20px;align-items:flex-end;flex-wrap:wrap}
/* 站点条 */
.rail{margin:22px 0 0;padding:4px 2px 10px}
@media (max-width:1000px){.rail{overflow-x:auto}.tip{display:none}}
.stages{display:flex;gap:18px;width:100%;min-width:max-content}
.stage{display:flex;flex-direction:column;gap:10px;flex:var(--n,1) 1 0}
.stage-h{font-size:12.5px;font-weight:800;letter-spacing:.06em;color:var(--sc);border-bottom:3px solid var(--sc);padding:0 2px 6px;white-space:nowrap}
.stops{display:flex;gap:6px;flex:1}
.stop{position:relative;flex:1 1 0;min-width:112px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px 8px;border:2px solid transparent;border-radius:16px;background:transparent;cursor:pointer;font:inherit;color:var(--ink)}
.stop .n{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:18px;border:3px solid var(--sc);color:var(--sc);background:var(--surface);transition:transform .15s}
.stop:hover .n{transform:scale(1.07)}
.stop .lb{font-size:13px;line-height:1.3;text-align:center;font-weight:600}
.stop[aria-current="step"]{border-color:var(--sc);background:var(--surface);box-shadow:var(--shadow)}
.stop[aria-current="step"] .n{background:var(--sc);color:#fff}
.stop .seen{position:absolute;top:4px;right:20px;width:20px;height:20px;border-radius:50%;background:var(--ok);color:#fff;display:none;place-items:center;font-size:12px;font-weight:800;border:2px solid var(--surface)}
.stop.is-seen .seen{display:grid}
.stop .opt{position:absolute;top:2px;left:6px;font-size:10.5px;font-weight:700;color:var(--warn)}
.tip{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translate(-50%,4px);width:250px;background:var(--ink);color:var(--bg);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.5;text-align:left;opacity:0;pointer-events:none;transition:opacity .15s,transform .15s;z-index:5;box-shadow:var(--shadow)}
.tip strong{display:block;font-size:14px;margin-bottom:2px}
.stop:hover .tip,.stop:focus-visible .tip{opacity:1;transform:translate(-50%,0)}
.stage:first-child .stop:first-child .tip{left:0;transform:translate(0,4px)}
.stage:first-child .stop:first-child:hover .tip{transform:translate(0,0)}
/* 展开面板 */
.panel{display:none;margin-top:14px;background:var(--surface);border:1px solid var(--line);border-radius:22px;box-shadow:var(--shadow);overflow:hidden}
.panel.open{display:block;animation:pin .35s ease both}
@keyframes pin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.ph{padding:20px 26px 14px}
.ph .eyebrow{color:var(--sc)}
.ph h2{font-size:clamp(21px,2.6vw,28px);margin:2px 0 4px;line-height:1.25}
.ph p{margin:0;color:var(--mute)}
.stage-box{background:radial-gradient(1200px 400px at 50% -10%,var(--c-faint),transparent 60%),var(--surface-2);border-block:1px solid var(--line)}
.scene{display:block;width:100%;height:auto;max-width:1100px;margin:0 auto;aspect-ratio:16/9}
.capbar{display:flex;gap:14px;align-items:flex-start;padding:14px 24px 16px}
.cap-n{flex:none;width:34px;height:34px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font-weight:800}
.caps{flex:1;min-height:56px}
.cap{display:none;margin:4px 0 0;font-size:17px;line-height:1.6}
.cap.on{display:block;animation:capin .4s ease both}
@keyframes capin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.dots{display:flex;gap:6px;padding-top:12px}
.dots i{width:28px;height:5px;border-radius:3px;background:var(--line);overflow:hidden;position:relative}
.dots i b{position:absolute;inset:0;width:0;background:var(--c)}
.dots i.past b{width:100%}
.pbody{padding:6px 26px 24px}
.sec{margin-top:18px}
.sec h3{font-size:17px;margin:0 0 10px;display:flex;align-items:center;gap:10px}
.sec h3::before{content:"";width:5px;height:18px;border-radius:3px;background:var(--sc)}
.points{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;list-style:none;margin:0;padding:0}
.points li{background:var(--surface-2);border:1px solid var(--line);border-radius:14px;padding:14px 16px;font-size:15px}
.refs p{margin:8px 0;display:flex;gap:10px;align-items:flex-start;color:var(--mute);font-size:15px}
.refs .ic{flex:none;margin-top:3px;color:var(--sc)}
.pnav{display:flex;justify-content:space-between;gap:10px;margin-top:20px;flex-wrap:wrap}
.pnav button{font:inherit;font-size:14px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);border-radius:999px;padding:8px 16px;cursor:pointer}
.pnav button:hover{border-color:var(--sc)}
.pnav button[hidden]{display:none}
/* 画面元素 */
.scene text{fill:var(--ink)}
.scene .t{font-size:17px}
.scene .tb{font-size:17px;font-weight:700}
.scene .th{font-size:21px;font-weight:700}
.scene .ts{font-size:14px;fill:var(--mute)}
.scene .tm{font-size:14px;font-weight:600}
.scene .tc{fill:var(--c);font-weight:700}
.scene .tw{fill:var(--warn);font-weight:600}
.scene .tok{fill:var(--ok);font-weight:600}
.scene .mono{font-family:Consolas,"Cascadia Mono",Menlo,monospace}
.scene .on-c{fill:#fff;font-weight:700}
.scene .no{font-size:12px;font-weight:800;fill:var(--mute);opacity:.6}
.card{fill:var(--surface);stroke:var(--line);stroke-width:1.5;filter:url(#sh)}
.card-c{fill:var(--c-soft);stroke:var(--c);stroke-width:2}
.card-ok{fill:var(--ok-soft);stroke:var(--ok);stroke-width:1.8}
.card-w{fill:var(--warn-soft);stroke:var(--warn);stroke-width:1.8}
.chip{fill:var(--c-soft);stroke:color-mix(in srgb,var(--c) 40%,transparent);stroke-width:1.2}
.lane{fill:var(--surface);stroke:var(--line);stroke-width:1.2}
.bound{fill:var(--c-faint);stroke:var(--c);stroke-width:2;stroke-dasharray:10 7}
.life{stroke:var(--line);stroke-width:2;stroke-dasharray:4 6}
.conn{fill:none;stroke:color-mix(in srgb,var(--c) 45%,var(--line));stroke-width:2}
.flow{fill:none;stroke:var(--c);stroke-width:2.4;stroke-dasharray:7 7;animation:dash 1s linear infinite}
.back{fill:none;stroke:var(--ok);stroke-width:2.4;stroke-dasharray:7 7;animation:dash 1s linear infinite}
.wline{fill:none;stroke:var(--warn);stroke-width:2.4;stroke-dasharray:5 6}
.ring{fill:none;stroke:var(--c);stroke-width:3}
.pkt{fill:var(--c);opacity:0}
.pkt.okp{fill:var(--ok)}
.pkt.wp{fill:var(--warn)}
@keyframes dash{to{stroke-dashoffset:-28}}
.js .s{opacity:0;transition:opacity .45s ease}
.js .s.on{opacity:.32}
.js .s.now,.js .scene.done .s{opacity:1}
.pop{transform-box:fill-box;transform-origin:center}
.s.now .pop{animation:popin .6s cubic-bezier(.2,.9,.25,1.15) both;animation-delay:var(--d,0s)}
@keyframes popin{from{opacity:0;transform:translateY(10px) scale(.9)}to{opacity:1;transform:none}}
.s.now .draw{stroke-dasharray:var(--len,700);stroke-dashoffset:var(--len,700);animation:draw 1s ease forwards;animation-delay:var(--d,0s)}
@keyframes draw{to{stroke-dashoffset:0}}
.s.now .pkt{animation:pkon .3s ease forwards;animation-delay:var(--d,0s)}
@keyframes pkon{to{opacity:1}}
.spin{transform-box:fill-box;transform-origin:center;animation:spin 14s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media (max-width:640px){.crumbs{display:none}.cap{font-size:15.5px}.ph,.pbody{padding-left:16px;padding-right:16px}.capbar{padding:12px 14px}.crumbs .hide-s{display:none}}
"""

JS = r"""
(function(){
var root=document.documentElement;root.classList.add('js');
var lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'zh';
var stops=[].slice.call(document.querySelectorAll('.stop'));
var panels=[].slice.call(document.querySelectorAll('.panel'));
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var cur=-1,step=0,timer=null,seen={},N=panels.length;
var ring=document.getElementById('ringfg'),seenTxt=document.getElementById('seencount');
function P(){return panels[cur]}
function groups(p){return [].slice.call(p.querySelectorAll('.scene .s'))}
function caps(p){return [].slice.call(p.querySelectorAll('.cap'))}
function capText(p,k){var c=caps(p)[k];var el=c&&c.querySelector('.'+lang);return el?el.textContent.trim():(c?c.textContent.trim():'')}
function dur(p,k){return 2000}
function restart(g){[].forEach.call(g.querySelectorAll('animateMotion'),function(a){var d=parseFloat(a.getAttribute('data-d')||'0');try{a.endElement();a.beginElementAt(d)}catch(e){}})}
function draw(){var p=P(),gs=groups(p),cs=caps(p),sc=p.querySelector('.scene');sc.classList.remove('done');
  gs.forEach(function(g){var k=+g.getAttribute('data-n');g.classList.toggle('on',k<step);
    if(k===step){g.classList.remove('now');g.getBoundingClientRect();g.classList.add('now');if(!reduce)restart(g)}else g.classList.remove('now')});
  cs.forEach(function(c,k){c.classList.toggle('on',k===step)});
  p.querySelector('.cap-n').textContent=step+1;
  [].forEach.call(p.querySelectorAll('.dots i'),function(d,k){d.classList.toggle('past',k<step);d.querySelector('b').style.width=k<step?'100%':'0';
    d.querySelector('b').style.transition='none'});
  var cd=p.querySelectorAll('.dots i')[step];if(cd&&!reduce){var b=cd.querySelector('b');b.getBoundingClientRect();b.style.transition='width '+dur(p,step)+'ms linear';b.style.width='100%'}}
function finish(){var p=P();p.querySelector('.scene').classList.add('done');groups(p).forEach(function(g){g.classList.remove('on')});
  caps(p).forEach(function(c,k){c.classList.toggle('on',k===caps(p).length-1)})}
function tick(){clearTimeout(timer);var p=P(),n=caps(p).length;
  timer=setTimeout(function(){if(step<n-1){step++;draw();tick()}else{finish();timer=setTimeout(function(){step=0;draw();tick()},8000)}},dur(p,step))}
function show(i,fromHash){if(i<0||i>=N)return;clearTimeout(timer);cur=i;step=0;
  panels.forEach(function(p,k){p.classList.toggle('open',k===i)});
  stops.forEach(function(s,k){if(k===i)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')});
  if(!seen[i]){seen[i]=1;stops[i].classList.add('is-seen');var c=Object.keys(seen).length;seenTxt.textContent=c;ring.style.strokeDashoffset=(100-100*c/N)}
  var slug=stops[i].getAttribute('data-slug');
  if(!fromHash){try{history.replaceState(null,'',location.pathname+location.search+'#'+slug)}catch(e){}}
  if(reduce){finish();return}draw();tick()}
stops.forEach(function(s,k){s.addEventListener('click',function(){if(k!==cur)show(k)})});
panels.forEach(function(p,k){var pv=p.querySelector('[data-go="prev"]'),nx=p.querySelector('[data-go="next"]');
  if(pv)pv.addEventListener('click',function(){show(k-1);stops[k-1].scrollIntoView({block:'nearest',inline:'center'});window.scrollTo({top:document.querySelector('.rail').offsetTop-70,behavior:'smooth'})});
  if(nx)nx.addEventListener('click',function(){show(k+1);stops[k+1].scrollIntoView({block:'nearest',inline:'center'});window.scrollTo({top:document.querySelector('.rail').offsetTop-70,behavior:'smooth'})})});
function fromHash(){var h=decodeURIComponent(location.hash.slice(1));for(var k=0;k<N;k++){if(stops[k].getAttribute('data-slug')===h)return k}return -1}
window.addEventListener('hashchange',function(){var k=fromHash();if(k>=0&&k!==cur)show(k,true)});
document.addEventListener('visibilitychange',function(){if(document.hidden)clearTimeout(timer);else if(cur>=0&&!reduce)tick()});
var btns=[].slice.call(document.querySelectorAll('[data-lang]'));
function setLang(l){lang=l;root.classList.remove('lang-zh','lang-en');root.classList.add('lang-'+l);root.lang=l==='zh'?'zh-CN':'en';
  btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-lang')===l))});
  [].forEach.call(document.querySelectorAll('a[data-href]'),function(a){a.setAttribute('href',a.getAttribute('data-href')+(l==='en'?'?lang=en':''))});
  try{history.replaceState(null,'',location.pathname+(l==='en'?'?lang=en':'')+location.hash)}catch(e){}
  if(cur>=0&&!reduce){draw();tick()}}
btns.forEach(function(b){b.addEventListener('click',function(){setLang(b.getAttribute('data-lang'))})});
setLang(lang);
var k0=fromHash();show(k0>=0?k0:0,true);
})();
"""

DEFS = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
        '<filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#3c2d14" flood-opacity=".10"/></filter>'
        '<marker id="ar" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--c)"/></marker>'
        '<marker id="ar-ok" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--ok)"/></marker>'
        '<marker id="ar-w" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--warn)"/></marker>'
        '@@ICONS@@</defs></svg>')


def lang_switch():
    return ('<div class="seg" role="group" aria-label="Language"><button type="button" data-lang="zh" aria-pressed="true">中文</button>'
            '<button type="button" data-lang="en" aria-pressed="false">EN</button></div>')


def build_route(r):
    sts = r["stations"]
    N = len(sts)
    # 站点条
    rail = '<div class="rail" role="tablist" aria-label="stops"><div class="stages">'
    idx = 0
    for si, sname in enumerate(r["stages"]):
        members = [(k, s) for k, s in enumerate(sts) if s["stage"] == si]
        if not members:
            continue
        rail += '<div class="stage" style="--sc:%s;--n:%d"><div class="stage-h">%s</div><div class="stops">' % (STAGE_COLORS[si % 4], len(members), H(sname))
        for k, s in members:
            rail += ('<button type="button" class="stop" role="tab" data-slug="%s" aria-controls="p-%s">'
                     '%s<span class="n">%d</span><span class="lb">%s</span><span class="seen" aria-hidden="true">✓</span>'
                     '<span class="tip" role="tooltip"><strong>%s</strong>%s</span></button>'
                     % (s["slug"], s["slug"], '<span class="opt">%s</span>' % H("可选|optional") if s["opt"] else "",
                        k + 1, H(s["short"]), H(s["title"]), H(s["lead"])))
        rail += '</div></div>'
    rail += '</div></div>'
    # 面板
    panels = ""
    for k, s in enumerate(sts):
        sc = STAGE_COLORS[s["stage"] % 4]
        svg = render(s["scene"])
        ng = len(re.findall(r'<g class="s" data-n=', svg))
        assert ng == len(s["caps"]), "%s/%s: %d 个画面，但有 %d 条字幕" % (r["id"], s["slug"], ng, len(s["caps"]))
        caps = "".join('<p class="cap">%s</p>' % H(c) for c in s["caps"])
        dots = "".join('<i><b></b></i>' for _ in s["caps"])
        pts = "".join('<li>%s</li>' % H(p) for p in s["pts"])
        refs = ""
        if s["doc"]:
            refs += '<p>%s<span>%s <a href="%s">%s</a></span></p>' % (icon_svg("file", 18), H("文档中心：|Docs center:"), s["doc"], s["doc"].rsplit("/", 1)[1])
        else:
            refs += '<p>%s<span>%s %s</span></p>' % (icon_svg("file", 18), H("文档中心章节：|Docs center chapter:"), H(r["chapter"]))
        refs += '<p>%s<span>%s <a href="%s">%s</a></span></p>' % (icon_svg("link", 18), H("官方：|Official:"), s["off"][0], esc(s["off"][1]))
        refs += '<p>%s<span>%s</span></p>' % (icon_svg("clock", 18), H("核对日期 %s。价格、配额与区域等易变信息以官方页面为准。|Last checked %s. Prices, quotas and regions: see official pages." % (LAST_CHECKED, LAST_CHECKED)))
        prev_b = '<button type="button" data-go="prev">← %s</button>' % H(sts[k - 1]["short"]) if k > 0 else '<span></span>'
        next_b = '<button type="button" data-go="next">%s →</button>' % H(sts[k + 1]["short"]) if k + 1 < N else ''
        title_bi = bi(s["title"])
        panels += ('<section class="panel" id="p-%s" role="tabpanel" style="--sc:%s">'
                   '<div class="ph"><p class="eyebrow">%s %s<span>·</span>%s%s</p><h2>%s</h2><p>%s</p></div>'
                   '<div class="stage-box"><svg class="scene" viewBox="0 0 960 540" role="img" aria-label="%s">%s</svg></div>'
                   '<div class="capbar"><span class="cap-n" aria-hidden="true">1</span><div class="caps" aria-live="polite">%s</div><div class="dots" aria-hidden="true">%s</div></div>'
                   '<div class="pbody"><div class="sec"><h3>%s</h3><ul class="points">%s</ul></div>'
                   '<div class="sec refs"><h3>%s</h3>%s</div><div class="pnav">%s%s</div></div></section>'
                   % (s["slug"], sc, icon_svg(r["icon"], 18), H("第 %d / %d 站|Stop %d of %d" % (k + 1, N, k + 1, N)),
                      H(r["stages"][s["stage"]]), (' <span class="chip-tag opt">%s</span>' % H("可选|optional")) if s["opt"] else "",
                      H(s["title"]), H(s["lead"]), esc(title_bi[0]), svg, caps, dots, H("要点|Key points"), pts,
                      H("参考与核对|References"), refs, prev_b, next_b))
    total_frames = sum(len(s["caps"]) for s in sts)
    body = (
        '<header class="topbar"><div class="wrap"><a class="brand" data-href="../index.html" href="../index.html"><span class="logo" aria-hidden="true">▶</span>'
        '<span class="hide-s">%s</span></a><nav class="crumbs" aria-label="breadcrumb"><span>/</span><span>%s</span></nav><span class="spacer"></span>%s</div></header>'
        % (H("Azure 动画学习站|Azure Animations"), H(bi(r["name"])[0] + " 路线|" + bi(r["name"])[1] + " route"), lang_switch())
        + '<main class="wrap"><div class="hero"><div class="hero-row"><div><p class="eyebrow">%s %s</p><h1>%s</h1>'
          % (icon_svg(r["icon"], 18), H(r["role"]), H(r["name"]))
        + '<p class="story"><b>%s</b><span>%s</span></p></div>' % (H("故事线|Story"), H(r["story"]))
        + '<div class="progress"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--line)" stroke-width="3.4"/>'
          '<circle id="ringfg" cx="18" cy="18" r="15.9" fill="none" stroke="var(--ok)" stroke-width="3.4" stroke-linecap="round" pathLength="100" '
          'stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 18 18)" style="transition:stroke-dashoffset .4s"/></svg>'
          '<span><b id="seencount">0</b> / %d %s<br><small>%s</small></span></div></div></div>' % (N, H("站已看|stops viewed"), H("%d 个动画画面 · 刷新后清空|%d frames · resets on reload" % (total_frames, total_frames)))
        + rail + panels + '</main>'
        + '<footer class="foot"><div class="wrap"><span>%s</span><span>%s</span></div></footer>'
          % (H("Azure 动画学习站 · 内部原型 · 虚构公司 Eden科技|Azure Animations · internal prototype · fictional company Eden Tech"),
             H("事实以文档中心与官方页面为准|Facts follow the docs center and official pages"))
    )
    soft = r["color"]
    html = ('<!doctype html>\n<html lang="zh-CN" class="lang-zh">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<script>(function(){var en=new URLSearchParams(location.search).get("lang")==="en";document.documentElement.className=en?"lang-en":"lang-zh";document.documentElement.lang=en?"en":"zh-CN";})();</script>\n'
            '<title>%s · %s</title>\n<meta name="route-id" content="%s">\n<meta name="last-checked" content="%s">\n'
            '<style>%s\n:root{--c:%s;--c-soft:color-mix(in srgb,%s 11%%,#fff);--c-faint:color-mix(in srgb,%s 5%%,transparent)}\n'
            '@media (prefers-color-scheme:dark){:root{--c:color-mix(in srgb,%s 55%%,#fff);--c-soft:color-mix(in srgb,%s 22%%,#1f242c)}}\n%s</style>\n</head>\n<body>\n%s\n%s\n<script>%s</script>\n</body>\n</html>\n'
            % (esc(bi(r["name"])[0]), "学习路线", r["id"], LAST_CHECKED, TOKENS, r["color"], soft, soft, soft, soft, CSS,
               DEFS.replace('@@ICONS@@', icon_defs()), body, JS))
    d = os.path.join(ROOT, r["id"])
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, "index.html")
    open(p, "w", encoding="utf-8", newline="\n").write(html)
    return r["id"], N, total_frames, len(html.encode("utf-8"))


def build_all():
    """生成全部 10 个路线子页面，返回 [(页面路径, 字节数)]。由 build/build.py 调用。"""
    out = []
    tot_s = tot_f = 0
    for r in ROUTES:
        rid, n, f, size = build_route(r)
        tot_s += n
        tot_f += f
        out.append((rid + "/index.html", size))
        print("%-12s %2d 站 %3d 画面 %6.1f KB" % (rid, n, f, size / 1024))
    print("合计 %d 条路线 · %d 站 · %d 画面" % (len(ROUTES), tot_s, tot_f))
    return out
