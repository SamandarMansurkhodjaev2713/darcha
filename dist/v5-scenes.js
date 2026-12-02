/* The house uses native document scroll, temporary room previews, and local photo galleries. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover:hover) and (pointer:fine)');
  const progressConsumers = '.v6-name-photo,.v6-kitchen-photo,.vp-name-word,.vp-founder-portrait,.vp-opening-sheet,.vp-reading-exhibit,.vp-article-aperture';
  const scenes = [...document.querySelectorAll('[data-v5-scene]')]
    .filter(scene => scene.matches(progressConsumers) || scene.querySelector(progressConsumers));
  const targets = new Map(scenes.map(scene => [scene,
    scene.querySelector('.v6-name-photo,.v6-kitchen-photo') || scene]));
  const lastProgress = new WeakMap();
  const intro = document.querySelector('.v6-intro-layer');
  const desktopPin = matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)');
  const header = document.querySelector('.site-header');
  const darkSurfaces = [...document.querySelectorAll('[data-header-theme="dark"],.vp-menu-today,.v5-footer')];
  const visible = new Set();
  const clamp = n => Math.max(0, Math.min(1,n));
  let frame = 0;
  let observer;
  function paint(forceAll = false) {
    frame = 0;
    const height = document.documentElement.clientHeight;
    // Read geometry together before writing styles, and leave completed values alone.
    const measurements = [...(forceAll === true || !observer ? scenes : visible)].map(scene => {
      const box = targets.get(scene).getBoundingClientRect();
      const progress = reduce.matches ? 1 : clamp((height * .94 - box.top) / Math.max(1, Math.min(height*.6, box.height*.72)));
      return [scene, progress.toFixed(4)];
    });
    const sample = (header?.offsetHeight || 72) * .55;
    const isDark = darkSurfaces.some(section => { const r=section.getBoundingClientRect(); return r.top<=sample && r.bottom>sample; });
    measurements.forEach(([scene, value]) => {
      if (lastProgress.get(scene) === value) return;
      lastProgress.set(scene,value);
      scene.style.setProperty('--v5-progress',value);
    });
    header?.classList.toggle('on-dark',isDark);
  }
  function queue() { if(!frame) frame=requestAnimationFrame(paint); }
  function sizeScenes() {
    if(intro && desktopPin.matches && !reduce.matches) {
      const top = Math.round(Math.min(header?.offsetHeight || 72, document.documentElement.clientHeight-intro.offsetHeight))+'px';
      if (intro.style.getPropertyValue('--intro-pin-top') !== top) intro.style.setProperty('--intro-pin-top',top);
    } else if (intro) intro.style.removeProperty('--intro-pin-top');
    root.classList.toggle('v5-motion',!reduce.matches);
    queue();
  }
  if('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting) visible.add(entry.target);
        else {
          visible.delete(entry.target);
          const value = reduce.matches || entry.boundingClientRect.top<0 ? '1.0000':'0.0000';
          if(lastProgress.get(entry.target)!==value) entry.target.style.setProperty('--v5-progress',value);
          lastProgress.set(entry.target,value);
        }
      });
      queue();
    },{rootMargin:'20% 0px',threshold:0});
    scenes.forEach(scene=>observer.observe(scene));
  }
  sizeScenes();
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',sizeScenes,{passive:true});
  addEventListener('pageshow',sizeScenes);
  reduce.addEventListener('change',sizeScenes);
  desktopPin.addEventListener('change',sizeScenes);
  document.addEventListener('darcha:reading-restored',()=>{cancelAnimationFrame(frame);paint(true);});
  document.fonts?.ready.then(sizeScenes);
  if(intro && 'ResizeObserver' in window) new ResizeObserver(sizeScenes).observe(intro);

  // Keep a decoded photograph on screen until the latest requested view is ready.
  const preparedImages = new WeakMap();
  const detailLayout = matchMedia('(min-width:761px)');
  function prepareImage(img) {
    if(!img) return Promise.resolve(true);
    img.loading='eager';
    if(img.complete && img.naturalWidth>0) return Promise.resolve(true);
    if(preparedImages.has(img)) return preparedImages.get(img);
    const pending=new Promise(resolve=>{
      let settled=false;
      let timer;
      const finish=ok=>{
        if(settled) return;
        settled=true;
        clearTimeout(timer);
        img.removeEventListener('load',loaded);
        img.removeEventListener('error',failed);
        resolve(ok);
      };
      const loaded=()=>{
        if(img.decode) img.decode().then(()=>finish(true)).catch(()=>finish(img.naturalWidth>0));
        else finish(img.naturalWidth>0);
      };
      const failed=()=>finish(false);
      img.addEventListener('load',loaded,{once:true});
      img.addEventListener('error',failed,{once:true});
      timer=setTimeout(()=>finish(false),8000);
      if(img.decode) img.decode().then(()=>finish(true)).catch(()=>{if(img.complete)finish(img.naturalWidth>0);});
      else if(img.complete) loaded();
    }).then(ok=>{if(!ok)preparedImages.delete(img);return ok;});
    preparedImages.set(img,pending);
    return pending;
  }

  const controllers=[];
  document.querySelectorAll('[data-room-browser]').forEach(browser=>{
    const tabs=[...browser.querySelectorAll('[role="tab"]')];
    const panels=[...browser.querySelectorAll('[data-room-panel]')];
    const panelHost=browser.querySelector('.v5-room-panels');
    const loadError=browser.querySelector('[data-room-error]');
    const slides=panels.map(panel=>[...panel.querySelectorAll('[data-room-slide]')]);
    const details=panels.map(panel=>[...panel.querySelectorAll('[data-room-detail]')]);
    const state={selected:0,photos:panels.map(()=>0)};
    const requestedPhotos=[...state.photos];
    const photoTokens=panels.map(()=>0);
    const activeOverlays=new Set();
    let preview=null;
    let shown=0;
    let roomToken=0;
    let pendingHover=0;
    let suppressedClickUntil=0;
    const validRoom=index=>Math.max(0,Math.min(tabs.length-1,index));
    const settleEntrance=()=>browser.setAttribute('data-interacting','');
    browser.addEventListener('pointerdown',settleEntrance,{passive:true});
    browser.addEventListener('focusin',settleEntrance);

    function clearOverlays() {
      activeOverlays.forEach(record=>{record.animation?.cancel();record.element.remove();});
      activeOverlays.clear();
    }
    function captureFrame(node) {
      const img=node?.querySelector('img');
      if(!img || !img.complete || !img.naturalWidth) return null;
      const style=getComputedStyle(img);
      const copy=img.cloneNode(false);
      copy.removeAttribute('id');
      copy.removeAttribute('data-transition-asset');
      copy.alt='';
      copy.loading='eager';
      copy.decoding='sync';
      copy.removeAttribute('srcset');
      copy.removeAttribute('sizes');
      copy.src=img.currentSrc || img.src;
      copy.style.cssText=`position:absolute;inset:0;width:100%;height:100%;object-fit:${style.objectFit};object-position:${style.objectPosition};`;
      return copy;
    }
    function captureFrames(room) {
      const photo=state.photos[room];
      return [captureFrame(slides[room][photo]), detailLayout.matches?captureFrame(details[room][photo]):null];
    }
    function revealOver(previous,room,direction=1,animate=true) {
      if(!animate || reduce.matches || !Element.prototype.animate) return;
      const targets=[panels[room].querySelector('[data-room-stage]'),details[room][state.photos[room]]?.querySelector('button')];
      previous.forEach((img,i)=>{
        if(!img || !targets[i]) return;
        const element=document.createElement('div');
        element.className='v9-room-transition-copy';
        element.setAttribute('aria-hidden','true');
        element.inert=true;
        element.append(img);
        targets[i].append(element);
        const finish=direction<0?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
        const animation=element.animate([{clipPath:'inset(0)'},{clipPath:finish}],{duration:240,easing:'cubic-bezier(.22,.68,.2,1)',fill:'forwards'});
        const record={element,animation};
        activeOverlays.add(record);
        animation.finished.catch(()=>{}).then(()=>{element.remove();activeOverlays.delete(record);});
      });
    }
    function previewState() {
      tabs.forEach((tab,i)=>tab.classList.toggle('is-preview',preview===i && i!==state.selected));
    }
    function selectedState() {
      tabs.forEach((tab,i)=>{
        tab.setAttribute('aria-selected',String(i===state.selected));
        tab.tabIndex=i===state.selected?0:-1;
      });
      previewState();
    }
    function prepareRoom(index,photo=state.photos[index]) {
      return Promise.all([
        prepareImage(slides[index][photo]?.querySelector('img')),
        detailLayout.matches?prepareImage(details[index][photo]?.querySelector('img')):true
      ]).then(values=>values.every(Boolean));
    }
    function displayRoom(index,animate) {
      clearOverlays();
      const previous=captureFrames(shown);
      const direction=index>=shown?1:-1;
      panels.forEach((panel,i)=>{panel.hidden=i!==index;});
      shown=index;
      previewState();
      revealOver(previous,index,direction,animate);
      queue();
    }
    function showRoom(index,animate=true) {
      index=validRoom(index);
      const token=++roomToken;
      if(loadError) loadError.hidden=true;
      previewState();
      if(index===shown && !panels[index].hidden) {
        panelHost.removeAttribute('aria-busy');
        return;
      }
      if(!animate) {
        displayRoom(index,false);
        panelHost.removeAttribute('aria-busy');
        prepareRoom(index);
        return;
      }
      panelHost.setAttribute('aria-busy','true');
      prepareRoom(index).then(ok=>{
        if(token!==roomToken) return;
        panelHost.removeAttribute('aria-busy');
        if(!ok) {
          if(loadError) loadError.hidden=false;
          if(state.selected===index) state.selected=shown;
          preview=null;
          selectedState();
          return;
        }
        displayRoom(index,true);
      });
    }
    function select(index,focus=false,animate=true) {
      clearTimeout(pendingHover);
      preview=null;
      state.selected=validRoom(index);
      selectedState();
      showRoom(state.selected,animate);
      if(focus) tabs[state.selected].focus({preventScroll:true});
    }
    function commitPhoto(room,next,animate=true,direction=1) {
      if(room===shown) clearOverlays();
      const previous=room===shown?captureFrames(room):[];
      slides[room].forEach((slide,i)=>{slide.hidden=i!==next;});
      details[room].forEach((detail,i)=>{detail.hidden=i!==next;});
      state.photos[room]=next;
      const panel=panels[room];
      panel.querySelector('[data-room-count]').textContent=String(next+1);
      panel.querySelector('[data-room-caption]').textContent=slides[room][next].dataset.photoCaption || '';
      panel.querySelectorAll('[data-room-thumb]').forEach((thumb,i)=>thumb.setAttribute('aria-pressed',String(i===next)));
      if(room===shown) revealOver(previous,room,direction,animate);
    }
    function setPhoto(room,index,animate=true) {
      const total=slides[room].length;
      const previous=requestedPhotos[room];
      const next=((index%total)+total)%total;
      requestedPhotos[room]=next;
      const token=++photoTokens[room];
      if(loadError) loadError.hidden=true;
      const direction=index<previous?-1:1;
      if(!animate) {
        panels[room].removeAttribute('aria-busy');
        commitPhoto(room,next,false,direction);
        prepareRoom(room,next);
        return;
      }
      if(next===state.photos[room]) {
        panels[room].removeAttribute('aria-busy');
        return;
      }
      panels[room].setAttribute('aria-busy','true');
      prepareRoom(room,next).then(ok=>{
        if(token!==photoTokens[room]) return;
        panels[room].removeAttribute('aria-busy');
        if(ok) commitPhoto(room,next,true,direction);
        else {
          requestedPhotos[room]=state.photos[room];
          if(loadError) loadError.hidden=false;
        }
      });
    }
    tabs.forEach((tab,index)=>{
      tab.addEventListener('click',()=>select(index));
      tab.addEventListener('pointerenter',event=>{
        if(!pointer.matches || event.pointerType!=='mouse') return;
        clearTimeout(pendingHover);
        prepareRoom(index);
        pendingHover=setTimeout(()=>{preview=index;showRoom(index);},55);
      });
      tab.addEventListener('keydown',event=>{
        let next;
        if(event.key==='ArrowRight'||event.key==='ArrowDown') next=(index+1)%tabs.length;
        if(event.key==='ArrowLeft'||event.key==='ArrowUp') next=(index+tabs.length-1)%tabs.length;
        if(event.key==='Home') next=0;
        if(event.key==='End') next=tabs.length-1;
        if(next===undefined) return;
        event.preventDefault();
        select(next,true);
      });
    });
    browser.querySelector('.v5-room-tabs').addEventListener('pointerleave',()=>{
      clearTimeout(pendingHover);
      if(preview===null) return;
      preview=null;
      previewState();
      showRoom(state.selected);
    });
    panels.forEach((panel,room)=>{
      panel.querySelectorAll('[data-room-thumb]').forEach(thumb=>thumb.addEventListener('click',()=>{
        select(room,false,false);setPhoto(room,Number(thumb.dataset.roomThumb));
      }));
      panel.querySelector('[data-room-prev]').addEventListener('click',()=>{select(room,false,false);setPhoto(room,requestedPhotos[room]-1);});
      panel.querySelector('[data-room-next]').addEventListener('click',()=>{select(room,false,false);setPhoto(room,requestedPhotos[room]+1);});
      const stage=panel.querySelector('[data-room-stage]');
      let touch=null;
      stage.addEventListener('pointerdown',event=>{
        if(event.pointerType==='mouse') return;
        touch={x:event.clientX,y:event.clientY,id:event.pointerId};
      },{passive:true});
      stage.addEventListener('pointerup',event=>{
        if(!touch||touch.id!==event.pointerId) return;
        const dx=event.clientX-touch.x,dy=event.clientY-touch.y;
        touch=null;
        if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3) {
          suppressedClickUntil=performance.now()+400;
          select(room,false,false);setPhoto(room,requestedPhotos[room]+(dx<0?1:-1));
        }
      },{passive:true});
      stage.addEventListener('pointercancel',()=>{touch=null;},{passive:true});
      stage.addEventListener('click',event=>{
        if(performance.now()<suppressedClickUntil) {event.preventDefault();event.stopImmediatePropagation();}
      },true);
    });
    reduce.addEventListener('change',()=>{if(reduce.matches)clearOverlays();});
    addEventListener('pagehide',()=>{
      clearTimeout(pendingHover);
      roomToken++;
      photoTokens.forEach((_,i)=>{photoTokens[i]++;requestedPhotos[i]=state.photos[i];panels[i].removeAttribute('aria-busy');});
      preview=null;
      panelHost.removeAttribute('aria-busy');
      clearOverlays();
      if(shown!==state.selected) displayRoom(state.selected,false);
      selectedState();
    });
    controllers.push({
      capture:()=>({key:browser.dataset.roomBrowser,selected:state.selected,photos:[...state.photos]}),
      restore:saved=>{
        if(!saved || saved.key!==browser.dataset.roomBrowser) return;
        panels.forEach((_,i)=>{if(Number.isInteger(saved.photos?.[i])) setPhoto(i,saved.photos[i],false);});
        if(Number.isInteger(saved.selected)) select(saved.selected,false,false);
      },
      revealGalleryIndex:index=>{
        for(let room=0;room<slides.length;room++) {
          const photo=slides[room].findIndex(slide=>Number(slide.querySelector('[data-gallery]')?.dataset.gallery)===Number(index));
          if(photo>=0) {
            setPhoto(room,photo,false);
            select(room,false,false);
            return true;
          }
        }
        return false;
      }
    });
  });
  window.DarchaRooms={
    capture:()=>controllers.map(controller=>controller.capture()),
    restore:states=>{if(Array.isArray(states)) controllers.forEach(controller=>states.forEach(state=>controller.restore(state)));},
    revealGalleryIndex:index=>controllers.some(controller=>controller.revealGalleryIndex(index))
  };

  const objectStudies=[...document.querySelectorAll('[data-detail-key]')];
  objectStudies.forEach(study=>{
    let animation=null;
    study.addEventListener('toggle',()=>{
      animation?.cancel();
      const silent=study.hasAttribute('data-silent-open');
      study.removeAttribute('data-silent-open');
      if(!study.open) return;
      study.querySelectorAll('img').forEach(img=>prepareImage(img));
      const content=study.querySelector('.v9-object-study-content');
      if(!silent && !reduce.matches && content?.animate) {
        animation=content.animate([{opacity:.75,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'cubic-bezier(.22,.68,.2,1)'});
      }
    });
    study.querySelector('[data-detail-close]')?.addEventListener('click',()=>{
      study.open=false;
      const summary=study.querySelector('summary');
      summary?.focus({preventScroll:true});
      const y=summary?.getBoundingClientRect().top || 0;
      if(y<(header?.offsetHeight || 72)+8) summary?.scrollIntoView({block:'start',behavior:'instant'});
    });
    reduce.addEventListener('change',()=>{if(reduce.matches)animation?.cancel();});
  });
  window.DarchaDetails={
    capture:()=>objectStudies.map(study=>({key:study.dataset.detailKey,open:study.open})),
    restore:states=>{
      if(!Array.isArray(states)) return;
      objectStudies.forEach(study=>{
        const saved=states.find(state=>state?.key===study.dataset.detailKey);
        if(!saved || typeof saved.open!=='boolean' || study.open===saved.open) return;
        study.setAttribute('data-silent-open','');
        study.open=saved.open;
      });
    }
  };

  const wall=document.querySelector('[data-home-events]');
  if(wall) {
    const cards=[...wall.querySelectorAll('[data-event-type]')];
    const refresh=()=>{
      const now=Date.now();
      const dated=cards.filter(card=>card.dataset.eventType!=='ongoing'&&Date.parse(card.dataset.eventEnd)>now)
        .sort((a,b)=>(a.dataset.eventDate+a.dataset.eventTime).localeCompare(b.dataset.eventDate+b.dataset.eventTime));
      const ongoing=cards.filter(card=>card.dataset.eventType==='ongoing');
      const exhibition=ongoing.find(card=>card.dataset.homeExhibition==='true');
      const chosen=dated.slice(0,exhibition?2:3);
      if(exhibition) chosen.push(exhibition);
      [...dated,...ongoing].forEach(card=>{if(chosen.length<3&&!chosen.includes(card)) chosen.push(card);});
      cards.forEach(card=>{card.hidden=!chosen.includes(card);});
      chosen.forEach((card,i)=>{card.style.order=String(i);card.dataset.posterSlot=String(i);card.style.setProperty('--poster-i',String(i));});
      document.querySelector('[data-home-events-empty]')?.toggleAttribute('hidden',chosen.length>0);
    };
    refresh();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
    addEventListener('pageshow',refresh);
    new MutationObserver(refresh).observe(wall,{subtree:true,attributes:true,attributeFilter:['data-event-type']});
  }
})();
