// Train the display-only model on the same synthetic distribution.
// Input features: centered values of four diagonal and four axial neighbors.
// One symmetric convolution + odd piecewise linear activation + residual.
module.exports=function fitDisplay(sample) {
  const train=Array.from({length:60000},()=>{
    const {x,y}=sample();
    return [(x[0]+x[2]+x[5]+x[7])/4,(x[1]+x[3]+x[4]+x[6])/4,
      y.reduce((a,b)=>a+b,0)/4];
  });
  let best=Infinity, model;
  for(let k=-8;k<=8;k++){
    const a=k/16, b=1-a, sums=new Float64Array(129),counts=new Float64Array(129);
    for(const [diag,side,target] of train.slice(0,50000)){
      const response=-(a*diag+b*side);
      const i=Math.min(128,Math.round(Math.abs(response)*256));
      sums[i]+=target*Math.sign(response);
      counts[i]++;
    }
    const lut=Array.from(sums,(sum,i)=>{
      if(!i)return 0;
      let total=2*sum,n=2*counts[i]+20;
      if(i>0){total+=sums[i-1];n+=counts[i-1];}
      if(i<128){total+=sums[i+1];n+=counts[i+1];}
      return Math.min(.18,Math.max(0,total/n));
    });
    let err=0,baseline=0;
    for(const [diag,side,t] of train.slice(50000)){
      const r=-(a*diag+b*side);
      const pred=Math.sign(r)*lut[Math.min(128,Math.round(Math.abs(r)*256))];
      err+=(t-pred)**2;baseline+=t*t;
    }
    if(err<best){
      best=err;
      const c=-a/4,s=-b/4;
      const transfer=Array.from({length:257},(_,i)=>.5+Math.sign(i-128)*lut[Math.abs(i-128)]);
      model={kernel:[c,s,c,s,1,s,c,s,c],transfer,validation:[baseline/10000,err/10000]};
    }
  }
  if(!(model.validation[1]<model.validation[0]))throw Error('Display model validation failed');
  return model;
};
