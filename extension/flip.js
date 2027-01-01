(() => {
  'use strict';
  const G=FlipGeometry;
  function mount(video){
    const player=video.parentElement;
    const add=(tag,parent,cls='',text='')=>{
      const el=document.createElement(tag);
      el.className=cls;el.textContent=text;
      parent.append(el);return el;
    };
    const host=add('div',player,'lf-host');
    const root=host.attachShadow({mode:'open'});
    add('style',root,'',`
      [hidden]{display:none!important}
      *{box-sizing:border-box}
      :host{font:500 14px/1.35 system-ui,Arial,sans-serif;color:white;direction:rtl}
      .dock,.unfold,.waiting{position:absolute;top:12px;left:50%;transform:translateX(-50%);width:max-content;max-width:98%;pointer-events:auto;z-index:2}
      .dock,.unfold{opacity:var(--lf-idle,1);transition:opacity .14s}
      .dock:hover,.dock:focus-within,.dock.open,.unfold:hover,.unfold:focus-visible{opacity:1}
      .bar,.panel,.unfold,.waiting{background:#000e;border:1px solid #fff4;border-radius:10px;box-shadow:0 2px 8px #0003}
      .bar{padding:4px;display:flex;align-items:center;gap:2px;justify-content:center;flex-wrap:wrap}
      button{pointer-events:auto;cursor:pointer;border:0;color:inherit;background:transparent;display:inline-flex;gap:7px;align-items:center;justify-content:center;min-width:32px;height:32px;border-radius:6px;font:inherit;line-height:1;padding:0 7px;white-space:nowrap}
      button:hover{background:#fff3}
      button[aria-pressed=true],.primary{background:white;color:black}
      button:focus-visible{outline:2px solid white;outline-offset:2px;box-shadow:0 0 0 2px black}
      button:disabled{opacity:.4;cursor:default}
      button svg{width:18px;height:18px}
      .unfold{top:0;height:22px;border-radius:0 0 7px 7px}
      .sep{height:18px;border-right:1px solid #fff5;margin:0 2px}
      .hint{padding:0 8px;font-size:13px}
      .panel{width:275px;margin:6px auto 0;padding:10px 12px;display:grid;gap:7px;max-height:calc(100cqh - 72px);overflow:auto}
      .row{display:flex;align-items:center;justify-content:space-between}
      .row strong{font-weight:600;font-size:15px}
      .toggle{background:#000;border:1px solid #fffa;width:34px;height:20px;border-radius:12px;padding:2px;justify-content:flex-end}
      .toggle:before{content:"";display:block;background:currentColor;width:14px;height:14px;border-radius:50%}
      .toggle[aria-pressed=true]{justify-content:flex-start}
      .levels{display:flex;background:#fff2;border-radius:6px;padding:2px;gap:3px;direction:ltr}
      .levels button{height:28px;width:38px;font-variant-numeric:tabular-nums}
      .status{font:12px/1.4 system-ui;opacity:.86;direction:ltr;text-align:center}
      .compare{border:1px solid #fff5;width:100%;font-size:13px}
      .mini,.surface,.box,.corner,.divider,.divider span,.pin{position:absolute}
      .mini{pointer-events:none}
      .tile,.tile:hover{display:block;background:transparent;padding:0;width:100%;height:100%;min-width:0;border-radius:0}
      .tile:hover{outline:1px solid white;outline-offset:-1px}
      .tile canvas{display:block;width:100%;height:100%;object-fit:contain;background:black}
      .mask{position:absolute;background:black}
      .grip{position:absolute;min-width:28px;height:28px;padding:3px;background:#000c;touch-action:none;opacity:var(--lf-idle,.85);border:1px solid #fff6}
      .grip:hover,.grip:focus-visible,.mini:hover .grip,.mini.dragging .grip{opacity:1;background:black}
      .mini.dragging{outline:1px solid white}
      .mini.dragging .tile{cursor:inherit}
      .pin{min-width:25px;height:24px;padding:3px;background:#000d;border:1px solid #fff6;opacity:0}
      .pin:hover{background:black}
      .mini:hover .pin,.pin:focus-visible,.mini:focus-within .pin,.pin.closed{opacity:1}
      .pin.closed{opacity:var(--lf-idle,1)}
      .pin.closed:hover,.pin.closed:focus-visible{opacity:1}
      .waiting{top:30%;padding:10px}
      .surface{pointer-events:auto;cursor:crosshair;touch-action:none;user-select:none;overflow:hidden;outline:1px dashed white;outline-offset:-1px}
      .surface>*{pointer-events:none}
      .box{border:2px solid white;box-shadow:0 0 0 9999px #0007,inset 0 0 0 1px #000a}
      .corner{width:70px;height:46px;border:solid white;border-width:4px 0 0 4px;filter:drop-shadow(0 0 2px black)}
      .corner:after{content:"";position:absolute;left:54px;top:16px;width:12px;height:12px;background:white;border-radius:100%;box-shadow:0 0 0 2px black}
      .divider{inset:0 50% 0 auto;border-right:1px solid white;box-shadow:1px 0 black}
      .divider span{bottom:17%;white-space:nowrap;background:#000d;border-radius:4px;color:white;font:13px system-ui;padding:4px 8px}
      @container (max-width:550px){.bar button span{display:none}}
    `);
    const icons={
      swap:'M3 7h17l-4-4M21 17H4l4 4',
      resize:'M4 13v7h7M4 20L20 4M13 4h7v7',
      crop:'M6 3v15h15 M3 6h15v15',
      quality:'M3 6h18M3 12h18M3 18h18 M8 4v4m8 2v4m-6 2v4',
      minus:'M5 12h14',plus:'M5 12h14M12 5v14',
      compare:'M12 2v20M9 5H3v14h6M15 5h6v14h-6',
      check:'M4 12l5 5L20 6',close:'M6 6l12 12M6 18L18 6'
    };
    function label(b,title){b.title=title;b.setAttribute('aria-label',title);}
    function button(parent,title,fn,icon,caption=false,cls=''){
      const b=add('button',parent,cls);
      b.type='button';label(b,title);
      if(icon){
        const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
        for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))s.setAttribute(k,v);
        p.setAttribute('d',icons[icon]);s.append(p);b.append(s);
      }
      if(caption)add('span',b,'',title);
      b.addEventListener('click',e=>{e.preventDefault();fn(e);if(e.detail)b.blur();});
      return b;
    }
    const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
    let mode='original',previous=mode,target='swapped',region={x:5/6,y:0,w:1/6,h:1/6},draft=null,drag=null;
    let preview=true,sharp=false,level=1,split=false,frame=null;
    const enlarged=()=>mode==='swapped';
    const scales={original:1,swapped:1};
    let sizing=null,fit=null,configured=false;
    const mask=add('div',root,'mask');
    const waiting=add('span',root,'waiting','הפעילו את הסרטון בנגן');
    const divider=add('div',root,'divider');
    add('span',divider,'','מקור').style.right='6px';
    add('span',divider,'','משופר').style.left='6px';
    // Optional direct reference from the same frame. Never fed to capture.
    const writing=add('canvas',root);
    writing.style.cssText='position:absolute;pointer-events:none;object-fit:fill';
    writing.hidden=true;
    const ink=writing.getContext('2d');
    // Fade the reference on dark foreground objects, including the presenter.
    const alphaMask=document.createElement('canvas').getContext('2d',{alpha:false});
    const ns='http://www.w3.org/2000/svg';
    const defs=document.createElementNS(ns,'svg'),paper=document.createElementNS(ns,'filter');
    defs.style.cssText='position:absolute;width:0;height:0';player.append(defs);defs.append(paper);
    paper.id='lf-paper';paper.setAttribute('color-interpolation-filters','sRGB');
    const matte=document.createElementNS(ns,'feColorMatrix');
    matte.setAttribute('values','0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.2 3.4 0.4 0 -2.55');
    paper.append(matte);
    const mini=add('div',root,'mini');
    const slide=button(mini,'הגדל מצלמה',swap,null,false,'tile');
    const canvas=add('canvas',slide);
    const ctx=canvas.getContext('2d',{alpha:false});
    const pin=button(mini,'מזער חלונית',()=>{preview=!preview;show(mode);},'minus',false,'pin');
    const grip=button(mini,'גררו לשינוי הגודל',()=>{},'resize',false,'grip');
    grip.title='גררו לשינוי הגודל · לחיצה כפולה לאיפוס';
    function resizeTile(value){
      if(!fit||mode==='select')return;
      const {w,h,max}=fit;
      scales[mode]=Math.min(max,Math.max(80/w,56/h,value));
      configured=true;
      layout();if(frame===null)run();
    }
    grip.addEventListener('pointerdown',e=>{
      if(e.button!==0||!fit||sizing)return;
      e.preventDefault();grip.setPointerCapture(e.pointerId);
      sizing={x:e.clientX,y:e.clientY,scale:scales[mode],id:e.pointerId};
      mini.classList.add('dragging');
    });
    grip.addEventListener('pointermove',e=>{
      if(!sizing||e.pointerId!==sizing.id)return;
      const dx=(e.clientX-sizing.x)*(region.x?-1:1);
      const dy=(e.clientY-sizing.y)*(region.y?-1:1);
      const {w,h}=fit;
      resizeTile(sizing.scale+(dx*w+dy*h)/(w*w+h*h));
    });
    grip.addEventListener('lostpointercapture',()=>{sizing=null;mini.classList.remove('dragging');});
    grip.addEventListener('dblclick',()=>resizeTile(1));
    grip.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Home'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      resizeTile(e.key==='Home'?1:scales[mode]+(['ArrowUp','ArrowRight'].includes(e.key)?.1:-.1));
    });
    const surface=add('div',root,'surface');
    const box=add('div',surface,'box');
    for(const [x,y] of [[0,0],[1,0],[0,1],[1,1]]){
      const corner=add('div',surface,'corner');
      corner.style.cssText=(x?'right':'left')+':0;'+(y?'bottom':'top')+':0;transform:scale('+(1-2*x)+','+(1-2*y)+')';
    }
    const dock=add('div',root,'dock');
    const tools=add('div',dock,'bar');
    const main=button(tools,'החלף מסכים',activate,'swap',true);
    const sep=add('div',tools,'sep');
    const quality=button(tools,'שפר איכות',()=>{
      if(panel.hidden&&!sharp){sharp=true;preview=true;show(mode);}
      pop(panel.hidden);
    },'quality',true);
    const reference=button(tools,'לוח מקורי',()=>{
      writing.hidden=!writing.hidden;
      preview=writing.hidden;
      pop(false);show(mode);
    },null,true);
    reference.title='הצגת הפאנל המקורי מעל ההקרנה · מתאים כשהתוכן זהה';
    const edit=button(tools,'סימון מחדש',()=>select(enlarged()?mode:'swapped'),'crop');
    const fold=button(tools,'מזער סרגל',()=>foldTools(true),'minus');
    const unfold=button(root,'פתח סרגל',()=>foldTools(false),'plus',false,'unfold');
    unfold.hidden=true;
    const info=add('span',tools,'hint');
    info.setAttribute('role','status');
    const accept=button(tools,'אישור',confirmSelection,'check',true,'primary');
    const cancel=button(tools,'ביטול',()=>show(previous),'close',true);
    const panel=add('div',dock,'panel');
    panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','שיפור איכות');
    const head=add('div',panel,'row');add('strong',head,'','שיפור איכות');
    const toggle=button(head,'הפעלת שיפור איכות',()=>{sharp=!sharp;show(mode);},null,false,'toggle');
    const row=add('div',panel,'row');add('span',row,'','עוצמה');
    const levels=add('div',row,'levels');
    const buttons=[1,2,3].map(n=>{
      const b=button(levels,'רמה '+n,()=>{level=n;sharp=true;show(mode);});
      b.textContent=n;
      b.title=['מרצה · עדין','מרצה ולוח · מאוזן','כתב דהוי · חזק'][n-1];
      return b;
    });
    let resolution=4,canDouble=true;
    const scaleRow=add('div',panel,'row');add('span',scaleRow,'','רזולוציה');
    const scaleGroup=add('div',scaleRow,'levels');
    const choices=[2,4].map(factor=>{
      const b=button(scaleGroup,'הגדלה פי '+factor,()=>{
        resolution=factor;sharp=true;show(mode);
      });
      b.textContent='×'+factor;return b;
    });
    function refreshScale(){
      choices.forEach((b,i)=>pressed(b,resolution===2*(i+1)));
      choices[1].disabled=!canDouble;
      choices[1].title=canDouble?'הכפלת רזולוציה נוספת':'בחרו אזור קטן יותר או בדקו תמיכת דפדפן';
    }
    let qualityMode=true;
    const netRow=add('div',panel,'row');add('span',netRow,'','מודל');
    const nets=add('div',netRow,'levels');
    const netBtns=['Balanced','Quality'].map((name,i)=>{
      const b=button(nets,name,()=>{qualityMode=!!i;show(mode);},null,true);
      b.style.cssText='width:auto;font-size:12px';return b;
    });
    const focus=add('div',panel,'status');
    const status=add('div',panel,'status');
    const live=button(panel,'הפעל מודל מלא',e=>{
      if(access.active){access.stop();return;}
      if(!e.isTrusted||!sharp||video.readyState<2)return;
      access.start();
    },null,true,'compare');
    const notice=add('div',panel,'status');
    notice.style.direction='rtl';notice.setAttribute('role','status');
    const compare=button(panel,'השוואה למקור',()=>{split=!split;comparison();},'compare',true,'compare');
    function comparison(){
      divider.hidden=!split||!enlarged();
      writing.style.clipPath=split?'inset(0 0 0 53.33%)':'none';
      restored.style.clipPath=split?'inset(0 0 0 50%)':'none';
      pressed(compare,split);
    }
    function pop(open){
      panel.hidden=!open;
      quality.setAttribute('aria-expanded',String(open));
      dock.classList.toggle('open',open||mode==='select');
    }
    function outside(e){if(!panel.hidden&&!e.composedPath().includes(dock))pop(false);}
    function foldTools(value){
      if(mode==='select')return;
      dock.hidden=value;unfold.hidden=!value;
      pop(false);split=false;comparison();
    }
    const restored=document.createElement('canvas');
    restored.className='lf-restored';restored.hidden=true;video.after(restored);
    const output=restored.getContext('2d',{alpha:false});
    const source=document.createElement('canvas').getContext('2d',{alpha:false});
    const intermediate=document.createElement('canvas').getContext('2d',{alpha:false});
    let phases=null,failed=false,calibrated=true;
    const engines=[];
    let count=0,start=0,rate='';
    const access=cameraAccess(video,source.canvas,now=>{
      if(!video.paused)track(now);
      paint(true);
    },message=>{
      count=start=0;rate='';updateAccess(message);
      if(!access.active&&sharp&&host.isConnected)paint();
    });
    function updateAccess(message=''){
      const active=access.active;
      netRow.hidden=!access.input;
      netBtns.forEach((b,i)=>pressed(b,!!i===qualityMode));
      const size=video.videoWidth*region.w*video.videoHeight*region.h;
      const title=active?'עצור שיתוף':'הפעל מודל מלא';
      label(live,title);live.firstChild.textContent=title;
      live.disabled=!active&&(!access.supported||!sharp||video.readyState<2||size>150000);
      live.hidden=notice.hidden=!sharp;
      notice.textContent=message||(active?(access.input?'עיבוד מקומי · ללא שמע או שמירה':'ממתין לשיתוף הכרטיסייה הנוכחית'):
        !access.supported?'נדרש Chrome עם Element Capture':size>150000?'סמנו אזור קטן יותר':
        'שתפו רק את הכרטיסייה הזו · ללא שמע או שמירה');
    }
    function endAccess(){access.stop();}
    window.addEventListener('pagehide',endAccess);
    video.addEventListener('emptied',endAccess);
    function track(now){
      if(!start)start=now;
      count++;
      if(now-start>=1200){
        rate=' · '+Math.round(1000*(count-1)/(now-start))+' fps';
        start=now;count=1;
      }
    }
    function report(message){if(status.textContent!==message)status.textContent=message;}
    function predict(incoming){
      const W=video.videoWidth,H=video.videoHeight;
      const w=Math.max(1,Math.round(W*region.w)),h=Math.max(1,Math.round(H*region.h));
      const input=source.canvas;
      if(input.width!==w||input.height!==h){
        input.width=w;input.height=h;
        intermediate.canvas.width=w*2;intermediate.canvas.height=h*2;
      }
      if(!phases){
        const candidate=phaseRenderer(player);
        try{calibrated=candidate.check();phases=candidate;}
        catch(err){candidate.dispose();throw err;}
      }
      const eligible=calibrated&&w*h<=150000;
      if(canDouble!==eligible){
        canDouble=eligible;if(!canDouble)resolution=2;
        refreshScale();
      }
      const factor=resolution;
      if(restored.width!==w*factor||restored.height!==h*factor){
        restored.width=w*factor;restored.height=h*factor;
      }
      const dst=factor===4?intermediate:output;
      if(!incoming){
        source.drawImage(video,region.x?W-w:0,region.y?H-h:0,w,h,0,0,w,h);
        access.updated();
      }
      const restricted=access.input;
      const pixels=restricted||input;
      if(restricted&&(pixels.width!==w||pixels.height!==h)){access.stop('אזור הווידאו השתנה');return;}
      let full=false;
      if(w*h<=150000&&(restricted||(!failed&&video.currentSrc&&(video.crossOrigin||new URL(video.currentSrc).origin===location.origin)))){
        try{
          let up;
          try{
            const i=Number(qualityMode);
            engines[i]??=liveSR(i?QualityWeights:LiveWeights);
            up=engines[i](pixels);
          }catch(err){
            if(!qualityMode)throw err;
            qualityMode=false;updateAccess('Quality אינו זמין');
            engines[0]??=liveSR(LiveWeights);
            up=engines[0](pixels);
          }
          // Keep page-visible canvases origin-tainted on cross-origin playback.
          if(restricted)output.drawImage(input,0,0,1,1);
          dst.drawImage(up,0,0);full=true;
        }catch(err){
          failed=true;engines.forEach(e=>e?.dispose());engines.length=0;
          if(restricted){access.stop('המודל לא זמין · '+err.name);return;}
        }
      }
      if(!full||level>1){
        dst.globalAlpha=full?(level===2?.45:.75):1;
        try{phases.render(pixels,dst,level-1,video.currentTime);}
        finally{dst.globalAlpha=1;}
      }
      if(factor===4)phases.double(dst.canvas,output);
      restored.hidden=!enlarged();
      const model=full?('LiveActionSR '+(qualityMode?'Quality':'Balanced')+(level>1?' + Board':'')):'Board';
      report(model+'  ·  '+w+'×'+h+' → '+restored.width+'×'+restored.height+(video.paused?'':rate));
    }
    function place(el,r){
      Object.assign(el.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
    }
    function readiness(){
      updateAccess();
      waiting.hidden=!enlarged()||video.readyState>=2;
      if(video.readyState>=2)layout();
    }
    function layout(){
      if(!video.videoWidth||!video.clientWidth||!video.clientHeight){
        mini.hidden=true;
        if(mode==='select')info.textContent='הפעילו תחילה את הסרטון בנגן';
        return;
      }
      const pic=G.picture(video.clientWidth,video.clientHeight,video.videoWidth,video.videoHeight);
      if(mode==='select'){
        place(surface,pic);
        box.hidden=!draft;
        if(draft)place(box,{x:draft.x*pic.w,y:draft.y*pic.h,w:draft.w*pic.w,h:draft.h*pic.h});
        return;
      }
      mini.hidden=false;
      const f=G.fit(pic,region);
      fit={w:f.w,h:f.h,max:Math.min(pic.w/f.w,pic.h/f.h)*.95};
      const scale=scales[mode],w=f.w*scale,h=f.h*scale;
      place(mask,f);
      if(!writing.hidden){
        const bounds=G.picture(video.clientWidth,video.clientHeight,region.w*video.videoWidth,region.h*video.videoHeight);
        place(writing,{x:bounds.x+.132*bounds.w,y:bounds.y+.111*bounds.h,w:.69*bounds.w,h:.744*bounds.h});
      }
      place(mini,preview?{x:region.x?pic.x+pic.w-w:pic.x,y:region.y?pic.y+pic.h-h:pic.y,w,h}:f);
      const side=region.x?'left':'right';
      grip.style.cssText=side+':3px;'+(region.y?'top':'bottom')+':3px;cursor:'+(!!region.x!==!!region.y?'nesw':'nwse')+'-resize';
      grip.firstChild.style.transform=!!region.x!==!!region.y?'none':'scaleX(-1)';
      pin.style.cssText=side+':3px;'+(region.y?'bottom':'top')+':'+(preview&&w>pic.w*.32?'54':'3')+'px';
      mask.hidden=enlarged()||preview&&scale>=1;
      canvas.hidden=!enlarged()&&scale===1&&!sharp;
      if(!enlarged()){paint();return;}
      player.style.setProperty('--lf-transform','translate('+f.tx+'px,'+f.ty+'px) scale('+f.s+')');
      player.style.setProperty('--lf-clip',f.clip.map(n=>n+'px').join(' '));
      paint();
    }
    function paint(incoming=false){
      if(mode==='select'||video.readyState<2||!video.videoWidth||!enlarged()&&!preview)return;
      if(sharp){
        try{
          if(incoming||!access.input||video.paused)predict(incoming);
          else{
            const W=video.videoWidth,H=video.videoHeight,w=source.canvas.width,h=source.canvas.height;
            source.drawImage(video,region.x?W-w:0,region.y?H-h:0,w,h,0,0,w,h);
            access.updated();
          }
        }
        catch(e){
          sharp=false;access.stop();split=false;comparison();restored.hidden=true;
          pressed(toggle,false);pressed(quality,false);compare.disabled=true;
          report('שיפור לא זמין · '+e.message.slice(0,50));
        }
      }
      if(!writing.hidden&&!incoming){
        const w=video.videoWidth,h=video.videoHeight;
        if(writing.width!==w||writing.height!==h){writing.width=w;writing.height=h;}
        ink.drawImage(video,0,0);
        ink.clearRect(...G.mask(region,w,h));
        const sw=Math.round(region.w*w),sh=Math.round(region.h*h);
        if(alphaMask.canvas.width!==sw||alphaMask.canvas.height!==sh){
          alphaMask.canvas.width=sw;alphaMask.canvas.height=sh;
        }
        alphaMask.drawImage(video,region.x?w-sw:0,region.y?h-sh:0,sw,sh,0,0,sw,sh);
        ink.globalCompositeOperation='destination-in';
        ink.filter='url("#lf-paper")';
        ink.drawImage(alphaMask.canvas,.132*sw,.111*sh,.69*sw,.744*sh,0,0,w,h);
        ink.filter='none';ink.globalCompositeOperation='source-over';
      }
      if(!preview||!ctx)return;
      if(!enlarged()){
        if(canvas.hidden)return;
        const w=Math.round(region.w*video.videoWidth),h=Math.round(region.h*video.videoHeight);
        const W=sharp?restored.width:w,H=sharp?restored.height:h;
        if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
        if(sharp)ctx.drawImage(restored,0,0);
        else ctx.drawImage(video,region.x?video.videoWidth-w:0,region.y?video.videoHeight-h:0,w,h,0,0,w,h);
        return;
      }
      if(incoming)return;
      const W=Math.min(800,video.videoWidth),H=Math.round(W*video.videoHeight/video.videoWidth);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
      ctx.drawImage(video,0,0,W,H);
      ctx.fillStyle='#000';ctx.fillRect(...G.mask(region,W,H));
    }
    function run(){
      if(mode!=='select'&&(!writing.hidden||sharp&&enlarged()||preview&&(enlarged()||sharp||scales.original!==1))&&video.isConnected){
        frame=video.requestVideoFrameCallback(now=>{frame=null;if(sharp&&!access.input)track(now);paint();run();});
      }
    }
    function show(next){
      if(frame!==null){video.cancelVideoFrameCallback(frame);frame=null;}
      count=start=0;rate='';refreshScale();
      const changed=mode!==next;
      drag=null;mode=next;
      const choosing=mode==='select',swapped=mode==='swapped',large=enlarged();
      if(!sharp||choosing||!large&&!preview)access.stop();
      updateAccess();
      reference.hidden=!large;
      if(!large||preview)writing.hidden=true;
      pressed(reference,!writing.hidden);
      waiting.hidden=!large||video.readyState>=2;
      player.classList.toggle('lf-selecting',choosing);
      player.classList.toggle('lf-swapped',large);
      surface.hidden=accept.hidden=cancel.hidden=info.hidden=!choosing;
      fold.hidden=main.hidden=sep.hidden=choosing;
      edit.hidden=choosing;quality.hidden=choosing||!large&&!preview;
      pressed(main,swapped);
      if(!large){
        player.style.removeProperty('--lf-transform');player.style.removeProperty('--lf-clip');
      }
      if(choosing||quality.hidden||changed)pop(false);
      mini.hidden=choosing;
      mask.hidden=true;
      grip.hidden=!preview;pin.hidden=!writing.hidden;
      compare.hidden=!large;
      slide.hidden=!preview;
      canvas.hidden=!swapped;
      label(slide,swapped?'הגדל מצגת':'הגדל מצלמה');
      label(pin,preview?'מזער חלונית':'הצג חלונית');
      pin.classList.toggle('closed',!preview);
      pin.querySelector('path').setAttribute('d',preview?icons.minus:icons.plus);
      if(!large){restored.hidden=true;split=false;}
      if(!sharp){
        restored.hidden=true;split=false;
        report('כבוי');
      }
      pressed(quality,sharp);pressed(toggle,sharp);
      buttons.forEach((b,i)=>pressed(b,i+1===level));
      focus.textContent=buttons[level-1].title;
      compare.disabled=!sharp;
      comparison();layout();run();
    }
    function select(next){
      foldTools(false);previous=mode;target=next;draft=null;
      accept.disabled=true;info.textContent='גררו מאחת הפינות פנימה';show('select');
    }
    function confirmSelection(){
      if(!draft||drag||accept.disabled)return;
      phases?.reset();region=draft;configured=true;scales.original=scales.swapped=1;preview=true;split=false;show(target);
    }
    function swap(){
      if(mode==='select')return;
      configured=true;preview=true;show(enlarged()?'original':'swapped');
    }
    function activate(){
      if(mode==='select')return;
      if(configured)swap();else select('swapped');
    }
    function point(e){
      const r=surface.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};
    }
    function updateDrag(e){
      if(!drag||drag.id!==e.pointerId)return;
      const p=point(e);
      let x=p.x/p.w,y=p.y/p.h;
      // Snap only near the common 320 x 180 inset in a 1080p recording.
      if(Math.abs(Math.abs(x-drag.a.x)-1/6)*p.w<4&&Math.abs(Math.abs(y-drag.a.y)-1/6)*p.h<4){
        x=drag.a.x?5/6:1/6;y=drag.a.y?5/6:1/6;
      }
      draft=G.rectangle(drag.a,x,y);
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

      if(e.repeat||e.target.isContentEditable||e.target.closest?.('input,textarea,select'))return;
      let action;
      if(e.altKey&&e.shiftKey&&e.code==='KeyL'&&!e.ctrlKey&&!e.metaKey)action=activate;
      else if(e.altKey&&e.shiftKey&&e.code==='KeyK'&&!e.ctrlKey&&!e.metaKey)action=()=>foldTools(!dock.hidden);
      else if(!panel.hidden&&e.key==='Escape')action=()=>pop(false);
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
    const restart=()=>{count=start=0;rate='';};
    video.addEventListener('playing',restart);
    const seek=()=>{restart();phases?.reset();paint();};
    video.addEventListener('seeked',seek);
    document.addEventListener('pointerdown',outside,true);
    document.addEventListener('keydown',key,true);
    show('original');
    return ()=>{
      sharp=false;preview=false;show('original');
      observer.disconnect();
      window.removeEventListener('pagehide',endAccess);
      video.removeEventListener('emptied',endAccess);
      host.remove();
      defs.remove();phases?.dispose();engines.forEach(e=>e?.dispose());
      document.removeEventListener('pointerdown',outside,true);
      restored.remove();
      video.removeEventListener('loadeddata',readiness);
      video.removeEventListener('canplay',readiness);
      video.removeEventListener('resize',layout);
      video.removeEventListener('loadedmetadata',layout);
      video.removeEventListener('playing',restart);
      video.removeEventListener('seeked',seek);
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
