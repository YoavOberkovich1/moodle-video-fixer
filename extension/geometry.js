// Coordinates are relative to the actual video image, excluding the black bars.
const FlipGeometry = (() => {
  function picture(W,H,w,h) {
    const k=Math.min(W/w,H/h);
    return {x:(W-w*k)/2,y:(H-h*k)/2,w:w*k,h:h*k};
  }
  function anchor(x,y,w,h) {
    const snap=Math.min(76, w/5, h/5);
    if (Math.min(x,w-x)>snap || Math.min(y,h-y)>snap) return null;
    return {x:x>w/2?1:0,y:y>h/2?1:0};
  }
  function rectangle(a,x,y) {
    const clamp=n=>Math.max(0,Math.min(1,n));
    x=clamp(x);y=clamp(y);
    return {x:Math.min(a.x,x),y:Math.min(a.y,y),w:Math.abs(a.x-x),h:Math.abs(a.y-y)};
  }
  function fit(box,r) {
    const x=box.x+r.x*box.w,y=box.y+r.y*box.h,w=r.w*box.w,h=r.h*box.h;
    const s=Math.min(box.w/w,box.h/h);
    const W=box.w+2*box.x,H=box.h+2*box.y;
    return {x,y,w,h,s,tx:(W-s*w)/2-s*x,ty:(H-s*h)/2-s*y,
      clip:[y, W-x-w, H-y-h, x].map(v=>Math.max(0,v))};
  }
  // Expand to whole pixels so no camera edge leaks into the preview.
  function mask(r,W,H) {
    const left=Math.floor(r.x*W),top=Math.floor(r.y*H);
    return [left,top,Math.ceil((r.x+r.w)*W)-left,Math.ceil((r.y+r.h)*H)-top];
  }
  return {picture,anchor,rectangle,fit,mask};
})();
if (typeof module!=='undefined') module.exports=FlipGeometry;
