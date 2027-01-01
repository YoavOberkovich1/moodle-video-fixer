const assert=require('node:assert/strict');
const test=require('node:test');
const model=require('../extension/model');
const restore=require('../extension/restore');
test('finite learned weights, zero-sum display features',()=>{
  assert.equal(model.weights.length,104);
  assert.equal(model.transfer.length,257);
  assert.equal(model.transfer[128],.5);
  assert(model.transfer.every(v=>v>=0&&v<=1));
  assert(model.transfer.some(v=>v>.51));
  assert(model.weights.every(Number.isFinite));
  assert(Math.abs(model.kernel.reduce((a,b)=>a+b,0))<1e-6);
});
test('constant fields stay constant even at borders',()=>{
  const out=new Uint8ClampedArray(16*6);
  restore(new Uint8ClampedArray(24).fill(123),out,3,2,model.weights);
  out.forEach((x,i)=>assert.equal(x,i%4===3?255:123));
});
test('2x output is opaque and predicts distinct values at an edge',()=>{
  const out=new Uint8ClampedArray(16*3);
  restore([0,0,0,255,120,120,120,255,255,255,255,255],out,3,1,model.weights);
  assert(out[8]<out[12]);
  out.forEach((x,i)=>{if(i%4===3)assert.equal(x,255);});
});
