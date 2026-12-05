(function(){
'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const isDesk = ()=>innerWidth>=900;
const fmt = n=>String(n).padStart(2,'0');

// facebook link (set by build)
const BS = "https://www.facebook.com/profile.php?id=61577857227749";
$('#bsLink').href = BS;

// build tiles
const front = $('#front');
for(let r=0;r<3;r++)for(let c=0;c<4;c++){const t=document.createElement('i');t.className='tile';t.dataset.c=c;front.appendChild(t);}
const tiles = $$('.tile',front);

// crumbs
const crumbsEl = $('#crumbs');
const crumbs=[];
for(let i=0;i<26;i++){
  const d=document.createElement('i');d.className='crumb'+(i%6===0?' gd':'');
  const layer=i<5?'fg':(i<11?'bk':'');
  if(layer)d.classList.add(layer);
  const s=layer==='fg'?26+Math.random()*26:layer==='bk'?10+Math.random()*10:4+Math.random()*(i%6===0?5:9);
  d.style.cssText=`width:${s}px;height:${s*(.7+Math.random()*.6)}px;left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:${.35+Math.random()*.55};transform:rotate(${Math.random()*360}deg)`;
  d.dataset.sp=(layer==='fg'?2.6+Math.random():layer==='bk'?.25+Math.random()*.2:.6+Math.random()*1.3).toFixed(2);
  crumbsEl.appendChild(d);crumbs.push(d);
}

// sound (tiny synthesized snap)
let actx;
function snapSound(){
  try{
    actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const n=actx.sampleRate*0.12, buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
    const src=actx.createBufferSource();src.buffer=buf;
    const f=actx.createBiquadFilter();f.type='highpass';f.frequency.value=1400;
    const g=actx.createGain();g.gain.value=.5;
    src.connect(f).connect(g).connect(actx.destination);src.start();
  }catch(e){}
}

function startPage(){
  document.body.classList.remove('is-loading');
  gsap.registerPlugin(ScrollTrigger);
  let lenis;
  if(!reduced && window.Lenis){
    lenis=new Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
  }
  if(reduced){ document.body.classList.add('reduced'); return; }

  const hudNum=$('#hudNum'), hudBar=$('#hudBar');
  const setHud=(n,p)=>{hudNum.textContent=fmt(n);};
  // overall page progress bar
  ScrollTrigger.create({start:0,end:'max',onUpdate:s=>{hudBar.style.width=(s.progress*100)+'%';}});

  // ---- master story timeline
  const bar=$('#bar'), bw=$('#barwrap'), sw=$('#stackwrap'), stack=$('#stack'), foil=$('#foil');
  const desk = isDesk();
  gsap.set(bar,{rotationX:14,rotationY:-34});
  const layerLis=$$('.layers li');
  const lit=n=>layerLis.forEach(li=>li.classList.toggle('on', +li.dataset.l>=n));
  const show=(id,on)=>({targets:id});
  const sceneIn=(tl,id,at)=>{tl.to(id,{autoAlpha:1,y:0,filter:'blur(0px)',duration:.35},at);};
  const sceneOut=(tl,id,at)=>{tl.to(id,{autoAlpha:0,y:-30,filter:'blur(10px)',duration:.3},at);};
  gsap.set(['#sc2','#sc3','#sc4'],{autoAlpha:0,y:40,filter:'blur(10px)'});
  gsap.set(sw,{scale:.9});

  const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
    trigger:'#story',start:'top top',end:()=>'+='+(innerHeight*(desk?5.2:4.6)),pin:true,scrub:.8,anticipatePin:1,invalidateOnRefresh:true,
    onUpdate:s=>{const p=s.progress;setHud(p<.25?1:p<.5?2:p<.8?3:4);}
  }});
  // scene 1 -> 2 (zoom in)
  sceneOut(tl,'#sc1',.0);
  tl.to(bar,{rotationY:-8,rotationX:4,duration:1},0)
    .to(bw,{scale:desk?1.85:1.45,duration:1},0)
    .to('.bg-word',{xPercent:-12,duration:4},0)
    .to('.glow',{scale:1.3,duration:2},0);
  sceneIn(tl,'#sc2',.55);
  // scene 2 -> 3 (break apart)
  sceneOut(tl,'#sc2',1.2);
  tl.to(bw,{scale:1,autoAlpha:0,duration:.6},1.2)
    .to(sw,{autoAlpha:1,scale:1,duration:.5},1.5)
    .to(stack.querySelectorAll('.slab'),{'--gap':desk?'2.9em':'2.2em',duration:1.3},1.6);
  sceneIn(tl,'#sc3',1.75);
  tl.call(()=>lit(99),null,1.7)
    .call(()=>lit(0),null,1.9)   // all on first
    ;
  // highlight layers one by one
  [[4,2.3],[3,2.5],[2,2.7],[1,2.9],[0,3.05]].forEach(([n,at])=>tl.call(()=>{layerLis.forEach(li=>li.classList.toggle('on',+li.dataset.l===n));},null,at));
  tl.to(stack,{rotationZ:-52,duration:1.6},1.7);
  // scene 3 -> 4 (reassemble + foil)
  sceneOut(tl,'#sc3',3.2);
  tl.to(stack.querySelectorAll('.slab'),{'--gap':'.2em',duration:.6},3.15)
    .to(sw,{autoAlpha:0,duration:.35},3.5)
    .set(bar,{rotationY:0,rotationX:0},3.4)
    .to(bw,{autoAlpha:1,scale:desk?1.15:1.0,duration:.5},3.5)
    .to(bar,{rotationY:0,rotationX:0,duration:.01},3.5)
    .to(foil,{autoAlpha:1,duration:.4},3.6);
  sceneIn(tl,'#sc4',3.7);
  tl.to({}, {duration:.7},3.8);  // hold

  // crumbs parallax
  crumbs.forEach(c=>{
    gsap.to(c,{y:()=>-innerHeight*0.9*(+c.dataset.sp),ease:'none',scrollTrigger:{trigger:'#story',start:'top top',end:'+='+(innerHeight*4.6),scrub:true}});
    gsap.to(c,{x:'+='+(Math.random()*30-15),rotation:'+='+(Math.random()*90-45),duration:3+Math.random()*3,yoyo:true,repeat:-1,ease:'sine.inOut'});
  });

  // mouse tilt (desktop)
  if(matchMedia('(hover:hover)').matches){
    const tx=gsap.quickTo('#tilt','rotationY',{duration:.8,ease:'power3'}), ty=gsap.quickTo('#tilt','rotationX',{duration:.8,ease:'power3'});
    addEventListener('mousemove',e=>{tx((e.clientX/innerWidth-.5)*-16);ty((e.clientY/innerHeight-.5)*10);});
  }
  // idle float
  gsap.to('.object',{y:-8,duration:2.6,yoyo:true,repeat:-1,ease:'sine.inOut'});

  // ---- snap interaction
  let opened=false;
  $('#openBtn').addEventListener('click',()=>{
    if(opened)return; opened=true;
    const unit=parseFloat(getComputedStyle(bw).fontSize);
    const btn=$('#openBtn');btn.disabled=true;btn.style.opacity=.5;
    const t=gsap.timeline();
    t.to(foil,{yPercent:-120,rotation:-8,autoAlpha:0,duration:.8,ease:'power3.in'})
     .add(()=>snapSound(),'-=.05')
     .to($$('.tile',front).filter(x=>+x.dataset.c>=2),{x:unit*.9,rotation:()=>gsap.utils.random(2,6),y:()=>gsap.utils.random(-4,6),duration:.35,ease:'back.out(3)'},'<.1')
     .to($$('.tile',front).filter(x=>+x.dataset.c<2),{x:-unit*.9,rotation:()=>gsap.utils.random(-6,-2),duration:.35,ease:'back.out(3)'},'<')
     .to(['.left','.right','.top','.bottom'],{opacity:0,duration:.2},'<')
     .add(()=>burst(),'<');
    gsap.to('#sc4',{autoAlpha:0,y:-12,duration:.3,delay:.5,onComplete:()=>{
      $('#s4h').innerHTML='دي الطرقة.<br>صوت الشوكولاتة الحقيقية.';
      $('#s4p').textContent='كمّل سكرول وشوف النكهات.';
      btn.style.display='none';
      gsap.to('#sc4',{autoAlpha:1,y:0,duration:.4});
    }});
  });
  function burst(){
    const r=bw.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, st=$('.stage').getBoundingClientRect();
    for(let i=0;i<28;i++){
      const d=document.createElement('i');d.className='crumb'+(i%5===0?' gd':'');
      const s=4+Math.random()*9;d.style.cssText=`width:${s}px;height:${s}px;left:${cx-st.left}px;top:${cy-st.top}px`;
      crumbsEl.appendChild(d);
      gsap.to(d,{x:gsap.utils.random(-220,220),y:gsap.utils.random(-160,60),rotation:gsap.utils.random(-300,300),duration:.6,ease:'power2.out'});
      gsap.to(d,{y:'+=260',autoAlpha:0,duration:.9,delay:.5,ease:'power2.in',onComplete:()=>d.remove()});
    }
  }

  // ---- manifesto: word by word
  const mf=$('#mfText');
  mf.innerHTML=mf.textContent.trim().split(/\s+/).map(w=>'<span class="w">'+w+'</span>').join(' ');
  const words=$$('.w',mf);
  const mtl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#manifesto',start:'top top',end:'+='+(innerHeight*2.2),pin:'.mf-pin',scrub:.6,anticipatePin:1,invalidateOnRefresh:true,onToggle:s=>{if(s.isActive)setHud(5);}}});
  mtl.to(words,{color:'#f4e8d3',stagger:.12,duration:.3},0)
     .to(words.slice(-5),{color:'#f1d38a',stagger:.1,duration:.2},'>-0.3')
     .to('#stats div',{opacity:1,y:0,stagger:.25,duration:.5},'>')
     .to('.ring',{rotation:160,duration:3},0);
  $$('#stats b').forEach(b=>{
    const to=+b.dataset.to,o={v:0};
    mtl.to(o,{v:to,duration:.9,onUpdate:()=>{b.textContent=Math.round(o.v);}},'<.3');
  });
  mtl.to({},{duration:.6});

  // ---- cursor (desktop)
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    const cur=$('#cursor');
    const cx=gsap.quickTo(cur,'x',{duration:.35,ease:'power3'}), cy=gsap.quickTo(cur,'y',{duration:.35,ease:'power3'});
    addEventListener('mousemove',e=>{cx(e.clientX);cy(e.clientY);});
    $$('a,button,.card,input').forEach(el=>{el.addEventListener('mouseenter',()=>cur.classList.add('hot'));el.addEventListener('mouseleave',()=>cur.classList.remove('hot'));});
    // light follows mouse
    const gx=gsap.quickTo('.glow','x',{duration:1.2,ease:'power3'}), gy=gsap.quickTo('.glow','y',{duration:1.2,ease:'power3'});
    addEventListener('mousemove',e=>{gx((e.clientX/innerWidth-.5)*120);gy((e.clientY/innerHeight-.5)*80);});
    // card tilt
    $$('.card').forEach(card=>{
      card.addEventListener('mousemove',e=>{const r=card.getBoundingClientRect();const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;gsap.to(card,{rotationY:px*10,rotationX:-py*8,transformPerspective:700,duration:.4});});
      card.addEventListener('mouseleave',()=>gsap.to(card,{rotationY:0,rotationX:0,duration:.6}));
    });
  }

  // ---- flavors horizontal pin
  const track=$('#flTrack');
  const dist=()=>Math.max(0,track.scrollWidth-innerWidth);
  gsap.fromTo(track,{x:()=>-dist()},{x:0,ease:'none',scrollTrigger:{
    trigger:'#flavors',start:'top top',end:()=>'+='+(dist()+innerHeight*.6),pin:'.fl-pin',scrub:.7,invalidateOnRefresh:true,anticipatePin:1,
    onToggle:s=>{if(s.isActive)setHud(5);}
  }});
  gsap.utils.toArray('.card').forEach(c=>{
    gsap.from(c,{y:40,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'#flavors',start:'top 70%'}});
  });

  // ---- process reveal
  gsap.utils.toArray('.step').forEach((s,i)=>{
    gsap.from(s,{y:60,opacity:0,duration:.9,ease:'power3.out',delay:isDesk()?i*.12:0,scrollTrigger:{trigger:s,start:'top 88%'}});
  });
  gsap.from('#process h2,#process .eyebrow',{y:30,opacity:0,duration:.8,scrollTrigger:{trigger:'#process',start:'top 80%'},stagger:.1});
  ScrollTrigger.create({trigger:'#process',start:'top 60%',onEnter:()=>setHud(6),onLeaveBack:()=>setHud(5)});
  gsap.from('.join-in > *',{y:30,opacity:0,duration:.8,stagger:.12,scrollTrigger:{trigger:'#join',start:'top 75%'}});

  // join form (demo: stays in the browser)
  const form=$('#joinForm');
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const em=$('#em');
    if(!/^\S+@\S+\.\S+$/.test(em.value.trim())){em.focus();em.style.borderColor='#e8b4a0';return;}
    form.hidden=true;$('#thanks').hidden=false;gsap.from('#thanks',{y:12,opacity:0,duration:.5});
  });

  addEventListener('load',()=>ScrollTrigger.refresh());
}

// ---- loader
function runLoader(){
  const num=$('#ldNum'), fill=$('.ld-bar i');
  const o={v:0};
  const cr=$('.c-r'), cl=$('.c-l');
  if(reduced){startPage();return;}
  const ready = (document.fonts&&document.fonts.ready)?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
  gsap.to(o,{v:90,duration:1.3,ease:'power1.out',onUpdate:()=>{num.textContent=Math.round(o.v);fill.style.width=o.v+'%';}});
  ready.then(()=>{
    gsap.to(o,{v:100,duration:.4,ease:'none',onUpdate:()=>{num.textContent=Math.round(o.v);fill.style.width=o.v+'%';},onComplete:()=>{
      cr.classList.add('show');cl.classList.add('show');
      gsap.set([cr,cl],{xPercent:0});
      const t=gsap.timeline({onComplete:()=>{cr.classList.add('done');cl.classList.add('done');cr.style.display=cl.style.display='none';}});
      t.to('#loader',{autoAlpha:0,duration:.01})
       .add(()=>startPage(),0.02)
       .to(cr,{xPercent:101,duration:1.25,ease:'power4.inOut'},0.1)
       .to(cl,{xPercent:-101,duration:1.25,ease:'power4.inOut'},0.1)
       .from('#sc1 > *',{y:36,autoAlpha:0,stagger:.12,duration:.9,ease:'power3.out'},.75)
       .from('#barwrap',{autoAlpha:0,scale:.7,duration:1.2,ease:'power3.out'},.55);
    }});
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',runLoader);else runLoader();
})();
