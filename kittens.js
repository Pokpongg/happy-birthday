// Raster kitten sprites generated from the original paintings, not CSS movement of hit areas.
// All frame preparation is local, incremental and stops while the page is hidden.
(() => {
  'use strict';
  const picture=document.getElementById('painting'), art=document.querySelector('.art'), scene=document.getElementById('scene');
  const buttons=[...document.querySelectorAll('.cat')], extra=document.getElementById('birthday-extra');
  if (!picture || !art || !scene || buttons.length!==2) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const layouts={
    portrait:{size:[941,1672],cats:[
      {box:[72,928,373,424],eyes:[[298,1130,22,20],[371,1103,17,18]],head:[275,1107,160,132],ear:[342,1026,33,49],paw:[232,1300,46,40]},
      {box:[523,930,352,421],eyes:[[595,1108,18,19],[667,1133,24,20]],head:[688,1116,158,131],ear:[796,1105,38,49],paw:[755,1301,46,40]}
    ]},
    landscape:{size:[1536,1024],cats:[
      {box:[328,428,356,369],eyes:[[555,614,21,18],[621,588,16,17]],head:[525,598,151,123],ear:[600,509,30,42],paw:[506,754,43,33]},
      {box:[851,429,320,369],eyes:[[922,592,16,17],[986,614,21,18]],head:[1009,611,142,119],ear:[1107,590,34,40],paw:[1033,753,45,35]}
    ]}
  };
  // One still frame is represented by the original painting itself.
  const poses={
    breath:[.25,.65,1,.65,.25,0],
    blink:[.16,.34,.56,.78,1,1,.78,.56,.34,.16,0],
    hello:[.35,.75,1,.6,1,.55,.25,0],
    cheer:[.35,.8,1,.7,.3,0]
  };
  const unique={breath:[.25,.65,1],blink:[.16,.34,.56,.78,1],hello:[.35,.75,1,.6,.55,.25],cheer:[.35,.8,1,.7,.3]};
  let cats=[], generation=0, job=null, ticker=0, layoutKey='', finalTimer=0;
  let active=false, queue=[];
  const now=()=>performance.now();
  const idle=(f)=>window.requestIdleCallback?window.requestIdleCallback(f,{timeout:700}):setTimeout(f,100);
  const cancelIdle=(id)=>window.cancelIdleCallback?window.cancelIdleCallback(id):clearTimeout(id);
  function stopClock(){clearTimeout(ticker);ticker=0;}
  function teardown(){
    generation++;stopClock();clearTimeout(finalTimer);
    if(job!==null)cancelIdle(job);job=null;queue=[];
    for(const c of cats)c.canvas.remove();
    cats=[];active=false;
  }
  function chooseLayout(){return picture.naturalHeight>picture.naturalWidth?'portrait':'landscape';}
  function makeCat(layout,def,i){
    const [W,H]=layout.size,[x,y,w,h]=def.box;
    const scale=Math.min(1,285/w);
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'absolute',left:(x/W*100)+'%',top:(y/H*100)+'%',width:(w/W*100)+'%',height:(h/H*100)+'%',pointerEvents:'none',zIndex:'-1',visibility:'hidden'});
    // Place above the flat painting and beneath the candle, warmth and buttons.
    art.insertBefore(canvas,art.querySelector('.warmth'));
    const ctx=canvas.getContext('2d',{alpha:true});
    const sx=picture.naturalWidth/W,sy=picture.naturalHeight/H;
    ctx.drawImage(picture,x*sx,y*sy,w*sx,h*sy,0,0,canvas.width,canvas.height);
    const original=ctx.getImageData(0,0,canvas.width,canvas.height);
    const map=([px,py,rx,ry])=>[(px-x)*canvas.width/w,(py-y)*canvas.height/h,rx*canvas.width/w,ry*canvas.height/h];
    return {canvas,ctx,original,i,frames:new Map(),eyes:def.eyes.map(map),head:map(def.head),ear:map(def.ear),paw:map(def.paw),next:now()+1600+i*1100,blinkAt:now()+2900+i*1800,sequence:null,step:0,due:0,last:null};
  }
  function setup(){
    if(reduce.matches||document.hidden||!picture.complete||!picture.naturalWidth)return;
    const key=chooseLayout();
    if(cats.length&&key===layoutKey){startClock();prepare();return;}
    teardown();layoutKey=key;const layout=layouts[key];
    try{layout.cats.forEach((def,i)=>cats.push(makeCat(layout,def,i)));}catch{teardown();return;}
    active=true;
    // Interleave both cats and prioritize the first interaction frames.
    for(const kind of ['breath','blink','hello','cheer'])
      for(const amount of unique[kind])
        for(const c of cats)queue.push({c,kind,amount});
    prepare();startClock();
  }
  function prepare(){
    if(job!==null||!queue.length||document.hidden||reduce.matches||!active)return;
    const token=generation;
    job=idle(()=>{
      job=null;
      if(token!==generation||document.hidden||reduce.matches)return;
      const next=queue.shift();
      if(next){try{buildFrame(next.c,next.kind,next.amount);}catch{/* Keep the original painting on failure. */}}
      prepare();
    });
  }
  function weight(x,y,a){
    const dx=(x-a[0])/a[2],dy=(y-a[1])/a[3],q=dx*dx+dy*dy;
    return q<1?(1-q)*(1-q):0;
  }
  function buildFrame(c,kind,amount){
    const {width:w,height:h}=c.canvas, source=c.original.data;
    const out=new ImageData(w,h), dst=out.data;
    // Local inverse deformation: a raster pose with the outside edge unchanged.
    // The two eyes compress independently; the ears, chest and visible paw use
    // feathered displacement, retaining the brush strokes and surrounding scenery.
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const edge=Math.min(1,x/9,(w-1-x)/9,y/9,(h-1-y)/9);
      let dx=0,dy=0;
      const head=weight(x,y,c.head),ear=weight(x,y,c.ear),paw=weight(x,y,c.paw);
      if(kind==='breath'){
        dy+=amount*(2.8*head+1.1*paw);dx+=amount*(c.i?-.8:.8)*head;
      }else if(kind==='blink'){
        for(const eye of c.eyes){
          const ew=weight(x,y,eye);
          dy+=(y-eye[1])*amount*3.6*ew;
          dx+=(x-eye[0])*amount*.12*ew;
        }
      }else if(kind==='hello'){
        dy+=amount*(2.5*head+4*ear+22*paw);
        dx+=amount*(c.i?1:-1)*(2.5*head+6*paw);
        for(const eye of c.eyes)dy+=(y-eye[1])*amount*.7*weight(x,y,eye);
      }else{
        dy+=amount*(5.5*head+6*ear+13*paw);
        dx+=amount*(c.i?-1:1)*(3*head+2*paw);
        for(const eye of c.eyes)dy+=(y-eye[1])*amount*2.2*weight(x,y,eye);
      }
      if(Math.abs(dx)+Math.abs(dy)<.04)continue;
      const xx=Math.max(0,Math.min(w-1.001,x+dx*edge)),yy=Math.max(0,Math.min(h-1.001,y+dy*edge));
      const ix=Math.floor(xx),iy=Math.floor(yy),fx=xx-ix,fy=yy-iy;
      const a=(iy*w+ix)*4,b=a+4,d=a+w*4,e=d+4,k=(y*w+x)*4;
      for(let ch=0;ch<3;ch++)dst[k+ch]=source[a+ch]*(1-fx)*(1-fy)+source[b+ch]*fx*(1-fy)+source[d+ch]*(1-fx)*fy+source[e+ch]*fx*fy;
      dst[k+3]=Math.min(255,(Math.abs(dx)+Math.abs(dy))*edge*510);
    }
    c.frames.set(kind+':'+amount,out);
  }
  function draw(c,kind,amount){
    const key=kind+':'+amount;
    if(c.last===key)return;
    c.last=key;
    const frame=c.frames.get(key);
    if(!amount||!frame){c.canvas.style.visibility='hidden';return;}
    c.ctx.putImageData(frame,0,0);c.canvas.style.visibility='visible';
  }
  function play(c,kind){
    if(!c||reduce.matches||document.hidden)return;
    if(kind==='blink'&&!unique.blink.every(v=>c.frames.has('blink:'+v)))return;
    if(kind!=='breath'&&kind!=='blink'){
      // Don't spend time generating frames on a tap; use frames already prepared.
      if(!unique[kind].every(v=>c.frames.has(kind+':'+v))){
        if(unique.blink.every(v=>c.frames.has('blink:'+v)))kind='blink';
        else return;
      }
    }
    c.sequence={kind,values:poses[kind]};c.step=0;c.due=now();
    stopClock();startClock();
  }
  function tick(){
    ticker=0;
    if(document.hidden||reduce.matches||!active)return;
    const t=now();
    for(const c of cats){
      if(!c.sequence){
        if(t>=c.blinkAt){c.blinkAt=t+3600+Math.random()*4000;play(c,'blink');}
        else if(t>=c.next){c.next=t+2900+Math.random()*2200;play(c,'breath');}
      }
      if(c.sequence&&t>=c.due){
        const {kind,values}=c.sequence;
        draw(c,kind,values[c.step++]);
        c.due+=kind==='blink'?35:kind==='breath'?180:115;
        if(c.due<t)c.due=t+ (kind==='blink'?35:kind==='breath'?180:115);
        if(c.step>=values.length){c.sequence=null;c.next=t+1000+Math.random()*1600;}
      }
    }
    startClock();
  }
  function startClock(){
    if(ticker||!active||document.hidden||reduce.matches)return;
    const t=now();
    const due=Math.min(t+85,...cats.map(c=>c.sequence?c.due:Math.min(c.next,c.blinkAt)));
    ticker=setTimeout(tick,Math.max(8,Math.ceil(due-t)));
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>play(cats[i],'hello')));
  document.getElementById('blow')?.addEventListener('click',()=>{for(const c of cats)play(c,'cheer');});
  // Watch the original scene state, including the optional written wish flow.
  const watcher=new MutationObserver(()=>{
    if(scene.dataset.scene==='sending')for(const c of cats)play(c,'cheer');
    if(scene.classList.contains('extra-morning')){
      clearTimeout(finalTimer);
      finalTimer=setTimeout(()=>{for(const c of cats)play(c,'hello');},550);
    }
  });
  watcher.observe(scene,{attributes:true,attributeFilter:['data-scene','class']});
  if(extra){
    const farewell=new MutationObserver(()=>{
      if(extra.open&&extra.querySelector('.extra-waving'))for(const c of cats)play(c,'hello');
    });
    farewell.observe(extra,{attributes:true,attributeFilter:['open']});
  }
  picture.addEventListener('load',setup);
  window.addEventListener('resize',()=>{if(picture.complete&&picture.naturalWidth&&chooseLayout()!==layoutKey)setup();});
  reduce.addEventListener('change',()=>{if(reduce.matches)teardown();else setup();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopClock();if(job!==null)cancelIdle(job);job=null;for(const c of cats){c.sequence=null;draw(c,'breath',0);}}
    else setup();
  });
  setup();
})();