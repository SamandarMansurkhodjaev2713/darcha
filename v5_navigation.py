"""Photographic navigation and native document transitions."""
from html import escape
from pathlib import Path


def curtain():
    # Kept as a renderer hook; navigation no longer adds a full-screen surface.
    return ''



def overlays(lang, t, c):
    url, button = c['url'], c['button']
    site = c['SITE']
    arrow = c.get('ARROW', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>')
    path = c.get('path', '')
    captions = {
        'ru': ['Фатима Арифджанова, соосновательница ICHKARI', 'Приготовление еды во дворе', 'Резная дверь дома ICHKARI', 'Выставка «Ялт-Юлт»', 'Библиотека ICHKARI'],
        'uz': ['Fatima Arifjanova, ICHKARI hammuassisi', 'Hovlida taom tayyorlash', 'ICHKARI uyining o‘ymakor eshigi', '«Yalt-yult» ko‘rgazmasi', 'ICHKARI kutubxonasi'],
        'en': ['Fatima Arifjanova, co-founder of ICHKARI', 'Cooking in the courtyard', 'The carved door at ICHKARI', 'Yalt-yult exhibition', 'The ICHKARI library'],
    }
    scenes = [('about', 'founder-fatima', 1200, 800), ('kitchen', 'cafe-kitchen', 1200, 800), ('space', 'carved-door', 1200, 800), ('events', 'yalt-yult', 643, 900), ('blog', 'library', 1400, 2100)]
    links = []
    images = []
    for i, (page, asset, width, height) in enumerate(scenes):
        label = escape(t['nav'][page])
        delivery = asset + ('-md' if (Path(__file__).parent / 'public/assets' / (asset + '-md.webp')).exists() else '')
        image = f'<img src="/assets/{delivery}.webp" width="{width}" height="{height}" alt="" loading="lazy" decoding="async">'
        thumb = image.replace(f'/assets/{delivery}.webp', f'/assets/{asset}-sm.webp')
        current = ' aria-current="page"' if page == path else ''
        links.append(f'''<a style="--item:{i};--menu-text-image:url('/assets/{delivery}.webp')" data-menu-image="{asset}" data-transition-target="{asset}" href="{url(lang,page)}"{current}><span class="menu-thumb" aria-hidden="true">{thumb}</span><span class="menu-label">{label}</span><span class="menu-picture-label" aria-hidden="true">{label}</span>{arrow}</a>''')
        images.append(f'''<figure class="menu-scene-image" data-menu-scene="{asset}" data-transition-asset="{asset}"><div class="menu-photo-mat">{image}</div><figcaption>{captions[lang][i]}</figcaption></figure>''')
    languages = ''.join(f'<a lang="{l}" hreflang="{l}" href="{url(l,path)}" {"aria-current=true" if l==lang else ""}>{n}</a>' for l,n in [('ru','Русский'),('uz','O‘zbekcha'),('en','English')])
    return f'''<dialog class="nav-dialog v5-menu" id="nav-dialog" aria-label="{t['menu']}"><div class="nav-dialog-inner"><div class="dialog-top"><a class="brand" href="{url(lang)}" aria-label="Darcha — ICHKARI"><span class="brand-name">darcha</span><img class="brand-affiliation" src="/assets/ichkari-logo.png" alt="ICHKARI" width="420" height="105"></a><button class="menu-close" data-close="nav-dialog" aria-label="{t['closeMenu']}"><span>{t['closeShort']}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg></button></div><div class="menu-body"><nav class="menu-links" aria-label="{t['menu']}">{''.join(links)}</nav><div class="menu-picture" aria-hidden="true"><div class="menu-scene">{''.join(images)}</div></div></div><div class="menu-bottom">{button(t['nav']['contacts'],url(lang,'contacts'))}<div class="menu-languages" aria-label="{t['languageChoice']}">{languages}</div><a class="menu-address" href="{site['maps']}" target="_blank" rel="noopener">{t['addressFull']}</a></div></div></dialog>
    <dialog class="gallery-dialog" id="gallery-dialog" aria-label="{t['gallery']}"><button class="dialog-close" data-close="gallery-dialog" aria-label="{t['close']}">×</button><div class="gallery-dialog-image"><img alt="" id="gallery-image" width="1600" height="2400" loading="lazy" decoding="async" src="/assets/courtyard.webp"></div><div class="gallery-controls"><button id="gallery-prev" aria-label="{t['previous']}">←</button><p id="gallery-caption" aria-live="polite"></p><span id="gallery-count"></span><button id="gallery-next" aria-label="{t['next']}">→</button></div></dialog><div class="toast" role="status" aria-live="polite"></div>'''
