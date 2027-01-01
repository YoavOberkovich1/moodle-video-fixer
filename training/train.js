// Fit a subpixel CNN and a linear deblurring fallback using only synthetic strokes.
// Run with "node training/train.js" from the repository root.
const fs=require('node:fs');
let seed=43129;
const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const clamp=x=>Math.max(0,Math.min(1,x));
function sample(){
  const theta=rnd()*Math.PI,a=Math.cos(theta),b=Math.sin(theta);
  const width=.25+2*rnd(),offset=(rnd()-.5)*3;
  const ink=.05+.85*rnd(),bg=.96-rnd()*.2;
  const edge=rnd()<.28;
  function scene(x,y){
    const d=x*a+y*b+offset;
    return clamp(bg-ink*clamp(.5+3*(edge?d:width/2-Math.abs(d))));
  }
  const blur=.15+.25*rnd();
  function low(x,y){
    let v=0;
    for(const dx of [-.25,.25])for(const dy of [-.25,.25]){
      const u=x+dx,t=y+dy;
      v+=(1-blur)*scene(u,t)+blur*.25*(scene(u-.75,t)+scene(u+.75,t)+scene(u,t-.75)+scene(u,t+.75));
    }
    return clamp(v*.25+.04*(rnd()-.5));
  }
  const c=low(0,0);
  const x=[low(-1,-1),low(0,-1),low(1,-1),low(-1,0),low(1,0),low(-1,1),low(0,1),low(1,1)].map(y=>y-c);
  const y=[scene(-.25,-.25),scene(.25,-.25),scene(-.25,.25),scene(.25,.25)].map(v=>v-c);
  return {x,y};
}
// 8 shared ReLU channels, each followed by 4 learned subpixel weights.
const vec=n=>Array(n).fill(0);
const weights=Array.from({length:104},()=>.45*(rnd()-.5)),m=vec(104),v=vec(104);
let aa=.1,ab=0,bb=.1,at=0,bt=0;
function run({x,y},grad){
  const h=vec(8),err=y.map(t=>-t);
  for(let j=0;j<8;j++){
    const p=j*13;
    let z=weights[p+8];
    for(let k=0;k<8;k++)z+=weights[p+k]*x[k];
    h[j]=Math.max(0,z);
    for(let k=0;k<4;k++)err[k]+=h[j]*weights[p+9+k];
  }
  if(grad){
    for(let j=0;j<8;j++)if(h[j]>0){
      const p=j*13;
      let d=0;
      for(let k=0;k<4;k++){grad[p+9+k]+=h[j]*err[k];d+=err[k]*weights[p+9+k];}
      for(let k=0;k<8;k++)grad[p+k]+=d*x[k];
      grad[p+8]+=d;
    }
    const a=x[0]+x[2]+x[5]+x[7],b=x[1]+x[3]+x[4]+x[6],t=y.reduce((u,w)=>u+w)/4;
    aa+=a*a;ab+=a*b;bb+=b*b;at+=a*t;bt+=b*t;
  }
  return err.reduce((u,w)=>u+w*w,0)/4;
}
for(let step=1;step<=3200;step++){
  const g=vec(104);
  for(let i=0;i<64;i++)run(sample(),g);
  for(let k=0;k<104;k++){
    m[k]=.9*m[k]+.1*g[k];v[k]=.999*v[k]+.001*g[k]*g[k];
    weights[k]-=(step>2600?.0005:.003)*m[k]/(Math.sqrt(v[k])+1e-7);
  }
}
const d=aa*bb-ab*ab,corner=(at*bb-bt*ab)/d,side=(bt*aa-at*ab)/d;
const center=1-4*(corner+side);
let loss=0,base=0;
for(let i=0;i<10000;i++){
  const q=sample();loss+=run(q);base+=q.y.reduce((u,t)=>u+t*t,0)/4;
}
console.log({mse:loss/10000,nearest:base/10000,corner,side,center});
if(!(loss<base))throw Error('Validation failed');
const model={weights,kernel:[corner,side,corner,side,center,side,corner,side,corner]};
const json=JSON.stringify(model,(_,x)=>typeof x==='number'?+x.toFixed(8):x);
fs.writeFileSync('extension/model.js','// Generated with node training/train.js\nconst FlipModel='+json+';\nif(typeof module!=="undefined") module.exports=FlipModel;\n');
