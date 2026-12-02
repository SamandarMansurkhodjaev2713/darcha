#!/usr/bin/env python3
"""Build the complete trilingual site with the Python standard library."""
import html
import json
import shutil
import os
import re
from pathlib import Path
from datetime import datetime, timezone
import v5_home
import v5_pages
import v5_navigation

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
DATA = json.loads((ROOT / "content.json").read_text())
SITE = DATA["site"]
# Optional deployment under a sub-path (e.g. GitHub Pages project site).
# DARCHA_BASE="/darcha" prefixes every root-relative URL; DARCHA_ORIGIN replaces
# the public origin used in canonical/hreflang/og tags. Unset = unchanged build.
BASE = os.environ.get("DARCHA_BASE", "").strip().rstrip("/")
if BASE and not BASE.startswith("/"):
    BASE = "/" + BASE
if os.environ.get("DARCHA_ORIGIN"):
    SITE["origin"] = os.environ["DARCHA_ORIGIN"].rstrip("/")
ROOT_URL = re.compile(r'''(["'(]|, )/(?!/)''')
def rebase(text):
    """Prefix root-relative URLs (attributes, srcset, inline JSON, CSS url())."""
    return ROOT_URL.sub(lambda m: m.group(1) + BASE + "/", text) if BASE else text
ASSETS = json.loads((ROOT / "asset-metadata.json").read_text())
for language in ["ru", "uz", "en"]:
    for name, asset in ASSETS.items():
        DATA[language]["imageAlt"][name] = asset["alt"][language]
        DATA[language]["photoCaptions"][name] = asset["caption"][language]
OUT.mkdir(exist_ok=True)
shutil.copytree(ROOT / "public", OUT, dirs_exist_ok=True)
NOW = datetime.now(timezone.utc)
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>'
FORWARD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>'

def esc(s): return html.escape(str(s), quote=True)
def url(lang, path=""):
    prefix = "" if lang == "ru" else "/" + lang
    return prefix + "/" + (path.strip("/") + "/" if path else "")
def picture(name, t, cls="", eager=False, sizes="(max-width: 760px) 100vw, 70vw"):
    ext = ROOT / "public/assets"
    dimensions = {"courtyard":(1600,2400),"library":(1400,2100),"marriage":(1600,1066),"separation-1":(1600,2400),"separation-2":(1600,2400),"keyvisual":(1600,900),"hero":(1680,945),"sawt-poster":(1000,1400),"yalt-yult":(643,900),"teni-moego-doma":(643,900),"maksud-askarov":(643,900)}
    image_width, image_height = dimensions.get(name,(ASSETS.get(name,{}).get("width",1600), ASSETS.get(name,{}).get("height",2400)))
    variants = []
    widths = set()
    for suff, width in [("-sm",640),("-md",1280),("",1800)]:
        if (ext / (name+suff+".webp")).exists():
            candidate_width = ASSETS[name]["small"]["width"] if name in ASSETS and suff=="-sm" and ASSETS[name].get("small") else min(width,image_width)
            if candidate_width in widths:
                continue
            widths.add(candidate_width)
            variants.append("/assets/"+name+suff+".webp "+str(candidate_width)+"w")
    attrs = 'fetchpriority="high" loading="eager"' if eager else 'loading="lazy"'
    display_name = name+'-md' if name in ASSETS and (ext / (name+'-md.webp')).exists() else name
    img=f'<img class="{cls}" src="/assets/{display_name}.webp" srcset="{", ".join(variants)}" sizes="{sizes}" alt="{esc(t["imageAlt"].get(name,t["exhibition"]))}" width="{image_width}" height="{image_height}" {attrs} decoding="async">'
    if cls=="hero-image":
        avif=", ".join(v.replace(".webp",".avif") for v in variants)
        return f'<picture class="hero-picture"><source type="image/avif" srcset="{avif}" sizes="{sizes}">{img}</picture>'
    return img
def button(label, href, secondary=False, external=False, extra=""):
    return f'<a class="button {"button--line" if secondary else ""}" href="{esc(href)}" {"target=_blank rel=noopener" if external else ""} {extra}><span>{label}</span><span class="button-icon">{ARROW}</span></a>'
def textlink(label, href, external=False):
    return f'<a class="text-link" href="{esc(href)}" {"target=_blank rel=noopener" if external else ""}><span>{label}</span>{ARROW}</a>'
def motion_title(title):
    return ''.join(f'<span class="motion-line"><span>{line}</span></span>' for line in title.split('<br>'))
def status(event):
    if event["type"] == "ongoing": return "ongoing"
    return "archive" if datetime.fromisoformat(event["end"]) < NOW else "upcoming"

def header(lang,t,path):
    links = "".join(f'<a href="{url(lang,p)}" {"aria-current=page" if p==path else ""}><span>{t["nav"][p]}</span></a>' for p in ["kitchen","space","events"])
    language = "".join(f'<a lang="{l}" hreflang="{l}" href="{url(l,path)}" {"aria-current=true" if l==lang else ""}>{n}</a>' for l,n in [("ru","Русский"),("uz","O‘zbekcha"),("en","English")])
    return f'''<a class="skip-link" href="#main">{t["skip"]}</a>
    <header class="site-header" id="top"><a class="brand" href="{url(lang)}" aria-label="Darcha — {t["nav"]["home"]}"><span class="brand-name">darcha</span><img class="brand-affiliation" src="/assets/ichkari-logo.png" alt="ICHKARI" width="420" height="105"></a>
    <nav class="desktop-nav" aria-label="{t["menu"]}">{links}</nav>
    <div class="header-tools"><details class="language-switch"><summary aria-label="{t["languageChoice"]}">{lang.upper()}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></summary><div class="language-options">{language}</div></details><a class="header-visit" href="{url(lang,"contacts")}"><span>{t["nav"]["contacts"]}</span>{ARROW}</a></div>
    <button class="menu-toggle" aria-label="{t["menu"]}" aria-controls="nav-dialog" aria-expanded="false"><span>{t["menuShort"]}</span><i aria-hidden="true"><b></b><b></b></i></button></header>'''


def home(lang,t):
    letters="".join(f'<span style="--letter:{i}" aria-hidden="true">{letter}</span>' for i,letter in enumerate("darcha"))
    return f'''<div class="hero-sequence"><section class="home-hero" data-section-key="home-hero" aria-labelledby="hero-title">
    <div class="hero-image-wrap">{picture("courtyard",t,"hero-image",True,"100vw")}<div class="hero-shade"></div></div>
    <p class="hero-caption">{t["heroLine"]}</p><div class="hero-content wrap"><h1 class="hero-wordmark" id="hero-title" aria-label="Darcha">{letters}</h1><div class="hero-bottom"><a class="hero-scroll" href="#intro"><span>{t["scrollExplore"]}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18m-6-6 6 6 6-6"/></svg></a><a class="hero-invite" href="{url(lang,"contacts")}"><span>{t["nav"]["contacts"]}</span><i>{ARROW}</i></a></div></div></section>
    <section class="intro-section v6-intro-layer" id="intro" data-section-key="home-intro"><div class="intro-inner wrap"><h2 class="statement reveal lines">{motion_title(t["memoryTitle"])}</h2><div class="intro-bottom"><figure class="intro-still reveal media-reveal">{picture("separation-1",t,sizes="(max-width: 760px) 76vw, 28vw")}<figcaption>{t["photoCaptions"]["separation-1"]}</figcaption></figure><div class="intro-copy"><p class="body-copy reveal">{t["intro"]}</p>{textlink(t["nav"]["kitchen"],url(lang,"kitchen"))}</div></div></div></section>{v5_home.meal_scene(lang,t,context())}</div>
    {v5_home.after_intro(lang,t,context())}'''

def page_head(t,label,title,intro="",cls=""):
    return f'<section class="page-heading wrap {cls}"><h1 class="reveal lines">{motion_title(title)}</h1>{f"<p class=page-intro>{intro}</p>" if intro else ""}</section>'


def render(lang,path,body,title=None):
    t=DATA[lang]
    current=SITE["origin"]+url(lang,path)
    alternates="".join(f'<link rel="alternate" hreflang="{l}" href="{SITE["origin"]+url(l,path)}">' for l in ["ru","uz","en"])
    gallery_names=v5_home.GALLERY
    conf={"lang":lang,"copied":t["copied"],"copyFallback":t["copyFallback"],"gallery":[{"src":"/assets/"+n+".webp","alt":t["imageAlt"][n],"caption":t["photoCaptions"].get(n,t["exhibition"])} for n in gallery_names]}
    page_title=(title+" — Darcha") if title else t["title"]
    document = f'''<!doctype html><html lang="{lang}" data-page="{path or "home"}"><head><meta charset="utf-8"><script src="/transition-init.js?v=10"></script><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{esc(page_title)}</title><meta name="description" content="{esc(t["description"])}"><meta name="theme-color" content="#f6f1e7"><meta name="darcha-release" content="v10"><meta name="robots" content="noindex, nofollow"><meta property="og:type" content="website"><meta property="og:title" content="{esc(page_title)}"><meta property="og:description" content="{esc(t["description"])}"><meta property="og:image" content="{SITE["origin"]}/assets/courtyard-md.webp"><meta property="og:url" content="{current}"><link rel="canonical" href="{current}">{alternates}<link rel="icon" href="/assets/ichkari-logo.png" type="image/png"><link rel="preload" href="/assets/golos-text.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/{"literata-display" if not path else "podkova"}.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/styles.css?v=10"><link rel="stylesheet" href="/scenes.css?v=10"><link rel="stylesheet" href="/hospitality.css?v=10"><link rel="stylesheet" href="/v5-home.css?v=10"><link rel="stylesheet" href="/v5-pages.css?v=10"><link rel="stylesheet" href="/v5-navigation.css?v=10"><script src="/app.js?v=10" defer blocking="render"></script><script src="/v5-scenes.js?v=10" defer blocking="render"></script><noscript><style>.v5-room-panel[hidden]{{display:block!important;margin-bottom:35px}}.v5-room-tabs{{display:none}}</style></noscript></head><body id="page-top">{v5_navigation.curtain()}{header(lang,t,path)}<main id="main" tabindex="-1">{body}</main>{footer(lang,t)}{v5_navigation.overlays(lang,t,dict(context(),path=path))}<script type="application/json" id="site-data">{json.dumps(conf,ensure_ascii=False).replace("</","<"+chr(92)+"/")}</script></body></html>'''

    # Keep code and media cache keys consistent across the complete release.
    document = re.sub(r'''(/assets/[^\s"'<>)]*\.(?:webp|avif|mp4))(?=[\s"'<>),])''', r'\1?v=10', document)
    document = rebase(document)
    return "\n".join(line.rstrip() for line in document.splitlines()) + "\n"

def context():
    c={"DATA":DATA,"SITE":SITE,"picture":picture,"url":url,"button":button,"textlink":textlink,"motion_title":motion_title,"status":status,"esc":esc,"ARROW":ARROW,"FORWARD":FORWARD}
    c["room_browser"]=lambda lang,t,full=False:v5_home.room_browser(lang,t,c,full)
    c["visit_final"]=lambda lang,t,compact=True:v5_home.visit_final(lang,t,c,compact)
    return c

def footer(lang,t): return v5_home.footer(lang,t,context())
def about(lang,t): return v5_pages.about(lang,t,context())
def kitchen(lang,t): return v5_pages.kitchen(lang,t,context())
def space(lang,t): return v5_pages.space(lang,t,context())
def events(lang,t): return v5_pages.events(lang,t,context())
def blog(lang,t): return v5_pages.blog(lang,t,context())
def contacts(lang,t): return v5_pages.contacts(lang,t,context())
def newsletter(lang,t): return v5_pages.newsletter(lang,t,context())
def event_detail(e,lang,t): return v5_pages.event_detail(e,lang,t,context())
def article(a,lang,t): return v5_pages.article(a,lang,t,context())

for lang in ["ru","uz","en"]:
    t=DATA[lang]
    templates={"":home,"about":about,"kitchen":kitchen,"space":space,"events":events,"blog":blog,"contacts":contacts,"newsletter":newsletter}
    for path,fn in templates.items():
        target=OUT/url(lang,path).lstrip("/")
        target.mkdir(parents=True,exist_ok=True)
        (target/"index.html").write_text(render(lang,path,fn(lang,t),t["nav"].get(path)),encoding="utf-8")
    for e in DATA["events"]:
        target=OUT/url(lang,e["slug"]).lstrip("/");target.mkdir(parents=True,exist_ok=True)
        (target/"index.html").write_text(render(lang,e["slug"],event_detail(e,lang,t),e[lang]["title"]),encoding="utf-8")
    for a in DATA["articles"]:
        target=OUT/url(lang,a["slug"]).lstrip("/");target.mkdir(parents=True,exist_ok=True)
        (target/"index.html").write_text(render(lang,a["slug"],article(a,lang,t),a[lang]["title"]),encoding="utf-8")
    notfound=page_head(t,"404",t["notfound"],t["notfoundText"])+f'<div class="wrap error-cta">{button(t["nav"]["home"],url(lang))}</div>'
    (OUT/(lang+"-404.html")).write_text(render(lang,"",notfound,t["notfound"]),encoding="utf-8")
shutil.copyfile(OUT/"ru-404.html",OUT/"404.html")
if BASE:
    for css in OUT.glob("*.css"):
        css.write_text(rebase(css.read_text(encoding="utf-8")),encoding="utf-8")
(OUT/"robots.txt").write_text("User-agent: *\nDisallow: /\n")
print(f"Built {len(list(OUT.rglob('index.html')))} pages in 3 languages.")
