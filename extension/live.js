// LiveActionSR 2x, seven 3x3 convolutions. Four half-float feature maps per pass.
function liveSR(){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
  if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 float targets unavailable');
  function shader(type,src){
    const obj=gl.createShader(type);
    gl.shaderSource(obj,'#version 300 es\n'+src);gl.compileShader(obj);
    if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
    return obj;
  }
  const vertex=shader(gl.VERTEX_SHADER,'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}');
  function program(first,last){
    const p=gl.createProgram();
    gl.attachShader(p,vertex);
    const outputs=last?1:4, inputs=first?1:4;
    const range=n=>Array.from({length:n},(_,i)=>i);
    gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`
      precision highp float; precision highp int; precision highp sampler2D;
      uniform sampler2D rgb,weights;
      ${first?'':range(4).map(i=>'uniform sampler2D f'+i+';').join('\n')}
      ${range(outputs).map(i=>'layout(location='+i+') out vec4 o'+i+';').join('\n')}
      void main(){
        ivec2 pos=ivec2(gl_FragCoord.xy),size=textureSize(rgb,0);
        ${last?'ivec2 dst=ivec2(pos.x,2*size.y-1-pos.y);pos=dst/2;':''}
        ${range(outputs).map(i=>'vec4 v'+i+'=texelFetch(weights,ivec2(0,'+i+'),0);').join('\n')}
        for(int k=0;k<9;k++){
          ivec2 at=clamp(pos+ivec2(k%3,k/3)-1,ivec2(0),size-1);
          ${range(inputs).map(j=>`{
            ${first?'float x=dot(texelFetch(rgb,at,0).rgb,vec3(.2126,.7152,.0722));':'vec4 x=texelFetch(f'+j+',at,0);'}
            ${range(outputs).map(i=>range(first?1:4).map(c=>
              'v'+i+'+='+ (first?'x':'x['+c+']')+'*texelFetch(weights,ivec2('+ (1+9*(j*4+c)) +'+k,'+i+'),0);').join('\n')).join('\n')}
          }`).join('\n')}
        }
        ${last?`vec3 base=texture(rgb,(vec2(dst)+.5)/(2.*vec2(size))).rgb;
          ivec2 sub=dst%2;
          float y=dot(base,vec3(.2126,.7152,.0722));
          float delta=clamp(y+v0[sub.y*2+sub.x],0.,1.)-y;
          o0=vec4(clamp(base+delta,0.,1.),1.);`:range(4).map(i=>'o'+i+'=max(vec4(0.),v'+i+');').join('\n')}
      }`));
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    ['rgb','weights','f0','f1','f2','f3'].forEach((name,i)=>gl.uniform1i(gl.getUniformLocation(p,name),i));
    return p;
  }
  const programs=[program(true,false),program(false,false),program(false,true)];
  function bind(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);}
  function texture(linear=false){
    const t=gl.createTexture();bind(0,t);
    for(const a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,linear?gl.LINEAR:gl.NEAREST);
    for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
    return t;
  }
  const weights=LiveWeights.map(([w,b],i)=>{
    const stride=i===0?10:145,values=new Float32Array(stride*b.length);
    for(let o=0;o<b.length;o++){
      const start=(o>>2)*stride*4+o%4;values[start]=b[o];
      for(let j=1;j<stride;j++)values[start+j*4]=w[o*(stride-1)+j-1];
    }
    const t=texture();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,stride,b.length/4,0,gl.RGBA,gl.FLOAT,values);
    return t;
  });
  const rgb=texture(true);
  const buffers=[0,1].map(()=>({fb:gl.createFramebuffer(),maps:Array.from({length:4},()=>texture())}));
  let width=0,height=0;
  return (crop)=>{
    const W=crop.width,H=crop.height;
    if(gl.isContextLost())throw Error('Context lost');
    if(width!==W||height!==H){
      width=W;height=H;canvas.width=2*W;canvas.height=2*H;
      for(const target of buffers){
        gl.bindFramebuffer(gl.FRAMEBUFFER,target.fb);
        target.maps.forEach((t,i)=>{
          bind(0,t);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null);
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);
        });
        gl.drawBuffers([0,1,2,3].map(i=>gl.COLOR_ATTACHMENT0+i));
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete framebuffer');
      }
    }
    bind(0,rgb);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,crop);
    for(let i=0;i<7;i++){
      const last=i===6;
      gl.useProgram(programs[i===0?0:last?2:1]);bind(1,weights[i]);
      gl.bindFramebuffer(gl.FRAMEBUFFER,last?null:buffers[i%2].fb);
      if(i)buffers[(i+1)%2].maps.forEach((t,k)=>bind(k+2,t));
      gl.viewport(0,0,last?2*W:W,last?2*H:H);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL rendering failed');
    return canvas;
  };
}
