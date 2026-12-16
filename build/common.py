# -*- coding: utf-8 -*-
"""共享设计系统：颜色、图标、舞台样式、播放器脚本。
所有页面在构建时内联这些片段，产物仍是自包含 HTML（无外部请求、无 localStorage）。"""

LAST_CHECKED = "2026-12-14"

TOKENS = """
:root{
  --bg:#f6f3ec;--surface:#ffffff;--surface-2:#fbf8f1;--ink:#1d2736;--mute:#5b6577;--line:#e3dccd;
  --ok:#0f8a5f;--ok-soft:#e3f5ec;--warn:#b45309;--warn-soft:#fdf1e2;
  --shadow:0 1px 2px rgba(60,45,20,.05),0 12px 32px rgba(60,45,20,.09);
  --c:#0b62c4;--c-soft:#e7f0fb;--c-faint:rgba(11,98,196,.05);
  --code-bg:#1e2433;--code-ink:#e6edf3;
  --radius:16px;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#15181d;--surface:#1f242c;--surface-2:#252b34;--ink:#e9edf3;--mute:#a3aebf;--line:#353e4b;
  --ok:#4cd6a0;--ok-soft:#173329;--warn:#f5b547;--warn-soft:#33281a;
  --shadow:0 1px 2px rgba(0,0,0,.3),0 12px 32px rgba(0,0,0,.35);
  --c-soft:#1b2a3f;--c-faint:rgba(120,189,255,.06);
  --code-bg:#0f131a;
}}
*{box-sizing:border-box}
html{background:var(--bg)}
body{margin:0;color:var(--ink);background:var(--bg);font:16px/1.65 "Segoe UI","Microsoft YaHei","PingFang SC",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--c);text-decoration:none}
a:hover{text-decoration:underline}
:focus-visible{outline:2px solid var(--c);outline-offset:3px;border-radius:6px}
html.lang-zh .en,html.lang-en .zh{display:none!important}
.wrap{max-width:1180px;margin:0 auto;padding:0 20px}
.topbar{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:saturate(1.4) blur(10px);border-bottom:1px solid var(--line)}
.topbar .wrap{display:flex;align-items:center;gap:16px;height:58px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;color:var(--ink)}
.brand:hover{text-decoration:none}
.logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#0b62c4,#0e8a7e);display:grid;place-items:center;color:#fff;font-size:13px}
.crumbs{color:var(--mute);font-size:14px;display:flex;gap:8px;align-items:center;min-width:0;overflow:hidden;white-space:nowrap}
.crumbs a{color:var(--mute)}
.spacer{flex:1}
.seg{display:inline-flex;background:var(--surface-2);border:1px solid var(--line);border-radius:999px;padding:3px;gap:2px}
.seg button{font:inherit;font-size:13px;border:0;background:transparent;color:var(--ink);border-radius:999px;padding:4px 12px;cursor:pointer}
.seg button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.chip-tag{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;border-radius:999px;padding:2px 10px;border:1px solid var(--line);color:var(--mute);background:var(--surface)}
.chip-tag.live{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 40%,transparent);background:var(--ok-soft)}
.chip-tag.live::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ok)}
.chip-tag.high{color:var(--warn);border-color:color-mix(in srgb,var(--warn) 40%,transparent);background:var(--warn-soft)}
footer.foot{border-top:1px solid var(--line);color:var(--mute);font-size:14px;padding:22px 0;margin-top:40px}
footer.foot .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
"""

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
    "play": '<path d="M8 5.5v13l10.5-6.5z"/>',
    "map": '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    "sound": '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    "spark": '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
}

def icon_defs(names=None):
    names = names or ICONS.keys()
    return "".join('<symbol id="i-%s" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" '
                   'stroke-linecap="round" stroke-linejoin="round">%s</g></symbol>' % (n, ICONS[n]) for n in names)

def icon_svg(name, size=20, cls=""):
    return ('<svg class="ic %s" width="%d" height="%d" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" '
            'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">%s</g></svg>'
            % (cls, size, size, ICONS[name]))

def T(x, y, zh, en=None, cls="t", anchor="start", extra=""):
    a = ' text-anchor="%s"' % anchor if anchor != "start" else ""
    if en is None:
        return '<text class="%s" x="%s" y="%s"%s%s>%s</text>' % (cls, x, y, a, extra, zh)
    return ('<text class="%s zh" x="%s" y="%s"%s%s>%s</text><text class="%s en" x="%s" y="%s"%s%s>%s</text>'
            % (cls, x, y, a, extra, zh, cls, x, y, a, extra, en))

def ICO(name, x, y, size=28, color="var(--c)", cls=""):
    return '<use href="#i-%s" x="%s" y="%s" width="%s" height="%s" style="color:%s" class="%s"/>' % (
        name, x, y, size, size, color, cls)

def PKT(path, dur=1.6, delay=0.0, cls="pkt", r=7):
    return ('<circle class="%s" r="%s" style="--d:%ss"><animateMotion dur="%ss" begin="indefinite" '
            'repeatCount="indefinite" path="%s" data-d="%s"/></circle>' % (cls, r, delay, dur, path, delay))

STOP_CSS = """
.hero{padding:26px 0 10px}
.eyebrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;color:var(--c);font-weight:600;font-size:14px;margin:0 0 6px}
.hero h1{font-size:clamp(24px,3.2vw,34px);line-height:1.2;margin:0 0 6px}
.hero .lead{margin:0;color:var(--mute);max-width:72ch}
.player{max-width:1080px;margin-left:auto;margin-right:auto;background:var(--surface);border:1px solid var(--line);border-radius:22px;box-shadow:var(--shadow);overflow:hidden;margin-top:16px}
.stage{position:relative;background:radial-gradient(1200px 400px at 50% -10%,var(--c-faint),transparent 60%),var(--surface-2);border-bottom:1px solid var(--line)}
.scene{display:block;width:100%;height:auto;aspect-ratio:16/9}
.scene text{fill:var(--ink)}
.scene .t{font-size:18px}
.scene .tb{font-size:18px;font-weight:700}
.scene .th{font-size:21px;font-weight:700}
.scene .ts{font-size:14px;fill:var(--mute)}
.scene .tc{fill:var(--c);font-weight:700}
.scene .tw{fill:var(--warn);font-weight:600}
.scene .tok{fill:var(--ok);font-weight:600}
.scene .mono{font-family:Consolas,"Cascadia Mono",Menlo,monospace}
.scene .on-c{fill:#fff;font-weight:700}
.card{fill:var(--surface);stroke:var(--line);stroke-width:1.5;filter:url(#sh)}
.card-c{fill:var(--c-soft);stroke:var(--c);stroke-width:2}
.card-ok{fill:var(--ok-soft);stroke:var(--ok);stroke-width:1.8}
.card-w{fill:var(--warn-soft);stroke:var(--warn);stroke-width:1.8}
.bound{fill:var(--c-faint);stroke:var(--c);stroke-width:2;stroke-dasharray:10 7}
.conn{fill:none;stroke:color-mix(in srgb,var(--c) 45%,var(--line));stroke-width:2}
.flow{fill:none;stroke:var(--c);stroke-width:2.4;stroke-dasharray:7 7;animation:dash 1s linear infinite}
.back{fill:none;stroke:var(--ok);stroke-width:2.4;stroke-dasharray:7 7;animation:dash 1s linear infinite}
.xline{fill:none;stroke:var(--warn);stroke-width:2.4;stroke-dasharray:5 6}
.ring{fill:none;stroke:var(--c);stroke-width:3}
.pkt{fill:var(--c);opacity:0}
.pkt.okp{fill:var(--ok)}
@keyframes dash{to{stroke-dashoffset:-28}}
.js .s{opacity:0;transition:opacity .45s ease}
.js .s.on{opacity:.32}
.js .s.now,.js .scene.done .s{opacity:1}
.pop{transform-box:fill-box;transform-origin:center}
.s.now .pop{animation:pop .6s cubic-bezier(.2,.9,.25,1.15) both;animation-delay:var(--d,0s)}
@keyframes pop{from{opacity:0;transform:translateY(10px) scale(.9)}to{opacity:1;transform:none}}
.s.now .draw{stroke-dasharray:var(--len,700);stroke-dashoffset:var(--len,700);animation:draw 1s ease forwards;animation-delay:var(--d,0s)}
@keyframes draw{to{stroke-dashoffset:0}}
.s.now .pkt{animation:pin .3s ease forwards;animation-delay:var(--d,0s)}
@keyframes pin{to{opacity:1}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-in-out infinite}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
.spin{transform-box:fill-box;transform-origin:center;animation:spin 14s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.captions{position:relative;min-height:84px;padding:16px 22px 14px 22px;display:flex;gap:14px;align-items:flex-start}
.cap-n{flex:none;width:34px;height:34px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font-weight:700;font-variant-numeric:tabular-nums}
.cap{display:none;margin:4px 0 0;font-size:17px;line-height:1.6}
.cap.on{display:block;animation:capin .4s ease both}
@keyframes capin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px 14px;border-top:1px dashed var(--line)}
.btn{font:inherit;font-size:14px;color:var(--ink);background:var(--surface-2);border:1px solid var(--line);border-radius:999px;padding:7px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;line-height:1}
.btn:hover{border-color:var(--c)}
.btn:disabled{opacity:.4;cursor:default;border-color:var(--line)}
.btn.primary{background:var(--c);border-color:var(--c);color:#fff;min-width:96px;justify-content:center}
.btn[aria-pressed="true"]{background:var(--c-soft);border-color:var(--c);color:var(--c)}
.steps{display:flex;gap:6px;flex:1;min-width:160px}
.stepbtn{flex:1;position:relative;height:30px;border:0;background:transparent;cursor:pointer;padding:0}
.stepbtn i{position:absolute;left:0;right:0;top:13px;height:5px;border-radius:3px;background:var(--line);overflow:hidden}
.stepbtn i b{position:absolute;inset:0;width:0;background:var(--c);border-radius:3px}
.stepbtn.past i b{width:100%}
.stepbtn span{position:absolute;top:-1px;left:0;font-size:11px;color:var(--mute);font-variant-numeric:tabular-nums}
.stepbtn[aria-current="step"] span{color:var(--c);font-weight:700}
select.btn{appearance:none;padding-right:14px}
.kbd{color:var(--mute);font-size:12px;margin-left:auto}
.when-pause{display:none}
body[data-playing="true"] .when-pause{display:inline}
body[data-playing="true"] .when-play{display:none}
.sec{margin-top:34px}
.sec h2{font-size:19px;margin:0 0 14px;display:flex;align-items:center;gap:10px}
.sec h2::before{content:"";width:5px;height:20px;border-radius:3px;background:var(--c)}
.points{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;list-style:none;margin:0;padding:0}
.points li{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 18px;box-shadow:var(--shadow);position:relative}
.points li .n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;background:var(--c-soft);color:var(--c);font-weight:700;font-size:14px;margin-bottom:8px}
.refs{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:6px 18px}
.refs p{margin:12px 0;display:flex;gap:10px;align-items:flex-start;color:var(--mute);font-size:15px}
.refs .ic{flex:none;margin-top:3px;color:var(--c)}
.nav2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:34px}
.nav2 a{display:block;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;color:var(--ink)}
.nav2 a:hover{border-color:var(--c);text-decoration:none}
.nav2 small{display:block;color:var(--mute)}
.nav2 .nx{text-align:right}
.nav2 .ghost{visibility:hidden}
@media (max-width:640px){.cap{font-size:15.5px}.kbd{display:none}.nav2{grid-template-columns:1fr}.crumbs .hide-s{display:none}}
"""

STOP_JS = r"""
(function(){
var root=document.documentElement,body=document.body;root.classList.add('js');
var scene=document.querySelector('.scene');
var groups=[].slice.call(scene.querySelectorAll('.s'));
var caps=[].slice.call(document.querySelectorAll('.cap'));
var N=caps.length,cur=0,playing=false,elapsed=0,dur=4000,last=0,raf=0,speed=1,voiceOn=false,speaking=false;
var $=function(id){return document.getElementById(id)};
var prev=$('prev'),next=$('next'),play=$('play'),replay=$('replay'),voice=$('voice'),spd=$('speed'),capN=$('capn'),stepsBox=$('steps'),live=$('live');
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'zh';
var ticks=[];
for(var i=0;i<N;i++){(function(k){var b=document.createElement('button');b.type='button';b.className='stepbtn';
  b.innerHTML='<span>'+(k+1)+'</span><i><b></b></i>';b.setAttribute('aria-label',(lang==='zh'?'第 ':'Step ')+(k+1)+(lang==='zh'?' 步':''));
  b.addEventListener('click',function(){go(k,true)});stepsBox.appendChild(b);ticks.push(b)})(i)}
function capText(n){var el=caps[n]&&caps[n].querySelector('.'+lang);return el?el.textContent.trim():''}
function durFor(n){var s=capText(n);var sec=lang==='zh'?s.length*0.2+1.6:s.split(/\s+/).length*0.36+1.6;return Math.max(4,sec)*1000}
function restartMotion(g){[].forEach.call(g.querySelectorAll('animateMotion'),function(a){if(reduce)return;var d=parseFloat(a.getAttribute('data-d')||'0');try{a.endElement();a.beginElementAt(d)}catch(e){}})}
function render(){
  scene.classList.remove('done');
  groups.forEach(function(g){var k=+g.getAttribute('data-n');g.classList.toggle('on',k<cur);
    if(k===cur){g.classList.remove('now');g.getBoundingClientRect();g.classList.add('now');restartMotion(g)}else g.classList.remove('now')});
  caps.forEach(function(c,k){c.classList.toggle('on',k===cur)});
  ticks.forEach(function(t,k){t.classList.toggle('past',k<cur);t.querySelector('b').style.width=k<cur?'100%':'0';if(k===cur)t.setAttribute('aria-current','step');else t.removeAttribute('aria-current')});
  capN.textContent=cur+1;prev.disabled=cur===0;next.disabled=cur===N-1;
  live.textContent=(cur+1)+' / '+N+' · '+capText(cur);
  elapsed=0;dur=durFor(cur);
  if(voiceOn)speak();
}
function finish(){stop();scene.classList.add('done');groups.forEach(function(g){g.classList.remove('on')});ticks[N-1].querySelector('b').style.width='100%'}
function tick(t){if(!playing)return;var dt=last?t-last:0;last=t;elapsed+=dt*speed;
  var p=Math.min(1,elapsed/dur);ticks[cur].querySelector('b').style.width=(p*100)+'%';
  if(p>=1&&!speaking){if(cur>=N-1){finish();return}cur++;render()}
  raf=requestAnimationFrame(tick)}
function start(){if(cur>=N-1&&elapsed>=dur||scene.classList.contains('done')){cur=0;render()}playing=true;body.setAttribute('data-playing','true');last=0;raf=requestAnimationFrame(tick);if(voiceOn&&!speaking)speak()}
function stop(){playing=false;body.setAttribute('data-playing','false');cancelAnimationFrame(raf);hush()}
function go(n,user){if(user)stop();cur=Math.max(0,Math.min(N-1,n));render()}
var synth=window.speechSynthesis;
function pickVoice(){if(!synth)return null;var vs=synth.getVoices(),p=lang==='zh'?'zh':'en';
  return vs.filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf(p)===0})[0]||null}
function hush(){if(synth){synth.cancel()}speaking=false}
function speak(){if(!synth)return;hush();var u=new SpeechSynthesisUtterance(capText(cur));var v=pickVoice();if(v)u.voice=v;
  u.lang=lang==='zh'?'zh-CN':'en-US';u.rate=Math.max(.6,Math.min(1.6,speed));speaking=true;
  u.onend=u.onerror=function(){speaking=false};synth.speak(u)}
if(!synth){voice.hidden=true}
voice.addEventListener('click',function(){voiceOn=!voiceOn;voice.setAttribute('aria-pressed',String(voiceOn));if(voiceOn){speak();if(!playing)start()}else hush()});
prev.addEventListener('click',function(){go(cur-1,true)});
next.addEventListener('click',function(){go(cur+1,true)});
play.addEventListener('click',function(){playing?stop():start()});
replay.addEventListener('click',function(){stop();cur=0;render();start()});
spd.addEventListener('change',function(){var v=parseFloat(spd.value);speed=isFinite(v)&&v>0?v:1});
document.addEventListener('keydown',function(e){var tg=e.target.tagName;if(/INPUT|SELECT|TEXTAREA/.test(tg))return;
  if(e.key===' '||e.key==='k'){if(tg==='BUTTON'&&e.key===' ')return;e.preventDefault();playing?stop():start()}
  else if(e.key==='ArrowRight'){go(cur+1,true)}else if(e.key==='ArrowLeft'){go(cur-1,true)}});
var langBtns=[].slice.call(document.querySelectorAll('[data-lang]'));
function setLang(l){lang=l;root.classList.remove('lang-zh','lang-en');root.classList.add('lang-'+l);root.lang=l==='zh'?'zh-CN':'en';
  langBtns.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-lang')===l))});
  [].forEach.call(document.querySelectorAll('a[data-href]'),function(a){a.href=a.getAttribute('data-href')+(l==='en'?'?lang=en':'')});
  try{history.replaceState(null,'',l==='en'?'?lang=en':location.pathname)}catch(e){}
  dur=durFor(cur);if(voiceOn)speak()}
langBtns.forEach(function(b){b.addEventListener('click',function(){setLang(b.getAttribute('data-lang'))})});
setLang(lang);
render();
if(reduce){finish()}else{start()}
})();
"""

LANG_BOOT = """<script>(function(){var en=new URLSearchParams(location.search).get('lang')==='en';
document.documentElement.className=en?'lang-en':'lang-zh';document.documentElement.lang=en?'en':'zh-CN';})();</script>"""

SCENE_DEFS = """<defs>
<filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#3c2d14" flood-opacity=".10"/></filter>
<marker id="ar" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--c)"/></marker>
<marker id="ar-ok" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--ok)"/></marker>
@@ICONS@@
</defs>"""
