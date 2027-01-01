const test=require('node:test');
const assert=require('node:assert/strict');
const g=require('../extension/geometry');
const near=(a,b)=>assert(Math.abs(a-b)<1e-6, a+' != '+b);
test('central clicks and starts along an edge are rejected',()=>{
  for (const [x,y] of [[600,338],[0,300],[600,0],[1110,40]]) assert.equal(g.anchor(x,y,1200,675),null);
});
test('top right camera maps to the intended mask',()=>{
  const r=g.rectangle({x:1,y:0},5/6,1/6);
  assert.deepEqual(g.mask(r,1920,1080),[1600,0,320,180]);
  assert.deepEqual(g.mask(r,800,450),[666,0,134,75]);
});
for (const [W,H] of [[1200,675],[1440,900],[2560,1080],[601,530]]) {
  test('all four corners with letterboxing and variable aspect at '+W+'x'+H,()=>{
    const b=g.picture(W,H,1920,1080);
    for(const x of [0,1]) for(const y of [0,1]){
      const a=g.anchor(x?b.w-6:6,y?b.h-4:4,b.w,b.h);
      assert.deepEqual(a,{x,y});
      for(const [w,h] of [[1/6,1/6],[0.2,0.3],[0.45,0.12]]){
        const r=g.rectangle(a,x?1-w:w,y?1-h:h);
        const f=g.fit(b,r);
        near(f.x+f.w*x,b.x+b.w*x);near(f.y+f.h*y,b.y+b.h*y);
        near(f.tx+f.s*(f.x+f.w/2),W/2);near(f.ty+f.s*(f.y+f.h/2),H/2);
        near(f.clip[0]+f.h+f.clip[2],H);near(f.clip[1]+f.w+f.clip[3],W);
        near(Math.max(f.s*f.w/b.w,f.s*f.h/b.h),1);
        const [mx,my,mw,mh]=g.mask(r,800,450);
        assert(mx<=r.x*800 && my<=r.y*450);
        assert(mx+mw>=(r.x+r.w)*800 && my+mh>=(r.y+r.h)*450);
      }
    }
  });
}
