(() => {
  'use strict';
  const G = FlipGeometry;
  function mount(video) {
    const player=video.parentElement;
    const host=document.createElement('div');
    host.className='lf-host';
    const root=host.attachShadow({mode:'open'});
    const add=(tag,parent,cls='',text='')=>{
      const el=document.createElement(tag);
      el.className=cls;
      el.textContent=text;
      parent.append(el);
      return el;
    };
    add('style',root,'',`
      [hidden]{display:none!important}
      *{box-sizing:border-box}
      .tools{position:absolute;top:12px;left:50%;transform:translateX(-50%);
        max-width:96%;width:max-content;display:flex;flex-wrap:wrap;justify-content:center;
        gap:5px;align-items:center;background:#101923f5;color:#fff;padding:5px;
        border:1px solid #ffffff36;border-radius:13px;box-shadow:0 2px 12px #0003;
        font:500 14px/1.35 system-ui,Arial,sans-serif;direction:rtl;
        opacity:var(--lf-idle,1);transition:opacity .15s;pointer-events:auto}
      .tools:hover,.tools:focus-within,.tools.open{opacity:1}
      .unfold{pointer-events:auto;position:absolute;top:0;left:50%;transform:translateX(-50%);border-radius:0 0 9px 9px;padding:1px 13px 4px;background:#101923c9;color:#93f4d6;font:18px/1 system-ui;opacity:var(--lf-idle,1)}
      .unfold:hover,.unfold:focus-visible{opacity:1}
      .tools span{padding:0 8px}
      button{cursor:pointer;border:0;color:inherit;background:#2c3b4a;
        border-radius:8px;font:inherit;padding:7px 11px}
      button:hover{background:#43536a}
      button:focus-visible{outline:2px solid white;outline-offset:1px}
      .main{background:#93f4d6;color:#062c28;font-weight:700}
      .main:hover{background:#c6fff0}
      button:disabled{opacity:.45;cursor:default}
      .slide{pointer-events:auto;position:absolute;padding:0;background:black;
        border:1px solid #afcbca;box-shadow:0 1px 12px #0005;overflow:hidden}
      canvas{display:block;width:100%;height:100%;object-fit:contain}
      .surface{position:absolute;pointer-events:auto;cursor:crosshair;touch-action:none;
        user-select:none;overflow:hidden;outline:2px dashed #90f4dc;outline-offset:-2px;
        background:#07131a22}
      .surface>*{position:absolute;pointer-events:none}
      .box{border:2px solid #73ffe1;box-shadow:0 0 0 9999px #040b1355,inset 0 0 0 1px #0007}
      .corner{width:70px;height:46px;border:solid #8affda;border-width:5px 0 0 5px;
        filter:drop-shadow(0 0 3px #000)}
      .corner:after{content:"";position:absolute;left:54px;top:16px;width:13px;height:13px;
        background:#8affda;border-radius:100%;box-shadow:0 0 0 2px #10232b}
    `);
    const button=(parent,title,fn,cls='')=>{
      const b=add('button',parent,cls,title);
      b.type='button';
      b.addEventListener('click',e=>{e.preventDefault();fn();if(e.detail)b.blur();});
      return b;
    };
    // The player can display a poster before it has a decoded frame.
    // Keep the play button clickable and explain the pending state.
    const waiting=add('span',root,'','הפעילו את הסרטון בנגן כדי לראות את ההחלפה');
    waiting.style.cssText='position:absolute;top:28%;left:50%;transform:translateX(-50%);background:#142434;color:white;padding:10px;border-radius:8px;font:15px system-ui;text-align:center';
    function readiness(){
      waiting.hidden=mode!=='swapped'||video.readyState>=2;
      if(video.readyState>=2)layout();
    }
    const slide=button(root,'',()=>show('original'),'slide');
    slide.title='חזרה למצגת';
    slide.setAttribute('aria-label',slide.title);
    const canvas=add('canvas',slide);
    const ctx=canvas.getContext('2d',{alpha:false});
    const surface=add('div',root,'surface');
    const box=add('div',surface,'box');
    for (const [x,y] of [[0,0],[1,0],[0,1],[1,1]]) {
      const corner=add('div',surface,'corner');
      corner.style.cssText=(x?'right':'left')+':0;'+(y?'bottom':'top')+':0;transform:scale('+(1-2*x)+','+(1-2*y)+')';
    }
    const tools=add('div',root,'tools');
    const info=add('span',tools);
    info.setAttribute('role','status');
    const main=button(tools,'הפעל',activate,'main');
    const edit=button(tools,'סימון מחדש',select);
    const hide=button(tools,'הסתר מצגת',()=>{preview=!preview;show('swapped');});
    const sharpen=button(tools,'חדד תמונה',()=>{
      sharp=!sharp;
      if(sharp)enableSR();
      show('swapped');
    });
    const intensity=add('input',tools);
    intensity.type='range';
    intensity.min='1';intensity.max='5';intensity.step='1';intensity.value='3';
    intensity.dir='ltr';intensity.style.cssText='width:92px;accent-color:#93f4d6;cursor:pointer';
    intensity.setAttribute('aria-label','עוצמת חידוד');
    const intensityText=add('span',tools,'','3/5');
    intensity.addEventListener('input',()=>updateFilter());
    const compare=button(tools,'השוואה',()=>{
      split=!split;
      setComparison();
    });
    let split=false;
    const divider=add('div',root);
    divider.style.cssText='position:absolute;top:0;bottom:0;left:50%;border-left:2px solid #93f4d6;pointer-events:none;z-index:-1';
    for(const [side,label] of [['right','מקור'],['left','מחודד']]){
      const tag=add('span',divider,'',label);
      tag.style.cssText='position:absolute;top:20%;'+side+':6px;white-space:nowrap;background:#101923e8;border-radius:6px;color:white;font:14px system-ui;padding:4px 10px';
    }
    function setComparison(){
      divider.hidden=!split;
      restored.style.clipPath=split?'inset(0 0 0 50%)':'none';
      compare.textContent=split?'סיום השוואה':'השוואה';
      compare.setAttribute('aria-pressed',String(split));
    }
    const accept=button(tools,'אישור והחלפה',confirmSelection,'main');
    const cancel=button(tools,'ביטול',()=>show(previous));
    const fold=button(tools,'קפל',()=>foldTools(true));
    const unfold=button(root,'⌄',()=>foldTools(false),'unfold');
    unfold.title='פתח סרגל · Alt+Shift+K';
    unfold.setAttribute('aria-label','פתח סרגל');
    unfold.hidden=true;
    function foldTools(value){
      if(mode==='select')return;
      tools.hidden=value;unfold.hidden=!value;
      if(value && split){split=false;setComparison();}
    }
    // Reference from the same document as the video, outside the shadow tree.
    const svg=(name,attrs,parent)=>{
      const el=document.createElementNS('http://www.w3.org/2000/svg',name);
      for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
      parent.append(el);
      return el;
    };
    const filters=svg('svg',{width:'0',height:'0','aria-hidden':'true'},player);
    filters.style.position='absolute';
    const kernel=svg('filter',{id:'lf-sharpen-board',x:'0%',y:'0%',width:'100%',height:'100%',
      'color-interpolation-filters':'sRGB'},filters);
    svg('feConvolveMatrix',{order:'3',kernelMatrix:FlipModel.kernel.join(' '),
      in:'SourceGraphic',bias:'.5',divisor:'1',preserveAlpha:'true',edgeMode:'duplicate',result:'features'},kernel);
    // Chrome executes the trained convolution and activation during compositing.
    const activation=svg('feComponentTransfer',{in:'features',result:'residual'},kernel);
    for(const rgb of ['R','G','B']){
      svg('feFunc'+rgb,{type:'table',tableValues:FlipModel.transfer.join(' ')},activation);
    }
    svg('feComposite',{in:'SourceGraphic',in2:'residual',operator:'arithmetic',k1:'0',
      k2:'1',k3:'1',k4:'-0.5',result:'detail'},kernel);
    // Work at the width of a source stroke, not a single upscaled display pixel.
    const blur=svg('feGaussianBlur',{in:'detail',stdDeviation:'3',edgeMode:'duplicate',result:'soft'},kernel);
    // A soft threshold avoids boosting small block boundaries in the compressed source.
    // Encode 0.5 + (detail - soft)/2 without changing premultiplied alpha.
    const invert=svg('feComponentTransfer',{in:'soft',result:'inverse'},kernel);
    for(const rgb of ['R','G','B'])svg('feFunc'+rgb,{type:'linear',slope:'-1',intercept:'1'},invert);
    svg('feComposite',{in:'detail',in2:'inverse',operator:'arithmetic',k1:'0',k2:'.5',
      k3:'.5',k4:'0',result:'difference'},kernel);
    const edgeGate=svg('feComponentTransfer',{in:'difference',result:'edges'},kernel);
    const table=Array.from({length:257},(_,i)=>{
      const x=(i-128)/128;
      const strength=Math.min(1,Math.max(0,(Math.abs(x)-.009)/.024));
      return (.5+.105*Math.tanh(x/.105)*strength).toFixed(5);
    }).join(' ');
    for(const rgb of ['R','G','B'])svg('feFunc'+rgb,{type:'table',tableValues:table},edgeGate);
    const mix=svg('feComposite',{in:'detail',in2:'edges',operator:'arithmetic',
      k1:'0',k2:'1',k3:'1.5',k4:'-0.75'},kernel);
    function updateFilter(){
      if(!region)return;
      const level=Number(intensity.value), gain=[0,.55,1,1.55,2.15,2.85][level];
      const mag=Math.min(video.clientWidth/(video.videoWidth*region.w),video.clientHeight/(video.videoHeight*region.h));
      const radius=Math.min(8,Math.max(.85,mag*.94));
      blur.setAttribute('stdDeviation',radius.toFixed(2));
      mix.setAttribute('k3',String(gain));
      mix.setAttribute('k4',String(-gain/2));
      const contrast=(1+level*.075).toFixed(3);
      restored.style.filter='url("#lf-sharpen-board") contrast('+contrast+')';
      intensityText.textContent=level+'/5';
      intensity.title='עוצמת חידוד '+level+' מתוך 5';
    }
    const restored=document.createElement('canvas');
    restored.className='lf-restored';
    restored.hidden=true;
    video.after(restored);
    const output=restored.getContext('2d',{alpha:false});
    const input=document.createElement('canvas');
    const source=input.getContext('2d',{willReadFrequently:true,alpha:false});
    let sharp=false, fallback=true, engine=null, failed=false, checked='', cause='';
    // Probe the same media URL only with ordinary anonymous CORS. Never read an opaque response.
    async function enableSR(){
      const url=video.currentSrc;
      if(!url||!source||failed)return;
      if(!engine){
        try{
          engine=liveSR();
          const test=document.createElement('canvas');test.width=8;test.height=8;
          const pattern=test.getContext('2d');pattern.fillStyle='white';pattern.fillRect(0,0,8,4);
          const result=engine(test);
          pattern.drawImage(result,0,0,8,8);
          if(pattern.getImageData(3,1,1,1).data[0]<160||pattern.getImageData(3,6,1,1).data[0]>100)throw Error('orientation');
        }catch(error){failed=true;cause='WebGL · '+String(error.message).slice(0,130);return;}
      }
      if(video.crossOrigin||!/^https?:/.test(url)||new URL(url).origin===location.origin){
        fallback=false;return;
      }
      if(checked===url)return;
      checked=url;
      cause='בודק הרשאות וידאו';
      try {
        const res=await fetch(url,{method:'HEAD',mode:'cors',credentials:'omit',signal:AbortSignal.timeout(5000)});
        if(!res.ok)throw Error('CORS');
        if(!sharp||video.currentSrc!==url||!host.isConnected){checked='';return;}
        const time=video.currentTime, paused=video.paused,rate=video.playbackRate;
        function resume(){
          video.currentTime=time;video.playbackRate=rate;
          if(!paused)video.play().catch(()=>{});
        }
        function loaded(){
          video.removeEventListener('error',revert);
          fallback=false;cause='';resume();setSharpness();
        }
        function revert(){
          video.removeEventListener('loadedmetadata',loaded);
          video.removeAttribute('crossorigin');
          fallback=true;cause='CORS';setSharpness();
          video.addEventListener('loadedmetadata',resume,{once:true});
          video.load();
        }
        video.addEventListener('loadedmetadata',loaded,{once:true});
        video.addEventListener('error',revert,{once:true});
        video.crossOrigin='anonymous';video.load();
      }catch {cause='CORS';fallback=true;setSharpness();}
    }
    function setSharpness(){
      const enabled=mode==='swapped'&&sharp;
      compare.hidden=intensity.hidden=intensityText.hidden=!enabled;
      if(!enabled)split=false;
      setComparison();
      sharpen.setAttribute('aria-pressed',String(sharp));
      sharpen.textContent=!sharp?'חדד תמונה':fallback?'כיבוי חידוד תצוגה':'כיבוי LiveActionSR ×2';
      sharpen.title=!sharp?'חיזוי פרטים ניסיוני. בדקו סימנים מול המקור':fallback?
        'חידוד תצוגה בלבד · '+cause:'הערכה בלבד. לחצו להשוואה למקור';
      if(!enabled){
        restored.hidden=true;

        restored.width=input.width=0;
      }
    }
    function predict(){
      const W=video.videoWidth,H=video.videoHeight;
      const sw=Math.max(1,Math.round(W*region.w)), sh=Math.max(1,Math.round(H*region.h));
      const x=region.x===0?0:W-sw,y=region.y===0?0:H-sh;
      // Bound CPU work on large selections. Never downsample an HD board to run SR.
      if(fallback||sw*sh>150000){
        if(restored.width!==sw||restored.height!==sh){
          restored.width=sw;restored.height=sh;
        }
        output.drawImage(video,x,y,sw,sh,0,0,sw,sh);
        restored.hidden=false;
        if(!fallback)sharpen.textContent='כיבוי חידוד תצוגה';
        return;
      }
      try {
        if(input.width!==sw||input.height!==sh){input.width=sw;input.height=sh;}
        source.drawImage(video,x,y,sw,sh,0,0,sw,sh);
        if(!engine)engine=liveSR();
        const up=engine(input);
        if(restored.width!==2*sw||restored.height!==2*sh){restored.width=2*sw;restored.height=2*sh;}
        output.drawImage(up,0,0);
        restored.hidden=false;
      }catch(err){
        fallback=true;failed=true;cause=err.name==='SecurityError'?'CORS':'WebGL';
        setSharpness();predict();
      }
    }
    player.append(host);

    let mode='original',previous='original',region=null,draft=null,drag=null;
    let preview=!!(ctx && video.requestVideoFrameCallback),frame=null;
    function picture() {
      return G.picture(video.clientWidth,video.clientHeight,video.videoWidth,video.videoHeight);
    }
    function place(el,r) {
      Object.assign(el.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
    }
    function layout() {
      if (!video.videoWidth || !video.clientWidth || !video.clientHeight) {
        if(mode==='select')info.textContent='הפעילו תחילה את הסרטון בנגן';
        return;
      }
      const pic=picture();
      if(mode==='select') {
        if(!draft && info.textContent==='הפעילו תחילה את הסרטון בנגן')info.textContent='גררו מאחת הפינות פנימה';
        place(surface,pic);
        box.hidden=!draft;
        if(draft) place(box,{x:draft.x*pic.w,y:draft.y*pic.h,w:draft.w*pic.w,h:draft.h*pic.h});
      } else if(mode==='swapped'){
        const f=G.fit(pic,region);
        player.style.setProperty('--lf-transform','translate('+f.tx+'px,'+f.ty+'px) scale('+f.s+')');
        player.style.setProperty('--lf-clip',f.clip.map(n=>n+'px').join(' '));
        place(slide,f);
        if(sharp)updateFilter();
        paint();
      }
    }
    function paint() {
      if(mode!=='swapped'||video.readyState<2||!video.videoWidth)return;
      if(sharp){
        try { predict(); }
        catch { sharp=false;setSharpness();sharpen.title='החידוד אינו זמין בפריים זה'; }
      }
      if(!preview||!ctx)return;
      const W=Math.min(800,video.videoWidth),H=Math.round(W*video.videoHeight/video.videoWidth);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
      try {
        ctx.drawImage(video,0,0,W,H);
        ctx.fillStyle='#000';
        ctx.fillRect(...G.mask(region,W,H));
      } catch {
        preview=false;
        show('swapped');
      }
    }
    function nextFrame() {
      frame=null;
      if(mode!=='swapped'||!video.isConnected)return;
      paint();
      if(frame===null&&(preview||sharp))frame=video.requestVideoFrameCallback(nextFrame);
    }
    function show(next) {
      if(frame!==null){video.cancelVideoFrameCallback(frame);frame=null;}
      drag=null;
      mode=next;
      waiting.hidden=mode!=='swapped'||video.readyState>=2;
      const choosing=mode==='select',swapped=mode==='swapped';
      player.classList.toggle('lf-selecting',choosing);
      player.classList.toggle('lf-swapped',swapped);
      tools.classList.toggle('open',choosing);
      surface.hidden=accept.hidden=cancel.hidden=info.hidden=!choosing;
      fold.hidden=choosing;
      main.hidden=choosing;
      edit.hidden=choosing||!region;
      sharpen.hidden=!swapped||!output||!video.requestVideoFrameCallback;
      setSharpness();
      hide.hidden=!swapped||!ctx||!video.requestVideoFrameCallback;
      slide.hidden=!swapped||!preview;
      main.textContent=swapped?'חזרה למצגת':region?'החלף תצוגה':'הפעל';
      main.title='Lecture Flip · Alt+Shift+L';
      hide.textContent=preview?'הסתר מצגת':'הצג מצגת';
      if(!swapped){
        player.style.removeProperty('--lf-transform');
        player.style.removeProperty('--lf-clip');
      }
      if(slide.hidden){canvas.width=0;canvas.height=0;}
      layout();
      if(swapped&&(preview||sharp))frame=video.requestVideoFrameCallback(nextFrame);
    }
    function select(){
      foldTools(false);
      previous=mode;
      draft=null;
      accept.disabled=true;
      info.textContent='גררו מאחת הפינות פנימה';
      show('select');
    }
    function confirmSelection(){
      if(!draft||drag||accept.disabled)return;
      region=draft;
      sharp=false;
      split=false;
      preview=!!(ctx && video.requestVideoFrameCallback);
      show('swapped');
    }
    function activate(){
      if(mode==='select')return;
      if(!region)select();
      else show(mode==='swapped'?'original':'swapped');
    }
    function point(e){
      const r=surface.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};
    }
    function updateDrag(e){
      if(!drag||drag.id!==e.pointerId)return;
      const p=point(e);
      draft=G.rectangle(drag.a,p.x/p.w,p.y/p.h);
      const w=Math.round(draft.w*video.videoWidth),h=Math.round(draft.h*video.videoHeight);
      const valid=draft.w*p.w>=20&&draft.h*p.h>=16&&draft.w<=.8&&draft.h<=.8;
      info.textContent=valid?w+' × '+h+' px':'סמנו חלון קטן יותר מהמסך';
      drag.valid=valid;
      layout();
    }
    surface.addEventListener('pointerdown',e=>{
      if(e.button!==0||drag)return;
      e.preventDefault();
      const p=point(e),a=G.anchor(p.x,p.y,p.w,p.h);
      if(!a){info.textContent='יש להתחיל באחת מארבע הפינות';return;}
      drag={a,id:e.pointerId};
      accept.disabled=true;
      surface.setPointerCapture(e.pointerId);
      updateDrag(e);
    });
    surface.addEventListener('pointermove',updateDrag);
    surface.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      updateDrag(e);
      accept.disabled=!drag.valid;
      drag=null;
      if(accept.disabled){draft=null;info.textContent='נסו שוב מהפינה לכיוון המרכז';}
      layout();
    });
    surface.addEventListener('lostpointercapture',()=>{
      if(drag){drag=null;draft=null;accept.disabled=true;layout();}
    });
    for(const type of ['click','dblclick','pointerdown','mousedown','mouseup','touchstart','touchend']){
      host.addEventListener(type,e=>e.stopPropagation());
    }
    function key(e) {
      if(root.activeElement===intensity&&e.key.startsWith('Arrow')){e.stopPropagation();return;}
      if(e.repeat||e.target.isContentEditable||e.target.closest?.('input,textarea,select'))return;
      let action;
      if(e.altKey&&e.shiftKey&&e.code==='KeyL'&&!e.ctrlKey&&!e.metaKey)action=activate;
      else if(e.altKey&&e.shiftKey&&e.code==='KeyK'&&!e.ctrlKey&&!e.metaKey)action=()=>foldTools(!tools.hidden);
      else if(mode==='select'&&e.key==='Escape')action=()=>show(previous);
      else if(mode==='select'&&e.key==='Enter'&&!root.activeElement)action=confirmSelection;
      if(action){e.preventDefault();e.stopPropagation();action();}
    }
    const observer=new ResizeObserver(layout);
    observer.observe(video);
    video.addEventListener('loadeddata',readiness);
    video.addEventListener('canplay',readiness);
    video.addEventListener('resize',layout);
    video.addEventListener('loadedmetadata',layout);
    video.addEventListener('seeked',paint);
    document.addEventListener('keydown',key,true);
    show('original');
    return ()=>{
      show('original');
      observer.disconnect();
      host.remove();
      filters.remove();
      restored.remove();
      video.removeEventListener('loadeddata',readiness);
      video.removeEventListener('canplay',readiness);
      video.removeEventListener('resize',layout);
      video.removeEventListener('loadedmetadata',layout);
      video.removeEventListener('seeked',paint);
      document.removeEventListener('keydown',key,true);
    };
  }
  let current=null,dispose=null;
  function connect(){
    const v=document.querySelector('#my-player > video.vjs-tech');
    if(v===current&&(!v||v.parentElement.querySelector(':scope > .lf-host')))return;
    if(dispose)dispose();
    current=v;
    dispose=v?mount(v):null;
  }
  connect();
  new MutationObserver(connect).observe(document.body,{childList:true,subtree:true});
})();
