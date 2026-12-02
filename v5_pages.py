"""Editorial templates for Darcha: people, food, rooms and the cultural programme.

Shared rendering helpers are injected by build.py, so these templates never run
or write a build themselves. Existing source copy remains in content.json.
"""
import html
import re

ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>'
POSTERS = {'sawt-poster', 'yalt-yult', 'teni-moego-doma', 'maksud-askarov'}
COPY = {
    'ru': {
        'founder': 'Фатима Арифджанова', 'founderRole': 'Соосновательница ICHKARI',
        'peopleTitle': 'Люди и дом',
        'founderBody': 'Для ICHKARI Фатима Арифджанова выбрала три соседних дома в махалле, где прошло её детство.',
        'founderMore': 'Искусствовед и культурный продюсер, она собирает современное искусство и этнографические предметы Узбекистана. В ICHKARI эта работа соединяет выставки, личные истории и повседневную жизнь дома.',
        'houseMore': 'В бывшей гостиной устроена библиотека. Другие комнаты знакомят с семейной жизнью через текстиль, керамику, фотографии и личные вещи. Darcha продолжает эту историю во дворе — за приготовлением еды и общим столом.',
        'addressLabel': 'Адрес',
        'houseTitle': 'Дом на Беларик',
        'houseBody': 'Дворы, библиотека, выставки и кафе соединены в одном пространстве. В комнатах сохранены двери, окна и детали старого дома.',
        'kitchenPhoto': 'Кухня Darcha во дворе ICHKARI',
        'tablePhoto': 'За столами во дворе',
        'verandaPhoto': 'Стол у окон веранды',
        'fruitPhoto': 'Сезонные фрукты во дворе',
        'doorPhoto': 'Резная дверь дома',
        'homeKitchen': 'Домашняя кухня',
        'kitchenFact': 'Готовят небольшими партиями. Когда одно блюдо заканчивается, появляется другое.',
        'foodExamples': 'Шавля, мастава, самса, чай с вареньем — блюда и напитки, о которых рассказывает основательница.',
        'ingredients': 'Продукты и сезон',
        'ingredientsBody': 'Локальные продукты, сезонные фрукты и знакомые вкусы — основа подхода Darcha.',
        'noFixedMenu': 'Меню меняется',
        'current': 'Сейчас и скоро', 'archive': 'Прошедшие события',
        'allProgramme': 'Все', 'programmeCount': 'Событий',
        'insideHouse': 'Внутри дома',
        'programme': 'Афиша<br>ICHKARI',
        'archiveIntro': 'Лекции, встречи и концерты из программы ICHKARI.',
        'eventDetails': 'О событии',
        'poster': 'Афиша ICHKARI',
        'visitCafe': 'Darcha находится в том же дворе.',
        'journalTitle': 'Публикации',
        'journalSub': 'Из жизни ICHKARI',
        'readSource': 'Читать на сайте ICHKARI',
        'related': 'Ещё о ICHKARI',
        'archiveNote': 'Публикация из архива. Дата события сохранена по оригиналу.',
        'call': 'Позвонить', 'instagram': 'Instagram',
        'contactTitle': 'В гости<br>на Беларик',
        'entrancePhoto': 'Вход в ICHKARI с улицы Беларик',
        'contactCaption': 'Darcha — во дворе ICHKARI',
        'contactChannel': 'Команда ICHKARI',
        'mapChoice': 'Открыть карту',
        'updates': 'Публикации<br>и новости',
        'updatesBody': 'Истории и программа — на сайте и в Instagram ICHKARI.',
        'spaceRoute': 'Двор и комнаты',
    },
    'uz': {
        'founder': 'Fotima Arifjonova', 'founderRole': 'ICHKARI hammuassisi',
        'peopleTitle': 'Insonlar va uy',
        'founderBody': 'ICHKARI uchun Fotima Arifjonova bolaligi o‘tgan mahalladagi uchta qo‘shni uyni tanlagan.',
        'founderMore': 'San’atshunos va madaniy prodyuser sifatida u O‘zbekiston zamonaviy san’ati va etnografik buyumlarini to‘playdi. ICHKARIda bu faoliyat ko‘rgazmalar, shaxsiy hikoyalar va uyning kundalik hayotini birlashtiradi.',
        'houseMore': 'Avvalgi mehmonxonada kutubxona tashkil etilgan. Boshqa xonalarda matolar, sopol buyumlar, suratlar va shaxsiy ashyolar orqali oilaviy hayot bilan tanishish mumkin. Darcha bu hikoyani hovlida, taom tayyorlash va umumiy dasturxon atrofida davom ettiradi.',
        'addressLabel': 'Manzil',
        'houseTitle': 'Belariqdagi uy',
        'houseBody': 'Hovlilar, kutubxona, ko‘rgazmalar va kafe bir makonda birlashgan. Xonalarda eski uyning eshiklari, derazalari va ayrim detallari saqlangan.',
        'kitchenPhoto': 'ICHKARI hovlisidagi Darcha oshxonasi',
        'tablePhoto': 'Hovlidagi dasturxon atrofida',
        'verandaPhoto': 'Ayvon derazalari yonidagi dasturxon',
        'fruitPhoto': 'Hovlidagi mavsumiy mevalar',
        'doorPhoto': 'Uyning o‘ymakor eshigi',
        'homeKitchen': 'Uy taomlari',
        'kitchenFact': 'Taomlar oz-ozdan tayyorlanadi. Bir taom tugagach, uning o‘rniga boshqasi tayyorlanadi.',
        'foodExamples': 'Shavla, mastava, somsa, murabboli choy — asoschi suhbatida tilga olingan taom va ichimliklar.',
        'ingredients': 'Mahsulotlar va mavsum',
        'ingredientsBody': 'Mahalliy mahsulotlar, mavsumiy mevalar va tanish ta’mlar Darcha yondashuvining asosini tashkil etadi.',
        'noFixedMenu': 'Taomlar almashib turadi',
        'current': 'Hozir va tez kunda', 'archive': 'O‘tgan tadbirlar',
        'allProgramme': 'Barchasi', 'programmeCount': 'Tadbirlar',
        'insideHouse': 'Uy ichida',
        'programme': 'ICHKARI<br>afishasi',
        'archiveIntro': 'ICHKARI dasturidan ma’ruzalar, uchrashuvlar va konsertlar.',
        'eventDetails': 'Tadbir haqida',
        'poster': 'ICHKARI afishasi',
        'visitCafe': 'Darcha ham shu hovlida joylashgan.',
        'journalTitle': 'Maqolalar',
        'journalSub': 'ICHKARI hayotidan',
        'readSource': 'ICHKARI saytida o‘qish',
        'related': 'ICHKARI haqida yana',
        'archiveNote': 'Arxiv nashri. Tadbir sanasi asl manbadagidek saqlangan.',
        'call': 'Qo‘ng‘iroq qilish', 'instagram': 'Instagram',
        'contactTitle': 'Belariqqa<br>mehmonga',
        'entrancePhoto': 'Belariq ko‘chasidan ICHKARIga kirish',
        'contactCaption': 'Darcha — ICHKARI hovlisida',
        'contactChannel': 'ICHKARI jamoasi',
        'mapChoice': 'Xaritani ochish',
        'updates': 'Maqolalar<br>va yangiliklar',
        'updatesBody': 'Hikoyalar va dastur — ICHKARI saytida va Instagram sahifasida.',
        'spaceRoute': 'Hovli va xonalar',
    },
    'en': {
        'founder': 'Fatima Arifjanova', 'founderRole': 'Co-founder of ICHKARI',
        'peopleTitle': 'People and a house',
        'founderBody': 'For ICHKARI, Fatima Arifjanova chose three neighbouring houses in the mahalla where she grew up.',
        'founderMore': 'An art historian and cultural producer, she collects contemporary art and ethnographic objects from Uzbekistan. At ICHKARI, this work brings together exhibitions, personal stories and the everyday life of a house.',
        'houseMore': 'The former living room now holds a library. Other rooms explore family life through textiles, ceramics, photographs and personal belongings. Darcha continues that story in the courtyard, through cooking and a shared table.',
        'addressLabel': 'Address',
        'houseTitle': 'The house on Belarik',
        'houseBody': 'Courtyards, a library, exhibitions and a café share one space. The rooms retain doors, windows and details of the old house.',
        'kitchenPhoto': 'Darcha’s kitchen in the ICHKARI courtyard',
        'tablePhoto': 'At the courtyard tables',
        'verandaPhoto': 'A table by the veranda windows',
        'fruitPhoto': 'Seasonal fruit in the courtyard',
        'doorPhoto': 'The house’s carved wooden door',
        'homeKitchen': 'Home cooking',
        'kitchenFact': 'Dishes are prepared in small batches. When one runs out, another takes its place.',
        'foodExamples': 'Shavlya, mastava, samsa and tea with jam — food and drink described by the founder.',
        'ingredients': 'Produce and seasons',
        'ingredientsBody': 'Local produce, seasonal fruit and familiar flavours form the basis of Darcha’s approach.',
        'noFixedMenu': 'The menu changes',
        'current': 'Now and next', 'archive': 'Past events',
        'allProgramme': 'All', 'programmeCount': 'Events',
        'insideHouse': 'Inside the house',
        'programme': 'What’s on<br>at ICHKARI',
        'archiveIntro': 'Lectures, conversations and concerts from ICHKARI’s programme.',
        'eventDetails': 'About the event',
        'poster': 'ICHKARI event poster',
        'visitCafe': 'Darcha is in the same courtyard.',
        'journalTitle': 'Journal',
        'journalSub': 'Life at ICHKARI',
        'readSource': 'Read on the ICHKARI website',
        'related': 'More about ICHKARI',
        'archiveNote': 'An archived publication. The original event date has been preserved.',
        'call': 'Call', 'instagram': 'Instagram',
        'contactTitle': 'Visit us<br>on Belarik',
        'entrancePhoto': 'The entrance to ICHKARI on Belarik Street',
        'contactCaption': 'Darcha — in ICHKARI’s courtyard',
        'contactChannel': 'The ICHKARI team',
        'mapChoice': 'Open a map',
        'updates': 'Stories<br>and news',
        'updatesBody': 'Stories and the programme — on ICHKARI’s website and Instagram.',
        'spaceRoute': 'Courtyard and rooms',
    },
}


def esc(value):
    return html.escape(str(value), quote=True)


def plain(value):
    """Preserve words and deliberate line breaks, remove former italic styling."""
    return re.sub(r'</?em>', '', value)


def photo(name, caption, lang, t, c, cls='', eager=False):
    image = c['picture'](name, t, eager=eager, sizes='(max-width: 760px) 100vw, 66vw')
    # Provenance remains in source documentation, outside the visitor interface.
    return f'<figure class="vp-photo {cls}" data-transition-asset="{esc(name)}">{image}<figcaption>{esc(caption)}</figcaption></figure>'


def title(value, c, tag='h1', cls=''):
    return f'<{tag} class="vp-display reveal lines {cls}">{c["motion_title"](plain(value))}</{tag}>'


def final(lang, t, c):
    return c['visit_final'](lang, t, compact=True)


def about(lang, t, c):
    v = COPY[lang]
    return f'''<div class="vp-page vp-about">
    <section class="vp-about-lead wrap v5-scene" data-section-key="about-lead" data-v5-scene>
      <div class="vp-about-heading"><p class="vp-overline reveal">{t['nav']['about']}</p>{title(v['peopleTitle'],c)}</div>
      {photo('founder-fatima',v['founder'],lang,t,c,'vp-founder-portrait reveal media-reveal',True)}
      <div class="vp-founder-copy reveal"><h2>{v['founder']}</h2><p class="vp-subtitle">{v['founderRole']}</p><p>{v['founderBody']}</p><p>{v['founderMore']}</p></div>
    </section>
    <section class="vp-name-history v5-scene" data-section-key="about-name" data-v5-scene><div class="wrap vp-name-grid">
      <div class="vp-name-word reveal" aria-hidden="true">darcha</div>
      <div class="vp-name-copy"><h2 class="vp-display reveal">{t['windowSubtitle']}</h2><p class="vp-lead reveal">{t['windowBody']}</p></div>
      {photo('carved-door',v['doorPhoto'],lang,t,c,'vp-name-photo reveal media-reveal')}
    </div></section>
    <section class="vp-house-story wrap v5-scene" data-section-key="about-house" data-v5-scene><div class="vp-house-heading">{title(v['houseTitle'],c,'h2')}<p class="vp-lead reveal">{v['houseBody']}</p></div>
      {photo('library-room',t['library'],lang,t,c,'vp-house-wide reveal media-reveal')}
      <div class="vp-house-note reveal"><p>{v['houseMore']}</p><p>{t['spaceDescription']}</p>{c['button'](t['nav']['space'],c['url'](lang,'space'),True)}</div>
    </section>
    <section class="vp-partner-note wrap" data-section-key="about-partner"><p class="vp-overline">{t['kitchenPartner']}</p><div><h2>Zimmer <span>×</span> ICHKARI</h2><p>{t['partnerText']}</p>{c['textlink'](t['nav']['kitchen'],c['url'](lang,'kitchen'))}</div></section>
    </div>{final(lang,t,c)}'''


def kitchen(lang, t, c):
    v = COPY[lang]
    return f'''<div class="vp-page vp-kitchen">
    <section class="vp-kitchen-lead wrap v5-scene" data-v5-scene data-section-key="kitchen-lead"><div class="vp-kitchen-top"><p class="vp-overline reveal">{t['nav']['kitchen']}</p>{title(t['kitchenTitle'],c)}<div class="vp-kitchen-opening-copy reveal"><p class="vp-lead">{t['intro']}</p><p>{v['ingredientsBody']}</p></div></div>
      {photo('cafe-kitchen',v['kitchenPhoto'],lang,t,c,'vp-kitchen-portrait reveal media-reveal',True)}
    </section>
    <section class="vp-kitchen-table v5-scene" data-v5-scene data-section-key="kitchen-table"><div class="wrap vp-table-grid">
      <div class="vp-food-copy">{title(v['homeKitchen'],c,'h2')}<p class="vp-lead reveal">{v['kitchenFact']}</p><p class="reveal">{v['foodExamples']}</p></div>
      {photo('cafe-guests',v['tablePhoto'],lang,t,c,'vp-table-life reveal media-reveal')}
    </div></section>
    <section class="vp-today-panel" data-section-key="kitchen-today" data-header-theme="dark"><div class="wrap vp-today-inner"><div><p class="vp-overline reveal">Darcha</p>{title(t['today'],c,'h2')}</div><div class="vp-today-copy reveal"><p>{t['todayBody']}</p>{c['button'](t['contactTeam'],c['SITE']['phoneHref'])}<a class="vp-today-phone" href="{c['SITE']['phoneHref']}">{c['SITE']['phone']}</a></div></div></section>
    <section class="vp-zimmer wrap v5-scene" data-v5-scene data-section-key="kitchen-zimmer"><div class="vp-zimmer-story"><div class="vp-zimmer-title"><p class="vp-overline reveal">{t['kitchenPartner']}</p><h2 class="reveal">Zimmer<span>× ICHKARI</span></h2></div>
      <div class="vp-zimmer-copy reveal"><p>{t['partnerText']}</p><p>{t['memory']}</p>{c['textlink'](t['sourceFull'],c['SITE']['source'],True)}</div></div>
      {photo('seasonal-fruit',v['fruitPhoto'],lang,t,c,'vp-zimmer-photo reveal media-reveal')}
    </section></div>{final(lang,t,c)}'''


def space(lang, t, c):
    v = COPY[lang]
    return f'''<div class="vp-page vp-space"><header class="vp-space-head wrap" data-section-key="space-lead"><p class="vp-overline reveal">{t['nav']['space']}</p>{title(v['spaceRoute'],c)}<p class="vp-lead reveal">{t['spaceIntro']}</p></header>
    {c['room_browser'](lang,t,full=True)}
    <section class="vp-space-end wrap" data-section-key="space-story"><p class="vp-lead reveal">{t['spaceDescription']}</p>{c['textlink'](t['allEvents'],c['url'](lang,'events'))}</section></div>{final(lang,t,c)}'''


def poster_card(e, lang, t, c, idx=0):
    v=e[lang]
    state=c['status'](e)
    # All published posters stay whole. Non-poster archive entries use type.
    poster=c['picture'](e['image'],t,sizes='(max-width: 760px) 82vw, 32vw') if e['image'] in POSTERS else ''
    status_badge=f'<span class="vp-archive-tag" data-archive-badge {"hidden" if state!="archive" else ""}>{t["archive"]}</span>'
    date=esc(v['dateLabel'])+(f'<span>{esc(e["time"])}</span>' if e['time'] else '')
    return f'''<article class="vp-poster-card {"vp-poster-card--type" if not poster else ""} reveal" data-event-id="{esc(e['slug'])}" data-event-type="{state}" data-event-date="{esc(e.get('date',''))}" data-event-end="{e.get('end','')}" style="--poster-i:{idx}"><a href="{c['url'](lang,e['slug'])}" data-transition-target="{esc(e['image'])}">
    {f'<figure class="vp-poster-print" data-transition-asset="{esc(e["image"])}">{poster}</figure>' if poster else ''}
    <div class="vp-poster-meta"><p>{v['kind']}{status_badge}</p><h3>{v['title']}</h3><p class="vp-poster-date">{date}</p>{f'<p class="vp-archive-description">{v["description"]}</p>' if not poster else ''}<span class="vp-card-cta">{t['viewEvent']}{ARROW}</span></div></a></article>'''


def events(lang, t, c):
    v=COPY[lang]
    current=sorted((e for e in c['DATA']['events'] if c['status'](e)!='archive'), key=lambda e: (e['type']=='ongoing', e.get('date') or '9999'))
    past=sorted((e for e in c['DATA']['events'] if c['status'](e)=='archive'), key=lambda e: e.get('date',''), reverse=True)
    cards=''.join(poster_card(e,lang,t,c,i) for i,e in enumerate(current))
    archive=''.join(poster_card(e,lang,t,c,i) for i,e in enumerate(past))
    return f'''<div class="vp-page vp-programme" data-programme-browser>
      <header class="vp-programme-head wrap" data-section-key="programme-lead"><div>{title(v['programme'],c)}<p class="vp-lead reveal">{t['programmeIntro']}</p></div>
        <div class="vp-programme-controls" data-programme-controls role="group" aria-label="{esc(t['allEvents'])}" hidden>
          <button type="button" data-programme-filter="all" aria-pressed="true" aria-controls="programme-results"><span>{v['allProgramme']}</span><span data-programme-count="all" aria-hidden="true">{len(current)+len(past)}</span></button>
          <button type="button" data-programme-filter="current" aria-pressed="false" aria-controls="programme-results"><span>{v['current']}</span><span data-programme-count="current" aria-hidden="true">{len(current)}</span></button>
          <button type="button" data-programme-filter="archive" aria-pressed="false" aria-controls="programme-results"><span>{t['archive']}</span><span data-programme-count="archive" aria-hidden="true">{len(past)}</span></button>
        </div><p class="sr-only" data-programme-status data-label="{v['programmeCount']}" aria-live="polite" aria-atomic="true"></p>
        <noscript><nav class="vp-programme-nav" aria-label="{t['allEvents']}"><a href="#current-programme">{v['current']}{ARROW}</a><a href="#programme-archive">{t['archive']}{ARROW}</a></nav></noscript>
      </header>
      <div id="programme-results">
      <section class="vp-current-programme wrap" data-section-key="programme-current" data-programme-section="current" id="current-programme"><h2 class="vp-section-label">{v['current']}</h2><div class="vp-poster-wall" data-v5-event-group="current">{cards}</div></section>
      <section class="vp-archive-programme" data-section-key="programme-archive" data-programme-section="archive" id="programme-archive"><div class="wrap"><div class="vp-archive-heading">{title(v['archive'],c,'h2')}<p>{v['archiveIntro']}</p></div><div class="vp-archive-wall" data-v5-event-group="archive">{archive}</div></div></section>
      </div>
      <div class="vp-programme-source wrap" data-section-key="programme-note"><p>{t['programmeNote']}</p>{c['textlink'](t['officialEvent'],'https://ichkari.com/events',True)}</div>
    </div>{final(lang,t,c)}'''


def event_detail(e, lang, t, c):
    v=e[lang]; w=COPY[lang]; state=c['status'](e)
    isposter=e['image'] in POSTERS
    details=[(t['eventTime'],v['dateLabel']+(' · '+e['time'] if e['time'] else '')),(t['eventPlace'],'ICHKARI · '+t['address'])]
    if v['duration']: details.append((t['eventDuration'],v['duration']))
    if v['age']: details.append((t['eventAge'],v['age']))
    facts=''.join(f'<div><dt>{esc(k)}</dt><dd>{esc(val)}</dd></div>' for k,val in details)
    cta=c['button'](t['tickets'],e['ticket'],external=True) if e['ticket'] and state!='archive' else c['button'](t['officialEvent'],e['source'],True,True)
    status_text=t['eventPassed'] if state=='archive' else t['eventOngoing'] if state=='ongoing' else v['dateLabel']
    return f'''<div class="vp-page vp-event-page"><div class="wrap"><a class="vp-back" href="{c['url'](lang,'events')}">← {t['eventBack']}</a>
      <section class="vp-event-layout" data-section-key="event-details"><div class="vp-event-intro"><p class="vp-overline">{v['kind']}</p>{title(v['title'],c)}<p class="vp-event-status event-status" data-end="{e.get('end','')}" data-ended-label="{t['eventPassed']}">{status_text}</p>
        <dl class="vp-event-facts">{facts}</dl><div class="vp-ticket" data-ticket-end="{e.get('end','')}">{cta}</div>
        {f'<p class="vp-ticket-note" data-ticket-end="{e.get("end", "")}">{t["confirmTickets"]}</p>' if e['ticket'] and state!='archive' else ''}
      </div><figure class="vp-event-poster {"vp-event-poster--photo" if not isposter else ""} reveal media-reveal" data-transition-asset="{esc(e['image'])}">{c['picture'](e['image'],t,eager=True,sizes='(max-width: 760px) 100vw, 44vw')}<figcaption>{w['poster'] if isposter else t['photoCaptions'].get(e['image'],t['exhibition'])}</figcaption></figure>
      <div class="vp-event-body reveal"><h2>{w['eventDetails']}</h2><p class="vp-lead">{v['description']}</p>{f'<p class="vp-event-people">{v["people"]}</p>' if v['people'] else ''}{c['textlink'](t['officialEvent'],e['source'],True)}</div>
      </section></div><aside class="vp-event-visit wrap" data-section-key="event-visit"><p>{w['visitCafe']}</p>{c['textlink'](t['getHere'],c['url'](lang,'contacts'))}</aside></div>'''


def blog(lang, t, c):
    v=COPY[lang]
    articles=c['DATA']['articles']
    featured=articles[0]; a=featured[lang]
    rest=''
    for item in articles[1:]:
        copy=item[lang]
        rest+=f'''<article class="vp-magazine-secondary v5-scene" data-section-key="journal-{item['slug']}" data-v5-scene><a href="{c['url'](lang,item['slug'])}" data-transition-target="{esc(item['image'])}"><figure class="reveal media-reveal" data-transition-asset="{esc(item['image'])}">{c['picture'](item['image'],t)}</figure><div class="vp-magazine-secondary-copy"><p class="vp-overline">{copy['category']}<span>{copy['dateLabel']}</span></p><h2 class="vp-display reveal">{copy['title']}</h2><p>{copy['description']}</p><span class="vp-read">{t['blogRead']}{ARROW}</span></div></a></article>'''
    return f'''<div class="vp-page vp-magazine"><header class="vp-magazine-masthead wrap" data-section-key="journal-lead"><p>{v['journalSub']}</p>{title(v['journalTitle'],c)}<span>ICHKARI</span></header>
    <div class="wrap"><article class="vp-magazine-feature v5-scene" data-section-key="journal-feature" data-v5-scene><a href="{c['url'](lang,featured['slug'])}" data-transition-target="{esc(featured['image'])}"><div class="vp-magazine-feature-copy"><p class="vp-overline">{a['category']}<span>{a['dateLabel']}</span></p><h2 class="vp-display reveal">{a['title']}</h2><p>{a['description']}</p><span class="vp-read">{t['blogRead']}{ARROW}</span></div><figure class="reveal media-reveal" data-transition-asset="{esc(featured['image'])}">{c['picture'](featured['image'],t,eager=True,sizes='(max-width: 760px) 100vw, 62vw')}</figure></a></article>{rest}
    <div class="vp-journal-follow" data-section-key="journal-follow"><p>{v['updatesBody']}</p>{c['textlink']('Instagram',c['SITE']['instagram'],True)}</div></div></div>'''


def article(a, lang, t, c):
    v=a[lang]; w=COPY[lang]
    paragraphs=v.get('paragraphs',[])
    sections=''
    if a['slug']=='blog-opening':
        paragraphs_html=''.join(f'<p>{esc(p)}</p>' for p in paragraphs)
        rows=''.join(f'<li class="reveal"><time>{esc(time)}</time><span>{esc(name)}</span></li>' for time,name in c['DATA']['openingProgramme'][lang])
        sections=f'''<section class="vp-reading-scene wrap v5-scene" data-section-key="article-intro" data-v5-scene><div class="vp-reading-side"><p>{v['heading']}</p><span>{w['archiveNote']}</span></div><div class="vp-reading-copy reveal">{paragraphs_html}</div></section>
        <section class="vp-opening-sheet v5-scene" data-section-key="article-programme" data-v5-scene><div class="wrap vp-opening-grid"><div>{title(v['section'],c,'h2')}<p class="vp-overline">{v['heading']}</p></div><ul class="vp-opening-times">{rows}</ul></div></section>'''
    else:
        first=''.join(f'<p>{esc(p)}</p>' for p in paragraphs[:2])
        remaining=''.join(f'<p>{esc(p)}</p>' for p in paragraphs[2:])
        chapters=[
            (w['insideHouse'],first,'house-entrance',t['photoCaptions'].get('house-entrance',t['courtyard']),'article-intro'),
            (v['section'],remaining,'marriage',t['photoCaptions']['marriage'],'article-exhibit'),
            ('Darcha',f'<p>{esc(t["intro"])}</p>'+c['textlink'](t['nav']['kitchen'],c['url'](lang,'kitchen')),'cafe-courtyard',t['courtyard'],'article-cafe'),
        ]
        chapter_html=[]; frames=[]
        for i,(heading,body,asset,caption,key) in enumerate(chapters):
            chapter_html.append(f'''<section class="vp-reading-chapter" data-reading-chapter="{i}" data-section-key="{key}">
              {title(heading,c,'h2')}<div class="vp-reading-copy">{body}</div>{photo(asset,caption,lang,t,c,'vp-reading-inline')}
            </section>''')
            frames.append(f'''<figure class="vp-reading-frame" data-reading-frame="{i}" {'hidden' if i else ''}>{c['picture'](asset,t,sizes='(max-width: 1000px) 1px, 45vw')}<figcaption>{esc(caption)}</figcaption></figure>''')
        sections=f'''<div class="vp-reading-story wrap" data-reading-story><div class="vp-reading-chapters">{''.join(chapter_html)}</div><aside class="vp-reading-rail"><div class="vp-reading-frames">{''.join(frames)}</div></aside></div>'''
    related=next((item for item in c['DATA']['articles'] if item['slug']!=a['slug']),None)
    related_html=f'<aside class="vp-related wrap" data-section-key="article-related"><p>{w["related"]}</p><a href="{c["url"](lang,related["slug"])}"><span>{related[lang]["title"]}</span>{ARROW}</a></aside>' if related else ''
    return f'''<article class="vp-page vp-article"><header class="vp-article-head wrap" data-section-key="article-lead"><a class="vp-back" href="{c['url'](lang,'blog')}">← {t['nav']['blog']}</a><p class="vp-overline">{v['category']}<span>{v['dateLabel']}</span></p>{title(v['title'],c)}<p class="vp-lead">{v['description']}</p></header>
    <figure class="vp-article-cover wrap reveal media-reveal" data-section-key="article-cover" data-transition-asset="{esc(a['image'])}">{c['picture'](a['image'],t,eager=True,sizes='100vw')}<figcaption>{t['courtyard'] if a['image']=='courtyard' else 'ICHKARI'}</figcaption></figure>{sections}
    <div class="vp-article-source wrap" data-section-key="article-source">{c['button'](t['sourceFull'],a['source'],True,True)}</div></article>{related_html}'''


def contacts(lang, t, c):
    v=COPY[lang]; site=c['SITE']
    return f'''<div class="vp-page vp-contact"><header class="vp-contact-heading wrap" data-section-key="contact-lead"><p class="vp-overline">{v['contactCaption']}</p>{title(v['contactTitle'],c)}<div class="vp-contact-address"><span>{v['addressLabel']}</span><p>{t['addressFull']}</p></div></header>
    <section class="vp-contact-arrival wrap v5-scene" data-section-key="contact-arrival" data-v5-scene><div class="vp-contact-actions"><a href="{site['maps']}" target="_blank" rel="noopener"><span>{t['route']}</span>{ARROW}</a><a href="{site['phoneHref']}"><span>{v['call']}</span>{ARROW}</a><a href="{site['instagram']}" target="_blank" rel="noopener"><span>{v['instagram']}</span>{ARROW}</a></div>
      {photo('house-entrance',v['entrancePhoto'],lang,t,c,'vp-entrance-photo reveal media-reveal',True)}
      <div class="vp-contact-lower"><div><h2>{t['hoursLabel']}</h2><p>{t['hoursText']}</p></div><div><h2>{v['contactChannel']}</h2><a href="{site['phoneHref']}">{site['phone']}</a><a href="mailto:{site['email']}">{site['email']}</a></div><div><h2>{v['mapChoice']}</h2><a href="{site['googleMaps']}" target="_blank" rel="noopener">Google Maps ↗</a><a href="{site['maps']}" target="_blank" rel="noopener">{t['yandex']} ↗</a><button class="vp-copy-address" data-copy="{esc(t['addressFull'])}">{t['copyAddress']}</button></div></div>
    </section></div>'''


def newsletter(lang, t, c):
    v=COPY[lang]
    return f'''<div class="vp-page vp-updates wrap" data-section-key="updates-lead"><div>{title(v['updates'],c)}<p class="vp-lead">{v['updatesBody']}</p><div class="vp-updates-links">{c['button'](t['nav']['blog'],c['url'](lang,'blog'))}{c['button']('Instagram',c['SITE']['instagram'],True,True)}</div></div>{photo('library-room',t['library'],lang,t,c,'reveal media-reveal')}</div>'''
