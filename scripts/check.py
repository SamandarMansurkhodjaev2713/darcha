#!/usr/bin/env python3
"""Check generated routes, resources, semantics and language parity."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import os
import sys

BASE=os.environ.get("DARCHA_BASE","").strip().rstrip("/")
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/"dist"
errors=[]
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids=[];self.refs=[];self.lang=None;self.h1=0;self.targets=[];self.alternates=[];self.imgs=[]
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if "id" in d:self.ids.append(d["id"])
        if tag=="html":self.lang=d.get("lang")
        if tag=="h1":self.h1+=1
        if "aria-controls" in d:self.targets.append(d["aria-controls"])
        if tag=="link" and d.get("rel")=="alternate":self.alternates.append(d.get("hreflang"))
        if tag in ["a","link"] and "href" in d:self.refs.append(d["href"])
        if tag in ["img","script","source","video"] and "src" in d:self.refs.append(d["src"])
        if "poster" in d:self.refs.append(d["poster"])
        if tag=="img":self.imgs.append(d)
        for item in d.get("srcset","").split(","):
            if item.strip():self.refs.append(item.strip().split()[0])

pages=[p for p in DIST.rglob("index.html") if "_qa" not in p.parts]
for p in pages:
    doc=Page();doc.feed(p.read_text())
    prefix=str(p.relative_to(DIST))
    if doc.lang not in ["ru","uz","en"]:errors.append(prefix+": invalid language")
    if doc.h1!=1:errors.append(prefix+": expected exactly one h1")
    if len(set(doc.ids))!=len(doc.ids):errors.append(prefix+": duplicate IDs")
    if sorted(doc.alternates)!=["en","ru","uz"]:errors.append(prefix+": missing language alternates")
    for target in doc.targets:
        if target not in doc.ids:errors.append(prefix+": missing ARIA target "+target)
    for img in doc.imgs:
        if "alt" not in img:errors.append(prefix+": image without alt")
        if not img.get("width") or not img.get("height"):errors.append(prefix+": image without dimensions")
    for ref in doc.refs:
        parts=urlsplit(ref)
        if parts.scheme or parts.netloc:continue
        if not parts.path:
            if parts.fragment and parts.fragment not in doc.ids:errors.append(prefix+": bad fragment "+ref)
            continue
        path=parts.path
        if BASE and path.startswith("/"):
            if not (path==BASE or path.startswith(BASE+"/")):errors.append(prefix+": outside base "+ref);continue
            path=path[len(BASE):] or "/"
        target=(DIST/unquote(path.lstrip("/"))) if path.startswith("/") else p.parent/unquote(path)
        if target.is_dir():target=target/"index.html"
        if not target.exists():errors.append(prefix+": missing "+ref)
        elif target.stat().st_size==0:errors.append(prefix+": empty "+ref)
for p in (DIST/"assets").iterdir():
    if p.is_file() and p.stat().st_size==0:errors.append("Empty asset: "+p.name)
for lang in ["uz","en"]:
    translated={str(p.relative_to(DIST/lang)) for p in (DIST/lang).rglob("index.html")}
    russian={str(p.relative_to(DIST)) for p in pages if p.relative_to(DIST).parts[0] not in ["uz","en"]}
    if translated!=russian:errors.append(lang+": route parity failed")
data=json.loads((ROOT/"content.json").read_text())
for lang in ["ru","uz","en"]:
    if len(data["openingProgramme"][lang])!=6:errors.append(lang+": incomplete opening programme")
print(json.dumps({"pages":len(pages),"languages":3,"assets":len(list((DIST/"assets").iterdir())),"errors":errors},ensure_ascii=False,indent=2))
sys.exit(1 if errors else 0)
