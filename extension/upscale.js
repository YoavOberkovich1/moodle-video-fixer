// Display-only 2x and 4x super-resolution. No video pixels are read by the extension.
// A zero-inserted input and one transposed convolution implement 4 subpixel filters.
function phaseRenderer(player){
  const svg=(tag,parent,attrs)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    parent.append(node);return node;
  };
  const defs=svg('svg',player,{width:0,height:0,'aria-hidden':'true'});
  defs.style.position='absolute';
  function phaseFilter(weights,id,size){
    const filter=svg('filter',defs,{id,x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'});
    const order=2*size,taps=new Array(order*order);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        taps[(2*y+1-j)*order+2*x+1-i]=weights[(j?size-1-y:y)*size+(i?size-1-x:x)];
      }
    }
    // SVG reverses the kernel before applying it.
    svg('feConvolveMatrix',filter,{order,targetX:size,targetY:size,divisor:1,
      preserveAlpha:'true',kernelMatrix:taps.reverse().join(' ')});
    return 'url("#'+id+'")';
  }
  const filters=PhaseWeights.map((weights,i)=>phaseFilter(weights,'lf-phase-'+i,5));
  const refine=phaseFilter(RefineWeights.flatMap(a=>RefineWeights.map(b=>a*b)),'lf-refine',3);
  // A luminance residual keeps dark marker strokes neutral on a tinted board.
  const details=InkResidual.map((table,index)=>{
    const id='lf-ink-'+index;
    const filter=svg('filter',defs,{id,x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'});
    const kernel=Array(25).fill(0);
    kernel[12]=1;
    for(const d of [1,5,2,10,8,12])kernel[12-d]=kernel[12+d]=-1/12;
    svg('feColorMatrix',filter,{type:'saturate',values:'0'});
    svg('feConvolveMatrix',filter,{order:5,divisor:1,bias:128/255,preserveAlpha:'true',kernelMatrix:kernel.join(' ')});
    const transfer=svg('feComponentTransfer',filter,{result:'ink'});
    const values=table.map(v=>((128+v)/255).toFixed(7)).join(' ');
    for(const c of 'RGB')svg('feFunc'+c,transfer,{type:'table',tableValues:values});
    svg('feComposite',filter,{in:'SourceGraphic',in2:'ink',operator:'arithmetic',k2:1,k3:1,k4:-128/255,result:'enhanced'});
    // Keep aggressive marker recovery away from high-contrast silhouettes.
    // Gate on the surrounding luminance, with a smooth transition on boundaries.
    svg('feColorMatrix',filter,{in:'SourceGraphic',type:'saturate',values:'0'});
    svg('feMorphology',filter,{operator:'erode',radius:'2'});
    svg('feGaussianBlur',filter,{stdDeviation:'1.2'});
    svg('feColorMatrix',filter,{type:'matrix',values:'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -1.75',result:'paper'});
    svg('feComposite',filter,{in:'enhanced',in2:'paper',operator:'in'});
    svg('feComposite',filter,{in2:'SourceGraphic',operator:'over'});
    return 'url("#'+id+'")';
  });
  // Reuse only stable pixels. Fade history out at differences of 3–10/255.
  const gate=svg('filter',defs,{id:'lf-stable',x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'});
  svg('feColorMatrix',gate,{type:'matrix',values:'0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -12 -12 -12 0 1.43'});
  const ctx=()=>document.createElement('canvas').getContext('2d',{alpha:false});
  const history=ctx(),delta=ctx(),detail=ctx();
  const stable=document.createElement('canvas').getContext('2d');
  let stamp=null;
  function temporal(src,time){
    const w=src.width,h=src.height;
    if(history.canvas.width!==w||history.canvas.height!==h){
      for(const c of [history,delta,stable]){c.canvas.width=w;c.canvas.height=h;}
      stamp=null;
    }
    if(stamp===time)return history.canvas;
    if(stamp!==null&&time>stamp&&time-stamp<.21){
      delta.drawImage(src,0,0);
      delta.globalCompositeOperation='difference';
      delta.drawImage(history.canvas,0,0);
      delta.globalCompositeOperation='source-over';
      stable.drawImage(history.canvas,0,0);
      stable.globalCompositeOperation='destination-in';
      stable.filter='url("#lf-stable")';
      stable.drawImage(delta.canvas,0,0);
      stable.filter='none';stable.globalCompositeOperation='source-over';
      history.drawImage(src,0,0);
      history.globalAlpha=.55;history.drawImage(stable.canvas,0,0);history.globalAlpha=1;
    }else history.drawImage(src,0,0);
    stamp=time;return history.canvas;
  }
  const tile=document.createElement('canvas');tile.width=tile.height=2;
  const t=tile.getContext('2d');t.fillRect(0,0,2,2);t.clearRect(0,0,1,1);
  // Keep separate buffers for both stages to avoid reallocations during playback.
  function stage(){
    const padded=ctx(),sparse=ctx(),filtered=ctx();
    const zeros=sparse.createPattern(tile,'repeat');
    return (src,filter)=>{
      const w=src.width,h=src.height;
      if(padded.canvas.width!==w+6||padded.canvas.height!==h+6){
        padded.canvas.width=w+6;padded.canvas.height=h+6;
        sparse.canvas.width=2*w+12;sparse.canvas.height=2*h+12;
        padded.imageSmoothingEnabled=sparse.imageSmoothingEnabled=false;
        filtered.canvas.width=2*w+12;filtered.canvas.height=2*h+12;
        sparse.fillStyle=zeros;
      }
      padded.drawImage(src,3,3);
      padded.drawImage(src,0,0,1,h,0,3,3,h);
      padded.drawImage(src,w-1,0,1,h,w+3,3,3,h);
      padded.drawImage(padded.canvas,0,3,w+6,1,0,0,w+6,3);
      padded.drawImage(padded.canvas,0,h+2,w+6,1,0,h+3,w+6,3);
      sparse.drawImage(padded.canvas,0,0,2*w+12,2*h+12);
      sparse.fillRect(0,0,2*w+12,2*h+12);
      filtered.filter=filter;
      filtered.drawImage(sparse.canvas,0,0);
      filtered.filter='none';
      return filtered.canvas;
    };
  }
  const first=stage(),second=stage();
  function render(src,out,index,time){
    if(time!==undefined)src=temporal(src,time);
    const frame=first(src,filters[index]);
    if(detail.canvas.width!==frame.width||detail.canvas.height!==frame.height){
      detail.canvas.width=frame.width;detail.canvas.height=frame.height;
    }
    if(time!==undefined){
      detail.filter=details[index];detail.drawImage(frame,0,0);detail.filter='none';
    }
    const w=src.width*2,h=src.height*2;
    out.drawImage(time===undefined?frame:detail.canvas,6,6,w,h,0,0,w,h);
  }
  function double(src,out){
    const w=src.width*2,h=src.height*2;
    out.drawImage(second(src,refine),6,6,w,h,0,0,w,h);
  }
  function check(){
    // Only generated bars. Detect ignored canvas filters and phase misalignment.
    const sample=ctx(),dest=ctx();
    sample.canvas.width=12;sample.canvas.height=8;
    dest.canvas.width=24;dest.canvas.height=16;
    sample.fillStyle='#444';sample.fillRect(0,0,6,8);
    sample.fillStyle='#aaa';sample.fillRect(6,0,6,8);
    render(sample.canvas,dest,0);
    const row=dest.getImageData(0,8,24,2).data;
    for(let i=0;i<48;i++){
      const x=i%24;
      let expected=0;
      PhaseWeights[0].forEach((a,k)=>{
        const offset=(k%5-2)*(x%2?-1:1);
        expected+=a*(Math.floor(x/2)+offset<6?68:170);
      });
      if(Math.abs(row[i*4]-expected)>4)throw Error('בדיקת הכיול נכשלה ('+i+')');
    }
    // Exercise the final path on synthetic, spatially constant frames. A fast
    // jump must discard old samples, with no brightness drift in either frame.
    for(const [i,v] of [91,170].entries()){
      sample.fillStyle='rgb('+v+' '+v+' '+v+')';sample.fillRect(0,0,12,8);
      render(sample.canvas,dest,1,i*.04);
      if(Math.abs(dest.getImageData(12,8,1,1).data[0]-v)>2)throw Error('בדיקת תנועה נכשלה');
    }
    stamp=null;
    double(sample.canvas,dest);
    const probe=dest.getImageData(0,0,24,16).data;
    return probe.every((v,i)=>i%4===3||Math.abs(v-170)<=2);
  }
  return {render,double,check,reset:()=>{stamp=null;},dispose:()=>defs.remove()};
}
