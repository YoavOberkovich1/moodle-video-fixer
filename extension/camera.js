// A display-only canvas can contain cross-origin media. Use Chrome's consent
// picker and Element Capture. Never connect the unrestricted track to a sink.
function cameraAccess(video, raw, onFrame, onChange){
  const supported=!!(navigator.mediaDevices?.getDisplayMedia&&window.RestrictionTarget?.fromElement);
  let session=null;
  // Element Capture clips to the viewport. Keep the isolated crop centered
  // within the visible part of the player as the user scrolls to the controls.
  function position(){
    if(!session||!raw.parentElement)return;
    const r=raw.parentElement.getBoundingClientRect();
    const x=(Math.max(0,r.left)+Math.min(innerWidth,r.right)-raw.width)/2-r.left;
    const y=(Math.max(0,r.top)+Math.min(innerHeight,r.bottom)-raw.height)/2-r.top;
    raw.style.left=Math.round(Math.max(0,Math.min(r.width-raw.width,x)))+'px';
    raw.style.top=Math.round(Math.max(0,Math.min(r.height-raw.height,y)))+'px';
  }
  function stop(note=''){
    if(!session)return;
    const s=session;
    session=null;
    clearTimeout(s.timer);clearTimeout(s.invalid);
    s.resize.disconnect();
    window.removeEventListener('scroll',position,true);
    window.removeEventListener('resize',position);
    if(s.callback!=null)s.reader.cancelVideoFrameCallback(s.callback);
    s.reader.pause();s.reader.srcObject=null;
    s.stream?.getTracks().forEach(track=>track.stop());
    raw.remove();raw.classList.remove('lf-input');
    s.pixels.canvas.width=0;
    onChange(note);
  }
  function timeout(s){
    clearTimeout(s.timer);
    s.timer=setTimeout(()=>{
      if(s===session&&!s.ready)stop('לא התקבלה תמונה מהחלונית');
    },6500);
  }
  async function start(){
    if(!supported||session||!video.isConnected||video.readyState<2)return;
    const s=session={ready:false,reader:document.createElement('video'),
      pixels:document.createElement('canvas').getContext('2d',{alpha:false}),
      url:video.currentSrc,width:raw.width,height:raw.height};
    s.reader.muted=true;s.reader.playsInline=true;
    raw.classList.add('lf-input');
    raw.setAttribute('aria-hidden','true');
    video.before(raw);
    s.resize=new ResizeObserver(position);
    s.resize.observe(video.parentElement);
    window.addEventListener('scroll',position,true);
    window.addEventListener('resize',position);
    position();
    onChange('');
    try{
      const stream=await navigator.mediaDevices.getDisplayMedia({
        video:{displaySurface:'browser',frameRate:{ideal:60,max:60}},audio:false,
        preferCurrentTab:true,selfBrowserSurface:'include',
        monitorTypeSurfaces:'exclude',surfaceSwitching:'exclude'
      });
      if(session!==s){stream.getTracks().forEach(t=>t.stop());return;}
      s.stream=stream;
      const [track]=stream.getVideoTracks();
      if(track?.getSettings().displaySurface!=='browser'||!track.restrictTo){
        stop('בחרו בשיתוף הכרטיסייה הנוכחית בלבד');return;
      }
      track.addEventListener('ended',()=>{if(s===session)stop('השיתוף הופסק');},{once:true});
      timeout(s);
      const target=await RestrictionTarget.fromElement(raw);
      if(session!==s)return;
      // Chrome rejects a target that belongs to a different tab.
      await track.restrictTo(target);
      if(session!==s||track.readyState!=='live')return;
      s.reader.srcObject=stream;
      await s.reader.play();
      if(session!==s)return;
      s.pixels.canvas.width=s.width;s.pixels.canvas.height=s.height;
      function receive(now){
        if(session!==s)return;
        if(video.currentSrc!==s.url||!raw.isConnected||raw.width!==s.width||raw.height!==s.height){
          stop('אזור הווידאו השתנה');return;
        }
        const {videoWidth:w,videoHeight:h}=s.reader;
        if(!w||!h||Math.abs(w*s.height/(h*s.width)-1)>.04){
          // Skip partial frames during viewport resize or full screen changes.
          if(!s.invalid)s.invalid=setTimeout(()=>{
            if(s===session)stop('החזירו את הנגן לתצוגה ונסו שוב');
          },2000);
          position();s.callback=s.reader.requestVideoFrameCallback(receive);return;
        }
        clearTimeout(s.invalid);s.invalid=null;
        if(s.ready&&!s.dirty){
          s.callback=s.reader.requestVideoFrameCallback(receive);return;
        }
        s.dirty=false;
        try{
          s.pixels.drawImage(s.reader,0,0,s.width,s.height);
          if(!s.ready){clearTimeout(s.timer);s.ready=true;onChange('');}
          onFrame(now);
        }catch{stop('עיבוד הווידאו הופסק');return;}
        if(session===s)s.callback=s.reader.requestVideoFrameCallback(receive);
      }
      s.callback=s.reader.requestVideoFrameCallback(receive);
    }catch(e){
      if(session===s)stop(e.name==='NotAllowedError'?'השיתוף לא אושר':
        'בחרו בכרטיסייה הנוכחית · '+e.name);
    }
  }
  return {supported,start,stop,updated(){if(session)session.dirty=true;},get active(){return !!session;},
    get input(){return session?.ready?session.pixels.canvas:null;}};
}
