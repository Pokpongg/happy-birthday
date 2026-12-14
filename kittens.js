// Independent raster cut-outs, rigid joint poses and newly drawn facial/paw frames.
// No spatial pixel warping. The untouched original painting remains the resting frame.
(() => {
'use strict';
const painting=document.getElementById('painting'), art=document.querySelector('.art'), scene=document.getElementById('scene');
const buttons=[...document.querySelectorAll('.cat')], extra=document.getElementById('birthday-extra');
if(!painting||!art||!scene||buttons.length!==2)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const layouts={
  landscape:{size:[1536,1024],cats:[
    {box:[315,415,405,395],cat:[[335,775],[344,703],[379,657],[396,603],[396,545],[420,534],[456,548],[464,475],[444,462],[445,444],[470,435],[491,449],[490,470],[558,526],[582,488],[600,475],[614,488],[628,540],[650,562],[672,600],[677,627],[658,657],[642,677],[638,715],[631,749],[629,780],[580,788],[537,782],[484,790],[441,785],[389,783]],head:[[389,650],[393,546],[417,530],[456,550],[464,474],[441,461],[440,447],[468,431],[494,448],[490,474],[556,524],[580,488],[601,473],[616,491],[629,540],[654,566],[677,600],[681,631],[660,661],[626,692],[573,724],[516,733],[462,718],[416,689]],pivot:[523,691],eyes:[[555,614,16,12,-.22],[621,588,12,11,-.22]],mouth:[606,636],paw:[505,754,48,36],cake:[[637,690],[641,677],[657,665],[680,646],[695,631],[716,638],[720,810],[565,810],[566,791],[595,780],[637,771]]},
    {box:[815,420,365,390],cat:[[850,776],[875,716],[867,660],[861,624],[878,580],[902,548],[917,504],[934,489],[949,500],[972,539],[1036,477],[1039,450],[1059,437],[1081,445],[1086,465],[1071,485],[1076,564],[1100,557],[1135,553],[1145,570],[1137,620],[1111,655],[1131,697],[1150,735],[1155,775],[1105,783],[1047,790],[990,780],[947,788],[902,781]],head:[[857,658],[859,612],[881,568],[904,544],[916,507],[933,485],[949,500],[972,540],[1036,477],[1037,449],[1059,435],[1082,443],[1087,467],[1070,485],[1077,564],[1106,555],[1136,550],[1147,570],[1139,619],[1115,656],[1081,692],[1021,717],[962,712],[907,686]],pivot:[1010,687],eyes:[[921,592,12,11,.2],[986,614,15,12,.2]],mouth:[938,635],paw:[1035,752,47,34],cake:[[815,635],[841,632],[861,646],[874,667],[895,686],[898,771],[929,784],[968,800],[968,810],[815,810]]}
  ]},
  portrait:{size:[928,1648],cats:[
    {box:[45,910,410,430],cat:[[62,1307],[75,1258],[108,1192],[131,1147],[126,1080],[142,1038],[166,1039],[199,1052],[205,967],[183,951],[183,937],[203,926],[226,941],[224,959],[286,1015],[318,978],[345,970],[360,993],[370,1042],[397,1071],[416,1106],[417,1141],[398,1179],[374,1199],[350,1225],[346,1280],[342,1311],[292,1321],[244,1324],[190,1317],[126,1315]],head:[[121,1172],[124,1080],[138,1038],[164,1037],[200,1054],[205,967],[181,952],[181,936],[203,925],[226,939],[225,960],[286,1015],[318,978],[345,969],[361,994],[373,1044],[400,1074],[419,1110],[419,1144],[399,1180],[369,1210],[310,1240],[246,1244],[188,1222],[149,1197]],pivot:[275,1201],eyes:[[294,1114,17,13,-.26],[365,1087,12,12,-.22]],mouth:[351,1143],paw:[233,1285,47,41],cake:[[343,1229],[354,1207],[378,1181],[405,1159],[426,1157],[455,1168],[455,1340],[265,1340],[270,1321],[312,1307],[343,1303]]},
    {box:[485,910,390,430],cat:[[519,1310],[545,1247],[529,1196],[524,1145],[537,1092],[562,1050],[580,995],[596,979],[611,997],[634,1036],[703,976],[719,951],[716,940],[738,927],[758,939],[764,957],[749,973],[753,1060],[785,1052],[819,1056],[825,1081],[815,1140],[795,1170],[815,1221],[836,1260],[850,1308],[787,1317],[744,1322],[694,1314],[647,1323],[593,1316]],head:[[519,1175],[523,1140],[537,1090],[563,1049],[579,994],[597,977],[614,999],[634,1036],[704,975],[716,950],[715,939],[738,926],[760,938],[765,957],[749,974],[754,1060],[786,1051],[820,1054],[827,1081],[815,1141],[795,1173],[759,1211],[706,1243],[642,1240],[581,1215]],pivot:[683,1200],eyes:[[586,1093,12,12,.2],[658,1117,16,13,.23]],mouth:[599,1145],paw:[746,1287,46,41],cake:[[485,1164],[522,1158],[545,1165],[566,1180],[585,1198],[594,1228],[594,1305],[635,1318],[668,1340],[485,1340]]}
  ]}
};
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let cats=[],key='',timer=0,raf=0,hidden=false,generation=0,finale=false;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function path(ctx,points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
function local(def,points){return points.map(([x,y])=>[x-def.box[0],y-def.box[1]]);}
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
function makeCat(layout,def,i){
  const [X,Y,W,H]=def.box,[iw,ih]=layout.size;
  const c=canvas(W,H),ctx=c.getContext('2d');
  c.setAttribute('aria-hidden','true');Object.assign(c.style,{position:'absolute',left:X/iw*100+'%',top:Y/ih*100+'%',width:W/iw*100+'%',height:H/ih*100+'%',pointerEvents:'none',visibility:'hidden',zIndex:'-1'});
  const base=canvas(W,H),b=base.getContext('2d');
  const sx=painting.naturalWidth/iw,sy=painting.naturalHeight/ih;
  b.drawImage(painting,X*sx,Y*sy,W*sx,H*sy,0,0,W,H);
  const catPoly=local(def,def.cat),headPoly=local(def,def.head);
  const full=clipCopy(base,catPoly),head=clipCopy(base,headPoly);
  const clean=cleanPlate(base,catPoly),headClean=cleanPlate(base,headPoly);
  const foreground=clipCopy(base,local(def,def.cake));
  const point=([x,y,...rest])=>[x-X,y-Y,...rest];
  art.insertBefore(c,art.querySelector('.warmth'));
  return {c,ctx,base,full,head,clean,headClean,foreground,i,eyes:def.eyes.map(point),mouth:point(def.mouth),paw:point(def.paw),pivot:point(def.pivot),pose:null,next:performance.now()+1800+i*1100,choice:0};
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
const soft=t=>Math.sin(Math.PI*clamp(t,0,1));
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
    const grad=ctx.createLinearGradient(0,-ry,0,ry);
    grad.addColorStop(0,c.i?'#e8be9d':'#b76c35');grad.addColorStop(.48,c.i?'#f4d2b0':'#db9659');grad.addColorStop(1,c.i?'#ffe2bc':'#e6b47b');
    ctx.fillStyle=grad;ctx.fillRect(-rx-4,-ry-4,2*rx+8,2*ry+8);
    // Fine new fur lines on each frame; deterministic for stable texture.
    ctx.lineWidth=.65;
    for(let j=-rx;j<rx;j+=2.2){ctx.strokeStyle=j%3>1?'#ffebce77':'#9b643b35';ctx.beginPath();ctx.moveTo(j,-ry-3);ctx.quadraticCurveTo(j+1,edge-5,j+2,edge+1);ctx.stroke();}
    ctx.restore();
    if(cover>.12){
      ctx.strokeStyle=c.i?'#8c5038':'#774126';ctx.lineWidth=1.55;ctx.lineCap='round';
      ctx.beginPath();
      const lineY=cover>.92?1.4:Math.min(ry,edge);
      ctx.moveTo(-rx*.84,lineY);ctx.quadraticCurveTo(0,lineY+(cover>.92?3:1.7),rx*.84,lineY-.6);ctx.stroke();
    }
  }
  if(Math.abs(look)>.01&&closure<.18){
    // A small new gaze glint, no stretching of the painted pupil.
    ctx.fillStyle='#fff4d7b0';ctx.beginPath();ctx.arc(look*rx*.28,-ry*.34,1.5,0,TAU);ctx.fill();
  }
  ctx.restore();
}
function mouth(ctx,c,amount,tongue){
  if(amount<.02)return;
  const [x,y]=c.mouth;
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#793e30';ctx.beginPath();ctx.ellipse(0,0,7+3*amount,3+7*amount,0,0,TAU);ctx.fill();
  ctx.fillStyle='#e99587';ctx.beginPath();ctx.ellipse(0,4+3*amount,4.5,3+2*tongue,0,0,TAU);ctx.fill();
  if(tongue>.08){ctx.fillStyle='#ecac9c';ctx.beginPath();ctx.ellipse(c.i?-6:6,5+tongue*8,3.5,4+tongue*5,c.i?.6:-.6,0,TAU);ctx.fill();}
  ctx.restore();
}
function paw(ctx,c,lift,wave){
  if(lift<.02)return;
  const [x,y,rx,ry]=c.paw,sign=c.i?1:-1;
  ctx.save();ctx.translate(x+sign*lift*17,y-lift*45);ctx.rotate(sign*(.15+wave*.28)*lift);
  // New illustrated mitten and toes, animated about the shoulder joint.
  const g=ctx.createLinearGradient(-rx*.6,-ry,rx*.55,ry*.6);
  g.addColorStop(0,c.i?'#fff0d7':'#f3cf9b');g.addColorStop(.48,c.i?'#f3d4ae':'#d99a5c');g.addColorStop(1,c.i?'#d8a97e':'#af6939');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-rx*.42,ry*.75);ctx.bezierCurveTo(-rx*.8,ry*.12,-rx*.74,-ry*.56,-rx*.4,-ry*.73);ctx.bezierCurveTo(-rx*.13,-ry*.96,rx*.12,-ry*.93,rx*.25,-ry*.72);ctx.bezierCurveTo(rx*.65,-ry*.8,rx*.79,-ry*.18,rx*.6,ry*.22);ctx.quadraticCurveTo(rx*.31,ry*.85,-rx*.42,ry*.75);ctx.fill();
  ctx.strokeStyle=c.i?'#d6aa8455':'#a35c315c';ctx.lineWidth=1.5;ctx.lineCap='round';
  for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(j*rx*.23,-ry*.68);ctx.quadraticCurveTo(j*rx*.2+2,-ry*.48,j*rx*.21,-ry*.27);ctx.stroke();}
  for(let j=0;j<16;j++){const xx=(j%8-3.5)*rx*.12,yy=Math.floor(j/8)*ry*.4;ctx.strokeStyle=j%2?'#fff1c56b':'#9e683b36';ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+2,yy+ry*.27);ctx.stroke();}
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
  const {ctx,c:surface,base,head,full,headClean,clean,foreground,pivot}=c;
  ctx.clearRect(0,0,surface.width,surface.height);
  const headMoves=Math.abs(tilt)+Math.abs(headX)+Math.abs(headY)>.05;
  ctx.drawImage(jump>.1?clean:headMoves?headClean:base,0,0);
  ctx.save();
  if(jump>.1){ctx.translate(0,-jump);ctx.drawImage(full,0,0);}
  if(headMoves&&jump<=.1){
    ctx.translate(pivot[0]+headX,pivot[1]+headY);ctx.rotate(tilt);ctx.translate(-pivot[0],-pivot[1]);ctx.drawImage(head,0,0);
  }
  for(const eye of c.eyes)lid(ctx,c,eye,blink,look);
  mouth(ctx,c,talk,tongue);
  ctx.restore();
  ctx.save();if(jump>.1)ctx.translate(0,-jump);paw(ctx,c,lift,wave);ctx.restore();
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