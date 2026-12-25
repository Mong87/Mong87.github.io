/* js/hero-stage.js: real-time WebGL2 raymarched liquid-glass & chrome 3D sculpture inside sunlit window caustics.
   Responds smoothly to cursor parallax, click-drag 3D orbit with spring inertia, zero-gravity tumble mode, and light/dark theme. */
(()=>{
  const cv=$('#hero-gl');if(!cv)return;
  const hero=$('.hero'),gravBtn=$('#hgrav');
  const gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});

  /* graceful high-craft Canvas 2D fallback if WebGL2 is unavailable */
  if(!gl){
    const c2=cv.getContext('2d');if(!c2)return;
    const draw2d=()=>{
      const w=cv.width=cv.clientWidth*Math.min(devicePixelRatio||1,1.5);
      const h=cv.height=cv.clientHeight*Math.min(devicePixelRatio||1,1.5);
      const dark=root.dataset.theme==='dark';
      const g=c2.createLinearGradient(0,0,0,h);
      if(dark){g.addColorStop(0,'#0E1016');g.addColorStop(1,'#09090B')}
      else{g.addColorStop(0,'#C9E3F7');g.addColorStop(.62,'#EBF2F6');g.addColorStop(1,'#F4F3EF')}
      c2.fillStyle=g;c2.fillRect(0,0,w,h);
    };
    draw2d();addEventListener('resize',draw2d);return;
  }

  const VS=`#version 300 es
  in vec2 a_pos;
  void main(){gl_Position=vec4(a_pos,0.0,1.0);}`;

  const FS=`#version 300 es
  precision highp float;
  uniform vec2 u_res;
  uniform float u_time;
  uniform vec2 u_rot;
  uniform vec2 u_mouse;
  uniform float u_dark;
  uniform float u_grav;
  uniform float u_scroll;
  out vec4 fragColor;

  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

  float smin(float a,float b,float k){
    float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);
    return mix(b,a,h)-k*h*(1.0-h);
  }

  /* sculptural twisted architectural torus-knot + orbiting precision nodes */
  float map(vec3 p){
    vec3 q=p;
    q.xz*=rot(u_rot.x);
    q.yz*=rot(u_rot.y);

    /* smooth twisted trefoil-inspired torus sculpture */
    float ang=atan(q.z,q.x);
    vec2 cp=vec2(length(q.xz)-1.02,q.y);
    float twist=ang*1.5+u_time*(0.28+u_grav*0.55);
    cp*=rot(twist);
    vec2 b1=vec2(abs(cp.x)-0.26,cp.y);
    float dKnot=length(b1)-0.255;

    /* inner floating precision lens core */
    vec3 cPos=vec3(sin(u_time*0.7)*0.12,cos(u_time*0.55)*0.14,0.0);
    float dCore=length(q-cPos)-0.34;

    /* two satellite chrome micro-beads orbiting smoothly */
    float t1=u_time*(0.65+u_grav*0.85);
    vec3 s1=vec3(cos(t1)*1.62,sin(t1*1.3)*0.48,sin(t1)*1.38);
    vec3 s2=vec3(cos(-t1*0.8+2.1)*1.48,cos(t1*0.9)*0.62,sin(-t1*0.8+2.1)*1.52);
    float dSats=min(length(q-s1)-0.135,length(q-s2)-0.095);

    float d=smin(dKnot,dCore,0.34);
    d=smin(d,dSats,0.16);
    return d;
  }

  vec3 calcNormal(vec3 p){
    const vec2 e=vec2(0.0018,0.0);
    return normalize(vec3(
      map(p+e.xyy)-map(p-e.xyy),
      map(p+e.yxy)-map(p-e.yxy),
      map(p+e.yyx)-map(p-e.yyx)
    ));
  }

  /* sunlit sky-to-alabaster daylight caustic backdrop (or moonlit studio obsidian in dark mode) */
  vec3 skyEnv(vec2 uv,vec3 rd){
    float h=clamp(uv.y*0.5+0.5,0.0,1.0);
    /* diagonal architectural window-blind sunlit shafts */
    float beamCoord=uv.x*0.78+uv.y*0.58;
    float shaft1=pow(0.5+0.5*sin(beamCoord*4.4-u_time*0.18),3.2);
    float shaft2=pow(0.5+0.5*sin(beamCoord*8.8+0.9+u_time*0.11),4.0);
    float caustics=(shaft1*0.65+shaft2*0.35)*smoothstep(0.0,0.95,h);

    /* light mode: haoqi-inspired sunlit cerulean sky melting cleanly into #F4F3EF gallery paper */
    vec3 lBot=vec3(0.957,0.953,0.937);
    vec3 lMid=vec3(0.905,0.938,0.962);
    vec3 lTop=vec3(0.745,0.865,0.958);
    vec3 lightSky=mix(lBot,lMid,smoothstep(0.08,0.52,h));
    lightSky=mix(lightSky,lTop,smoothstep(0.42,1.0,h));
    lightSky+=vec3(1.0,0.97,0.90)*caustics*0.13;

    /* dark mode: matte obsidian #09090B with cool silver architectural studio shafts */
    vec3 dBot=vec3(0.035,0.035,0.043);
    vec3 dTop=vec3(0.095,0.112,0.145);
    vec3 darkSky=mix(dBot,dTop,smoothstep(0.15,1.0,h));
    darkSky+=vec3(0.78,0.88,1.0)*caustics*0.085;

    return mix(lightSky,darkSky,u_dark);
  }

  vec3 studioReflect(vec3 r){
    float up=clamp(r.y*0.5+0.5,0.0,1.0);
    vec3 sky=mix(vec3(0.95,0.94,0.92),vec3(0.56,0.78,0.96),pow(up,0.75));
    vec3 dark=mix(vec3(0.04,0.04,0.06),vec3(0.24,0.29,0.38),pow(up,0.8));
    vec3 env=mix(sky,dark,u_dark);

    /* studio softbox key strip & crisp architectural rim */
    float box1=smoothstep(0.72,0.96,dot(r,normalize(vec3(0.58,0.68,0.45))));
    float box2=smoothstep(0.84,0.99,dot(r,normalize(vec3(-0.75,0.35,0.55))));
    float floorDark=smoothstep(0.0,-0.45,r.y);
    env=mix(env,mix(vec3(0.08,0.09,0.12),vec3(0.01,0.01,0.02),u_dark),floorDark*0.62);
    env+=vec3(1.0,0.99,0.96)*box1*1.45;
    env+=mix(vec3(0.82,0.93,1.0),vec3(0.78,1.0,0.15),u_dark*0.55)*box2*0.9;
    return env;
  }

  void main(){
    vec2 uv=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);
    vec2 suv=gl_FragCoord.xy/u_res*2.0-1.0;

    /* balanced architectural framing: unobstructed sculpture floating cleanly above baseline typography */
    float isPort=step(u_res.x,u_res.y);
    vec2 off=vec2(mix(0.08,0.0,isPort),mix(0.16,0.12,isPort)-u_scroll*0.26);
    vec3 ro=vec3(u_mouse.x*0.22,u_mouse.y*0.16,mix(5.35,6.45,isPort)+u_scroll*1.1);
    vec3 rd=normalize(vec3(uv-off,-1.82));

    vec3 col=skyEnv(suv,rd);

    /* soft ambient shadow cast softly on backdrop under the sculpture */
    float shD=length((uv-off-vec2(0.03,-0.28))*vec2(1.25,2.8));
    col*=1.0-exp(-shD*shD*5.4)*mix(0.08,0.02,u_dark);

    /* raymarch */
    float t=0.0;
    bool hit=false;
    for(int i=0;i<56;i++){
      vec3 p=ro+rd*t;
      float d=map(p);
      if(d<0.0018){hit=true;break;}
      if(t>8.6)break;
      t+=d*0.95;
    }

    if(hit){
      vec3 p=ro+rd*t;
      vec3 n=calcNormal(p);
      vec3 v=-rd;
      float fres=pow(1.0-max(dot(n,v),0.0),3.2);

      /* chromatic Fresnel dispersion for realistic thick optical glass / chrome */
      vec3 rR=reflect(rd,normalize(n+vec3(0.025,0.0,0.0)));
      vec3 rG=reflect(rd,n);
      vec3 rB=reflect(rd,normalize(n-vec3(0.025,0.01,0.0)));
      vec3 refl=vec3(studioReflect(rR).r,studioReflect(rG).g,studioReflect(rB).b);

      /* internal glassy transmission tint */
      vec3 refrDir=refract(rd,n,0.72);
      vec3 trans=skyEnv(suv+refrDir.xy*0.28,refrDir);
      vec3 tint=mix(vec3(0.90,0.95,1.0),vec3(0.14,0.16,0.20),u_dark);
      vec3 body=mix(trans*tint,refl,0.42+0.55*fres);

      /* crisp studio specular glints */
      vec3 l1=normalize(vec3(0.6,0.8,0.5));
      vec3 l2=normalize(vec3(-0.7,0.3,0.6));
      float spec1=pow(max(dot(reflect(-l1,n),v),0.0),64.0);
      float spec2=pow(max(dot(reflect(-l2,n),v),0.0),28.0);
      body+=vec3(1.0,0.99,0.97)*spec1*1.35;
      body+=mix(vec3(0.75,0.90,1.0),vec3(0.78,1.0,0.05),0.38)*spec2*0.42;

      /* subtle prismatic iridescent rim */
      vec3 irid=0.5+0.5*cos(6.2831*(fres*0.85+vec3(0.0,0.33,0.67)));
      body+=irid*fres*mix(0.18,0.24,u_dark);

      /* crisp edge anti-aliasing */
      col=mix(body,col,smoothstep(7.4,8.6,t));
    }

    /* bottom seamless fade into page background surface */
    vec3 pageBg=mix(vec3(0.957,0.953,0.937),vec3(0.035,0.035,0.043),u_dark);
    col=mix(pageBg,col,smoothstep(-1.0,-0.62,suv.y));

    /* mild filmic tone polish */
    col=col/(1.0+col*0.14);
    fragColor=vec4(pow(max(col,0.0),vec3(0.97)),1.0);
  }`;

  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
  const pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));
  gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
  gl.useProgram(pr);

  const buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);

  const U={
    res:gl.getUniformLocation(pr,'u_res'),
    time:gl.getUniformLocation(pr,'u_time'),
    rot:gl.getUniformLocation(pr,'u_rot'),
    mouse:gl.getUniformLocation(pr,'u_mouse'),
    dark:gl.getUniformLocation(pr,'u_dark'),
    grav:gl.getUniformLocation(pr,'u_grav'),
    scroll:gl.getUniformLocation(pr,'u_scroll')
  };

  let W=1,H=1,visible=true,zeroG=false;
  let rx=0.35,ry=-0.22,vx=0.0022,vy=0,tx=0,ty=0,mx=0,my=0,darkVal=root.dataset.theme==='dark'?1:0,gravVal=0,scrollP=0;
  let drag=false,lx=0,ly=0;

  const resize=()=>{
    const dpr=Math.min(devicePixelRatio||1,innerWidth>1000?1.25:1.5);
    W=Math.max(1,Math.floor(cv.clientWidth*dpr));
    H=Math.max(1,Math.floor(cv.clientHeight*dpr));
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
  };
  resize();addEventListener('resize',resize);

  /* pointer drag-to-orbit with real angular velocity + smooth parallax */
  hero.addEventListener('pointermove',e=>{
    const r=hero.getBoundingClientRect();
    tx=((e.clientX-r.left)/r.width-0.5)*2;
    ty=-((e.clientY-r.top)/r.height-0.5)*2;
    if(drag){
      const dx=e.clientX-lx,dy=e.clientY-ly;
      lx=e.clientX;ly=e.clientY;
      vx=dx*0.011;vy=dy*0.011;
      rx+=vx;ry=clamp(ry+vy,-1.3,1.3);
    }
  });
  hero.addEventListener('pointerdown',e=>{
    if(e.target.closest('a,button'))return;
    drag=true;lx=e.clientX;ly=e.clientY;hero.classList.add('grabbing');
  });
  const end=()=>{drag=false;hero.classList.remove('grabbing')};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);

  if(gravBtn){
    gravBtn.onclick=()=>{
      zeroG=!zeroG;
      gravBtn.setAttribute('aria-pressed',zeroG);
      gravBtn.textContent=zeroG?'ZERO GRAVITY \u00B7 ON':'ZERO GRAVITY \u00B7 OFF';
      if(zeroG){vx=0.024;vy=0.014}
    };
  }

  new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:0.02}).observe(hero);

  const t0=performance.now();
  let lastT=t0;
  const loop=now=>{
    requestAnimationFrame(loop);
    if(!visible)return;
    const dt=Math.min(0.15,(now-lastT)*0.001);
    lastT=now;
    const t=(now-t0)*0.001;
    const tgtDark=root.dataset.theme==='dark'?1:0;
    const kDark=1-Math.exp(-dt*14);
    darkVal+=(tgtDark-darkVal)*kDark;
    if(Math.abs(tgtDark-darkVal)<0.005)darkVal=tgtDark;
    gravVal+=((zeroG?1:0)-gravVal)*(1-Math.exp(-dt*6));
    mx+=(tx-mx)*0.08;my+=(ty-my)*0.08;
    scrollP=clamp(scrollY/(innerHeight||900),0,1.2);

    if(!drag&&!reduce){
      const baseVx=zeroG?0.016:0.0032;
      const baseVy=zeroG?0.009:0.0;
      vx+=(baseVx-vx)*0.05;
      vy+=(baseVy-vy)*0.05;
      rx+=vx;ry=zeroG?(ry+vy):(ry*0.985+(my*0.32-0.16)*0.015);
    }

    gl.uniform2f(U.res,W,H);
    gl.uniform1f(U.time,reduce?1.4:t);
    gl.uniform2f(U.rot,rx+mx*0.42,ry-my*0.28);
    gl.uniform2f(U.mouse,mx,my);
    gl.uniform1f(U.dark,darkVal);
    gl.uniform1f(U.grav,gravVal);
    gl.uniform1f(U.scroll,scrollP);
    gl.drawArrays(gl.TRIANGLES,0,6);
  };
  requestAnimationFrame(loop);
})();
