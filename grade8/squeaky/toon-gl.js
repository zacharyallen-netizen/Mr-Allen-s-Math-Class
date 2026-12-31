/* Squeaky Cheeks: First-Person Pooter. Draws the walls, floors and ceilings in smooth 3D with WebGL.
   Guests and furniture are drawn on top by the game. Returns null if the device cannot do it. */
window.ToonGL=function(o){                                              // o: {w,h, map, zoneX, MAPW, MAPH, FOV, tall, tex:{id:canvas}}
  const cv=document.createElement('canvas');cv.width=o.w;cv.height=o.h;const gl=cv.getContext('webgl',{alpha:false,antialias:true});if(!gl)return null;
  const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
  const P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 u;uniform vec2 eye,dir;uniform float ez,fov,tall,lift;varying vec3 v;varying float d;
    void main(){vec2 r=p.xy-eye;float ty=dot(r,dir),tx=dot(r,vec2(-dir.y,dir.x))/fov;v=u;d=length(r);gl_Position=vec4(tx,(p.z+lift-ez)*tall,(ty*(60.04)-2.4)/59.96,ty);}`));
  gl.attachShader(P,mk(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 v;varying float d;uniform sampler2D t;void main(){vec3 c=texture2D(t,v.xy).rgb*v.z;float f=clamp((d-3.)/22.,0.,.3);gl_FragColor=vec4(mix(c,vec3(.86,.72,.78),f),1.);}`));
  gl.linkProgram(P);gl.useProgram(P);const U=n=>gl.getUniformLocation(P,n),L={eye:U('eye'),dir:U('dir'),ez:U('ez'),fov:U('fov'),tall:U('tall'),lift:U('lift')},ap=gl.getAttribLocation(P,'p'),au=gl.getAttribLocation(P,'u');
  gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(au);gl.enable(gl.DEPTH_TEST);gl.clearColor(.23,.14,.25,1);
  const T={},aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  function upload(id,c){let t=T[id];const fresh=!t;if(fresh)t=T[id]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    if(fresh){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}}
  for(const id in o.tex)upload(id,o.tex[id]);
  /* build the house once: one batch of squares per picture */
  const B={},add=(k,q)=>(B[k]=B[k]||[]).push(q);
  const quad=(a,b,c,d,s)=>[...a,0,1,s,...b,1,1,s,...c,1,0,s,...a,0,1,s,...c,1,0,s,...d,0,0,s];                 // bottom left, bottom right, top right, top left
  const m=(x,y)=>x<0||y<0||x>=o.MAPW||y>=o.MAPH?6:o.map[y*o.MAPW+x],open=v=>v===0||v===8;
  for(let y=0;y<o.MAPH;y++)for(let x=0;x<o.MAPW;x++){if(!open(m(x,y)))continue;const z=o.zoneX[x];
    const q=quad([x,y+1,0],[x+1,y+1,0],[x+1,y,0],[x,y,0],1),rx=x-o.rugX(z),ry=y-3;
    if(z<5&&rx>=0&&rx<3&&ry>=0&&ry<3){for(let i=0;i<q.length;i+=6){q[i+3]=(rx+q[i+3])/3;q[i+4]=(ry+q[i+4])/3}add('r'+z,q)}else add('f'+z,q);
    add('c'+z,quad([x,y,1],[x+1,y,1],[x+1,y+1,1],[x,y+1,1],1));
    for(const [dx,dy,A,E,s] of [[1,0,[x+1,y],[x+1,y+1],.95],[-1,0,[x,y+1],[x,y],.95],[0,1,[x+1,y+1],[x,y+1],.88],[0,-1,[x,y],[x+1,y],1]]){const v=m(x+dx,y+dy);if(open(v))continue;add(v===9?'x'+(x+dx)+'_'+(y+dy):'w'+v,quad([...A,0],[...E,0],[...E,1],[...A,1],s))}}
  for(const d of o.doors){add('d'+d.x,quad([d.x,4,0],[d.x,5,0],[d.x,5,1],[d.x,4,1],.97));add('d'+d.x,quad([d.x+1,5,0],[d.x+1,4,0],[d.x+1,4,1],[d.x+1,5,1],.97))}
  const buf={};for(const k in B){const f=new Float32Array(B[k].flat()),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);buf[k]={b,n:f.length/6}}
  function batch(k,tex){const q=buf[k];if(!q)return;gl.bindTexture(gl.TEXTURE_2D,T[tex]);gl.bindBuffer(gl.ARRAY_BUFFER,q.b);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(au,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,q.n)}
  function render(e){                                                    // e: {x,y,a,z, doors:[{x,open}], doorPic:(key)=>picture id}
    gl.viewport(0,0,o.w,o.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(L.eye,e.x,e.y);gl.uniform2f(L.dir,Math.cos(e.a),Math.sin(e.a));gl.uniform1f(L.ez,e.z);gl.uniform1f(L.fov,o.FOV);gl.uniform1f(L.tall,o.tall);gl.uniform1f(L.lift,0);
    for(const k in buf){if(k[0]==='d')continue;batch(k,k[0]==='x'?e.doorPic(k):k)}
    for(const d of e.doors)if(d.open<1){gl.uniform1f(L.lift,d.open);batch('d'+d.x,'w8')}
  }
  return {canvas:cv,render,size(w,h){cv.width=o.w=w;cv.height=o.h=h},upload,lost:()=>gl.isContextLost()};
};
