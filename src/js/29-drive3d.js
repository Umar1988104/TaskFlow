/* ===== Night Drive in 3D: a small WebGL engine, every model built in code ===== */
function ndGL(cv){
  const gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
  const VS=`attribute vec3 p,n,c;attribute float m;uniform mat4 V;uniform vec3 at,tint,eye;uniform float yaw,t,gy;uniform vec2 tilt;varying vec3 col,nor,wp;varying float mt,dist;
  void main(){float s=sin(yaw),k=cos(yaw);vec3 a=p;float c1=cos(tilt.x),s1=sin(tilt.x),c2=cos(tilt.y),s2=sin(tilt.y);a=vec3(a.x,a.y*c1-a.z*s1,a.y*s1+a.z*c1);a=vec3(a.x*c2-a.y*s2,a.x*s2+a.y*c2,a.z);
  vec3 q=vec3(a.x*k+a.z*s,a.y,-a.x*s+a.z*k)+at;nor=normalize(vec3(n.x*k+n.z*s,n.y,-n.x*s+n.z*k));
  if(m>1.5&&m<2.5)q.y+=sin(q.x*.35+t*1.6)*.12+sin(q.z*.5+t*2.1)*.1;
  col=c;if(m>2.5&&m<3.5)col=tint;mt=m;
  if(m>6.5&&m<7.5){q=vec3(at.x+p.x+sin(t*2.+p.z)*n.y,at.y+mod(p.y-t*n.x,14.),at.z+mod(p.z-at.z,58.)-46.);}
  if(gy>-900.){float hh=max(q.y-gy,0.);q.x+=hh*.5;q.z-=hh*.35;q.y=gy+.035;mt=9.;}wp=q;dist=length(q-eye);gl_Position=V*vec4(q,1.);}`;
  const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec3 col,nor,wp;varying float mt,dist;uniform vec3 eye,sun,fog,skyc;uniform float t,fr,alpha,wet;
  float h(vec2 v){return fract(sin(dot(v,vec2(12.99,78.23)))*43758.5);}
  void main(){vec3 N=normalize(nor),c=col,E=normalize(eye-wp);float d=max(dot(N,sun),0.);
  if((mt>.5&&mt<1.5)||(mt>7.5&&mt<8.5)){float a=h(floor(wp.xz*9.)),b=h(floor(wp.xz*2.2));c*=.94+a*.09+b*.035;}
  vec3 lit=c*(.52+.62*d);
  if(mt>7.5&&mt<8.5&&wet>.5){vec3 R=reflect(-E,vec3(0.,1.,0.));float f2=pow(1.-max(E.y,0.),3.);lit=mix(lit*.7,skyc*1.15,f2*.75)+step(.75,h(floor(wp.xz*vec2(2.,.25))))*f2*.18+pow(max(dot(R,sun),0.),30.)*.5;}
  if(mt>6.5&&mt<7.5)lit=c;
  if(mt>1.5&&mt<2.5){float w=sin(wp.x*1.3+t*2.)*sin(wp.z*1.7-t*1.4);vec3 R=reflect(-E,normalize(vec3(w*.09,1.,w*.07)));lit=mix(c,skyc,.45+.3*w)+pow(max(dot(R,sun),0.),60.)*.9;lit+=step(.985,h(floor(wp.xz*1.5)+floor(t*3.)))*.25;}
  if(mt>2.5&&mt<3.5){vec3 R=reflect(-E,N);float f=pow(1.-max(dot(N,E),0.),3.);lit*=.82;lit+=mix(fog*.35,skyc,smoothstep(-.1,.6,R.y))*(.12+f*.6)+pow(max(dot(R,sun),0.),40.)*.8+step(.93,h(floor(wp.xz*38.+wp.y*51.)))*d*.18;}
  if(mt>3.5&&mt<4.5)lit=c*1.15;
  if(mt>4.5&&mt<5.5){vec3 R=reflect(-E,N);lit=c+skyc*.35*smoothstep(0.,.7,R.y)+pow(max(dot(R,sun),0.),60.);}
  if(mt>5.5)lit=c;
  float f=mt>5.5?0.:clamp((dist-fr*.3)/fr,0.,1.);gl_FragColor=mt>8.5&&mt<9.5?vec4(0.,0.,0.,.34):vec4(mix(lit,fog,f*f*(3.-2.*f)),alpha);}`;
  const sh=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('3D link: '+gl.getProgramInfoLog(pr));gl.useProgram(pr);
  const A=['p','n','c','m'].map(k=>gl.getAttribLocation(pr,k)),U={};for(const k of['V','at','tint','eye','sun','yaw','t','fog','skyc','fr','alpha','tilt','gy','wet'])U[k]=gl.getUniformLocation(pr,k);
  A.forEach(a=>gl.enableVertexAttribArray(a));gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const mesh=(d,lines)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return{b,n:d.length/10,lines}};
  const draw=(M,x=0,y=0,z=0,yaw=0,tint,alpha=1,o={})=>{gl.uniform2f(U.tilt,o.pitch||0,o.roll||0);gl.uniform1f(U.gy,o.ground===undefined?-1000:o.ground);gl.bindBuffer(gl.ARRAY_BUFFER,M.b);[[3,0],[3,12],[3,24],[1,36]].forEach((f,i)=>gl.vertexAttribPointer(A[i],f[0],gl.FLOAT,false,40,f[1]));gl.uniform3f(U.at,x,y,z);gl.uniform1f(U.yaw,yaw);gl.uniform3fv(U.tint,tint||[1,1,1]);gl.uniform1f(U.alpha,alpha);gl.drawArrays(M.lines?gl.LINES:gl.TRIANGLES,0,M.n)};
  const begin=(eye,look,th,time,aspect)=>{
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...th.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const z=nm(sub(eye,look)),x=nm(cr([0,1,0],z)),y=cr(z,x),f=1/Math.tan(.55),nr=.5,fa=900,a=(fa+nr)/(nr-fa),b=2*fa*nr/(nr-fa);
    const view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,eye),-dt(y,eye),-dt(z,eye),1],proj=[f/aspect,0,0,0,0,f,0,0,0,0,a,-1,0,0,b,0],m=new Float32Array(16);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=proj[k*4+r]*view[c*4+k];
    gl.uniformMatrix4fv(U.V,false,m);gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.sun,nm([-.45,.8,.35]));gl.uniform3fv(U.fog,th.fog);gl.uniform3fv(U.skyc,th.sky);gl.uniform1f(U.t,time);gl.uniform1f(U.fr,th.far);gl.uniform1f(U.wet,th.wet?1:0);
  };
  return{gl,mesh,draw,begin,free:M=>gl.deleteBuffer(M.b),lose:()=>{const e=gl.getExtension('WEBGL_lose_context');if(e)e.loseContext()}};
}
/* ---- shape builder ---- */
function ndShapes(){
  const d=[],hex=h=>Array.isArray(h)?h:[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  const tri=(a,b,c,col,m=0,inside)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const ref=inside?[a[0]-inside[0],a[1]-inside[1],a[2]-inside[2]]:[0,1,0];if(n[0]*ref[0]+n[1]*ref[1]+n[2]*ref[2]<0)n=n.map(q=>-q);const k=hex(col);for(const p of[a,b,c])d.push(p[0],p[1],p[2],n[0],n[1],n[2],k[0],k[1],k[2],m)};
  const quad=(a,b,c,e,col,m,i)=>{tri(a,b,c,col,m,i);tri(a,c,e,col,m,i)};
  const box=(x,y,z,w,h,l,col,m)=>{const q=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*l/2],o=[x,y,z];quad(q(-1,1,-1),q(1,1,-1),q(1,1,1),q(-1,1,1),col,m,o);for(const s of[-1,1]){quad(q(s,-1,-1),q(s,1,-1),q(s,1,1),q(s,-1,1),col,m,o);quad(q(-1,-1,s),q(1,-1,s),q(1,1,s),q(-1,1,s),col,m,o)}};
  const cone=(x,y,z,r,h,col,seg=7,m=0)=>{for(let i=0;i<seg;i++){const a=i/seg*6.283,b=(i+1)/seg*6.283;tri([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],[x,y+h,z],col,m,[x,y,z])}};
  const blob=(x,y,z,r,col,seed)=>{const P=[[0,1,0]];for(const[h,off]of[[.45,0],[-.35,.5]])for(let i=0;i<6;i++){const a=(i+off)/6*6.283,k=Math.sqrt(1-h*h);P.push([Math.cos(a)*k,h,Math.sin(a)*k])}P.push([0,-.8,0]);
    const Q=P.map((p,i)=>{const j=.78+ndRnd(seed+i)*.45;return[x+p[0]*r*j,y+p[1]*r*j,z+p[2]*r*j]}),c=hex(col);let n=0;const T=(a,b,e)=>{const s=.88+ndRnd(seed+30+n++)*.24;tri(Q[a],Q[b],Q[e],c.map(v=>v*s),0,[x,y,z])};
    for(let i=0;i<6;i++){const a=1+i,b=1+(i+1)%6,e=7+i,f=7+(i+1)%6;T(0,a,b);T(a,e,b);T(b,e,f);T(e,13,f)}};
  return{d,tri,quad,box,cone,blob,hex};
}
/* ---- the car: lofted cross-sections, so it has real curves ---- */
function ndCarMesh(G,idx,fit){
  const S=ndShapes(),paint=fit[4]?3:0,col=fit[4]?'#ffffff':'#8b909c',K=[
    /* length, width, roof height, cabin start, cabin end */[4,1.82,1.52,-1.5,.75],[4.5,1.86,1.45,-1.15,.9],[4.6,1.98,1.86,-1.95,.85],[4.4,1.96,1.26,-.95,.65],[4.5,2.06,1.18,-.7,.75]][idx],[L,W,H,c0,c1]=K;
  if(fit[2]){
    /* z (back is +), half width, bottom, top */
    const sec=[[L/2,.78,.5,.86],[L/2-.18,.94,.36,1.0],[L/4,1.0,.32,1.02],[0,.97,.32,.96],[-L/4,1.0,.33,.88],[-L/2+.35,.92,.38,.76],[-L/2,.7,.46,.62]];
    /* extra cross-sections between the drawn ones make the body round */
    for(let i=sec.length-2;i>=0;i--){const a=sec[Math.max(0,i-1)],b=sec[i],c=sec[i+1],e=sec[Math.min(sec.length-1,i+2)];sec.splice(i+1,0,b.map((v,k)=>(9*(b[k]+c[k])-a[k]-e[k])/16))}
    const ring=s=>{const w=s[1]*W/2,[z,,b,t]=s,m=(b+t)/2;return[[-w*.86,b,z],[-w,b+.14,z],[-w,m+.08,z],[-w*.9,t-.04,z],[-w*.55,t+.04,z],[w*.55,t+.04,z],[w*.9,t-.04,z],[w,m+.08,z],[w,b+.14,z],[w*.86,b,z]]};
    const R=sec.map(ring);for(let i=0;i<R.length-1;i++)for(let j=0;j<10;j++){const k=(j+1)%10,o=[0,.65,(sec[i][0]+sec[i+1][0])/2];S.quad(R[i][j],R[i][k],R[i+1][k],R[i+1][j],j===9?'#14161c':col,j===9?0:paint,o)}
    for(const e of[0,R.length-1]){const r=R[e],o=[0,.65,0];for(let j=1;j<9;j++)S.tri(r[0],r[j],r[j+1],col,paint,o)}
    const hw=W/2*.84,tw=W/2*.66,base=.98,o=[0,base,(c0+c1)/2],a=[-hw,base,c1+.55],b=[hw,base,c1+.55],c=[tw,H,c1-.18],e=[-tw,H,c1-.18],f=[-tw,H,c0+.55],g=[tw,H,c0+.55],h=[hw,base-.1,c0-.35],i=[-hw,base-.1,c0-.35];
    S.quad(a,b,c,e,'#182338',5,o);S.quad(f,g,h,i,'#182338',5,o);S.quad(e,c,g,f,col,paint,o);
    for(const s of[-1,1]){const p=s<0?[a,e,f,i]:[b,c,g,h];S.quad(p[0],p[1],p[2],p[3],'#121a2a',5,o);const mid=(c1+c0)/2;S.quad([s*hw*1.005,base,mid+.06],[s*hw*1.005,base,mid-.06],[s*tw*1.01,H,mid-.02],[s*tw*1.01,H,mid+.1],col,paint,o);
      S.box(s*(W/2+.1),1.04,c0-.1,.24,.14,.2,col,paint)}
    const z=L/2+.012;S.box(0,.52,z-.04,W*.62,.2,.06,'#101218');S.box(0,.7,z,.52,.17,.02,'#e8eaf0',4);
    if(fit[3]){for(const s of[-1,1]){S.box(s*W*.24,.84,z,W*.24,.09,.03,'#ff1a33',4);S.box(s*W*.24,.64,-L/2-.005,.32,.09,.03,'#fff4c8',4)}S.box(0,.845,z,W*.22,.03,.02,'#b80f24',4)}
    if(idx>=1){const y=idx>=3?1.2:1.07;S.box(0,y,L/2-.22,W*.84,.06,.3,idx>=3?'#15171d':col,idx>=3?0:paint);if(idx>=3)for(const s of[-1,1])S.box(s*W*.3,y-.1,L/2-.22,.07,.16,.16,'#15171d')}
  }
  if(fit[1])for(const s of[-1,1]){S.box(s*W*.22,.38,L/2,.24,.13,.14,'#c9ced9',5);S.box(s*W*.22,.38,L/2+.075,.15,.07,.01,'#05060a')}
  /* one wheel, centred on its axle so it can spin */
  const T=ndShapes(),r=idx===2?.46:.39;
  for(let i=0;i<18;i++){const a=i/18*6.283,b=(i+1)/18*6.283,P=(an,dx,rr)=>[dx,Math.sin(an)*rr,Math.cos(an)*rr];T.quad(P(a,-.16,r),P(b,-.16,r),P(b,.16,r),P(a,.16,r),'#0f1014',0,[0,0,0]);
    for(const d of[-1,1]){T.quad(P(a,d*.16,r),P(b,d*.16,r),P(b,d*.17,r*.7),P(a,d*.17,r*.7),'#15161c',0,[0,0,0]);T.tri([d*.175,0,0],P(a,d*.175,r*.68),P(b,d*.175,r*.68),i%4<2?'#e4e8f0':'#3c414e',5,[0,0,0]);T.tri([d*.19,0,0],P(a,d*.19,r*.18),P(b,d*.19,r*.18),'#9aa2b2',5,[0,0,0])}}
  const wheels=fit[0]?[-1,1].flatMap(x=>[-1,1].map(z=>[x*(W/2-.1),r,z*(L/2-.8)])):[];
  const lines=[];if(!fit[2]){const p=(x,y,z)=>[x*W/2,y,z*L/2],E=[[-1,.4,-1],[1,.4,-1],[1,.4,1],[-1,.4,1],[-1,.9,-1],[1,.9,-1],[1,.9,1],[-1,.9,1],[-.7,H,-.3],[.7,H,-.3],[.7,H,.35],[-.7,H,.35]].map(v=>p(...v));
    for(const[a,b]of[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],[8,9],[9,10],[10,11],[11,8],[4,8],[5,9],[6,10],[7,11]])for(const v of[E[a],E[b]])lines.push(...v,0,1,0,.55,.8,1,4)}
  const sum={},key=i=>S.d[i].toFixed(2)+','+S.d[i+1].toFixed(2)+','+S.d[i+2].toFixed(2);
  for(let i=0;i<S.d.length;i+=10)if(S.d[i+9]===3){const a=sum[key(i)]||(sum[key(i)]=[]);a.push([S.d[i+3],S.d[i+4],S.d[i+5]].map(v=>v/(Math.hypot(S.d[i+3],S.d[i+4],S.d[i+5])||1)))}
  for(let i=0;i<S.d.length;i+=10)if(S.d[i+9]===3){const me=[S.d[i+3],S.d[i+4],S.d[i+5]],l=Math.hypot(...me)||1,near=sum[key(i)].filter(n=>(n[0]*me[0]+n[1]*me[1]+n[2]*me[2])/l>.55);for(let k=0;k<3;k++)S.d[i+3+k]=near.reduce((t,n)=>t+n[k],0)}
  return{wheel:wheels.length?G.mesh(T.d):null,wheels,brake:[W,L],body:S.d.length?G.mesh(S.d):null,wire:lines.length?G.mesh(lines,true):null};
}
/* ---- the world: five places, built in 60 m pieces ahead of the car ---- */
const ND_TH=[
  /* autumn lake */{sky:[.52,.72,.95],fog:[.78,.86,.93],far:330,grass:['#7fa32f','#93ad3a','#6d922a'],leaf:['#e8822a','#c9421f','#e8b62c','#6f9a2e'],water:'#3f7fb8',road:'#55595f'},
  /* summer coast */{sky:[.35,.66,.98],fog:[.75,.88,.98],far:360,grass:['#5faa38','#72bd42','#4f9430'],leaf:['#2f8f3c','#46a64a','#237a38','#63b547'],water:'#1f9fc4',road:'#565a62'},
  /* snow mountains */{sky:[.62,.74,.9],fog:[.86,.9,.96],far:280,grass:['#eef3fa','#dfe8f4','#f6f9fd'],leaf:['#2c5a45','#23493a','#356a50'],water:'#6fa3c4',road:'#4a505a',pine:1},
  /* rainy dusk */{sky:[.24,.22,.4],fog:[.4,.38,.52],far:230,wet:1,grass:['#3c5c40','#456848','#34503a'],leaf:['#2f5a42','#3d6a46','#5a4a72'],water:'#2a3f66',road:'#30343f'},
  /* desert sunset */{sky:[.95,.55,.4],fog:[.97,.72,.52],far:340,grass:['#d9a35c','#e4b36c','#c98f4c'],leaf:['#5c7a3a','#6d8a44'],water:'#d9a35c',road:'#5a5050',dry:1}];
const ndRX=s=>13*Math.sin(s/95)+6*Math.sin(s/43),ndRY=s=>1.7*Math.sin(s/130)+.8*Math.sin(s/57);
function ndChunk(G,k,th,low){
  const S=ndShapes(),s0=k*60,P=(s,l,h=0)=>[ndRX(s)+l,ndRY(s)+h,-s];
  /* across the road: offset, height, colour, material */
  const strip=(a,b,ha,hb,col,m,s,n)=>S.quad(P(s,a,ha),P(s,b,hb),P(n,b,hb),P(n,a,ha),col,m);
  for(let i=0;i<12;i++){
    const s=s0+i*5,n=s+5,id=k*12+i+1200,g=th.grass[(ndRnd(id)*th.grass.length)|0];
    strip(-5.6,5.6,0,0,th.road,8,s,n);for(const e of[-5.25,5.25])strip(e-.09,e+.09,.012,.012,'#eceff4',0,s,n);
    for(const e of[-1.75,1.75])S.quad(P(s,e-.08,.014),P(s,e+.08,.014),P(s+2.6,e+.08,.014),P(s+2.6,e-.08,.014),'#eceff4',0);
    for(const d of[-1,1])strip(d*5.6,d*6.9,0,-.02,th.dry?'#c79662':'#a39378',1,s,n);
    /* hill on the left */
    const hill=j=>3+6*ndRnd(j)+4*Math.sin(j/5);
    const HL=[[-6.9,-.02,-.02],[-11,1.4,1.4],[-22,hill(id),hill(id+1)],[-42,hill(id)*1.9,hill(id+1)*1.9],[-80,hill(id)*2.2,hill(id+1)*2.2]];
    for(let j=0;j<4;j++){const A=HL[j],B=HL[j+1];S.quad(P(s,A[0],A[1]),P(s,B[0],B[1]),P(n,B[0],B[2]),P(n,A[0],A[2]),th.grass[(j+((id/3)|0))%th.grass.length],1)}
    /* bank down to the water, or open sand */
    strip(6.9,12,-.02,-1.4,g,1,s,n);strip(12,21,-1.4,th.dry?-1.6:-5.5,th.grass[(id+1)%th.grass.length],1,s,n);if(th.dry)strip(21,90,-1.6,-1,g,1,s,n);else strip(21,25,-5.5,-7.2,'#b9a67c',1,s,n);
    /* guard rail */
    const R1=P(s,6.5,.78),R2=P(n,6.5,.78);for(const[lo,hi,c]of[[-.16,0,'#d3d8e0'],[0,.15,'#aab1bd']])S.quad([R1[0],R1[1]+lo,R1[2]],[R2[0],R2[1]+lo,R2[2]],[R2[0],R2[1]+hi,R2[2]],[R1[0],R1[1]+hi,R1[2]],c,5,[9,R1[1],R1[2]]);
    const pp=P(s,6.6,.38);S.box(pp[0],pp[1],pp[2],.13,.8,.13,'#8b929e');
    /* trees, bushes, rocks and grass tufts */
    /* fence along the left, now and then a house, a bridge or a tunnel */
    const fp=P(s,-7.7,.5);S.box(fp[0],fp[1],fp[2],.14,1,.14,th.dry?'#9a7048':'#8a6a4c');for(const h of[.5,.82])S.quad(P(s,-7.7,h),P(n,-7.7,h),P(n,-7.7,h+.12),P(s,-7.7,h+.12),'#a98862',0,[0,ndRY(s),-s]);
    if(i===6&&k%3===1){const l=-14-ndRnd(id)*4,base=1.4+(-l-11)/11*2,p=P(s,l,base),wall=['#f1e3c8','#d96f52','#e9eef5','#8fb3c9'][(ndRnd(id+3)*4)|0],o=[p[0],p[1]+1.5,p[2]];
      S.box(p[0],p[1]+1.3,p[2],4.2,2.6,5,wall);const a=[p[0]-2.4,p[1]+2.6,p[2]-2.8],b=[p[0]+2.4,p[1]+2.6,p[2]-2.8],c=[p[0]+2.4,p[1]+2.6,p[2]+2.8],e=[p[0]-2.4,p[1]+2.6,p[2]+2.8],r1=[p[0],p[1]+4.5,p[2]-2.8],r2=[p[0],p[1]+4.5,p[2]+2.8],roof=th.pine?'#f4f7fc':'#a4432f';
      S.quad(a,r1,r2,e,roof,0,o);S.quad(b,r1,r2,c,roof,0,o);S.tri(a,r1,b,wall,0,o);S.tri(e,r2,c,wall,0,o);for(const z of[-1.3,1.3])S.box(p[0]+2.13,p[1]+1.5,p[2]+z,.05,.9,.8,'#ffe9a0',4);S.box(p[0]+2.13,p[1]+.75,p[2],.05,1.5,.8,'#6b4a31');S.box(p[0]-1,p[1]+4.2,p[2]+1,.5,1.2,.5,'#7a4a3a')}
    if(k%9===4&&i===6){for(const x of[-7,7]){const p=P(s,x,3.2);S.box(p[0],p[1],p[2],1,6.4,2.6,'#a7adb8')}const m=P(s,0,6.9);S.box(m[0],m[1],m[2],17,1,3.4,'#b9bec8');for(let q=-8;q<=8;q+=1.6)S.box(m[0]+q,m[1]+.9,m[2]+1.6,.12,.8,.12,'#5d6472');S.box(m[0],m[1]+1.3,m[2]+1.6,17,.1,.12,'#5d6472')}
    if(k%13===8){const wall=i%2?'#6f7480':'#787d8a';for(const d of[-1,1]){S.quad(P(s,d*7.4,-.1),P(n,d*7.4,-.1),P(n,d*7.4,4.6),P(s,d*7.4,4.6),wall,0,[d*99,ndRY(s),-s]);S.quad(P(s,d*7.4,4.6),P(n,d*7.4,4.6),P(n,d*3,6.8),P(s,d*3,6.8),wall,0,P(s,d*20,20));S.quad(P(s,d*7.3,3),P(s+2.5,d*7.3,3),P(s+2.5,d*7.3,3.35),P(s,d*7.3,3.35),'#fff2b8',4,[d*99,ndRY(s),-s])}
      S.quad(P(s,-3,6.8),P(s,3,6.8),P(n,3,6.8),P(n,-3,6.8),'#5c616c',0,P(s,0,30));if(i===0||i===11)for(const d of[-1,1]){const p=P(s,d*7.9,3.4);S.box(p[0],p[1],p[2],1,7,.8,'#c3c8d2')}}
    for(let t=0;t<(low?3:6);t++){const r=id*17+t*7,left=t<4,l=left?-(9+ndRnd(r)*30):8.5+ndRnd(r)*9,ss=s+ndRnd(r+1)*5;
      const base=left?(l>-11?(-l-6.9)*.35:l>-22?1.4+(-l-11)/11*(hill(id)-1.4):hill(id)+(-l-22)/20*hill(id)*.9):-(l-6.9)*.34;const p=P(ss,l,base),sz=.8+ndRnd(r+2)*.9;
      if(ndRnd(r+3)>(th.dry?.75:.38)){const c=th.leaf[(ndRnd(r+4)*th.leaf.length)|0];
        if(th.dry){S.box(p[0],p[1]+1.4*sz,p[2],.4,2.8*sz,.4,c);S.box(p[0]+.5,p[1]+1.6*sz,p[2],.8,.25,.25,c);S.box(p[0]+.85,p[1]+2*sz,p[2],.25,.9,.25,c)}
        else{S.box(p[0],p[1]+.8*sz,p[2],.28*sz,1.8*sz,.28*sz,'#6b4a31');if(th.pine){for(let q=0;q<3;q++)S.cone(p[0],p[1]+(1+q*.9)*sz,p[2],(1.7-q*.4)*sz,1.6*sz,q===2?'#e8f0f8':c)}else{S.blob(p[0],p[1]+2.5*sz,p[2],1.45*sz,c,r);S.blob(p[0]+.8*sz,p[1]+2*sz,p[2]+.4,.95*sz,c,r+50);S.blob(p[0]-.75*sz,p[1]+2.1*sz,p[2]-.3,.9*sz,c,r+90);S.blob(p[0]+.1,p[1]+3.4*sz,p[2],.85*sz,c,r+130)}
        /* shade under the tree */
        for(let q=0;q<8;q++){const a=q/8*6.283,b=(q+1)/8*6.283,rr=1.5*sz;S.tri([p[0],p[1]+.09,p[2]],[p[0]+Math.cos(a)*rr+.6,p[1]+.05,p[2]+Math.sin(a)*rr],[p[0]+Math.cos(b)*rr+.6,p[1]+.05,p[2]+Math.sin(b)*rr],S.hex(g).map(v=>v*.68),1)}}}
      else S.blob(p[0],p[1]+.2,p[2],.35+ndRnd(r+5)*.5,ndRnd(r+6)>.6?'#8d8f94':th.leaf[0],r)}
    for(let t=0;t<(low?6:30);t++){const r=id*31+t,d=ndRnd(r)>.5?1:-1,l=d*(7+ndRnd(r+1)*3.6),p=P(s+ndRnd(r+2)*5,l,d<0?Math.max(0,-l-6.9)*.35:-(l-6.9)*.3);const gc=S.hex(th.grass[r%th.grass.length]).map(v=>v*(.8+ndRnd(r+9)*.35));S.cone(p[0],p[1]-.02,p[2],.17,.4+ndRnd(r+3)*.45,gc,3);S.cone(p[0]+.2,p[1]-.02,p[2]+.12,.12,.3+ndRnd(r+4)*.35,gc,3);
      if(!th.pine&&!th.dry&&t%7===0)S.cone(p[0]-.2,p[1]+.25,p[2],.11,.14,['#ffffff','#ffd23f','#ff6b9a'][r%3],4,4)}
  }
  return G.mesh(S.d);
}
/* water and distant mountains travel with the camera */
function ndBackdrop(G,th){
  const W=ndShapes();if(!th.dry)for(let x=14;x<460;x+=22)for(let z=-460;z<60;z+=22)W.quad([x,0,z],[x+22,0,z],[x+22,0,z+22],[x,0,z+22],th.water,2);
  const M=ndShapes(),mix=(c,f)=>M.hex(c).map((v,i)=>v*(1-f)+th.fog[i]*f);
  /* sky: pale at the horizon, deeper overhead */
  const band=(y0,y1,a,b)=>{const q=(x,y,c)=>M.d.push(x,y,-440,0,0,1,...c,6);q(-900,y0,a);q(900,y0,a);q(900,y1,b);q(-900,y0,a);q(900,y1,b);q(-900,y1,b)};
  band(-60,22,th.fog,th.fog);band(22,150,th.fog,th.sky);band(150,500,th.sky,th.sky.map(v=>v*.82));
  /* soft clouds */
  for(let i=0;i<14;i++){const x=ndRnd(i+70)*560-280,y=75+ndRnd(i+71)*70;for(let j=0;j<4;j++){const r=9+ndRnd(i*5+j)*9;{const from=M.d.length;M.blob(x+j*r*1.1,y+ndRnd(i+j)*5,-420-j,r,mix('#ffffff',.2),i*9+j);for(let q=from;q<M.d.length;q+=10){M.d[q+9]=6;M.d[q+1]=(M.d[q+1]-y)*.5+y}}}}
  for(const[dist,hh,f,seed]of[[380,88,.5,9],[320,52,.22,1]])for(let i=-9;i<9;i++){const x=i*52+ndRnd(seed+i)*30,h=hh*(.5+ndRnd(seed+i+40)*.8)*(x>20?.6:1),z=-dist;
    M.tri([x-60,-9,z],[x+62,-9,z],[x,h,z-5],mix(th.grass[2],f),6,[x,-9,z-50]);if(th.pine)M.tri([x-16,h*.68,z+.4],[x+17,h*.68,z+.4],[x,h,z-4.6],'#f4f7fc',6,[x,0,z-50])}
  return{water:W.d.length?G.mesh(W.d):null,mount:G.mesh(M.d)};
}
const ndRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function ndShadow(G){const S=ndShapes();for(let i=0;i<16;i++){const a=i/16*6.283,b=(i+1)/16*6.283;S.tri([0,.03,0],[Math.cos(a)*1.25,.03,Math.sin(a)*2.5],[Math.cos(b)*1.25,.03,Math.sin(b)*2.5],'#000000',4)}return G.mesh(S.d)}
function ndCoin(G){const S=ndShapes();for(let i=0;i<14;i++){const a=i/14*6.283,b=(i+1)/14*6.283,P=(an,r,z)=>[Math.cos(an)*r,Math.sin(an)*r,z];for(const z of[-.06,.06]){S.tri([0,0,z*1.6],P(a,.42,z),P(b,.42,z),'#ffd23f',5,[0,0,0]);S.tri([0,0,z*1.9],P(a,.2,z*1.7),P(b,.2,z*1.7),'#fff0a8',4,[0,0,0])}S.quad(P(a,.42,-.06),P(b,.42,-.06),P(b,.42,.06),P(a,.42,.06),'#d99a00',5,[0,0,0])}return G.mesh(S.d)}
/* ---- garage: the car turns on a stand and shows which parts are fitted ---- */
let ndShow=null;
function ndGarage(cv,s){
  ndGarageStop();let G;try{G=ndGL(cv)}catch(e){console.error(e)}if(!G)return;
  const car=ndCarMesh(G,s.car,s.fit),sh=ndShadow(G),S=ndShapes();for(let i=0;i<40;i++){const a=i/40*6.283,b=(i+1)/40*6.283;S.tri([0,-.01,0],[Math.cos(a)*3.4,-.01,Math.sin(a)*3.4],[Math.cos(b)*3.4,-.01,Math.sin(b)*3.4],i%2?'#3a4666':'#333e5c',0)}
  const floor=G.mesh(S.d),tint=ndRGB((s.paint||{})[s.car]||ndCars()[s.car][2]),th={sky:[.55,.68,.95],fog:[.06,.08,.15],far:60};
  const me=ndShow={G,raf:0};let t0=0;
  const loop=now=>{if(ndShow!==me||!cv.isConnected)return;if(!t0)t0=now;const t=(now-t0)/1000;G.begin([0,2.6,6.4],[0,.7,0],th,t,cv.width/cv.height);G.draw(floor);const yaw=.7+t*.45;
    ndDrawCar(G,car,0,0,0,yaw,tint,1,{ground:0});ndDrawCar(G,car,0,0,0,yaw,tint);if(car.wire)G.draw(car.wire,0,0,0,yaw);me.raf=requestAnimationFrame(loop)};
  me.raf=requestAnimationFrame(loop);
}
function ndGarageStop(){if(ndShow){cancelAnimationFrame(ndShow.raf);ndShow.G.lose();ndShow=null}}
/* ---- the drive ---- */
function ndStart(){
  const s=ndLoad();if(s.broken||!s.fuel||!s.fit.every(v=>v))return;
  ndGarageStop();const o=$('#ndrive'),idx=s.car,th=ND_TH[idx];
  let low=document.body.classList.contains('lite'),scale=Math.min(low?1:1.6,devicePixelRatio||1);
  o.innerHTML=`<div class="nd-road"><canvas aria-label="Road. Tap left or right side, or swipe, to change lane"></canvas><div class="nd-hud"><b></b><b></b><b></b><span><i></i></span><em></em></div><p class="nd-pop" aria-live="polite"></p><button data-nd="end" class="nd-end" aria-label="Stop driving">✕</button><div class="nd-pad"><button class="l" aria-label="Move left">◀</button><button class="b" aria-label="Brake">BRAKE</button><button class="n" aria-label="Nitro">NITRO</button><button class="r" aria-label="Move right">▶</button></div></div>`;
  const cv=o.querySelector('canvas'),size=()=>{cv.width=Math.round((cv.clientWidth||360)*scale);cv.height=Math.round((cv.clientHeight||700)*scale)};size();
  let G;try{G=ndGL(cv)}catch(e){console.error(e)}
  if(!G){ndNote='This phone could not start 3D graphics.';ndDraw();return}
  s.fuel--;ndSave(s);
  const full=[1,1,1,1,1],mine=ndCarMesh(G,idx,full),others=[0,1,2].map(i=>ndCarMesh(G,i,full)),weather=ndWeather(G,idx),puff=(()=>{const S=ndShapes();S.blob(0,0,0,.5,'#d8dbe2',3);return G.mesh(S.d)})(),coin=ndCoin(G),back=ndBackdrop(G,th),chunks=new Map(),
    tint=ndRGB((s.paint||{})[idx]||ndCars()[idx][2]),colors=['#e8ecf2','#c0392b','#2563c9','#2d2f36','#e0a100'].map(ndRGB);
  const R=ndRun={raf:0,last:0,t:0,lane:1,px:0,dist:0,gap:40,cars:[],hp:1+(s.up.body||0),safe:0,near:0,eng:s.up.eng||0,tyre:s.up.tyre||0,rec:[],slow:0,shake:0,count:2.4,coins:[],got:0,cg:30,nitro:35,boost:0,dying:0,combo:0,ct:0,v:28,au:ndAudio(s.mute),free:()=>G.lose(),vx:0,dir:0,hold:0,brake:0,spin:0,smoke:[],keys:{}};
  const hud=o.querySelectorAll('.nd-hud b'),bar=o.querySelector('.nd-hud i'),coinsEl=o.querySelector('.nd-hud em'),popEl=o.querySelector('.nd-pop'),nb=o.querySelector('.nd-pad .n');
  const pop=(text,col)=>{popEl.textContent=text;popEl.style.color=col;popEl.getAnimations().forEach(a=>a.cancel());popEl.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1.15)',offset:.2},{opacity:1,transform:'none',offset:.7},{opacity:0,transform:'translateY(-30px)'}],{duration:1100,fill:'both'})};
  /* a key press or tap nudges; holding keeps steering */
  const move=d=>{R.dir=d;R.hold=.22};R.move=move;
  const nitro=()=>{if(R.nitro>=100&&!R.boost&&!R.dying&&R.count<=0){R.boost=3.5;R.nitro=0;R.au.beep(200,.7,'sawtooth',.09,900);buzz(25);pop('NITRO!','#37e0ff')}};R.nitroGo=nitro;
  /* hold a button, or put a finger on the road and drag it */
  const hold=(sel,on,off)=>{const b=o.querySelector('.nd-pad '+sel);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch(x){}on()});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off)};
  hold('.l',()=>{R.dir=-1;R.hold=99},()=>{if(R.dir<0)R.hold=.06});hold('.r',()=>{R.dir=1;R.hold=99},()=>{if(R.dir>0)R.hold=.06});hold('.b',()=>{R.brake=1},()=>{R.brake=0});hold('.n',nitro,()=>{});
  let sx=null,from=0;R.drag=null;cv.addEventListener('pointerdown',e=>{sx=e.clientX;from=R.px;try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener('pointermove',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>6)R.drag=from+(e.clientX-sx)/cv.clientWidth*15});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{sx=null;R.drag=null});
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(ndRun===R)ndEnd(false)});
  const yawAt=d=>Math.atan((ndRX(d-1)-ndRX(d+1))/2);
  const draw=()=>{
    const d=R.dist,k=Math.floor(d/60);
    for(let i=k-1;i<=k+(low?4:6);i++)if(!chunks.has(i))chunks.set(i,ndChunk(G,i,th,low));
    for(const[i,m]of chunks)if(i<k-1){G.free(m);chunks.delete(i)}
    const shake=R.shake*(Math.random()-.5),cx=ndRX(d)+R.px*.85,eye=[ndRX(d-10)+R.px*.88+shake,ndRY(d-10)+4.1+Math.abs(shake)*.4,-(d-10)],look=[(cx+ndRX(d+24))/2,ndRY(d+20)+.5,-(d+20)];
    G.begin(eye,look,th,R.t,cv.width/cv.height);
    G.draw(back.mount,eye[0],0,-d);if(back.water)G.draw(back.water,ndRX(d),-4.2,-d);
    for(const m of chunks.values())G.draw(m);
    const car=(mesh,dd,off,col,yaw,alpha,o={})=>{const x=ndRX(dd)+off,y=ndRY(dd),z=-dd;if((alpha||1)===1&&(!low||mesh===mine))ndDrawCar(G,mesh,x,y,z,yaw,col,1,{ground:y,spin:o.spin});ndDrawCar(G,mesh,x,y,z,yaw,col,alpha||1,o)};
    for(const c of R.cars)car(others[c.type],c.s,(c.lane-1)*3.5,colors[c.col],yawAt(c.s),1,{spin:c.s/.4});
    for(const c of R.coins)G.draw(coin,ndRX(c.s)+(c.lane-1)*3.5,ndRY(c.s)+1,-c.s,R.t*4);
    const gh=s.ghost&&s.ghost[Math.floor(R.t*2)];if(gh&&gh[0]>d+7)car(mine,gh[0],(gh[1]-1)*3.5,tint,yawAt(gh[0]),.3);
    const yaw=yawAt(d)-R.vx*.04+(R.dying?(1.1-R.dying)*6:0),braking=R.brake&&!R.dying;
    if(R.safe<=0||(R.t*10|0)%2){car(mine,d,R.px,tint,yaw,1,{roll:R.vx*.011,pitch:braking?-.035:R.boost?.03:0,spin:R.spin});
      if(braking){const[W,L]=mine.brake;for(const q of[-1,1])G.draw(coin,ndRX(d)+R.px+q*W*.25*Math.cos(yaw)+(L/2+.06)*Math.sin(yaw),ndRY(d)+.84,-d-q*W*.25*Math.sin(yaw)+(L/2+.06)*Math.cos(yaw),yaw,null,.9)}}
    /* no leaves or rain inside a tunnel */
    if(weather&&Math.floor(d/60)%13!==8)G.draw(weather,eye[0],ndRY(d),-d);
    for(const p of R.smoke){const grow=1.6-p.life;G.draw(puff,ndRX(p.s)+p.x,ndRY(p.s)+.25+grow*.7,-p.s+grow*.3,grow*3,null,p.life*.45)}
    hud[0].textContent=ndKm(d);hud[1].textContent=Math.round(R.v*3.6)+' km/h';hud[2].textContent='♥'.repeat(Math.max(0,Math.min(9,R.hp)));
    bar.style.width=(R.boost?R.boost/3.5*100:R.nitro)+'%';coinsEl.textContent=R.count>0?(R.count>1.8?'3':R.count>1.2?'2':R.count>.6?'1':'GO!'):'● '+R.got;coinsEl.classList.toggle('count',R.count>0);
    nb.classList.toggle('ready',R.nitro>=100);
  };
  const step=dt=>{
    if(R.count>0){const was=Math.ceil(R.count/.6);R.count-=dt;if(Math.ceil(R.count/.6)!==was)R.au.beep(R.count<.6?880:440,.12);return}
    if(R.dying){R.dying-=dt;R.v*=Math.max(0,1-dt*2.5);R.dist+=R.v*dt*.3;R.shake=Math.max(0,R.shake-dt);if(R.dying<=0)ndEnd(true);return}
    R.safe=Math.max(0,R.safe-dt);R.shake=Math.max(0,R.shake-dt*2.5);R.boost=Math.max(0,R.boost-dt);R.ct=Math.max(0,R.ct-dt);if(!R.ct)R.combo=0;
    const goal=Math.min(64,28+R.dist/190+R.eng*3)*(R.boost?1.6:1)*(R.brake?.5:1);R.v+=(goal-R.v)*Math.min(1,dt*3);R.dist+=R.v*dt;R.au.rev(38+R.v*1.5+(R.dist%90)*.25);
    if(R.t*2>=R.rec.length&&R.rec.length<900)R.rec.push([Math.round(R.dist),Math.round(R.lane*100)/100]);
    R.hold-=dt;if(R.hold<=0)R.dir=0;
    const top=8.5+R.tyre*2,want=R.drag!==null?Math.max(-top*1.4,Math.min(top*1.4,(R.drag-R.px)*9)):R.dir*top;R.vx+=(want-R.vx)*Math.min(1,dt*(6+R.tyre*2));R.px+=R.vx*dt;
    if(Math.abs(R.px)>4.1){R.px=Math.sign(R.px)*4.1;R.vx=0}R.lane=R.px/3.5+1;R.spin=(R.spin+R.v*dt/.4)%6.283;
    if((Math.abs(R.vx)>6.5||R.brake&&R.v>20)&&R.smoke.length<26)for(const q of[-.8,.8])R.smoke.push({x:R.px+q,s:R.dist-1.7,life:1});
    for(const p of R.smoke)p.life-=dt*2.2;R.smoke=R.smoke.filter(p=>p.life>0);
    R.gap-=R.v*dt;if(R.gap<=0){R.cars.push({lane:Math.random()*3|0,s:R.dist+170,col:Math.random()*5|0,type:Math.random()*3|0});R.gap=Math.max(28,55-R.dist/220)}
    R.cg-=R.v*dt;if(R.cg<=0){const lane=Math.random()*3|0;for(let i=0;i<5;i++)R.coins.push({lane,s:R.dist+160+i*6});R.cg=100+Math.random()*90}
    for(const c of R.coins)if(!c.gone&&Math.abs(c.s-R.dist)<3&&Math.abs((c.lane-1)*3.5-R.px)<1.7){c.gone=1;R.got++;R.nitro=Math.min(100,R.nitro+4);R.au.beep(988,.07,'square',.05,1480)}
    R.coins=R.coins.filter(c=>!c.gone&&c.s>R.dist-6);
    for(const c of R.cars){
      c.s+=R.v*dt*.28;const dx=Math.abs((c.lane-1)*3.5-R.px),ds=c.s-R.dist;
      if(!c.hit&&R.safe<=0&&Math.abs(ds)<3.9&&dx<1.85){c.hit=1;R.shake=1;
        if(R.boost){c.s=-1e9;R.got+=5;pop('SMASH! +5','#37e0ff');R.au.beep(140,.2,'sawtooth',.1,50)}
        else{R.hp--;R.safe=1.3;R.combo=0;buzz(60);if(R.hp<=0){R.dying=1.1;R.au.crash();pop('CRASH!','#ff4d6d')}else{R.au.beep(120,.25,'sawtooth',.14,50);pop('OUCH!','#ff4d6d')}}}
      if(!c.passed&&!c.hit&&ds<-2.5){c.passed=1;if(dx<3.4){R.near++;R.combo++;R.ct=4;R.nitro=Math.min(100,R.nitro+14+R.combo*2);pop(R.combo>1?'NEAR MISS ×'+R.combo:'NEAR MISS','#7dffc4');R.au.beep(620,.1,'triangle',.08,980)}}
    }
    R.cars=R.cars.filter(c=>c.s>R.dist-12);
  };
  const frame=now=>{
    if(ndRun!==R)return;
    try{const raw=R.last?(now-R.last)/1000:0,dt=Math.min(.05,raw);R.last=now;R.t+=dt;
      /* a slow phone gets a lighter picture instead of stutter */
      if(raw>.034){if(++R.slow>45&&scale>.75){scale=Math.max(.75,scale*.75);low=true;size();R.slow=0}}else if(R.slow>0)R.slow--;
      step(dt);if(ndRun!==R)return;draw();R.raf=requestAnimationFrame(frame);
    }catch(e){console.error(e);ndEnd(false)}
  };
  R.raf=requestAnimationFrame(frame);
}

/* body, wheels and (for the shadow) the same shapes flattened onto the road */
function ndDrawCar(G,car,x,y,z,yaw,tint,alpha=1,o={}){
  if(car.body)G.draw(car.body,x,y,z,yaw,tint,alpha,{roll:o.roll,pitch:o.pitch,ground:o.ground});
  const k=Math.cos(yaw),n=Math.sin(yaw);for(const w of car.wheels)G.draw(car.wheel,x+w[0]*k+w[2]*n,y+w[1],z-w[0]*n+w[2]*k,yaw,tint,alpha,{pitch:o.spin||0,ground:o.ground});
}
/* falling leaves, snow, rain or desert dust, made once and looped by the shader */
function ndWeather(G,idx){
  const kind=[['#e8822a',2.2,.9,.18,200],null,['#ffffff',1.7,.5,.13,420],['#cfe2ff',17,0,.022,420],['#f0cf98',.5,1.4,.05,160]][idx];if(!kind)return null;
  const[c,fall,sway,sz,num]=kind,col=ndShapes().hex(c),d=[],len=idx===3?.6:sz;
  for(let i=0;i<num;i++){const x=ndRnd(i+1)*34-17,y=ndRnd(i+700)*14,z=ndRnd(i+1400)*58;for(const[a,b]of[[0,0],[sz*2,0],[sz,len*1.6]])d.push(x+a,y+b,z,fall,sway,0,...col,7)}
  return G.mesh(d);
}
