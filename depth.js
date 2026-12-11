/* Isabella by Sujimoto — ambient 3D layer + depth-parallax experiences */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const REDUCED=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!window.THREE||REDUCED)return;

/* ============ AMBIENT LAYER — emerald fog + gold dust, reactive ============ */
(function ambient(){
  const cv=document.createElement("canvas");
  cv.id="ambient"; cv.setAttribute("aria-hidden","true");
  document.body.prepend(cv);
  const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(60,1,.1,200);
  cam.position.z=30;
  /* gold dust field */
  const N=900, pos=new Float32Array(N*3), seed=new Float32Array(N);
  for(let i=0;i<N;i++){
    pos[i*3]=(Math.random()-.5)*160;
    pos[i*3+1]=(Math.random()-.5)*100;
    pos[i*3+2]=(Math.random()-.5)*80;
    seed[i]=Math.random()*Math.PI*2;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  const mat=new THREE.PointsMaterial({color:0xC6A15B,size:.12,transparent:true,opacity:.2,depthWrite:false});
  const dust=new THREE.Points(g,mat);
  scene.add(dust);
  /* soft emerald glow planes — slow drifting depth */
  const glows=[];
  for(let i=0;i<3;i++){
    const gg=new THREE.PlaneGeometry(120,80);
    const gm=new THREE.MeshBasicMaterial({color:0x0B3A29,transparent:true,opacity:.10,depthWrite:false,blending:THREE.AdditiveBlending});
    const m=new THREE.Mesh(gg,gm);
    m.position.set((i-1)*40,(i-1)*-18,-40-i*15);
    scene.add(m); glows.push(m);
  }
  let mx=0,my=0,vel=0,lastY=scrollY;
  addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;});
  addEventListener("scroll",()=>{vel=Math.min(6,Math.abs(scrollY-lastY)*.06);lastY=scrollY;},{passive:true});
  function resize(){
    const w=innerWidth,h=innerHeight;
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  }
  resize();addEventListener("resize",resize);
  const clock=new THREE.Clock();
  (function loop(){
    const t=clock.getElapsedTime();
    vel*=.92;
    dust.rotation.y=t*.012+mx*.25;
    dust.rotation.x=my*.12;
    dust.position.y=Math.sin(t*.18)*2-vel*.6;
    mat.opacity=.2+Math.min(.12,vel*.03);
    glows.forEach((m,i)=>{m.position.x=(i-1)*40+Math.sin(t*.07+i*2)*8;m.material.opacity=.07+.05*Math.sin(t*.11+i);});
    cam.position.x=mx*4; cam.position.y=-my*3; cam.lookAt(0,0,-30);
    renderer.render(scene,cam);
    requestAnimationFrame(loop);
  })();
})();

/* ============ DEPTH PARALLAX CORE ============ */
const VERT=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.0);}`;
const FRAG=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uMap,uDepth;
uniform vec2 uMouse,uCover;   /* cover scale to fill */
uniform float uAmp,uTime;
void main(){
  vec2 uv=(vUv-.5)*uCover+.5;
  float d=texture2D(uDepth,uv).r;
  /* gentle breathing sway + pointer parallax */
  vec2 sway=vec2(sin(uTime*.4),cos(uTime*.31))*.004;
  vec2 off=(uMouse*uAmp+sway)*(d-.5);
  vec4 c=texture2D(uMap,uv-off);
  /* subtle depth-of-field shimmer on far regions */
  float far=smoothstep(.55,1.,1.-d);
  c.rgb+=vec3(1.,.87,.62)*far*.015;
  gl_FragColor=c;
}`;
function makeDepthPlane(canvas,imgUrl,depthUrl,amp){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const loader=new THREE.TextureLoader();
  const tex=loader.load(imgUrl); tex.colorSpace=THREE.SRGBColorSpace;
  const dep=loader.load(depthUrl);
  const uni={
    uMap:{value:tex},uDepth:{value:dep},
    uMouse:{value:new THREE.Vector2(0,0)},
    uCover:{value:new THREE.Vector2(1,1)},
    uAmp:{value:amp},uTime:{value:0}
  };
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,uniforms:uni}));
  scene.add(mesh);
  const state={imgW:1,imgH:1};
  tex.image&&0;
  loader.load(imgUrl,t=>{state.imgW=t.image.width;state.imgH=t.image.height;fit();});
  function fit(){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
    renderer.setSize(w,h,false);
    const ca=w/h, ia=state.imgW/state.imgH;
    /* cover-fit: scale uv window */
    if(ca>ia) uni.uCover.value.set(1,ia/ca);
    else uni.uCover.value.set(ca/ia,1);
  }
  fit();addEventListener("resize",fit);
  return {renderer,scene,cam,uni};
}

/* ============ AMENITIES PAGE — every card gets living depth ============ */
const amenImgs=$$(".amen .am-img img");
if(amenImgs.length&&document.body.classList.contains("sub")){
  const planes=[];
  amenImgs.forEach(img=>{
    const src=img.getAttribute("src");
    const m=src.match(/assets\/(?:opt\/)?(amen-[a-z]+)(?:-\d+)?\.(?:jpg|webp)/);
    if(!m)return;
    const cv=document.createElement("canvas");
    cv.style.width="100%";cv.style.height="100%";
    img.parentNode.appendChild(cv);
    img.style.display="none";
    const dp=makeDepthPlane(cv,src,"assets/"+m[1]+"-depth.jpg",.045);
    dp.cv=cv;
    planes.push(dp);
  });
  let px=0,py=0;
  addEventListener("pointermove",e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;});
  const clock=new THREE.Clock();
  (function loop(){
    const t=clock.getElapsedTime();
    planes.forEach(p=>{
      const r=p.cv.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight)return;      /* render only visible */
      p.uni.uTime.value=t;
      p.uni.uMouse.value.x+=((px*.8)-p.uni.uMouse.value.x)*.05;
      p.uni.uMouse.value.y+=((-py*.8)-p.uni.uMouse.value.y)*.05;
      p.renderer.render(p.scene,p.cam);
    });
    requestAnimationFrame(loop);
  })();
}
})();

/* ============ HOME: AMENITY DEPTH STAGE — self-playing, no scroll needed ============ */
(function(){
  if(!window.THREE||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const stage=document.getElementById("depth-stage");
  if(!stage)return;
  const ITEMS=[
    ["amen-kiddies","Children's World","Planned children's arcade, playground and crèche."],
    ["amen-aquarium","Lobby Aquarium","A planned feature aquarium anchors the grand-lobby arrival."],
    ["amen-skypool","35th-Floor Sky Pool","Planned sky pool, executive lounge and sky bar."],
    ["amen-dining","Fine Dining","Three fine-dining restaurants are planned."],
    ["amen-spa","Wellness","Planned luxury spa, sauna, treatment rooms and fully equipped gym."],
    ["amen-boutiques","Luxury Retail","Up to 28 luxury shops are planned."],
    ["amen-golf","Virtual Golf","Virtual golf is among the planned entertainment facilities."],
    ["amen-casino","Casino & Cinema","A luxury casino and 48-seat cinema are planned."]
  ];
  const canvas=document.getElementById("depthCanvas");
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const loader=new THREE.TextureLoader();
  const FRAG2=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uMapA,uDepthA,uMapB,uDepthB;
uniform vec2 uMouse,uCover;
uniform float uMix,uTime;
vec4 sampleLayer(sampler2D map,sampler2D dep,vec2 uv,float fade){
  float d=texture2D(dep,uv).r;
  vec2 sway=vec2(sin(uTime*.4),cos(uTime*.31))*.004;
  vec2 off=(uMouse*.05+sway)*(d-.5);
  vec4 c=texture2D(map,uv-off*(1.+fade));
  return c;
}
void main(){
  vec2 uv=(vUv-.5)*uCover+.5;
  vec4 A=sampleLayer(uMapA,uDepthA,uv,uMix);
  vec4 B=sampleLayer(uMapB,uDepthB,uv,1.-uMix);
  float dA=texture2D(uDepthA,uv).r, dB=texture2D(uDepthB,uv).r;
  float w=smoothstep(0.,1.,uMix+(dB-dA)*.3);
  gl_FragColor=mix(A,B,w);
}`;
  const uni={
    uMapA:{value:null},uDepthA:{value:null},uMapB:{value:null},uDepthB:{value:null},
    uMouse:{value:new THREE.Vector2()},uCover:{value:new THREE.Vector2(1,1)},
    uMix:{value:0},uTime:{value:0}
  };
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),
    new THREE.ShaderMaterial({vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.0);}`,fragmentShader:FRAG2,uniforms:uni})));
  const texs=ITEMS.map(([n])=>{
    const t=loader.load("assets/"+n+".jpg"); t.colorSpace=THREE.SRGBColorSpace;
    const d=loader.load("assets/"+n+"-depth.jpg");
    return {t,d,w:1,h:1};
  });
  ITEMS.forEach(([n],i)=>{loader.load("assets/"+n+".jpg",t=>{texs[i].w=t.image.width;texs[i].h=t.image.height;});});
  function fit(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    renderer.setSize(w,h,false);
    const ca=w/h,ia=texs[0].w/texs[0].h||1.4;
    if(ca>ia)uni.uCover.value.set(1,ia/ca);else uni.uCover.value.set(ca/ia,1);
  }
  fit();addEventListener("resize",fit);
  const cap=stage.querySelector(".depth-caption");
  const dots=Array.from(stage.querySelectorAll(".depth-progress i"));
  const HOLD=4.2, FADE=1.6, PERIOD=HOLD+FADE;   /* seconds per chapter */
  let curPair=-1, px=0, py=0;
  addEventListener("pointermove",e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;});
  function setCaption(i){
    const words=ITEMS[i][1].split(" ");
    const last=words.pop();
    cap.querySelector(".dc-k").textContent=String(i+1).padStart(2,"0")+" / "+String(ITEMS.length).padStart(2,"0")+" — Amenities";
    cap.querySelector("h3").innerHTML=(words.length?words.join(" ")+" ":"")+"<em>"+last+"</em>";
    cap.querySelector("p").textContent=ITEMS[i][2];
    dots.forEach((d,k)=>d.classList.toggle("on",k===i));
    gsap.fromTo(cap,{y:24,opacity:0},{y:0,opacity:1,duration:1.1,ease:"power3.out"});
  }
  const clock=new THREE.Clock();
  let visible=false;
  new IntersectionObserver(en=>{visible=en[0].isIntersecting;},{threshold:.05}).observe(stage);
  (function loop(){
    requestAnimationFrame(loop);
    if(!visible)return;                       /* only animate when on screen */
    const t=clock.getElapsedTime();
    uni.uTime.value=t;
    const cycle=((t/PERIOD)%ITEMS.length+ITEMS.length)%ITEMS.length;
    const i=Math.floor(cycle);
    const f=cycle-i;
    /* eased blend only during the FADE window */
    const raw=Math.max(0,(f-HOLD/PERIOD)/(FADE/PERIOD));
    const blend=raw<=0?0:raw*raw*(3-2*raw);
    const j=(i+1)%ITEMS.length;
    if(i!==curPair){
      curPair=i;
      uni.uMapA.value=texs[i].t;uni.uDepthA.value=texs[i].d;
      uni.uMapB.value=texs[j].t;uni.uDepthB.value=texs[j].d;
      setCaption(i);
    }
    uni.uMix.value=blend;
    uni.uMouse.value.x+=(px-uni.uMouse.value.x)*.05;
    uni.uMouse.value.y+=(-py-uni.uMouse.value.y)*.05;
    renderer.render(scene,cam);
  })();
})();
