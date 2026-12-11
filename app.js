/* Isabella by Sujimoto — next-gen experience (multi-page build)
   Every module is guarded: a page only runs what its markup contains. */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const WA="2348183255555";
const yr=$("#yr"); if(yr)yr.textContent=new Date().getFullYear();

/* ============ SMOOTH SCROLL (Lenis + GSAP bridge) ============ */
gsap.registerPlugin(ScrollTrigger);
let lenis=null;
const hasIntro=!!$("#intro");
if(window.Lenis){
  lenis=new Lenis({duration:1.25,smoothWheel:true});
  lenis.on("scroll",ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
  if(hasIntro)lenis.stop();   /* home intro gates the scroll */
}
function scrollToEl(el){
  if(lenis)lenis.scrollTo(el,{offset:0,duration:1.6});
  else el.scrollIntoView({behavior:"smooth"});
}

/* ============ COUNTERS ============ */
const counted=new WeakSet();
function runCounters(){
  $$("[data-count]").forEach(el=>{
    if(counted.has(el))return; counted.add(el);
    const target=parseFloat(el.dataset.count), obj={v:0};
    gsap.to(obj,{v:target,duration:2,ease:"power3.out",onUpdate:()=>{el.textContent=Math.round(obj.v);}});
  });
}

/* ============ HOME: INTRO FILM GATE + HERO REVEAL ============ */
function heroReveal(){
  if(!$(".hero-copy"))return;
  const tl=gsap.timeline({defaults:{ease:"power4.out"}});
  tl.fromTo(".hero-copy h1",{y:80,opacity:0,letterSpacing:".4em"},{y:0,opacity:1,letterSpacing:".14em",duration:1.6},.15)
    .fromTo(".hero-sub",{y:24,opacity:0},{y:0,opacity:1,duration:1},"-=.9")
    .fromTo(".hero-ctas .btn",{y:24,opacity:0},{y:0,opacity:1,stagger:.12,duration:.9},"-=.7")
    .fromTo(".hero-stats .hstat",{y:26,opacity:0},{y:0,opacity:1,stagger:.09,duration:.8},"-=.6")
    .fromTo(".scroll-hint",{opacity:0},{opacity:1,duration:.8},"-=.4");
}
if(hasIntro){
  const intro=$("#intro"), introVideo=$("#introVideo"), introBar=$("#introBar");
  let entered=false;
  function enterSite(){
    if(entered)return; entered=true;
    intro.classList.add("done");
    document.body.classList.remove("locked");
    document.body.classList.add("entered");
    if(lenis)lenis.start();
    try{introVideo.pause();}catch(e){}
    heroReveal();
    setTimeout(()=>{intro.style.display="none";ScrollTrigger.refresh();},1200);
  }
  introVideo.addEventListener("ended",enterSite);
  introVideo.addEventListener("timeupdate",()=>{
    if(introVideo.duration)introBar.style.transform="scaleX("+(introVideo.currentTime/introVideo.duration)+")";
  });
  $("#introSkip").addEventListener("click",enterSite);
  const soundBtn=$("#introSound");
  function syncSoundLabel(){soundBtn.textContent=introVideo.muted?"Sound Off":"Sound On";}
  soundBtn.addEventListener("click",function(){
    introVideo.muted=!introVideo.muted;
    syncSoundLabel();
    if(!introVideo.muted)introVideo.play().catch(()=>{});
  });
  setTimeout(()=>{if(!entered)enterSite();},60000);            /* never trap the visitor */
  introVideo.addEventListener("error",()=>setTimeout(enterSite,1800));
  /* sound ON by default: try unmuted autoplay; if the browser blocks it,
     fall back to muted and unmute on the visitor's first interaction */
  introVideo.muted=false; syncSoundLabel();
  const p=introVideo.play();
  if(p)p.catch(()=>{
    introVideo.muted=true; syncSoundLabel();
    introVideo.play().catch(()=>{});
    const wake=()=>{ if(!entered){introVideo.muted=false; syncSoundLabel();} };
    addEventListener("pointerdown",wake,{once:true});
    addEventListener("keydown",wake,{once:true});
  });
}else{
  document.body.classList.add("entered");   /* inner pages have no intro film: show the navigation and WhatsApp button at once */
  heroReveal();   /* non-home pages with a hero enter directly */
}

/* ============ 3D SCENES — the actual project render on an image plane ============ */
if(window.THREE&&($("#heroCanvas")||$("#journeyCanvas"))){

const PLANE_H=26, PLANE_W=PLANE_H*(1275/1600);
const EDGE_VERT=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const EDGE_FRAG=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uMap;
uniform float uTime;
uniform vec2 uDissolve;   /* x: side fade width, y: top/bottom fade width (UV units) */
void main(){
  vec4 c=texture2D(uMap,vUv);
  if(uDissolve.x>0.0){
    /* organic, slowly breathing edge so the render melts into the emerald fog */
    float wob=sin(vUv.y*7.0+uTime*.45)*.03+sin(vUv.y*17.0-uTime*.3)*.014;
    float ex=uDissolve.x+wob;
    float ax=smoothstep(0.0,ex,vUv.x)*smoothstep(1.0,1.0-ex,vUv.x);
    float ay=smoothstep(0.0,uDissolve.y,vUv.y)*smoothstep(1.0,1.0-uDissolve.y,vUv.y);
    float a=pow(ax*ay,1.4);   /* long tail so the fade never shows a start/stop line */
    c.a*=a;
    /* gently darken the fading zone toward the page emerald, proportional to alpha */
    vec3 em=vec3(.016,.086,.059);
    c.rgb=mix(em,c.rgb,a);
  }
  gl_FragColor=c;
}
`;
function buildRenderPlane(scene){
  const tex=new THREE.TextureLoader().load("assets/opt/release_cine-tower-d-1920.webp");
  tex.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.ShaderMaterial({
    vertexShader:EDGE_VERT,fragmentShader:EDGE_FRAG,transparent:true,
    uniforms:{uMap:{value:tex},uTime:{value:0},uDissolve:{value:new THREE.Vector2(0,0)}}
  });
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W,PLANE_H),mat);
  scene.add(plane);
  return plane;
}
/* desktop: fill viewport height, dissolve sides into the emerald fog (no visible frame)
   mobile:  previous pattern — fixed scale, full-bleed with soft side crop           */
function fitPlane(plane,cam,fitD,margin,aspect){
  const vH=2*fitD*Math.tan(THREE.MathUtils.degToRad(cam.fov/2));
  if(aspect>=1){
    const s=vH*1.04/PLANE_H;
    plane.scale.set(s,s,1);
    plane.material.uniforms.uDissolve.value.set(.30,.16);
  }else{
    plane.scale.set(1,1,1);               /* original mobile behaviour, untouched */
    plane.material.uniforms.uDissolve.value.set(0,0);
  }
}
function buildAtmosphere(scene,count,spread,h){
  const g=new THREE.BufferGeometry(); const p=new Float32Array(count*3);
  for(let i=0;i<count;i++){p[i*3]=(Math.random()-.5)*spread;p[i*3+1]=Math.random()*h;p[i*3+2]=(Math.random()-.5)*spread;}
  g.setAttribute("position",new THREE.BufferAttribute(p,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xC6A15B,size:.05,transparent:true,opacity:.4}));
  scene.add(pts); return pts;
}
function makeScene(canvas,fitD=23.5,fitMargin=.85){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0x04160F,.012);
  const cam=new THREE.PerspectiveCamera(42,1,.1,300);
  const tower=buildRenderPlane(scene);           /* the actual project render */
  const dust=buildAtmosphere(scene,420,60,50);   /* gold dust in front of the image */
  dust.position.z=6;
  function resize(){
    const w=canvas.clientWidth||innerWidth, h=canvas.clientHeight||innerHeight;
    renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix();
    fitPlane(tower,cam,fitD,fitMargin,w/h);
  }
  resize(); addEventListener("resize",resize);
  return {renderer,scene,cam,tower,dust};
}
const clock=new THREE.Clock();

/* ---- HERO — left-right pan only, render stays upright ---- */
const heroCanvas=$("#heroCanvas");
if(heroCanvas){
  const hero=makeScene(heroCanvas);
  let mx=0,my=0;
  addEventListener("pointermove",e=>{mx=(e.clientX/innerWidth-.5); my=(e.clientY/innerHeight-.5);});
  (function heroLoop(){
    const t=clock.getElapsedTime();
    const pan=Math.sin(t*.3);
    hero.cam.position.x=pan*9+mx*2;
    hero.cam.position.z=24-Math.abs(pan)*2;
    hero.cam.position.y=2.2+my*-1.2;
    hero.cam.lookAt(0,2.2,0);
    hero.tower.lookAt(hero.cam.position.x*1.02, 2.2, hero.cam.position.z);
    hero.tower.rotation.z=0; hero.tower.rotation.x=0;
    hero.tower.material.uniforms.uTime.value=t;
    hero.dust.rotation.y=t*.06; hero.dust.rotation.z=t*.02;
    hero.renderer.render(hero.scene,hero.cam);
    requestAnimationFrame(heroLoop);
  })();
}

/* ---- JOURNEY — auto-playing cinematic roll (no click, no scroll needed) ---- */
const journeyCanvas=$("#journeyCanvas"), journeyEl=$("#journey");
if(journeyCanvas&&journeyEl){
  const jn=makeScene(journeyCanvas,13.5,.95);   /* fit at closest camera approach so the ascent never crops */
  const chapters=$$(".j-chapter"), dots=$$(".j-progress i");
  let jProgress=0, jAuto=true;
  (function journeyLoop(){
    const t=clock.getElapsedTime();
    const cycle=(t*.045)%1;                      /* full ascent loop ~22s, repeats forever */
    const p=jAuto?cycle:jProgress;
    const z=26-p*13;
    jn.cam.position.set(Math.sin(p*2.2+t*.05)*3.4, -4.5+p*10, z);
    jn.cam.lookAt(0, -4.5+p*10+2.5, 0);
    jn.tower.rotation.y=Math.sin(t*.1)*.1;
    jn.tower.material.uniforms.uTime.value=t;
    jn.dust.rotation.y=t*.05;
    jn.renderer.render(jn.scene,jn.cam);
    requestAnimationFrame(journeyLoop);
  })();
  setInterval(()=>{
    if(!jAuto)return;
    const idx=Math.floor(((clock.getElapsedTime()*.045)%1)*4)%4;
    chapters.forEach((c,i)=>c.classList.toggle("on",i===idx));
    dots.forEach((d,i)=>d.classList.toggle("on",i===idx));
  },120);
  /* pure auto-roll — no scroll handover, camera flows through uninterrupted */
}
}

/* ============ CINEMATIC IMAGE JOURNEY — one tower, four worlds ============ */
(()=>{
  const jbgs=$$(".j-bg"), jEl=$("#journey");
  if(!jbgs.length||!jEl)return;
  const chapters=$$(".j-chapter"), dots=$$(".j-progress i");
  const floorEl=$("#jFloor"), floorBar=$("#jFloorBar"), title=$(".journey-title");
  const N=jbgs.length;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced){
    jbgs[0].style.clipPath="none";chapters[0].classList.add("on");
    jbgs.forEach((f,i)=>{if(i>0)f.style.display="none";});
    return;
  }
  const tl=gsap.timeline({defaults:{ease:"none"},
    scrollTrigger:{trigger:jEl,start:"top top",end:"bottom bottom",scrub:.6,
      onUpdate(self){
        const p=self.progress;
        const idx=Math.min(N-1,Math.floor(p*N+.3));
        chapters.forEach((c,i)=>c.classList.toggle("on",i===idx));
        dots.forEach((d,i)=>d.classList.toggle("on",i===idx));
        if(floorEl)floorEl.textContent=String(1+Math.round(p*43)).padStart(2,"0");
        if(floorBar)floorBar.style.height=(p*100)+"%";
      }}});
  jbgs.forEach((f,i)=>{
    const img=f.querySelector("img");
    gsap.set(f,{clipPath:i===0?"inset(0% 0% 0% 0%)":"inset(100% 0% 0% 0%)",zIndex:i+1});
    tl.fromTo(img,{scale:1.24,yPercent:3.5},{scale:1.05,yPercent:-2.5,duration:1},i);
    if(i>0)tl.fromTo(f,{clipPath:"inset(100% 0% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:.5},i-.3);
  });
  if(title)tl.to(title,{opacity:0,y:-44,duration:.35,ease:"power1.in"},.04);
})();

/* ============ WORD-SPLIT SECTION TITLES ============ */
(()=>{
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  $$(".sec-title").forEach(t=>{
    const walk=node=>{
      [...node.childNodes].forEach(ch=>{
        if(ch.nodeType===3){
          const frag=document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part=>{
            if(!part.trim()){frag.appendChild(document.createTextNode(part));return;}
            const m=document.createElement("span");m.className="wmask";
            const s=document.createElement("span");s.textContent=part;
            m.appendChild(s);frag.appendChild(m);
          });
          node.replaceChild(frag,ch);
        }else if(ch.nodeType===1&&ch.tagName!=="BR"){walk(ch);}
      });
    };
    walk(t);
    const spans=t.querySelectorAll(".wmask>span");
    spans.forEach((s,i)=>s.style.transitionDelay=(i*45)+"ms");
    ScrollTrigger.create({trigger:t,start:"top 86%",once:true,onEnter:()=>t.classList.add("in")});
  });
})();

/* ============ STORY MEDIA PARALLAX ============ */
(()=>{
  const sm=$(".story-media img");
  if(!sm||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  gsap.fromTo(sm,{yPercent:-7,scale:1.14},{yPercent:7,scale:1.14,ease:"none",
    scrollTrigger:{trigger:".story-media",start:"top bottom",end:"bottom top",scrub:true}});
})();

/* ============ SCROLL CHOREOGRAPHY ============ */
$$(".rv").forEach(el=>{
  gsap.fromTo(el,{y:46,opacity:0},{y:0,opacity:1,duration:1.15,ease:"power3.out",
    scrollTrigger:{trigger:el,start:"top 86%"}});
});
$$(".esc-row").forEach(row=>{
  ScrollTrigger.create({trigger:row,start:"top 85%",onEnter:()=>row.classList.add("on")});
});
if($("#numbers"))ScrollTrigger.create({trigger:"#numbers",start:"top 75%",onEnter:runCounters});
if($(".num-grid")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)
  gsap.fromTo(".num-cell",{y:34,opacity:0,filter:"blur(6px)"},{y:0,opacity:1,filter:"blur(0px)",duration:1,ease:"power3.out",stagger:.09,
    scrollTrigger:{trigger:".num-grid",start:"top 82%"}});
if($(".hero-stats"))ScrollTrigger.create({trigger:".hero-stats",start:"top 95%",onEnter:runCounters});
if($(".invest-side"))ScrollTrigger.create({trigger:".invest-side",start:"top 80%",onEnter:runCounters});
const nav=$("#nav");
if(nav)addEventListener("scroll",()=>{nav.classList.toggle("scrolled",scrollY>60);},{passive:true});

/* ============ GALLERY RAIL + LIGHTBOX ============ */
const rail=$("#rail");
if(rail){
  const galleryItems=[
    ["renders/05-tower-full-height-helicopter-HIRES.webp","Isabella de’ Medici — the tower at dusk","The Tower"],
    ["renders/03-aerial-sunset-ocean.webp","Victoria Island, from the air","The Tower"],
    ["renders/07-crown-helipad-night.webp","The Crown and Helipad","The Tower"],
    ["renders/08-gold-ribbons-closeup.webp","The Gold Ribbons","The Tower"],
    ["renders/13-entrance-podium-day.webp","The Arrival","The Tower"],
    ["renders/14-podium-patterned-facade-day.webp","The Podium Facade","The Tower"],
    ["renders/11-podium-pool-aerial-a.webp","The Pool Deck","The Tower"],
    ["renders/09-interior-pool-lounge-sunset.webp","The Pool Lounge at Sunset","The Tower"],
    ["opt/sujimoto_isabella_bedroom_marble_accent-1024.webp","Bedroom — Marble Accent","Interiors"],
    ["opt/sujimoto_isabella_living_room_fireplace-1280.webp","Living Room","Interiors"],
    ["opt/sujimoto_isabella_dining_room_marble-1280.webp","Dining Room","Interiors"],
    ["opt/sujimoto_isabella_master_bedroom_beige_led-1280.webp","Master Bedroom","Interiors"],
    ["opt/sujimoto_isabella_closet_corridor_mirror-1024.webp","Dressing Suite","Interiors"],
    ["opt/amen-kiddies-1280.webp","Children’s World","Amenities"],
    ["opt/vertical-world_arrival-lobby-d-1920.webp","Aquarium Lobby","Amenities"],
    ["opt/amen-skypool-1280.webp","Elevated Sky Pool","Amenities"],
    ["opt/vertical-world_restaurant-d-1920.webp","Restaurant & Fine Dining","Amenities"],
    ["opt/vertical-world_spa-d-1920.webp","Wellness & Spa","Amenities"],
    ["opt/amen-casino-1280.webp","Casino and Cinema","Amenities"],
    ["opt/amen-golf-1280.webp","Virtual Golf","Amenities"],
    ["opt/project-lucrezia-1170.webp","Lucrezia — Banana Island","Sujimoto Portfolio"],
    ["opt/project-leonardo-1280.webp","Leonardo — Victoria Island","Sujimoto Portfolio"],
    ["opt/project-giuliano-1000.webp","Giuliano — Ikoyi","Sujimoto Portfolio"],
    ["opt/project-queenamina-1280.webp","Queen Amina — Abuja","Sujimoto Portfolio"]
  ];
  const lb=$("#lightbox"),lbImg=$("#lbImg"),lbCap=$("#lbCap");
  function openLB(src,cap){pauseGallery();lbImg.src="assets/"+src;lbCap.textContent=cap;lb.classList.add("open");}
  galleryItems.forEach(([src,cap,tag])=>{
    const d=document.createElement("div"); d.className="rail-item";
    d.innerHTML='<img src="assets/'+src+'" alt="'+cap+'" loading="lazy"><div class="cap"><span>'+cap+'</span><i>'+tag+'</i></div>';
    d.addEventListener("click",()=>openLB(src,cap+" — "+tag));
    rail.appendChild(d);
  });
  const reduceGalleryMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollBehavior=reduceGalleryMotion?"auto":"smooth";
  $("#railNext").addEventListener("click",()=>{pauseGallery();rail.scrollBy({left:rail.clientWidth*.7,behavior:scrollBehavior});});
  $("#railPrev").addEventListener("click",()=>{pauseGallery();rail.scrollBy({left:-rail.clientWidth*.7,behavior:scrollBehavior});});
  let railVisible=false,railFrame=0,previousFrame=0,railDirection=1,railPausedUntil=0;
  function pauseGallery(){railPausedUntil=performance.now()+3600;rail.classList.remove("auto-flow");}
  function moveGallery(time){
    if(!railVisible){railFrame=0;previousFrame=0;rail.classList.remove("auto-flow");return;}
    railFrame=requestAnimationFrame(moveGallery);
    if(document.hidden||lb.classList.contains("open")||time<railPausedUntil){previousFrame=time;rail.classList.remove("auto-flow");return;}
    rail.classList.add("auto-flow");
    const elapsed=previousFrame?Math.min((time-previousFrame)/1000,.05):0;
    previousFrame=time;
    const max=rail.scrollWidth-rail.clientWidth;
    if(max<=0)return;
    if(rail.scrollLeft>=max-1)railDirection=-1;
    else if(rail.scrollLeft<=1)railDirection=1;
    rail.scrollLeft+=elapsed*36*railDirection;
  }
  if(!reduceGalleryMotion){
    rail.addEventListener("pointerdown",pauseGallery);
    rail.addEventListener("touchstart",pauseGallery,{passive:true});
    rail.addEventListener("focusin",pauseGallery);
    rail.addEventListener("wheel",e=>{
      pauseGallery();
      if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
      const max=rail.scrollWidth-rail.clientWidth;
      if((e.deltaY>0&&rail.scrollLeft<max)||(e.deltaY<0&&rail.scrollLeft>0)){
        e.preventDefault();rail.scrollLeft=Math.max(0,Math.min(max,rail.scrollLeft+e.deltaY));
      }
    },{passive:false});
    const railObserver=new IntersectionObserver(entries=>{
      railVisible=entries.some(entry=>entry.isIntersecting);
      if(railVisible&&!railFrame)railFrame=requestAnimationFrame(moveGallery);
      else if(!railVisible&&railFrame){cancelAnimationFrame(railFrame);railFrame=0;previousFrame=0;}
    },{threshold:.08});
    railObserver.observe(rail);
  }
  $("#lbClose").addEventListener("click",()=>lb.classList.remove("open"));
  lb.addEventListener("click",e=>{if(e.target===lb)lb.classList.remove("open");});
  addEventListener("keydown",e=>{if(e.key==="Escape")lb.classList.remove("open");});
}

/* ============ UNIT FILTERS ============ */
if($("#unitTable")){
  $$(".chip").forEach(chip=>{
    chip.addEventListener("click",()=>{
      $$(".chip").forEach(c=>c.classList.remove("on")); chip.classList.add("on");
      const f=chip.dataset.f;
      $$("#unitTable tbody tr").forEach(tr=>{
        tr.classList.toggle("hide",f!=="all"&&tr.dataset.cat!==f);
      });
    });
  });
}

/* ============ FAQ ============ */
$$(".faq-item").forEach(item=>{
  const q=item.querySelector(".faq-q"),a=item.querySelector(".faq-a");
  q.addEventListener("click",()=>{
    const open=item.classList.contains("open");
    $$(".faq-item").forEach(i=>{
      i.classList.remove("open");
      i.querySelector(".faq-q").setAttribute("aria-expanded","false");
      i.querySelector(".faq-a").style.maxHeight=null;
    });
    if(!open){item.classList.add("open");q.setAttribute("aria-expanded","true");a.style.maxHeight=a.scrollHeight+"px";}
  });
});

/* ============ NAV / MOBILE ============ */
const burger=$("#burger"),mmenu=$("#mmenu");
if(burger&&mmenu){
  burger.addEventListener("click",()=>{burger.classList.toggle("open");mmenu.classList.toggle("open");});
  $$('#mmenu a, nav .links a, nav .brand, a[href^="#"]').forEach(a=>{
    a.addEventListener("click",e=>{
      const id=a.getAttribute("href");
      if(id&&id.startsWith("#")){
        const el=document.querySelector(id);
        if(!el)return;                       /* anchor not on this page → normal navigation */
        e.preventDefault();
        burger.classList.remove("open");mmenu.classList.remove("open");
        scrollToEl(el);
      }else{
        burger.classList.remove("open");mmenu.classList.remove("open");
      }
    });
  });
}

/* ============ ENQUIRY FORM → WhatsApp ============ */
const enqForm=$("#enqForm");
if(enqForm){
  enqForm.addEventListener("submit",function(e){
    e.preventDefault();
    const msg=$("#formMsg");
    if($("#fhp").value){msg.textContent="Something went wrong. Please try again.";return;}
    const name=$("#fn").value.trim(),phone=$("#fp").value.trim(),email=$("#fe").value.trim();
    if(!name||!phone||!email||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
      msg.textContent="Please complete your name, a valid email and phone number.";return;
    }
    const text="Hello Sujimoto Sales, I am "+name+". I would like to enquire about Isabella by Sujimoto — "+
      $("#fu").value+". "+($("#fm").value.trim()?("Message: "+$("#fm").value.trim()+" "):"")+
      "(Phone: "+phone+", Email: "+email+")";
    window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(text),"_blank");
    msg.textContent="Opening WhatsApp with your enquiry — the sales desk will respond shortly.";
    this.reset();
  });
}
})();

/* ============ SUMMARY: 3D tilt cards ============ */
(function(){
  const grid=document.getElementById("sumGrid");
  if(!grid)return;
  const fine=matchMedia("(pointer:fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  grid.querySelectorAll(".sum-cell").forEach(cell=>{
    if(!fine)return;
    let raf=null;
    cell.addEventListener("pointermove",e=>{
      const r=cell.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      cell.style.setProperty("--gx",(x*100)+"%");
      cell.style.setProperty("--gy",(y*100)+"%");
      if(raf)return;
      raf=requestAnimationFrame(()=>{
        cell.style.transform=`rotateY(${(x-.5)*10}deg) rotateX(${(.5-y)*8}deg) translateZ(6px)`;
        raf=null;
      });
    });
    cell.addEventListener("pointerleave",()=>{
      cell.style.transform="";
    });
  });
})();

/* ============ PORTFOLIO: 3D motion cards ============ */
(function(){
  const grid=document.querySelector(".pf-grid");
  if(!grid)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine=matchMedia("(pointer:fine)").matches;
  if(reduced)return;
  const cards=[...grid.querySelectorAll(".pf-card")].map((el,i)=>({
    el, phase:i*1.7, hover:false, tx:0, ty:0, rx:0, ry:0, ix:0, iy:0
  }));
  if(fine)cards.forEach(c=>{
    c.el.addEventListener("pointermove",e=>{
      const r=c.el.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      c.hover=true;
      c.tx=(x-.5)*2; c.ty=(y-.5)*2;
      c.el.style.setProperty("--gx",(x*100)+"%");
      c.el.style.setProperty("--gy",(y*100)+"%");
    });
    c.el.addEventListener("pointerleave",()=>{c.hover=false;c.tx=0;c.ty=0;});
  });
  let running=false;
  const tick=t=>{
    if(!running)return;
    const s=t/1000;
    let active=false;
    cards.forEach(c=>{
      const r=c.el.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight)return;
      active=true;
      // idle: gentle floating sway; hover: pointer-tracked tilt
      const targRY=c.hover? c.tx*11 : Math.sin(s*.6+c.phase)*2.2;
      const targRX=c.hover? -c.ty*9  : Math.cos(s*.5+c.phase)*1.6;
      const targIX=c.hover? -c.tx*14 : Math.sin(s*.4+c.phase)*4;
      const targIY=c.hover? -c.ty*10 : Math.cos(s*.35+c.phase)*3;
      const k=c.hover?.14:.05;
      c.ry+=(targRY-c.ry)*k; c.rx+=(targRX-c.rx)*k;
      c.ix+=(targIX-c.ix)*k; c.iy+=(targIY-c.iy)*k;
      c.el.style.setProperty("--ry",c.ry.toFixed(3)+"deg");
      c.el.style.setProperty("--rx",c.rx.toFixed(3)+"deg");
      c.el.style.setProperty("--ix",c.ix.toFixed(2)+"px");
      c.el.style.setProperty("--iy",c.iy.toFixed(2)+"px");
    });
    if(active)requestAnimationFrame(tick);else running=false;
  };
  const io=new IntersectionObserver(es=>{
    es.forEach(en=>{
      if(en.isIntersecting&&!running){running=true;requestAnimationFrame(tick);}
    });
  },{threshold:.05});
  io.observe(grid);
})();

/* ============ INVESTMENT: animated growth chart ============ */
(function(){
  const svg=document.getElementById("growthChart");
  if(!svg)return;
  const DATA=[
    ["Private Pre-Launch",150],["Public Launch",180],["Groundbreaking",210],
    ["30th Floor",300],["Approaching Completion",400],["Projected Completion",600]
  ];
  const W=720,H=380,PL=54,PR=24,PT=30,PB=58;
  const iw=W-PL-PR, ih=H-PT-PB;
  const xmax=DATA.length-1, ymax=650;
  const X=i=>PL+iw*i/xmax, Y=v=>PT+ih*(1-v/ymax);
  const NS="http://www.w3.org/2000/svg";
  const mk=(t,at)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);return e;};
  /* grid lines + y labels */
  [0,150,300,450,600].forEach(v=>{
    svg.appendChild(mk("line",{x1:PL,y1:Y(v),x2:W-PR,y2:Y(v),stroke:"rgba(244,238,227,.08)","stroke-width":1}));
    const t=mk("text",{x:PL-10,y:Y(v)+4,fill:"rgba(244,238,227,.4)","font-size":10,"text-anchor":"end","letter-spacing":"1px"});
    t.textContent=v?("$"+v+"K"):"0";
    svg.appendChild(t);
  });
  /* path through points (smooth catmull-rom -> bezier) */
  const pts=DATA.map((d,i)=>[X(i),Y(d[1])]);
  let dAttr=`M ${pts[0][0]} ${pts[0][1]}`;
  for(let i=1;i<pts.length;i++){
    const p0=pts[i-1],p1=pts[i],cx=(p0[0]+p1[0])/2;
    dAttr+=` C ${cx} ${p0[1]}, ${cx} ${p1[1]}, ${p1[0]} ${p1[1]}`;
  }
  /* area fill */
  const area=dAttr+` L ${pts[pts.length-1][0]} ${Y(0)} L ${pts[0][0]} ${Y(0)} Z`;
  const defs=mk("defs",{});
  defs.innerHTML=`<linearGradient id="gline" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C6A15B"/><stop offset="1" stop-color="#D9BE8C"/></linearGradient>
  <linearGradient id="garea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(198,161,91,.30)"/><stop offset="1" stop-color="rgba(198,161,91,0)"/></linearGradient>`;
  svg.appendChild(defs);
  const areaP=mk("path",{d:area,fill:"url(#garea)",opacity:0}); svg.appendChild(areaP);
  const line=mk("path",{d:dAttr,fill:"none",stroke:"url(#gline)","stroke-width":2.5,"stroke-linecap":"round"});
  svg.appendChild(line);
  const dots=pts.map((p,i)=>{
    const c=mk("circle",{cx:p[0],cy:p[1],r:4.5,fill:"#04160F",stroke:"#C6A15B","stroke-width":2,opacity:0,"data-i":i,style:"cursor:pointer"});
    svg.appendChild(c); return c;
  });
  const labels=DATA.map((d,i)=>{
    const t=mk("text",{x:X(i),y:H-PB+22,fill:"rgba(244,238,227,.5)","font-size":9,"text-anchor":"middle","letter-spacing":"1.5px","text-transform":"uppercase"});
    const words=d[0].split(" ");
    if(words.length>2){t.textContent=words.slice(0,-1).join(" ");
      const t2=mk("text",{x:X(i),y:H-PB+36,fill:"rgba(244,238,227,.5)","font-size":9,"text-anchor":"middle","letter-spacing":"1.5px"});
      t2.textContent=words[words.length-1]; svg.appendChild(t2);
    } else t.textContent=d[0];
    svg.appendChild(t); return t;
  });
  /* tooltip */
  const tip=document.getElementById("chartTip"), chartBox=document.getElementById("investChart");
  dots.forEach((c,i)=>{
    c.addEventListener("pointerenter",()=>{
      const r=svg.getBoundingClientRect(), br=chartBox.getBoundingClientRect();
      const sx=r.width/W, sy=r.height/H;
      tip.style.left=(r.left-br.left+pts[i][0]*sx)+"px";
      tip.style.top=(r.top-br.top+pts[i][1]*sy)+"px";
      tip.innerHTML=DATA[i][0]+"<b>US$"+DATA[i][1]+",000</b>";
      tip.style.opacity=1;
      c.setAttribute("r",7);
    });
    c.addEventListener("pointerleave",()=>{tip.style.opacity=0;c.setAttribute("r",4.5);});
  });
  /* animate on scroll into view */
  const len=line.getTotalLength();
  line.style.strokeDasharray=len; line.style.strokeDashoffset=len;
  function play(){
    gsap.to(line.style,{strokeDashoffset:0,duration:2.2,ease:"power2.inOut"});
    gsap.to(areaP,{opacity:1,duration:1.4,delay:1.2});
    dots.forEach((c,i)=>gsap.to(c,{opacity:1,duration:.4,delay:.25+i*.3,ease:"power2.out"}));
    gsap.fromTo(labels,{opacity:0,y:8},{opacity:1,y:0,duration:.6,delay:.4,stagger:.12});
  }
  const io=new IntersectionObserver(en=>{if(en[0].isIntersecting){play();io.disconnect();}},{threshold:.35});
  io.observe(svg);
})();

/* ============ CEO: figure tilt + scroll parallax ============ */
(function(){
  const stage=document.getElementById("ceoStage");
  if(!stage)return;
  const fig=document.getElementById("ceoFigure");
  const bg=stage.querySelector(".ceo-bg");
  const fine=matchMedia("(pointer:fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(fine){
    let raf=null;
    stage.addEventListener("pointermove",e=>{
      const r=stage.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      if(raf)return;
      raf=requestAnimationFrame(()=>{
        fig.style.transform=`rotateY(${x*7}deg) rotateX(${-y*6}deg)`;
        bg.style.transform=`translate(${x*-18}px,${y*-14}px)`;
        raf=null;
      });
    });
    stage.addEventListener("pointerleave",()=>{fig.style.transform="";bg.style.transform="";});
  }
  /* slow scroll parallax — figure drifts up against the fixed-feel backdrop */
  gsap.to(fig,{yPercent:-7,ease:"none",scrollTrigger:{trigger:stage,start:"top bottom",end:"bottom top",scrub:1.2}});
  gsap.fromTo(bg,{yPercent:-5},{yPercent:5,ease:"none",scrollTrigger:{trigger:stage,start:"top bottom",end:"bottom top",scrub:1.2}});
})();
