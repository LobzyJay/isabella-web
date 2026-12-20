/* ============================================================
   ISABELLA DE MEDICI — LANDING EXPERIENCE
   Workstreams: 3D/Motion · Frontend Systems · Conversion
   ============================================================ */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const REDUCED=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* touch pacing: on phones and tablets a thumb flick should move a scene on by a beat, so the
   scroll-driven scenes use about two thirds of the desktop runway (same content, lighter to travel) */
const PACE=matchMedia("(hover: none) and (pointer: coarse)").matches?0.65:1;
const WA="2348183255555";
$("#yr").textContent=new Date().getFullYear();

gsap.registerPlugin(ScrollTrigger);

/* ---------- Smooth scroll (Lenis) ---------- */
let lenis=null;
if(window.Lenis && !REDUCED){
  lenis=new Lenis({duration:.9,smoothWheel:true,virtualScroll:function(d){return !(window.IsaSteps&&window.IsaSteps.holds&&window.IsaSteps.holds(d.event));}});   // v116 (20 Dec, Adewale): steps.js keeps the page on its resting point
  window.lenis=lenis;
  lenis.on("scroll",ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
}
function goTo(target){
  const el=typeof target==="string"?$(target):target;
  if(!el)return;
  if(lenis)lenis.scrollTo(el,{duration:1});
  else el.scrollIntoView({behavior:REDUCED?"auto":"smooth"});
}
$$('a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{
  const id=a.getAttribute("href");
  if(id.length>1&&$(id)){e.preventDefault();$("#mmenu").classList.remove("open");$("#burger").classList.remove("open");
    /* v43: the reservation is reached the same way from everywhere (assets/reserve-go.js) */
    if((id==="#register"||id==="#plate")&&window.IsaReserveGo){window.IsaReserveGo(a);return;}
    /* v74: Amenities links land on the first room (assets/amenities.js) */
    if(id==="#amenities"&&window.IsaAmenFirst){const y=window.IsaAmenFirst();if(lenis)lenis.scrollTo(y,{duration:1});else window.scrollTo({top:y,behavior:REDUCED?"auto":"smooth"});return;}
    goTo(id);}
}));

/* ---------- Nav ---------- */
const nav=$("#nav"), burger=$("#burger"), mmenu=$("#mmenu");
function navState(){nav.classList.toggle("solid",window.scrollY>40);}
window.addEventListener("scroll",navState,{passive:true});navState();
burger.addEventListener("click",()=>{burger.classList.toggle("open");mmenu.classList.toggle("open");});

/* ---------- Scroll progress bar ---------- */
const bar=$("#scrollbar-progress i");
ScrollTrigger.create({start:0,end:"max",onUpdate:s=>{bar.style.transform=`scaleX(${s.progress})`;}});

/* ---------- Reveal system (mask + blur entrances) ---------- */
const io=new IntersectionObserver(es=>es.forEach(en=>{
  if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}
}),{threshold:.18,rootMargin:"0px 0px -8% 0px"});
$$(".rv").forEach(el=>io.observe(el));

/* ---------- HERO: letters + intro + scroll exit ---------- */
(function hero(){
  if(REDUCED||!$("#heroTitle"))return;   // the flight-deck hero (hero.js) replaces this when present
  const h1=$("#heroTitle");
  const text=h1.textContent; h1.textContent="";
  text.split("").forEach(ch=>{
    const s=document.createElement("span");s.className="ltr";s.textContent=ch;h1.appendChild(s);
  });
  const tl=gsap.timeline({defaults:{ease:"power4.out"}});
  tl.to(".hero-title .ltr",{opacity:1,y:0,filter:"blur(0px)",duration:1.4,stagger:.07},.7)
    .to(".hero-dm",{opacity:1,duration:1.2},1.6)
    .to(".hero-ctas",{opacity:1,duration:1},1.9);

  if(!REDUCED){
    gsap.timeline({scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:true}})
      .to(".hero-media img,.hero-media video",{scale:1.14,yPercent:10,ease:"none"},0)
      .to(".hero-copy",{y:-90,opacity:0,ease:"none"},0);
  }
})();

/* ---------- HERO: responsive, motion-aware background video ---------- */
(function heroVideo(){
  const video=$("#heroVideo"),section=$("#hero"),media=video?.closest(".hero-media");
  if(!video||!section||!media||REDUCED||navigator.connection?.saveData)return;

  let visible=false;
  const play=()=>{
    if(!visible||document.hidden)return;
    video.play().catch(error=>{
      if(error.name!=="NotAllowedError"&&error.name!=="AbortError"){
        console.error("Hero video playback failed; keeping the poster visible.",error);
      }
    });
  };

  video.addEventListener("playing",()=>media.classList.add("is-live"),{once:true});
  video.addEventListener("error",()=>console.error("Hero video could not be loaded; keeping the poster visible.",video.error),{once:true});
  document.addEventListener("visibilitychange",()=>document.hidden?video.pause():play());

  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)play();
      else video.pause();
    },{threshold:.01});
    observer.observe(section);
  }else{
    visible=true;
    play();
  }
})();

/* ============================================================
   RESIDENCES — scroll-led 3D interior gallery
   ============================================================ */
(function residenceJourney(){
  const section=$("#ownership"),canvas=$("#interiorCanvas");
  if(!section||!canvas||REDUCED||!window.THREE||!window.ScrollTrigger)return;
  if(getComputedStyle(section).display==="none")return;   /* v131: a parked chapter (reserve.css) builds nothing and fetches nothing */
  const cards=Array.from(section.querySelectorAll(".interior-scene"));
  const images=cards.map(card=>card.querySelector(".interior-media img"));
  const count=section.querySelector(".interior-count b");
  const dots=Array.from(section.querySelectorAll(".interior-dots i"));
  if(!cards.length||images.some(image=>!image))return;

  const initialize=()=>{
    let renderer,scene,camera,progress=0,active=false,rigs=[],dust,trigger;
    let pointer={x:0,y:0},activeIndex=-1;
    const spacing=15;

    const selectScene=index=>{
      if(index===activeIndex)return;
      activeIndex=index;
      cards.forEach((card,i)=>card.classList.toggle("is-active",i===index));
      dots.forEach((dot,i)=>dot.classList.toggle("on",i===index));
      if(count)count.textContent=String(index+1).padStart(2,"0");
    };
    const setProgress=value=>{
      progress=value;
      selectScene(Math.min(cards.length-1,Math.floor(value*(cards.length-1)+.55)));
    };

    try{
      renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
      scene=new THREE.Scene();
      scene.background=new THREE.Color(0x080e0a);
      camera=new THREE.PerspectiveCamera(50,1,.1,120);
      const geometry=new THREE.PlaneGeometry(1,1);

      cards.forEach((card,index)=>{
        const image=images[index];
        const texture=new THREE.Texture(image);
        texture.needsUpdate=true;
        if("colorSpace" in texture&&THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;
        const rig={
          index,ready:true,aspect:image.naturalWidth/image.naturalHeight,
          x:index===0?0:(index%2?.48:-.48),
          y:Math.sin(index*1.7)*.28,
          z:-index*spacing-6,
          shift:new THREE.Vector2(),
          baseRotation:index===0?0:(index%2?-.035:.035)
        };
        const material=new THREE.ShaderMaterial({
          transparent:true,depthWrite:false,
          uniforms:{map:{value:texture},uShift:{value:rig.shift},uOpacity:{value:0}},
          vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:`
            uniform sampler2D map;uniform vec2 uShift;uniform float uOpacity;varying vec2 vUv;
            void main(){
              vec2 uv=(vUv-.5)*.96+.5;
              vec4 base=texture2D(map,uv);
              float depth=dot(base.rgb,vec3(.299,.587,.114));
              uv+=uShift*(depth-.5);
              vec4 color=texture2D(map,uv);
              gl_FragColor=vec4(color.rgb,uOpacity);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`
        });
        const panel=new THREE.Mesh(geometry,material);
        panel.position.set(rig.x,rig.y,rig.z);
        panel.rotation.y=rig.baseRotation;
        panel.renderOrder=-index;
        scene.add(panel);
        rig.panel=panel;
        rigs.push(rig);
      });

      const particlePositions=new Float32Array(320*3);
      for(let i=0;i<320;i++){
        particlePositions[i*3]=(Math.random()-.5)*30;
        particlePositions[i*3+1]=(Math.random()-.5)*17;
        particlePositions[i*3+2]=6-Math.random()*(cards.length*spacing+18);
      }
      const particleGeometry=new THREE.BufferGeometry();
      particleGeometry.setAttribute("position",new THREE.BufferAttribute(particlePositions,3));
      dust=new THREE.Points(particleGeometry,new THREE.PointsMaterial({
        color:0xd9ecdc,size:.11,transparent:true,opacity:.3,depthWrite:false
      }));
      scene.add(dust);

      const resize=()=>{
        const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight;
        renderer.setSize(width,height,false);
        camera.aspect=width/height;
        camera.updateProjectionMatrix();
      };
      window.addEventListener("resize",resize);
      resize();

      if(!matchMedia("(pointer:coarse)").matches){
        section.addEventListener("pointermove",event=>{
          const bounds=section.getBoundingClientRect();
          pointer.x=event.clientX/innerWidth-.5;
          pointer.y=event.clientY/innerHeight-.5;
          if(bounds.bottom<0||bounds.top>innerHeight)pointer={x:0,y:0};
        });
      }

      section.classList.add("is-3d");
      section.style.height=`${Math.round((cards.length*100+40)*PACE)}vh`;
      trigger=ScrollTrigger.create({
        trigger:section,start:"top top",end:"bottom bottom",scrub:true,
        onToggle:state=>{active=state.isActive;},
        onUpdate:state=>setProgress(state.progress)
      });
      setProgress(0);

      gsap.ticker.add(time=>{
        if(!active)return;
        const frame=progress*(cards.length-1);
        const i0=Math.floor(frame),i1=Math.min(cards.length-1,i0+1);
        const fraction=frame-i0,eased=fraction*fraction*(3-2*fraction);
        const x=(rigs[i0].x+(rigs[i1].x-rigs[i0].x)*eased)*.5;
        const y=(rigs[i0].y+(rigs[i1].y-rigs[i0].y)*eased)*.5;
        camera.position.set(x,y,4-frame*spacing);
        camera.lookAt(x*.6,y*.6,camera.position.z-12);
        camera.rotateZ(Math.sin(progress*Math.PI*2)*.012);

        const tanHalfFov=Math.tan(camera.fov*Math.PI/360);
        rigs.forEach(rig=>{
          const distance=camera.position.z-rig.panel.position.z;
          const fadeIn=Math.max(0,Math.min(1,(28-distance)/12));
          const fadeOut=Math.max(0,Math.min(1,(distance-1.5)/3.5));
          const smooth=value=>value*value*(3-2*value);
          const entrance=Math.max(0,Math.min(1,1-distance/10));
          const depth=Math.max(.1,distance);
          const visibleHeight=2*depth*tanHalfFov;
          const visibleWidth=visibleHeight*camera.aspect;
          const panelHeight=Math.max(visibleHeight,visibleWidth/rig.aspect)*1.12*(1+entrance*entrance*.1);
          const bob=Math.sin(time*.65+rig.index*1.2)*.08;
          rig.panel.position.set(rig.x,rig.y+bob,rig.z);
          rig.panel.scale.set(panelHeight*rig.aspect,panelHeight,1);
          rig.panel.rotation.y=rig.baseRotation*Math.max(0,Math.min(1,distance/14));
          rig.panel.material.uniforms.uOpacity.value=rig.ready*smooth(fadeIn)*smooth(fadeOut);
          const targetX=pointer.x*.045+Math.sin(time*.3+rig.index)*.004;
          const targetY=-pointer.y*.03+Math.cos(time*.26+rig.index)*.004;
          rig.shift.x+=(targetX-rig.shift.x)*.045;
          rig.shift.y+=(targetY-rig.shift.y)*.045;
        });
        dust.rotation.z=time*.008;
        renderer.render(scene,camera);
      });
    }catch(error){
      trigger?.kill();
      renderer?.dispose();
      section.classList.remove("is-3d");
      section.style.height="";
      console.error("3D residence gallery could not be initialized; showing the image gallery instead.",error);
    }
  };
  const imageLoads=images.map(image=>{
    if(image.complete)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      image.addEventListener("load",resolve,{once:true});
      image.addEventListener("error",()=>reject(new Error(`Residence image failed: ${image.currentSrc||image.src}`)),{once:true});
    });
  });
  Promise.all(imageLoads).then(()=>{
    if(images.some(image=>!image.naturalWidth)){
      console.error("Residence images are unavailable; keeping the static image gallery visible.");
      return;
    }
    initialize();
  }).catch(error=>{
    console.error("Residence images could not be loaded; keeping the static image gallery visible.",error);
  });
})();

/* ============================================================
   THE ASCENT — full-bleed immersion: fly through the eight worlds
   ============================================================ */
(function ascent(){
  const section=$("#ascent"), canvas=$("#ascentCanvas"), fallback=$("#ascentFallback");
  const dots=$$(".a-progress i"), floorEl=$("#floorNow");
  const capNo=$("#amenNo"), capName=$("#amenName"), capLine=$("#amenLine");
  if(!section||getComputedStyle(section).display==="none")return;   /* v131: parked chapter: no WebGL, no 16 photos fetched */

  const WORLDS=[
    {img:"assets/opt/amen-kiddies-1280.webp", depth:"assets/amen-kiddies-depth.jpg",  name:'The <em>Children’s World</em>', line:"Planned children's arcade, playground and crèche."},
    {img:"assets/opt/vertical-world_arrival-lobby-d-1280.webp", depth:"assets/opt/vertical-world_arrival-lobby-d-depth.jpg", name:'The <em>Lobby Aquarium</em>', line:"A planned feature aquarium anchors the grand-lobby arrival."},
    {img:"assets/opt/amen-skypool-1280.webp", depth:"assets/amen-skypool-depth.jpg",  name:'The <em>35th-Floor Sky Pool</em>', line:"Planned sky pool, executive lounge and sky bar."},
    {img:"assets/opt/vertical-world_restaurant-d-1280.webp", depth:"assets/opt/vertical-world_restaurant-d-depth.jpg",   name:'<em>Fine Dining</em>', line:"Three fine-dining restaurants are planned."},
    {img:"assets/opt/vertical-world_spa-d-1280.webp", depth:"assets/opt/vertical-world_spa-d-depth.jpg",      name:'The <em>Wellness Suite</em>', line:"Planned luxury spa, sauna, treatment rooms and fully equipped gym."},
    {img:"assets/opt/amen-boutiques-1280.webp", depth:"assets/amen-boutiques-depth.jpg",name:'<em>Luxury Retail</em>', line:"Up to 28 luxury shops are planned."},
    {img:"assets/opt/amen-casino-1280.webp", depth:"assets/amen-casino-depth.jpg",   name:'The <em>Casino</em>', line:"A luxury casino and 48-seat cinema are planned."},
    {img:"assets/opt/amen-golf-1280.webp", depth:"assets/amen-golf-depth.jpg",     name:'<em>Virtual Golf</em>', line:"Virtual golf is among the planned entertainment facilities."}
  ];
  const N=WORLDS.length;

  let progress=0, active=false, webgl=false, renderer, scene, camera, dust, dust2;
  let rigs=[], capIdx=-1, ptr={x:0,y:0};

  function setCaption(idx){
    dots.forEach((d,i)=>d.classList.toggle("on",i===idx));
    floorEl.textContent=String(idx+1).padStart(2,"0");
    if(idx===capIdx)return;
    capIdx=idx;
    const w=WORLDS[idx];
    const cap=$("#amenCap");
    if(!cap){return;}
    if(REDUCED){capNo.textContent=`0${idx+1} — 0${N}`;capName.innerHTML=w.name;capLine.textContent=w.line;return;}
    gsap.to(cap,{opacity:0,y:-26,filter:"blur(8px)",duration:.32,ease:"power2.in",onComplete:()=>{
      capNo.textContent=`0${idx+1} — 0${N}`;
      capName.innerHTML=w.name;
      capLine.textContent=w.line;
      gsap.to(cap,{opacity:1,y:0,filter:"blur(0px)",duration:.55,ease:"power3.out"});
    }});
  }
  function applyProgress(p){
    progress=p;
    /* caption follows the camera flight position, biased toward the world ahead */
    setCaption(Math.min(N-1,Math.floor(p*(N-1)+.62)));
  }

  /* graceful fallback: static image, first caption */
  function useFallback(){
    fallback.hidden=false; canvas.style.display="none";
    section.style.height="100vh";
    applyProgress(0);
  }

  if(REDUCED||!window.THREE){useFallback();}
  else{
    try{
      renderer=new THREE.WebGLRenderer({canvas,antialias:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
      scene=new THREE.Scene();
      scene.background=new THREE.Color(0x060c09);
      camera=new THREE.PerspectiveCamera(50,1,.1,140);

      const loader=new THREE.TextureLoader();
      const S=15.5;
      const unit=new THREE.PlaneGeometry(1,1);

      WORLDS.forEach((w,i)=>{
        const rig={i, ready:false, imgAspect:1.41, shift:new THREE.Vector2(),
          px:i===0?0:(i%2?.55:-.55), py:Math.sin(i*1.7)*.35, pz:-i*S-6,
          baseRot:i===0?0:(i%2?-.03:.03)};
        const tex=loader.load(w.img,t=>{rig.ready=true;rig.imgAspect=t.image.width/t.image.height;});
        if("colorSpace" in tex&&THREE.SRGBColorSpace)tex.colorSpace=THREE.SRGBColorSpace;
        tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
        const dtex=loader.load(w.depth||w.img.replace(".jpg","-depth.jpg"));
        /* the world itself — full-bleed, depth-displaced "living" photograph */
        const mat=new THREE.ShaderMaterial({
          transparent:true, depthWrite:false,
          uniforms:{map:{value:tex},depthMap:{value:dtex},uShift:{value:rig.shift},uOpacity:{value:0}},
          vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader:`
            uniform sampler2D map,depthMap;uniform vec2 uShift;uniform float uOpacity;varying vec2 vUv;
            void main(){
              vec2 uv=(vUv-.5)*.94+.5;
              float d=texture2D(depthMap,vUv).r;
              uv+=uShift*(d-.5);
              vec4 c=texture2D(map,uv);
              gl_FragColor=vec4(c.rgb,uOpacity);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`
        });
        const panel=new THREE.Mesh(unit,mat);
        panel.position.set(rig.px,rig.py,rig.pz);
        panel.rotation.y=rig.baseRot;
        panel.renderOrder=-i; /* nearer worlds composite over farther ones */
        scene.add(panel);
        rig.panel=panel;
        rigs.push(rig);
      });

      /* two-layer dust — far sage field + near burgundy sparks drifting past */
      const sprite=(()=>{const c=document.createElement("canvas");c.width=c.height=64;
        const g=c.getContext("2d"),grd=g.createRadialGradient(32,32,0,32,32,32);
        grd.addColorStop(0,"rgba(217,236,220,1)");grd.addColorStop(.4,"rgba(217,236,220,.5)");grd.addColorStop(1,"rgba(217,236,220,0)");
        g.fillStyle=grd;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
      const mkDust=(n,size,opacity,xr,yr,zLen)=>{
        const pos=new Float32Array(n*3);
        for(let i=0;i<n;i++){
          pos[i*3]=(Math.random()-.5)*xr;pos[i*3+1]=(Math.random()-.5)*yr;pos[i*3+2]=8-Math.random()*zLen;
        }
        const g=new THREE.BufferGeometry();
        g.setAttribute("position",new THREE.BufferAttribute(pos,3));
        return new THREE.Points(g,new THREE.PointsMaterial({color:0xd9ecdc,size,map:sprite,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false}));
      };
      dust=mkDust(700,.16,.45,42,22,N*S+30);scene.add(dust);
      dust2=mkDust(240,.34,.6,26,14,N*S+24);
      dust2.material.color.set(0xc2495f);scene.add(dust2);

      /* pointer parallax — the world leans with the visitor */
      if(!matchMedia("(pointer:coarse)").matches){
        window.addEventListener("pointermove",e=>{
          ptr.x=e.clientX/innerWidth-.5;ptr.y=e.clientY/innerHeight-.5;
        });
      }

      webgl=true;
    }catch(error){
      console.error("3D amenities scene could not be initialized; showing the static fallback.",error);
      renderer?.dispose();
      renderer=undefined;
      useFallback();
    }
  }

  function size(){
    if(!webgl)return;
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  window.addEventListener("resize",size);size();

  gsap.ticker.add((time)=>{
    if(!webgl||!active)return;
    const S=15.5;
    /* a stately dolly down the gallery — gentle weave, slight roll */
    const f=progress*(N-1);
    const i0=Math.floor(f), i1=Math.min(N-1,i0+1), fr=f-i0;
    const ease=fr*fr*(3-2*fr);
    const cx=(rigs[i0].px+(rigs[i1].px-rigs[i0].px)*ease)*.5;
    const cy=(rigs[i0].py+(rigs[i1].py-rigs[i0].py)*ease)*.5;
    camera.position.set(cx,cy,6-progress*(N-1)*S-2);
    camera.lookAt(cx*.6,cy*.6,camera.position.z-12);
    camera.rotateZ(Math.sin(progress*Math.PI*2)*.012);

    const tanH=Math.tan(camera.fov*Math.PI/360);
    for(const r of rigs){
      const dist=camera.position.z-r.panel.position.z; /* >0 while the world is ahead */
      /* emerge from the dark (30→18), hold full (18→5), dissolve as we pass through (5→2.8) */
      let fi=Math.max(0,Math.min(1,(30-dist)/12));fi=fi*fi*(3-2*fi);
      let fo=Math.max(0,Math.min(1,(dist-2.8)/2.2));fo=fo*fo*(3-2*fo);
      /* the world leans into you as you arrive, then releases as you pass */
      const enter=Math.max(0,Math.min(1,1-dist/10));
      const punch=1+enter*enter*.12;
      /* constant cover-fit: the world fills the viewport at every depth */
      const visH=2*dist*tanH, visW=visH*camera.aspect;
      const ph=Math.max(visH,visW/r.imgAspect)*1.12*punch, pw=ph*r.imgAspect;
      const bob=Math.sin(time*.7+r.i*1.3)*.10;
      r.panel.position.set(r.px,r.py+bob,r.pz);
      r.panel.scale.set(pw,ph,1);
      r.panel.rotation.y=r.baseRot*Math.max(0,Math.min(1,dist/14));
      r.panel.material.uniforms.uOpacity.value=(r.ready?1:0)*fi*fo;
      /* in-photo depth parallax: pointer + a slow autonomous drift */
      const tx=ptr.x*.016+Math.sin(time*.3+r.i)*.004;
      const ty=-ptr.y*.012+Math.cos(time*.26+r.i*1.1)*.004;
      r.shift.x+=(tx-r.shift.x)*.045;r.shift.y+=(ty-r.shift.y)*.045;
    }
    dust.rotation.z=time*.01;
    dust2.material.opacity=.5+.18*Math.sin(time*1.3);
    renderer.render(scene,camera);
  });

  if(webgl&&!REDUCED)section.style.height=`${Math.round(620*PACE)}vh`;
  ScrollTrigger.create({
    trigger:section,start:"top top",end:"bottom bottom",scrub:true,
    onToggle:s=>{active=s.isActive;},
    onUpdate:s=>applyProgress(s.progress)
  });
  applyProgress(0);
})();

/* ============================================================
   THE FILM — pinned product chapters (masked reveals)
   ============================================================ */
(function film(){
  const section=$("#film");if(!section||getComputedStyle(section).display==="none")return;   /* v131: parked */
  const scenes=$$(".f-scene"),caps=$$(".f-cap"),dots=$$(".film-progress i");
  const N=scenes.length;
  if(REDUCED){ /* static stack */
    section.style.height="auto";
    scenes.forEach(s=>{s.style.position="relative";s.style.visibility="visible";s.style.height="80vh";});
    caps.forEach(c=>{c.style.display="none";});
    scenes.forEach((s,i)=>{const c=caps[i];if(c){c.style.display="block";c.style.position="absolute";c.style.opacity="1";s.appendChild(c);}});
    return;
  }
  section.style.height=Math.round((N*110+40)*PACE)+"vh";
  gsap.set(scenes[0],{visibility:"visible"});
  gsap.set(scenes[0].querySelector("img"),{scale:1.18});

  const tl=gsap.timeline({
    scrollTrigger:{
      trigger:section,start:"top top",end:"bottom bottom",scrub:.6,
      onUpdate:s=>{
        const idx=Math.min(N-1,Math.floor(s.progress*N));
        dots.forEach((d,i)=>d.classList.toggle("on",i===idx));
      }
    }
  });

  scenes.forEach((sc,i)=>{
    const img=sc.querySelector("img"),cap=caps[i];
    if(i>0){
      /* next scene wipes up over the previous — clip-path mask reveal */
      tl.fromTo(sc,{clipPath:"inset(100% 0% 0% 0%)",visibility:"visible"},
        {clipPath:"inset(0% 0% 0% 0%)",duration:1,ease:"none"},i);
      tl.fromTo(img,{scale:1.18},{scale:1,duration:1.4,ease:"none"},i);
    }else{
      tl.to(img,{scale:1,duration:1.2,ease:"none"},0.2);
    }
    /* captions live outside the wipe — land after the reveal settles */
    tl.fromTo(cap,{opacity:0,y:40,filter:"blur(8px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.3,ease:"power2.out"},i===0?0.55:i+0.6);
    if(i<N-1)tl.to(cap,{opacity:0,y:-30,filter:"blur(6px)",duration:.25,ease:"power2.in"},i+1+0.5);
  });
})();

/* ============================================================
   RESIDENCE MAP — interactive unit selector
   ============================================================ */
(function residenceMap(){
  const section=$("#plate");
  if(!section||!$(".map-pin"))return;

  const units={
    studio:{
      index:"Residence 01",name:"Deluxe hotel suite",type:"Deluxe hotel suite",area:"48",price:"US$150,000",
      description:"A beautifully considered private hotel residence.",
      note:"Deluxe hotel suite · limited pre-groundbreaking price US$150,000 · US$50,000 down payment secures it."
    },
    "one-bedroom":{
      index:"Residence 02",name:"One bedroom",type:"One-bedroom apartment",area:"100",price:"US$290,000",
      description:"A generous private residence, composed for effortless city living.",
      note:"Residential apartment · proposed floor plan shown for illustration."
    },
    "two-bedroom":{
      index:"Residence 03",name:"Two bedrooms",type:"Two-bedroom apartment",area:"140",price:"US$590,000",
      description:"Room to gather, unwind and make the city your own.",
      note:"Residential apartment · proposed floor plan shown for illustration."
    },
    "three-bedroom":{
      index:"Residence 04",name:"Three bedrooms",type:"Three-bedroom private residence",area:"220",price:"US$1,000,000",
      description:"A spacious residence shaped around considered entertaining.",
      note:"Residential apartment · proposed floor plan shown for illustration."
    },
    "four-bedroom":{
      index:"Residence 05",name:"The penthouse",type:"Four-bedroom penthouse",area:"600",price:"US$4,000,000",
      description:"A private, expansive home above the city.",
      note:"Four-bedroom penthouse · proposed floor plan shown for illustration."
    }
  };
  const pins=$$(".map-pin");
  const detail={
    index:$("#mapUnitIndex"),name:$("#mapUnitName"),description:$("#mapUnitDescription"),
    type:$("#mapUnitType"),area:$("#mapUnitArea"),price:$("#mapUnitPrice"),note:$("#mapUnitNote")
  };
  let selected="studio";
  let displayed="studio";

  function showUnit(id){
    const unit=units[id];
    if(!unit)return;
    displayed=id;
    detail.index.textContent=unit.index;
    detail.name.textContent=unit.name;
    detail.description.textContent=unit.description;
    detail.type.textContent=unit.type;
    detail.area.textContent=unit.area;
    detail.price.textContent=unit.price;
    detail.note.textContent=unit.note;
    pins.forEach(pin=>{
      pin.classList.toggle("is-preview",pin.dataset.unit===id);
      pin.classList.toggle("is-active",pin.dataset.unit===selected);
      pin.setAttribute("aria-pressed",String(pin.dataset.unit===selected));
    });
  }

  pins.forEach(pin=>{
    const id=pin.dataset.unit;
    if(!units[id])return;
    pin.addEventListener("pointerenter",()=>showUnit(id));
    pin.addEventListener("focus",()=>showUnit(id));
    pin.addEventListener("click",()=>{
      selected=id;
      showUnit(selected);
    });
  });
  showUnit(selected);

  const reserve=$("#mapReserve"),interest=$("#regForm")?.elements.interest;
  if(reserve&&interest){
    reserve.addEventListener("click",()=>{
      if(Array.from(interest.options).some(option=>option.value===displayed)){
        interest.value=displayed;
        interest.dispatchEvent(new Event("change",{bubbles:true}));
      }
    });
  }
})();

/* ============================================================
   REGISTER — conversion flow
   ============================================================ */
(function register(){
  const form=$("#regForm"),success=$("#regSuccess");if(!form)return;
  const errs={};
  $$(".rf-err").forEach(e=>errs[e.dataset.err]=e);
  const requestedUnit=new URLSearchParams(location.search).get("unit");
  if(requestedUnit&&Array.from(form.elements.interest.options).some(option=>option.value===requestedUnit)){
    form.elements.interest.value=requestedUnit;
  }

  /* v68 (12 Dec, Adewale): tablet form. Breakpoint is now 860px, matching reserve.css. v54: mobile form. The optional note folds behind "Add a note" on phones (reserve.css hides
     the field until .is-open; the textarea stays in the form and is sent when filled). Phones get a shorter placeholder. */
  (function noteToggle(){
    const row=form.querySelector(".rf-note-row"),tog=row&&row.querySelector(".rf-note-toggle"),ta=form.elements.note;
    if(!tog||!ta)return;
    const phone=matchMedia("(max-width:860px)"),longPh=ta.placeholder;
    const setOpen=on=>{row.classList.toggle("is-open",on);tog.setAttribute("aria-expanded",on?"true":"false");};
    tog.addEventListener("click",()=>{const on=!row.classList.contains("is-open");setOpen(on);if(on)ta.focus();});
    const sync=()=>{ta.placeholder=phone.matches&&ta.dataset.phShort?ta.dataset.phShort:longPh;if(ta.value.trim())setOpen(true);};
    (phone.addEventListener?phone.addEventListener("change",sync):phone.addListener(sync));sync();
    form.addEventListener("reset",()=>setOpen(false));
  })();

  function setErr(key,msg){
    const f=form.querySelector(`[name="${key}"]`);
    errs[key].textContent=msg||"";
    f.setAttribute("aria-invalid",msg?"true":"false");
    f.closest(".rf-field").classList.toggle("invalid",!!msg);
    return !msg;
  }
  function validate(){
    const v=k=>form.elements[k].value.trim();
    let ok=true;
    ok=setErr("name",v("name").length>=2?"":"Please tell us your name.")&&ok;
    ok=setErr("email",/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))?"":"Enter a valid email address.")&&ok;
    ok=setErr("phone",/^\+\d{7,15}$/.test(v("phone").replace(/[\s()-]/g,""))?"":"Include a country code, for example +234 800 000 0000.")&&ok;
    ok=setErr("interest",v("interest")?"":"Choose a residence type, or select units on the tower.")&&ok;
    ok=setErr("quantity",Number.isSafeInteger(Number(v("quantity")))&&Number(v("quantity"))>=1?"":"Enter a whole number of units, starting at 1.")&&ok;
    return ok;
  }
  ["input","change"].forEach(ev=>form.addEventListener(ev,e=>{
    const k=e.target.name;if(k&&errs[k]&&errs[k].textContent)validate();
  }));

  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(!validate()){
      const bad=form.querySelector(".rf-field.invalid input,.rf-field.invalid select");
      if(bad)bad.focus();
      return;
    }
    const d={};
    ["name","email","phone","note"].forEach(k=>d[k]=form.elements[k].value.trim());
    d.quantity=Number(form.elements.quantity.value);
    const io=form.elements.interest.selectedOptions[0];d.interest=(io.dataset.full||io.text).trim(); /* v54: full label even if an option is shortened */
    d.units=(form.elements.units&&form.elements.units.value)||"";
    const contactLink=$("#rsWhatsapp"),contactLabel=contactLink.querySelector("span");
    const message=`Hello Isabella Sales Desk, I would like to reserve.\nName: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\nUnit of interest: ${d.interest}${d.units?`\nSelected units: ${d.units}`:""}\nNumber of units: ${d.quantity}${d.note?`\nMessage: ${d.note}`:""}`;
    contactLink.href=`https://wa.me/${WA}?text=`+encodeURIComponent(message);
    contactLink.target="_blank";
    const btn=form.querySelector(".rf-submit"),btnLabel=btn&&btn.querySelector("span"),was=btnLabel&&btnLabel.textContent;
    if(btn){btn.disabled=true;if(btnLabel)btnLabel.textContent="Sending…";}
    function done(sent){
      if(btn){btn.disabled=false;if(btnLabel)btnLabel.textContent=was;}
      /* 16 Dec: once sent, the sealed screen is the confirmation; the old in-form card is no longer shown and the form is cleared behind it */
      if(sent){form.reset();Object.keys(errs).forEach(key=>setErr(key,""));try{sessionStorage.removeItem("isa-sel");}catch(_){}openSealed(d.name,contactLink.href);return;}
      success.querySelector("h3").textContent="We couldn’t send it from here.";
      contactLabel.textContent=sent?"Also message us on WhatsApp":"Continue on WhatsApp";
      $("#rsSummary").textContent=sent
        ?`Thank you, ${d.name.split(" ")[0]}. The private sales desk has your request${d.units?" for "+d.quantity+(d.quantity===1?" unit":" units"):""} and will call you to confirm availability and terms.`
        :"Send it to the private sales desk on WhatsApp instead. Your details are already in the message, so just tap Send.";
      form.style.display="none";
      success.hidden=false;
      success.querySelector("h3").focus();
      if(!REDUCED)gsap.fromTo(success,{opacity:0,y:30,filter:"blur(8px)"},{opacity:1,y:0,filter:"blur(0px)",duration:1,ease:"power3.out"});
    }
    // the isabella-web Worker (src/enquiry.js) emails the request to info@isabellabysujimoto.com
    const params=new URLSearchParams(new FormData(form));
    params.set("interest",d.interest);
    params.set("page",location.pathname);
    fetch("/api/enquiry",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:params.toString()})
      .then(r=>r.ok?r.json().then(j=>done(!!j.ok)):done(false)).catch(()=>done(false));
  });

  /* 16 Dec: the closing moment. Once the sales desk has the request, the sealed invitation is handed over:
     the hands rise in, the light runs over the seal, then the words. Close (or Esc) returns to the page. */
  const sealed=$("#sealed");let sealedFrom=null;
  function openSealed(name,waHref){
    if(!sealed)return;
    const first=(name||"").trim().split(/\s+/)[0];
    sealed.querySelector("[data-sl-msg]").textContent=(first?`Thank you, ${first}. `:"Thank you. ")+"You are now on the private list for the first fifty Pioneer suites.";
    sealed.querySelector("[data-sl-wa]").href=waHref;
    sealedFrom=document.activeElement;
    sealed.hidden=false;document.documentElement.classList.add("sl-open");
    if(window.lenis)window.lenis.stop();
    const h=sealed.querySelector(".sl-h");h.focus({preventScroll:true});
    if(REDUCED||!window.gsap){return;}
    const hands=sealed.querySelector(".sl-hands"),glint=sealed.querySelector(".sl-glint"),ins=sealed.querySelectorAll("[data-sl-in]");
    const r=hands.getBoundingClientRect(),a=sealed.querySelector(".sl-art").getBoundingClientRect();
    glint.style.left=(r.left-a.left+r.width*.505)+"px";glint.style.top=(r.top-a.top+r.height*.5)+"px";
    const phone=matchMedia("(max-width:860px),(max-aspect-ratio:4/5)").matches;
    gsap.timeline()
      .fromTo(sealed,{opacity:0},{opacity:1,duration:.5,ease:"power2.out"})
      .fromTo(hands,{opacity:0,y:phone?60:120,rotate:-4,scale:1.06},{opacity:1,y:0,rotate:0,scale:1,duration:1.4,ease:"expo.out",clearProps:"rotate,scale,opacity"},.1)
      .fromTo(glint,{opacity:0,scale:.4},{opacity:1,scale:1.15,duration:.5,ease:"power2.out"},.95)
      .to(glint,{opacity:0,scale:1.6,duration:.9,ease:"power2.in"},1.45)
      .fromTo(ins,{opacity:0,y:18},{opacity:1,y:0,duration:.8,stagger:.09,ease:"power3.out",clearProps:"transform"},.55);
  }
  function closeSealed(){
    if(!sealed||sealed.hidden)return;
    const end=()=>{sealed.hidden=true;document.documentElement.classList.remove("sl-open");if(window.lenis)window.lenis.start();if(sealedFrom&&sealedFrom.focus)sealedFrom.focus({preventScroll:true});};
    if(REDUCED||!window.gsap)return end();
    gsap.to(sealed,{opacity:0,duration:.45,ease:"power2.in",onComplete:end});
  }
  if(sealed){
    sealed.querySelectorAll("[data-sl-close]").forEach(b=>b.addEventListener("click",closeSealed));
    document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSealed();});
  }

  $("#rsAgain").addEventListener("click",()=>{
    success.hidden=true;form.style.display="";
    Object.keys(errs).forEach(key=>setErr(key,""));
    if(!REDUCED)gsap.fromTo(form,{opacity:0,y:24},{opacity:1,y:0,duration:.7,ease:"power3.out"});
  });
})();

/* ============================================================
   CRAFT LAYER — cursor, magnetic CTAs, hero pointer parallax
   ============================================================ */
(function craft(){
  if(matchMedia("(pointer:coarse)").matches||REDUCED)return;

  /* magnetic buttons */
  $$(".btn,.nav-cta").forEach(el=>{
    el.addEventListener("pointermove",e=>{
      const r=el.getBoundingClientRect();
      const dx=(e.clientX-(r.left+r.width/2))/r.width;
      const dy=(e.clientY-(r.top+r.height/2))/r.height;
      gsap.to(el,{x:dx*10,y:dy*7,duration:.5,ease:"power3.out"});
    });
    el.addEventListener("pointerleave",()=>gsap.to(el,{x:0,y:0,duration:.9,ease:"elastic.out(1,.45)"}));
  });

  /* hero pointer parallax */
  const heroMedia=$(".hero-media");
  if(heroMedia){
    window.addEventListener("pointermove",e=>{
      const dx=e.clientX/innerWidth-.5, dy=e.clientY/innerHeight-.5;
      gsap.to(heroMedia.querySelectorAll("img,video"),{x:dx*16,y:dy*10,duration:1.4,ease:"power3.out"});
    });
  }
})();

/* ================= WORD-SPLIT TITLES ================= */
(()=>{
  if(REDUCED)return;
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

/* ================= HOUSE MOTES — DRIFTING PARTICLES ================= */
(()=>{
  const cv=$("#house .motes");if(!cv||REDUCED)return;
  const ctx=cv.getContext("2d");
  const sec=$("#house");
  let W,H,parts=[],raf=null,t=0;
  const N=innerWidth<760?26:48;
  const tint=i=>i%3===0?"166,48,70":(i%3===1?"169,214,191":"240,211,194");
  const resize=()=>{
    W=cv.width=sec.offsetWidth;H=cv.height=sec.offsetHeight;
    parts=Array.from({length:N},(_,i)=>({
      x:Math.random()*W,y:Math.random()*H,
      r:.8+Math.random()*2.4,
      vx:(Math.random()-.5)*.14,vy:-.06-Math.random()*.22,
      c:tint(i),a:.12+Math.random()*.3,ph:Math.random()*6.28
    }));
  };
  resize();window.addEventListener("resize",resize);
  if(!ctx){
    console.error("House particle animation could not acquire a 2D canvas context.");
    return;
  }
  const step=()=>{
    t+=.016;ctx.clearRect(0,0,W,H);
    for(const p of parts){
      p.x+=p.vx+Math.sin(t+p.ph)*.12;p.y+=p.vy;
      if(p.y<-8)p.y=H+8;if(p.x<-8)p.x=W+8;if(p.x>W+8)p.x=-8;
      const tw=.6+.4*Math.sin(t*1.4+p.ph);
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);
      ctx.fillStyle=`rgba(${p.c},${(p.a*tw).toFixed(3)})`;ctx.fill();
    }
    raf=requestAnimationFrame(step);
  };
  ScrollTrigger.create({trigger:sec,start:"top bottom",end:"bottom top",
    onToggle:s=>{if(s.isActive){if(!raf)step();}else if(raf){cancelAnimationFrame(raf);raf=null;}}});
})();

/* ================= CEO BACKGROUND PARALLAX ================= */
(()=>{
  const bg=$(".ceo-bg img");if(!bg)return;
  gsap.fromTo(bg,{yPercent:-8},{yPercent:8,ease:"none",
    scrollTrigger:{trigger:"#ceo",start:"top bottom",end:"bottom top",scrub:true}});
})();

window.addEventListener("load",()=>ScrollTrigger.refresh());
})();
