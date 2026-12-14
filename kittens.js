// Independent raster cut-outs, rigid joint poses and painted paws and animated facial details.
// No spatial pixel warping. The untouched original painting remains the resting frame.
(() => {
'use strict';
const painting=document.getElementById('painting'), art=document.querySelector('.art'), scene=document.getElementById('scene');
const buttons=[...document.querySelectorAll('.cat')], extra=document.getElementById('birthday-extra');
if(!painting||!art||!scene||buttons.length!==2)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Trace each source at native resolution. Coordinates below are relative to
// the upper left of the crop, including the wrist joint and cake occlusion.
const layouts={
  landscape:{size:[1536,1024],cats:[
    {box:[320,410,400,395],pivot:[202,298],
     head:[[86,252],[91,218],[78,139],[89,124],[139,142],[145,61],[122,54],[130,33],[151,26],[171,39],[168,56],[242,108],[278,65],[296,81],[311,138],[336,164],[352,206],[340,248],[304,283],[234,316],[174,311],[116,286]],
     eyes:[[234,205,16,13,-.2],[301,181,12,12,-.22]],mouth:[287,235,-.24],
     wrist:[166,325],paw:[[132,363],[142,340],[173,321],[199,320],[218,334],[229,356],[223,368],[210,375],[190,379],[161,377],[133,367]],
     cake:[[314,306],[328,269],[352,250],[375,223],[400,214],[400,395],[225,395],[244,376],[313,356]]},
    {box:[800,410,370,395],pivot:[211,293],
     head:[[58,227],[67,186],[104,139],[120,82],[135,76],[157,108],[236,58],[236,40],[256,28],[282,38],[286,58],[267,71],[276,149],[337,141],[344,160],[322,223],[308,262],[261,293],[196,315],[132,301],[84,269]],
     eyes:[[122,182,12,12,.2],[187,205,16,13,.2]],mouth:[135,235,.24],
     wrist:[240,326],paw:[[175,358],[184,337],[210,320],[238,315],[264,333],[276,361],[262,372],[239,378],[201,379],[183,372]],
     cake:[[0,216],[33,226],[66,253],[96,277],[97,356],[170,381],[170,395],[0,395]]}
  ]},
  portrait:{size:[941,1672],cats:[
    {box:[40,915,430,445],pivot:[244,313],
     head:[[102,267],[105,241],[88,161],[98,138],[155,148],[164,70],[141,59],[149,36],[171,24],[192,36],[186,59],[265,113],[302,70],[321,83],[342,146],[368,173],[385,222],[369,265],[324,303],[257,335],[188,326],[132,300]],
     eyes:[[259,216,17,14,-.24],[330,189,13,13,-.22]],mouth:[315,247,-.24],
     wrist:[170,363],paw:[[132,410],[135,393],[149,372],[175,357],[204,359],[224,376],[232,405],[227,418],[207,427],[186,429],[160,427],[133,418]],
     cake:[[305,330],[319,292],[349,262],[385,248],[430,250],[430,445],[223,445],[249,416],[312,404]]},
    {box:[490,915,395,445],pivot:[202,317],
     head:[[45,245],[53,199],[87,151],[106,89],[120,77],[149,111],[227,60],[225,40],[249,26],[273,39],[276,59],[260,71],[275,155],[339,146],[350,167],[321,249],[306,278],[258,313],[189,336],[124,319],[74,291]],
     eyes:[[105,193,13,12,.2],[177,218,17,14,.23]],mouth:[120,251,.24],
     wrist:[251,361],paw:[[192,401],[201,376],[229,355],[257,347],[280,357],[295,379],[294,410],[275,421],[248,428],[218,427],[200,420]],
     cake:[[0,250],[50,254],[88,286],[116,325],[110,402],[186,425],[186,445],[0,445]]}
  ]}
};
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let cats=[],key='',timer=0,raf=0,hidden=false,generation=0,finale=false;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function path(ctx,points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
function clipCopy(base,poly){const c=canvas(base.width,base.height),x=c.getContext('2d');path(x,poly);x.clip();x.drawImage(base,0,0);return c;}
// Fill only the occluded silhouette once. The majority of this plate is covered
// by the moving sprite. Edge samples retain the surrounding painting's palette.
function cleanPlate(base,poly){
  const w=base.width,h=base.height,mask=canvas(w,h),m=mask.getContext('2d');path(m,poly);m.fill();
  const md=m.getImageData(0,0,w,h).data;
  const result=canvas(w,h),ctx=result.getContext('2d');ctx.drawImage(base,0,0);
  const img=ctx.getImageData(0,0,w,h),src=new Uint8ClampedArray(img.data),dst=img.data;
  const n=w*h,dist=new Int32Array(n),nearest=new Int32Array(n),q=new Int32Array(n);
  dist.fill(-1);let tail=0;
  for(let i=0;i<n;i++){if(md[i*4+3]<128){dist[i]=0;nearest[i]=i;q[tail++]=i;}}
  for(let p=0;p<tail;p++){
    const i=q[p],x=i%w,adj=[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w];
    for(const j of adj)if(j>=0&&j<n&&dist[j]<0){dist[j]=dist[i]+1;nearest[j]=nearest[i];q[tail++]=j;}
  }
  for(let i=0;i<n;i++)if(md[i*4+3]>=128&&dist[i]>=0){
    const srcIdx=nearest[i]*4,d=i*4;
    dst[d]=src[srcIdx];dst[d+1]=src[srcIdx+1];dst[d+2]=src[srcIdx+2];
  }
  ctx.putImageData(img,0,0);return result;
}
// The nearest edge around the toes is usually still fur. Use the strip of
// tabletop below the paw for the exposed area, shaded beneath the wrist.
function tableUnderPaw(base,outline){
  const bottom=Math.max(...outline.map(p=>p[1]));
  const c=canvas(base.width,base.height),ctx=c.getContext('2d');
  const h=Math.min(10,base.height-bottom-2);
  for(let y=0;y<bottom;y+=h)
    ctx.drawImage(base,0,bottom+2,c.width,h,0,y,c.width,h);
  const shade=ctx.createLinearGradient(0,bottom-23,0,bottom);
  shade.addColorStop(0,'rgba(31,10,6,.93)');
  shade.addColorStop(1,'rgba(52,17,8,.36)');
  ctx.fillStyle=shade;ctx.fillRect(0,0,c.width,c.height);
  const blend=ctx.createLinearGradient(0,bottom-22,0,bottom-10);
  blend.addColorStop(0,"transparent");blend.addColorStop(1,"black");
  ctx.globalCompositeOperation="destination-in";ctx.fillStyle=blend;ctx.fillRect(0,0,c.width,c.height);
  ctx.globalCompositeOperation="destination-over";ctx.drawImage(base,0,0);
  return c;
}
function makeCat(layout,def,i){
  const [X,Y,W,H]=def.box,[iw,ih]=layout.size;
  const c=canvas(W,H),ctx=c.getContext('2d');
  c.setAttribute('aria-hidden','true');Object.assign(c.style,{position:'absolute',left:X/iw*100+'%',top:Y/ih*100+'%',width:W/iw*100+'%',height:H/ih*100+'%',pointerEvents:'none',visibility:'hidden',zIndex:'-1'});
  const base=canvas(W,H),b=base.getContext('2d');
  const sx=painting.naturalWidth/iw,sy=painting.naturalHeight/ih;
  b.drawImage(painting,X*sx,Y*sy,W*sx,H*sy,0,0,W,H);
  const head=clipCopy(base,def.head),headClean=cleanPlate(base,def.head);
  const paw=clipCopy(base,def.paw),pawClean=tableUnderPaw(base,def.paw);
  const foreground=clipCopy(base,def.cake);
  art.insertBefore(c,art.querySelector('.warmth'));
  return {c,ctx,base,head,headClean,foreground,i,eyes:def.eyes,mouth:def.mouth,paw,pawClean,pawOutline:def.paw,wrist:def.wrist,pivot:def.pivot,pose:null,next:performance.now()+1800+i*1100,choice:0};
}
function clear(c){c.c.style.visibility='hidden';c.pose=null;}
function stop(){clearTimeout(timer);cancelAnimationFrame(raf);timer=raf=0;}
function dispose(){stop();generation++;for(const c of cats)c.c.remove();cats=[];key='';}
function setup(){
  if(reduced.matches||document.hidden||!painting.complete||!painting.naturalWidth)return;
  const k=painting.naturalHeight>painting.naturalWidth?'portrait':'landscape';
  if(k===key&&cats.length===2){schedule();return;}
  dispose();key=k;const token=generation;
  // The two small cut-out plates are prepared on separate turns, not in the audio loop.
  const prepare=i=>{
    if(token!==generation||document.hidden||reduced.matches)return;
    try{cats.push(makeCat(layouts[k],layouts[k].cats[i],i));}catch{dispose();return;}
    if(i===0)setTimeout(()=>prepare(1),35);else schedule();
  };
  setTimeout(()=>prepare(0),20);
}
const soft=t=>Math.sin(Math.PI*clamp(t,0,1))**2;
function lid(ctx,c,eye,closure,look){
  const [x,y,rx,ry,tilt]=eye;
  if(closure<.015&&Math.abs(look)<.01)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  if(closure>.015){
    // Draw new eyelids over the original eyes rather than squashing the eye pixels.
    const cover=clamp(closure,0,1),edge=-ry-2+cover*(2*ry+4);
    ctx.save();ctx.beginPath();ctx.ellipse(0,0,rx+2,ry+2,0,0,TAU);ctx.clip();
    ctx.beginPath();ctx.moveTo(-rx-4,-ry-4);ctx.lineTo(rx+4,-ry-4);ctx.lineTo(rx+4,edge);
    ctx.quadraticCurveTo(0,edge+2.4*Math.sin(cover*Math.PI),-rx-4,edge);ctx.closePath();ctx.clip();
    // Sample the fur just above this eye in the same head coordinate system.
    ctx.rotate(-tilt);
    ctx.drawImage(c.base,x-23+(rx<15?(c.i?14:-14):0),y-55,46,42,-23,-21,46,42);
    ctx.restore();
    if(cover>.12){
      ctx.strokeStyle=c.i?'#8c5038':'#774126';ctx.lineWidth=2.3;ctx.lineCap='round';
      ctx.beginPath();
      const lineY=-ry+cover*(ry+1.4);
      ctx.globalAlpha=Math.min(1,cover*2);
      ctx.moveTo(-rx*.84,lineY);ctx.quadraticCurveTo(0,lineY+(1.7+cover*4),rx*.84,lineY-.6);ctx.stroke();
    }
  }
  if(Math.abs(look)>.01&&closure<.18){
    // A small new gaze glint, no stretching of the painted pupil.
    ctx.fillStyle='#fff4d7b0';ctx.beginPath();ctx.arc(look*rx*.28,-ry*.34,1.5,0,TAU);ctx.fill();
  }
  ctx.restore();
}
function mouth(ctx,c,amount,tongue){
  if(amount<.01)return;
  const [x,y,angle]=c.mouth;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  // Keep the lip corners in the painting. Only the tongue emerges.
  ctx.globalAlpha=Math.min(1,amount*3);
  const tip=6+amount*3+tongue*6;
  const g=ctx.createLinearGradient(0,-5,0,tip);
  g.addColorStop(0,'#bd4431');g.addColorStop(1,'#ffab86');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-10,-1);
  ctx.bezierCurveTo(-7,-7,6,-6,10,-1);
  ctx.bezierCurveTo(9,tip+2,-8,tip+2,-10,-1);ctx.fill();
  ctx.restore();
}
function frame(c,name,t){
  const s=soft(t);let tilt=0,headX=0,headY=0,jump=0,blink=0,lift=0,wave=0,talk=0,tongue=0,look=0;
  const sign=c.i?1:-1;
  switch(name){
    case 'blink': blink=t<.40?Math.sin(t/.40*Math.PI/2):t<.53?1:Math.cos((t-.53)/.47*Math.PI/2);break;
    case 'breath':headY=-1.5*s;break;
    case 'hello':lift=s;wave=Math.sin(t*TAU*3);tilt=sign*.022*s;talk=Math.max(0,Math.sin(t*TAU*3))*s;break;
    case 'look':tilt=-sign*.036*s;headX=-sign*3*s;look=-sign*s;break;
    case 'curious':tilt=sign*.055*s;headY=-2*s;break;
    case 'cheer':jump=8*Math.abs(Math.sin(t*TAU*1.5))*s;lift=.7*s;talk=s*.6;break;
    case 'lick':tilt=-sign*.018*s;headX=-sign*3*s;talk=s;tongue=Math.max(0,Math.sin(t*TAU*2))*s;break;
    case 'sleep':blink=Math.min(1,s*1.7);headY=2*s;break;
    case 'meow':talk=Math.abs(Math.sin(t*TAU*2))*s;headY=-2*s;break;
    case 'bye':lift=s;wave=Math.sin(t*TAU*4);tilt=sign*.018*s;break;
  }
  const {ctx,c:surface,base,head,headClean,foreground,pivot,wrist}=c;
  // A cheer is a nod with the paws planted at the table.
  headY-=jump*.55;
  tilt*=.62;
  const headMoves=Math.abs(tilt)+Math.abs(headX)+Math.abs(headY)>.0001;
  ctx.drawImage(headMoves?headClean:base,0,0);
  if(lift>.001){
    ctx.save();
    path(ctx,c.pawOutline);ctx.clip();
    ctx.drawImage(c.pawClean,0,0);
    ctx.restore();ctx.save();
    ctx.translate(wrist[0],wrist[1]-lift*6);
    ctx.rotate(sign*lift*(.085+.065*wave));
    ctx.drawImage(c.paw,-wrist[0],-wrist[1]);
    ctx.restore();
  }
  ctx.save();
  if(headMoves){
    ctx.translate(pivot[0]+headX,pivot[1]+headY);ctx.rotate(tilt);ctx.translate(-pivot[0],-pivot[1]);ctx.drawImage(head,0,0);
  }
  for(const eye of c.eyes)lid(ctx,c,eye,blink,look);
  mouth(ctx,c,talk,tongue);
  ctx.restore();
  ctx.drawImage(foreground,0,0);surface.style.visibility='visible';
}
const durations={blink:340,breath:1800,hello:1250,look:1500,curious:1300,cheer:1250,lick:1350,sleep:2600,meow:1050,bye:1600};
function play(c,name,force=false){
  if(!c||document.hidden||reduced.matches)return;
  if(c.pose&&!force)return;
  c.pose={name,start:performance.now(),last:-1};schedule();
}
const idlePoses=['blink','breath','look','blink','curious','breath','lick','blink','sleep','meow'];
function schedule(){
  if(document.hidden||reduced.matches||cats.length!==2)return;
  if(timer){clearTimeout(timer);timer=0;}
  if(raf)return;
  if(cats.some(c=>c.pose))raf=requestAnimationFrame(tick);
  else timer=setTimeout(()=>{timer=0;tick(performance.now());},Math.max(30,Math.min(...cats.map(c=>c.next))-performance.now()));
}
function tick(now){
  raf=0;if(document.hidden||reduced.matches)return;
  for(const c of cats){
    if(!c.pose&&now>=c.next)play(c,idlePoses[(c.choice++)%idlePoses.length]);
    if(!c.pose)continue;
    const p=c.pose,d=durations[p.name],t=clamp((now-p.start)/d,0,1);
    if(t>=1){clear(c);c.next=now+2300+Math.random()*2700;continue;}
    // Independently composed animation frames: 30 fps blink, 24 fps gestures.
    const fps=p.name==='blink'?30:24,f=Math.floor(t*d/(1000/fps));
    if(f!==p.last){p.last=f;frame(c,p.name,t);}
  }
  schedule();
}
const taps=[0,0];
buttons.forEach((b,i)=>b.addEventListener('click',()=>play(cats[i],['hello','meow','curious'][taps[i]++%3],true)));
let lastScene='';
new MutationObserver(()=>{
  if(scene.dataset.scene!==lastScene){lastScene=scene.dataset.scene;if(lastScene==='sending')cats.forEach(c=>play(c,'cheer',true));if(lastScene==='wish')finale=false;}
  if(scene.classList.contains('extra-morning')&&!finale){finale=true;cats.forEach(c=>play(c,'bye',true));}
}).observe(scene,{attributes:true,attributeFilter:['data-scene','class']});
if(extra)new MutationObserver(()=>{if(extra.open&&extra.querySelector('.extra-waving'))cats.forEach(c=>play(c,'bye',true));}).observe(extra,{attributes:true,attributeFilter:['open']});
painting.addEventListener('load',setup);
window.addEventListener('resize',()=>{if(painting.complete&&painting.naturalWidth&&(painting.naturalHeight>painting.naturalWidth?'portrait':'landscape')!==key)setup();});
reduced.addEventListener('change',()=>{if(reduced.matches)dispose();else setup();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();cats.forEach(clear);if(cats.length<2)dispose();}else setup();});
setup();
})();