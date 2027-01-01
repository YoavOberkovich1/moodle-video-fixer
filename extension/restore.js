// Predict four luminance residuals from a 3x3 neighborhood. Use source chroma.
// One shared 8-channel convolution, ReLU, 1x1 projection, 2x pixel shuffle.
function restoreBoard(src,dst,w,h,weights) {
  const luma=new Float32Array(w*h);
  for(let i=0;i<w*h;i++){
    const k=i*4;
    luma[i]=(src[k]*.299+src[k+1]*.587+src[k+2]*.114)/255;
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x,u=y?i-w:i,d=y<h-1?i+w:i,l=x?-1:0,r=x<w-1?1:0;
    const c=luma[i],a=luma[u+l]-c,b=luma[u]-c,e=luma[u+r]-c,f=luma[i+l]-c;
    const g=luma[i+r]-c,m=luma[d+l]-c,n=luma[d]-c,o=luma[d+r]-c;
    let q0=0,q1=0,q2=0,q3=0;
    for(let j=0;j<104;j+=13){
      const z=Math.max(0,a*weights[j]+b*weights[j+1]+e*weights[j+2]+f*weights[j+3]+
        g*weights[j+4]+m*weights[j+5]+n*weights[j+6]+o*weights[j+7]+weights[j+8]);
      q0+=z*weights[j+9];q1+=z*weights[j+10];q2+=z*weights[j+11];q3+=z*weights[j+12];
    }
    const cap=Math.min(.24,1.2*Math.max(Math.abs(a),Math.abs(b),Math.abs(e),Math.abs(f),Math.abs(g),Math.abs(m),Math.abs(n),Math.abs(o)));
    for(let s=0;s<4;s++){
      const k=((2*y+(s>>1))*2*w+2*x+(s&1))*4;
      const value=s===0?q0:s===1?q1:s===2?q2:q3;
      const plus=255*Math.max(-cap,Math.min(cap,value));
      dst[k]=src[i*4]+plus;dst[k+1]=src[i*4+1]+plus;dst[k+2]=src[i*4+2]+plus;dst[k+3]=255;
    }
  }
}
if(typeof module!=='undefined') module.exports=restoreBoard;
