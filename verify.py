# -*- coding: utf-8 -*-
"""Static build checks (standard library + BeautifulSoup available in QA environment)."""
import sys, pathlib, subprocess, tempfile
from bs4 import BeautifulSoup
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent/'build'))
from routes import ROUTES
from logos import VENDORS, logo_url
from brand import ICON_PATHS, brand_url
from build import MODULE_SERVICES
from cast import CAST
P=pathlib.Path(__file__).resolve().parent
# 首页 10 个房间（房间 id），以及对应的路线目录（案例房间 oss 的路线目录是 cases）
ROOMS=['foundry','rag','agents','ai-services','capacity','eval','fde','oss','m365','github']
ROUTE_DIR={'oss':'cases'}
expected_logo_urls = {logo_url(slug) for slug in VENDORS}
expected_brand_urls = {brand_url(key) for key in ICON_PATHS}
assert len(expected_logo_urls)==13 and None not in expected_logo_urls
assert len(expected_brand_urls)==len(ICON_PATHS) and '' not in expected_brand_urls
seen_logo_urls = set()
seen_brand_urls = set()
SUB={r['id']:r for r in ROUTES}
assert set(SUB)=={ROUTE_DIR.get(m,m) for m in ROOMS}, 'route ids do not match rooms'
assert sum(len(r['stations']) for r in ROUTES)==48
assert sum(len(s['caps']) for r in ROUTES for s in r['stations'])==172
PAGES=[P/'index.html']+[P/ROUTE_DIR.get(m,m)/'index.html' for m in ROOMS]
for path in PAGES:
    html=path.read_text(encoding='utf-8');s=BeautifulSoup(html,'html.parser')
    assert '<!doctype html>' in html.lower()
    assert not s.find(['script','link'],src=True) and not s.find('link',href=True),'External script or stylesheet'
    for slot in s.select('.logo-slot[data-logo]'):
        slug=slot['data-logo']
        if not slug:continue
        image=slot.find('image', href=True)
        assert image and image['href']==logo_url(slug),(path, slug, 'missing or incorrect logo')
        seen_logo_urls.add(image['href'])
    for image in s.select('image[href]'):
        href=image['href']
        if href.startswith(('http:', 'https:')):
            assert href in expected_logo_urls or href in expected_brand_urls,(path, 'unexpected external image', href)
            if href in expected_brand_urls:
                assert image.get('preserveaspectratio')=='xMidYMid meet',(path, 'brand icon aspect ratio', href)
                seen_brand_urls.add(href)
    assert 'localStorage' not in html and 'speechSynthesis' not in html
    assert '从这里开始' not in html and '星河科技' not in html
    assert 'lang-en' in html and 'lang-zh' in html
    assert len([n for n in s.select('[id]') if n['id']])==len(set(n['id'] for n in s.select('[id]'))),'duplicate IDs'
    for a in s.find_all('a',href=True):
        h=a['href'];
        if h.startswith(('http:','https:','#','mailto:')):continue
        local=(path.parent/h.split('#')[0].split('?')[0]).resolve()
        assert local.is_file(),(path,h)
    scripts='\n'.join(t.text for t in s.find_all('script'))
    with tempfile.NamedTemporaryFile(suffix='.js',mode='w',delete=False) as tmp:tmp.write(scripts);name=tmp.name
    res=subprocess.run(['node','--check',name],capture_output=True,text=True)
    pathlib.Path(name).unlink()
    assert res.returncode==0,(path,res.stderr)
    if path==P/'index.html':
        assert len(s.select('.floor-room'))==10
        cards=s.select('.r-card')
        assert len(cards)==10
        for card in cards:
            room=card['data-route']
            assert card['href']==room+'/index.html' and room in SUB,(card['href'],'route card link')
            module='oss' if room=='cases' else room
            expected=[brand_url(key) for key in MODULE_SERVICES[module]]
            assert all(expected),(module,'unknown brand icon alias')
            images=[image['href'] for image in card.select('.svc-row image[href]')]
            assert images==expected,(module,'missing or incorrect service icons',images,expected)
        for rid in ROOMS:
            room=s.select_one('.floor-room[data-room="%s"]'%rid)
            assert room and room.select_one('.bub'),(rid,'room dialogue bubble missing')
        assert '.floor-room .bub{opacity:0;' in html,'room dialogue bubbles must be hidden by default'
        assert '.floor-room:hover .bub' in html and '.floor-room:focus-visible .bub' in html,'room dialogue bubbles must appear on hover and keyboard focus'
        mascot=s.select_one('[data-character="mascot"]')
        assert mascot and 'walkC' in mascot.get('class',[]),'mascot must move across the hallway'
        walker=mascot.select_one('.ppl.walk')
        assert walker and len(walker.select('.leg'))==2,'mascot must use a walking pose'
        assert walker.select_one('.logo-slot[data-logo="%s"] image[href="%s"]' %
                                 (CAST['daniel']['logo'],logo_url(CAST['daniel']['logo']))),'mascot logo missing'
        assert 'scale(0.85 0.85)' in walker['transform'],'mascot scale differs from hallway characters'
    else:
        rid=path.parent.name;r=SUB[rid]
        assert s.select_one('meta[name="route-id"]')['content']==rid,(rid,'route-id meta')
        stops=s.select('.stop')
        assert [b['data-slug'] for b in stops]==[x['slug'] for x in r['stations']],(rid,'stop slugs')
        panels=s.select('.panel')
        assert len(panels)==len(r['stations']),(rid,'panel count')
        for panel,st in zip(panels,r['stations']):
            assert panel.get('id')=='p-'+st['slug'],(rid,'panel id')
            groups=panel.select('.scene .s');caps=panel.select('.cap')
            assert len(groups)==len(caps)==len(st['caps']),(rid,st['slug'],'frame/caption count')
        assert sum(len(p.select('.cap')) for p in panels)==sum(len(st['caps']) for st in r['stations'])
        assert not s.select('a[href*="stops/"]'),(rid,'legacy link')
assert seen_logo_urls==expected_logo_urls,('Logo URLs missing from site', expected_logo_urls-seen_logo_urls)
assert seen_brand_urls==expected_brand_urls,('Brand icon URLs missing from site', expected_brand_urls-seen_brand_urls)
print('PASS: 11 HTML files, 10 rooms, 48 stations, 172 frames, 13 vendor logos, 20 service icons, 11 JS syntax checks')
