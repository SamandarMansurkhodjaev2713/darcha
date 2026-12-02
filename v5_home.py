"""Darcha — cooking, a name, a house and an invitation."""
import html

COPY = {
    'ru': {
        'table': 'За общим<br>столом', 'tableLabel': 'Кухня Darcha',
        'tableBody': 'Шавля, мастава, самса, сезонные фрукты, чай с вареньем. Простая домашняя еда, которую готовят небольшими партиями.',
        'tablePhoto': 'За столами во дворе', 'cookPhoto': 'Кухня во дворе', 'fruitPhoto': 'Сезонные плоды',
        'window': 'Окно<br>между дворами', 'windowShort': 'Darcha — окошко',
        'roomTitle': 'Из двора<br>в комнаты', 'roomHint': 'Выберите, куда заглянуть',
        'roomNames': ['Двор','Библиотека','Текстиль','Разлука'],
        'roomStories': ['Столы и топчаны под деревом хурмы. Здесь находится кафе Darcha.', 'Книги об искусстве, керамика и текстиль в бывшей гостиной дома.', 'Предметы, связанные со свадьбой и семейным бытом, в комнате молодожёнов.', 'Семейные фотографии, дневники и вещи — в спальне старшего поколения.'],
        'openPhoto': 'Рассмотреть фотографию', 'allRooms': 'Прогулка по дому',
        'cabinetTitle': 'Дом и его<br>предметы', 'cabinetBody': 'Музей, галерея, открытая библиотека и Darcha — в одном доме.',
        'objectTitles': ['Текстиль','Керамика','Дом'],
        'objectTexts': ['Исторический текстиль XIX–XX веков — часть собрания ICHKARI.', 'Посуда и керамика соседствуют с книгами, тканями и семейными вещами.', 'Экспозиция проходит через темы встречи, брака, разлуки и памяти.'],
        'posterHeading': 'В ICHKARI', 'visitStreet': 'Беларик,<br>30А', 'visitHeading': 'Заглядывайте в гости',
        'call': 'Позвонить', 'photoCredit': 'Фото: Евгений Сорочин / Gazeta', 'materials': 'Фотографии и материалы',
        'captionLibrary': 'Библиотека', 'captionTextile': 'Текстиль и керамика', 'captionParting': '«Разлука». Семейный стол',
    },
    'uz': {
        'table': 'Bir dasturxon<br>atrofida', 'tableLabel': 'Darcha oshxonasi',
        'tableBody': 'Shavla, mastava, somsa, mavsumiy mevalar, murabbo bilan choy. Oz-ozdan tayyorlanadigan oddiy uy taomlari.',
        'tablePhoto': 'Hovlidagi dasturxonlar', 'cookPhoto': 'Hovlidagi oshxona', 'fruitPhoto': 'Mavsumiy mevalar',
        'window': 'Hovlilar<br>orasidagi darcha', 'windowShort': 'Darcha',
        'roomTitle': 'Hovlidan<br>xonalarga', 'roomHint': 'Qayerga qarashni tanlang',
        'roomNames': ['Hovli','Kutubxona','Matolar','Ayriliq'],
        'roomStories': ['Xurmo daraxti ostidagi stollar va so‘rilar. Darcha kafesi shu yerda joylashgan.', 'Uyning sobiq mehmonxonasida san’at kitoblari, kulolchilik buyumlari va matolar.', 'Kelinxonada to‘y va oilaviy hayotga oid buyumlar.', 'Katta avlod yotoqxonasida oilaviy suratlar, kundaliklar va buyumlar.'],
        'openPhoto': 'Suratni kattalashtirish', 'allRooms': 'Uy bo‘ylab sayr',
        'cabinetTitle': 'Uy va<br>uning buyumlari', 'cabinetBody': 'Muzey, galereya, ochiq kutubxona va Darcha — bir uyda.',
        'objectTitles': ['Matolar','Kulolchilik','Uy'],
        'objectTexts': ['XIX–XX asrlarga oid matolar ICHKARI to‘plamining bir qismi.', 'Idish va kulolchilik buyumlari kitoblar, matolar va oilaviy buyumlar bilan yonma-yon.', 'Ekspozitsiya uchrashuv, nikoh, ayriliq va xotira mavzularidan o‘tadi.'],
        'posterHeading': 'ICHKARIda', 'visitStreet': 'Belariq,<br>30A', 'visitHeading': 'Mehmon bo‘lib keling',
        'call': 'Qo‘ng‘iroq qilish', 'photoCredit': 'Foto: Yevgeniy Sorochin / Gazeta', 'materials': 'Suratlar va materiallar',
        'captionLibrary': 'Kutubxona', 'captionTextile': 'Matolar va kulolchilik', 'captionParting': '«Ayriliq». Oilaviy dasturxon',
    },
    'en': {
        'table': 'Around<br>the table', 'tableLabel': 'Darcha kitchen',
        'tableBody': 'Shavlya, mastava, samsa, seasonal fruit and tea with jam. Simple home cooking, prepared in small batches.',
        'tablePhoto': 'At the courtyard tables', 'cookPhoto': 'Cooking in the courtyard', 'fruitPhoto': 'Seasonal fruit',
        'window': 'A window<br>between courtyards', 'windowShort': 'Darcha — a small window',
        'roomTitle': 'From courtyard<br>to rooms', 'roomHint': 'Choose where to look',
        'roomNames': ['Courtyard','Library','Textiles','Parting'],
        'roomStories': ['Tables and tapchans beneath a persimmon tree. This is where you will find Darcha.', 'Art books, ceramics and textiles in the former living room.', 'Objects of marriage and family life in the newlyweds’ room.', 'Family photographs, diaries and belongings in the older generation’s bedroom.'],
        'openPhoto': 'Enlarge photograph', 'allRooms': 'A walk through the house',
        'cabinetTitle': 'A house and<br>its objects', 'cabinetBody': 'A museum, gallery, open library and Darcha — in one house.',
        'objectTitles': ['Textiles','Ceramics','The house'],
        'objectTexts': ['Historical textiles from the 19th and 20th centuries form part of ICHKARI’s collection.', 'Ceramics and tableware sit alongside books, fabrics and family belongings.', 'The exhibition moves through meeting, marriage, parting and memory.'],
        'posterHeading': 'At ICHKARI', 'visitStreet': 'Belarik,<br>30A', 'visitHeading': 'Come over for a visit',
        'call': 'Call us', 'photoCredit': 'Photography: Evgeny Sorochin / Gazeta', 'materials': 'Photography and materials',
        'captionLibrary': 'Library', 'captionTextile': 'Textiles and ceramics', 'captionParting': '“Parting”. A family table',
    }
}

GALLERY = ['cafe-courtyard','courtyard','cafe-guests','library-room','library','marriage','painted-wood','separation-1','separation-2','newspapers','cafe-veranda']


INTERFACE = {
 'ru': {'kitchen':'Кухня Darcha','kitchenLink':'О кухне','meaning':'Окошко между дворами','address':'Адрес','visit':'Заглядывайте<br>в гости','more':'Подробнее','photo':'Фотография','enlarge':'Увеличить','detail':'Рассмотреть','loadError':'Фотография не загрузилась. Попробуйте выбрать её ещё раз.','empty':'Новая программа появится здесь.'},
 'uz': {'kitchen':'Darcha oshxonasi','kitchenLink':'Oshxona haqida','meaning':'Hovlilar orasidagi tuynuk','address':'Manzil','visit':'Mehmon<br>bo‘lib keling','more':'Batafsil','photo':'Surat','enlarge':'Kattalashtirish','detail':'Yaqinroq ko‘rish','loadError':'Surat yuklanmadi. Uni yana tanlab ko‘ring.','empty':'Yangi dastur shu yerda paydo bo‘ladi.'},
 'en': {'kitchen':'Darcha kitchen','kitchenLink':'Explore the kitchen','meaning':'A window between courtyards','address':'Address','visit':'Come over<br>for a visit','more':'Discover','photo':'Photograph','enlarge':'Enlarge','detail':'Take a closer look','loadError':'The photograph could not load. Please select it again.','empty':'The next programme will appear here.'},
}
ROOM_GROUPS = [['cafe-courtyard','courtyard','cafe-guests','cafe-veranda'],['library-room','library'],['marriage','painted-wood'],['separation-1','separation-2','newspapers']]
# A second, separately photographed view. Never enlarge an invented detail.
ROOM_COMPANIONS = [[3,0,3,0],[1,0],[1,0],[1,0,1]]
OBJECT_DETAIL = {
    'ru': {'open':'Рассмотреть роспись','close':'Свернуть','whole':'Роспись по дереву','detail':'Фрагмент росписи'},
    'uz': {'open':'Naqshlarni yaqindan ko‘rish','close':'Yopish','whole':'Yog‘ochdagi naqshlar','detail':'Naqshning bir qismi'},
    'en': {'open':'Look at the painted wood','close':'Close detail','whole':'Painted wood','detail':'A detail of the painted panel'},
}

def credit(lang):
    # Provenance is retained in asset-metadata.json and SOURCES.md.
    return ''

def meal_scene(lang,t,c):
    x=COPY[lang]; u=INTERFACE[lang]
    kitchen_link=c['button'](u['kitchenLink'],c['url'](lang,'kitchen'),secondary=True,extra='data-transition-target="cafe-kitchen"')
    return f'''<section class="v5-meal v5-section" id="kitchen" data-section-key="home-kitchen" data-header-theme="dark" data-v5-scene="meal" aria-labelledby="table-title">
      <div class="wrap">
        <div class="v6-kitchen-heading"><h2 class="v5-display" id="table-title">{c['motion_title'](u['kitchen'])}</h2>{kitchen_link}</div>
        <div class="v6-kitchen-grid">
          <figure class="v6-kitchen-photo" data-transition-asset="cafe-kitchen"><a href="{c['url'](lang,'kitchen')}" data-transition-target="cafe-kitchen" aria-label="{html.escape(u['kitchenLink'],quote=True)}">{c['picture']('cafe-kitchen',t,sizes='(max-width: 760px) 100vw, 56vw')}</a></figure>
          <div class="v6-today"><h3>{t['today']}</h3><p>{t['todayBody']}</p>{c['button'](t['contactTeam'],c['SITE']['phoneHref'])}</div><p class="v6-kitchen-story">{x['tableBody']}</p><div class="v6-kitchen-mobile-link">{kitchen_link}</div>
        </div>
      </div>
    </section>'''

def exchange_scene(lang,t,c):
    u=INTERFACE[lang]
    return f'''<section class="v5-exchange v5-section" id="name" data-section-key="home-name" data-v5-scene="name" aria-labelledby="exchange-title">
      <div class="wrap">
        <div class="v6-name-heading"><h2 class="v6-name-word reveal lines" id="exchange-title">{c['motion_title']('Darcha')}<span class="v6-name-meaning">{u['meaning']}</span></h2><div class="v6-name-copy reveal v7-copy-arrival"><p>{t['windowBody']}</p>{c['button'](t['nav']['about'],c['url'](lang,'about'),secondary=True)}</div></div>
        <figure class="v6-name-photo">{c['picture']('house-entrance',t,sizes='100vw')}</figure>
      </div>
    </section>'''

def room_browser(lang,t,c,full=False):
    x=COPY[lang]; u=INTERFACE[lang]; pic=c['picture']; tabs=[]; panels=[]
    for i,group in enumerate(ROOM_GROUPS):
        name=x['roomNames'][i]; lead=group[0]; group_ids=','.join(str(GALLERY.index(n)) for n in group)
        tabs.append(f'''<button class="v5-room-tab" id="room-tab-{i}" type="button" role="tab" aria-selected="{'true' if i==0 else 'false'}" aria-controls="room-panel-{i}" tabindex="{0 if i==0 else -1}" data-room="{i}" style="--room-order:{i}"><span class="v9-room-glimpse" aria-hidden="true">{pic(lead,t,sizes='90px')}</span><span class="v5-room-tab-title">{name}</span><span class="v6-room-tab-indicator" aria-hidden="true">{c['FORWARD']}</span></button>''')
        slides=[]; thumbs=[]; details=[]
        for j,n in enumerate(group):
            label=html.escape(f'{u["photo"]} {j+1}: {t["imageAlt"].get(n,name)}',quote=True)
            caption=html.escape(t['photoCaptions'].get(n,t['imageAlt'].get(n,name)),quote=True)
            slides.append(f'''<div class="v6-room-slide" data-room-slide="{j}" data-photo-caption="{caption}" data-transition-asset="{n}" {'hidden' if j else ''}><button type="button" class="v6-room-enlarge" data-gallery="{GALLERY.index(n)}" data-gallery-group="{group_ids}" aria-label="{html.escape(u['enlarge']+': '+t['imageAlt'].get(n,name),quote=True)}">{pic(n,t,sizes='(max-width: 760px) 100vw, (max-width: 1040px) 65vw, 49vw')}<span class="v6-enlarge-label">{u['enlarge']}{c['ARROW']}</span></button></div>''')
            thumbs.append(f'''<button type="button" class="v6-room-thumb" data-room-thumb="{j}" aria-label="{label}" aria-pressed="{'true' if j==0 else 'false'}">{pic(n,t,sizes='120px')}</button>''')
            companion=group[ROOM_COMPANIONS[i][j]]
            companion_caption=html.escape(t['photoCaptions'].get(companion,t['imageAlt'].get(companion,name)),quote=True)
            details.append(f'''<figure class="v9-room-detail" data-room-detail="{j}" {'hidden' if j else ''}><button type="button" data-gallery="{GALLERY.index(companion)}" data-gallery-group="{group_ids}" aria-label="{html.escape(u['detail']+': '+t['imageAlt'].get(companion,name),quote=True)}">{pic(companion,t,sizes='(max-width: 760px) 1px, 23vw')}<span class="v9-detail-label">{u['detail']}{c['ARROW']}</span></button><figcaption>{companion_caption}</figcaption></figure>''')
        panels.append(f'''<div class="v5-room-panel" id="room-panel-{i}" role="tabpanel" aria-labelledby="room-tab-{i}" tabindex="0" data-room-panel="{i}" {'hidden' if i else ''}>
          <div class="v9-room-photographs"><div class="v9-room-primary"><div class="v6-room-stage" data-room-stage>{''.join(slides)}</div><p class="v9-room-photo-caption" data-room-caption>{html.escape(t['photoCaptions'].get(lead,name))}</p></div><div class="v9-room-detail-stage">{''.join(details)}</div></div>
          <div class="v6-room-toolbar"><div class="v6-room-thumbnails" aria-label="{html.escape(name,quote=True)}">{''.join(thumbs)}</div><div class="v6-room-controls"><button type="button" data-room-prev aria-label="{t['previous']}">{c['FORWARD']}</button><span class="v6-room-count" aria-live="polite" aria-atomic="true"><span data-room-count>1</span><span aria-hidden="true"> / </span><span>{len(group)}</span></span><button type="button" data-room-next aria-label="{t['next']}">{c['FORWARD']}</button></div></div>
          <p class="v5-room-description">{x['roomStories'][i]}</p>
        </div>''')
    return f'''<div class="v5-room-browser reveal v7-room-arrival {'v5-room-browser--full wrap' if full else ''}" data-room-browser="house" data-section-key="rooms-gallery">
      <div class="v5-room-selector"><p class="v5-label">{x['roomHint']}</p><div class="v5-room-tabs" role="tablist" aria-label="{t['nav']['space']}">{''.join(tabs)}</div></div>
      <div class="v5-room-panels">{''.join(panels)}<p class="v9-room-error" data-room-error role="status" hidden>{u['loadError']}</p></div></div>'''

def rooms_scene(lang,t,c):
    x=COPY[lang]
    return f'''<section class="v5-rooms v5-section" id="space" data-section-key="home-rooms" data-v5-scene="rooms" aria-labelledby="rooms-title"><div class="wrap"><div class="v5-room-heading"><h2 class="v5-display reveal lines" id="rooms-title">{c['motion_title'](x['roomTitle'])}</h2>{c['button'](x['allRooms'],c['url'](lang,'space'),secondary=True)}</div>{room_browser(lang,t,c)}</div></section>'''

def cabinet_scene(lang,t,c):
    x=COPY[lang]; detail=OBJECT_DETAIL[lang]
    notes=''.join(f'<div><dt>{title}</dt><dd>{x["objectTexts"][i]}</dd></div>' for i,title in enumerate(x['objectTitles']))
    return f'''<section class="v5-cabinet v5-section" id="ichkari" data-section-key="home-ichkari" data-v5-scene="cabinet" aria-labelledby="cabinet-title"><div class="v5-cabinet-stage wrap">
      <div class="v5-cabinet-top"><img src="/assets/ichkari-logo.png" alt="ICHKARI" width="420" height="105" loading="lazy"><p>{t['institutionText']}</p></div>
      <div class="v5-cabinet-grid"><div class="v5-cabinet-copy"><h2 class="v5-display reveal lines" id="cabinet-title">{c['motion_title'](x['cabinetTitle'])}</h2><p class="v5-cabinet-intro">{x['cabinetBody']}</p><dl class="v6-object-notes reveal v7-notes-arrival">{notes}</dl>{c['textlink'](t['sourceFull'],c['SITE']['source'],True)}</div>
      <figure class="v5-object-vitrine reveal v7-object-arrival"><div class="v5-object-film"><video class="lazy-film" muted loop playsinline preload="none" poster="/assets/keyvisual.webp" aria-label="{t['imageAlt']['keyvisual']}"><source data-src="/assets/ichkari-film-original.mp4" type='video/mp4; codecs="hvc1"'><source data-src="/assets/ichkari-film.mp4" type="video/mp4"></video></div></figure></div>
      <details class="v9-object-study" data-detail-key="painted-wood"><summary><span>{detail['open']}</span>{c['FORWARD']}</summary><div class="v9-object-study-content"><figure class="v9-study-overview"><div class="v9-study-image">{c['picture']('painted-wood',t,sizes='(max-width: 760px) 100vw, 52vw')}<span class="v9-study-selection" aria-hidden="true"></span></div><figcaption>{detail['whole']}</figcaption></figure><figure class="v9-study-detail"><div class="v9-study-crop">{c['picture']('painted-wood',t,sizes='1200px')}</div><figcaption>{detail['detail']}</figcaption></figure><button type="button" class="v9-object-study-close" data-detail-close>{detail['close']}{c['FORWARD']}</button></div></details>
    </div></section>'''

def select_home_events(events,status):
    dated=sorted([e for e in events if status(e)=='upcoming'],key=lambda e:(e.get('date',''),e.get('time','')))
    ongoing=[e for e in events if status(e)=='ongoing']
    # Reserve space for a continuing exhibition, then fill from the nearest dates.
    exhibition=next((e for e in ongoing if e['ru'].get('kind')=='Выставка'),None)
    chosen=dated[:2] if exhibition else dated[:3]
    if exhibition: chosen.append(exhibition)
    for e in dated+ongoing:
        if len(chosen)>=3: break
        if e not in chosen: chosen.append(e)
    return chosen

def posters_scene(lang,t,c):
    x=COPY[lang]; u=INTERFACE[lang]; selected=select_home_events(c['DATA']['events'],c['status']); ids={e['slug'] for e in selected}
    # Keep all currently valid entries in the DOM so an expiring card can be replaced.
    eligible=selected+[e for e in c['DATA']['events'] if c['status'](e)!='archive' and e['slug'] not in ids]
    cards=[]
    for i,e in enumerate(eligible):
        v=e[lang]; time=f' · {e["time"]}' if e['time'] else ''
        cards.append(f'''<article class="v5-wall-poster reveal v7-poster-arrival" data-event-type="{c['status'](e)}" data-event-date="{e.get('date','')}" data-event-time="{e.get('time','')}" data-event-end="{e.get('end','')}" data-home-exhibition="{'true' if e['ru'].get('kind')=='Выставка' else 'false'}" data-poster-slot="{min(i,2)}" style="--poster-i:{min(i,2)}" {'hidden' if e['slug'] not in ids else ''}><a href="{c['url'](lang,e['slug'])}" data-transition-target="{e['image']}"><div class="v5-wall-print" data-transition-asset="{e['image']}">{c['picture'](e['image'],t,sizes='(max-width: 760px) 90vw, 36vw')}<span aria-hidden="true">{c['ARROW']}</span></div><div class="v5-wall-caption"><p>{v['dateLabel']}{time}</p><h3>{v['title']}</h3><span>{v['kind']}</span><span class="v6-poster-link">{u['more']}{c['FORWARD']}</span></div></a></article>''')
    return f'''<section class="v5-posterwall v5-section" id="programme" data-section-key="home-programme" data-v5-scene="posters" aria-labelledby="posters-title"><div class="wrap"><div class="v5-posterwall-heading"><div><h2 class="v5-display reveal lines" id="posters-title">{c['motion_title'](x['posterHeading'])}</h2><p>{t['programmeIntro']}</p></div>{c['button'](t['allEvents'],c['url'](lang,'events'),secondary=True)}</div><div class="v5-posterwall-layout" data-home-events>{''.join(cards)}</div><p data-home-events-empty {'hidden' if selected else ''}>{u['empty']}</p></div></section>'''

def visit_final(lang,t,c,compact=False):
    x=COPY[lang]; u=INTERFACE[lang]; site=c['SITE']
    return f'''<section class="v5-visit v5-section {'v5-visit--compact' if compact else ''}" id="visit" data-section-key="visit" data-header-theme="dark" data-v5-scene="visit"><div class="v5-visit-inner wrap">
      <div class="v5-visit-heading"><h2 class="v5-display reveal lines">{c['motion_title'](u['visit'])}</h2></div>
      <figure class="v5-visit-photo reveal v7-photo-arrival">{c['picture']('cafe-veranda',t,sizes='(max-width: 760px) 100vw, 60vw')}<figcaption>{html.escape(t['photoCaptions'].get('cafe-veranda',''))}</figcaption></figure>
      <div class="v5-visit-information"><div class="v5-visit-address"><p class="v6-address-label">{u['address']}</p><address>{t['addressFull']}</address><p>{t['visitNote']}</p></div><div class="v5-visit-actions">{c['button'](t['route'],site['maps'],external=True)}{c['button'](x['call'],site['phoneHref'],secondary=True)}{c['button']('Instagram',site['instagram'],secondary=True,external=True)}</div></div>
    </div></section>'''

def after_intro(lang,t,c):
    return '<div class="v5-home">'+exchange_scene(lang,t,c)+rooms_scene(lang,t,c)+cabinet_scene(lang,t,c)+posters_scene(lang,t,c)+visit_final(lang,t,c)+'</div>'

def footer(lang,t,c):
    site=c['SITE']; url=c['url']
    nav=''.join(f'<a href="{url(lang,p)}">{t["nav"][p]}</a>' for p in ['about','kitchen','space','events','blog','contacts'])
    return f'''<footer class="v5-footer" data-section-key="footer"><div class="wrap v5-footer-grid"><a class="v5-footer-brand" href="{url(lang)}"><span>darcha</span><img src="/assets/ichkari-logo.png" alt="ICHKARI" width="420" height="105" loading="lazy"></a><nav aria-label="{t['menu']}">{nav}</nav><div class="v5-footer-contact"><a href="{site['phoneHref']}">{site['phone']}</a><a href="mailto:{site['email']}">{site['email']}</a><a href="{site['instagram']}" target="_blank" rel="noopener">Instagram ↗</a></div></div><div class="wrap v5-footer-bottom"><span>Darcha · ICHKARI</span><a href="#page-top">{t['backTop']} ↑</a></div></footer>'''
