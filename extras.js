(() => {
'use strict';
const el = id => document.getElementById(id);
const root = el('scene'), existing = el('gift');
if (!root || !existing || !window.HTMLDialogElement) return;
const dialog = document.createElement('dialog');
dialog.id='birthday-extra'; dialog.setAttribute('aria-labelledby','extra-heading');
document.body.append(dialog);
const dawn=document.createElement('div'); dawn.id='extra-dawn'; dawn.setAttribute('aria-hidden','true'); root.append(dawn);
const menu=document.createElement('button'); menu.id='extra-menu'; menu.className='glass'; menu.type='button'; menu.hidden=true; root.append(menu);
const tr=(th,en)=>document.documentElement.lang==='th'?th:en;
let pendingWish=false, finished=false, farewellTimer=0, farewellShown=false, secretShown=false, taps=[0,0], previousFocus=null, lanternTimer=0;
function sync(){menu.textContent=tr('✦ ของขวัญเพิ่มเติม','✦ A little more');}
sync();
el('language').addEventListener('click',sync);
function node(tag,content,cls){const n=document.createElement(tag);if(content)n.textContent=content;if(cls)n.className=cls;return n;}
function action(label,fn,cls){const b=node('button',label,cls);b.type='button';b.addEventListener('click',fn);dialog.append(b);return b;}
function open(title,description){
  if(existing.open)return false;
  const wasOpen=dialog.open;
  if(!wasOpen) previousFocus=document.activeElement;
  dialog.replaceChildren();
  const h=node('h2',title);h.id='extra-heading';h.tabIndex=-1;dialog.append(h);
  if(description)dialog.append(node('p',description));
  if(!wasOpen){dialog.showModal();sky.pause(true);}
  h.focus({preventScroll:true});return true;
}
function closeButton(label=tr('ปิด','Close')){action(label,()=>dialog.close(),'extra-close');}
dialog.addEventListener('close',()=>{
  sky.pause(false);
  if(pendingWish){pendingWish=false;birthdayWish='';makeWish();return;}
  if(previousFocus instanceof HTMLElement && !previousFocus.hidden)previousFocus.focus({preventScroll:true});
});
function field(tag,placeholder,label,max){
  const f=document.createElement(tag);f.placeholder=placeholder;f.setAttribute('aria-label',label);f.maxLength=max;dialog.append(f);return f;
}
function privateNote(){dialog.append(node('p',tr('เป็นความลับของคุณเท่านั้น ไม่มีการส่งหรือบันทึกข้อมูลบนเซิร์ฟเวอร์','Just for you. Nothing is sent to or stored on a server.'),'extra-note'));}
function saveFile(filename,blob){
  const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function sendWish(value){
  birthdayWish=value.trim().slice(0,400);
  pendingWish=false;dialog.close();makeWish();
  if(!birthdayWish)return;
  el('extra-lantern')?.remove();clearTimeout(lanternTimer);
  const lamp=node('div');lamp.id='extra-lantern';lamp.setAttribute('aria-hidden','true');lamp.append(node('span','✦'),node('span',tr('ขอให้เป็นจริงนะ','May it come true.')));
  root.append(lamp);lanternTimer=setTimeout(()=>lamp.remove(),2700);
}
function wish(event){
  if(root.dataset.scene!=='wish')return;
  event.stopImmediatePropagation();event.preventDefault();
  if(dialog.open)return;
  dismissOpening();
  if(!open(tr('ฝากคำขอไว้กับจักรวาล','A wish to the universe'),tr('คืนนี้ขออะไรให้ตัวเองสักอย่าง จะเขียนไว้หรือเก็บเป็นความลับในใจก็ได้','Make one wish for yourself tonight. Write it down or keep it in your heart.')))return;
  pendingWish=true;
  const f=field('textarea',tr('ปีนี้ขอให้…','This year, I wish…'),tr('คำอธิษฐาน','Your wish'),400);
  privateNote();
  action(tr('ส่งคำขอและเป่าเทียน ✦','Send my wish & blow ✦'),()=>sendWish(f.value));
  action(tr('เก็บไว้ในใจแล้วเป่าเทียน','Keep it in my heart & blow'),()=>sendWish(''));
}
[el('blow'),el('candle')].forEach(b=>b.addEventListener('click',wish,true));
const positions=[[12,25],[25,13],[44,26],[62,12],[82,22],[90,46],[74,65],[87,83],[56,83],[35,65],[14,78],[8,49]];
function constellation(){
  if(!open(tr('กลุ่มดาวของคุณ','Your own constellation'),tr('แตะหรือลากเชื่อมดาวตามจินตนาการ แล้วตั้งชื่อให้ท้องฟ้าของคุณ','Tap or drag between stars, then give your sky a name.')))return;
  const map=node('div');map.id='extra-map';dialog.append(map);
  const ns='http://www.w3.org/2000/svg', lines=document.createElementNS(ns,'svg');
  lines.setAttribute('viewBox','0 0 100 100');lines.setAttribute('preserveAspectRatio','none');lines.setAttribute('aria-hidden','true');map.append(lines);
  const order=[], dots=[];
  function choose(i){if(order[order.length-1]===i||order.length>=200)return;order.push(i);render();}
  function render(){
    lines.replaceChildren();
    for(let j=1;j<order.length;j++){
      const [x1,y1]=positions[order[j-1]], [x2,y2]=positions[order[j]];
      const line=document.createElementNS(ns,'line');
      Object.entries({x1,y1,x2,y2,stroke:'#ffe0a0','stroke-width':'2','vector-effect':'non-scaling-stroke'}).forEach(([k,v])=>line.setAttribute(k,v));
      lines.append(line);
    }
    dots.forEach((b,i)=>{b.classList.toggle('chosen',order.includes(i));b.setAttribute('aria-pressed',String(order.includes(i)));});
  }
  let active=null;
  positions.forEach(([x,y],i)=>{
    const b=node('button','✦','extra-dot');b.type='button';b.style.left=x+'%';b.style.top=y+'%';b.dataset.dot=i;
    b.setAttribute('aria-label',tr('ดาว ','Star ')+(i+1));b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>choose(i));dots.push(b);map.append(b);
  });
  map.addEventListener('pointerdown',e=>{const dot=e.target.closest('[data-dot]');if(!dot||active!==null)return;active=e.pointerId;choose(Number(dot.dataset.dot));map.setPointerCapture(e.pointerId);});
  map.addEventListener('pointermove',e=>{if(active!==e.pointerId)return;const dot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-dot]');if(dot&&map.contains(dot))choose(Number(dot.dataset.dot));});
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>map.addEventListener(type,()=>{active=null;}));
  const name=field('input',tr('ชื่อกลุ่มดาว','Constellation name'),tr('ชื่อกลุ่มดาว','Constellation name'),60);
  action(tr('เริ่มใหม่','Clear'),()=>{order.length=0;render();});
  action(tr('เก็บภาพกลุ่มดาว','Save constellation'),()=>{
    const c=document.createElement('canvas');c.width=1200;c.height=900;const ctx=c.getContext('2d');
    const bg=ctx.createLinearGradient(0,0,0,900);bg.addColorStop(0,'#101b42');bg.addColorStop(1,'#25345b');ctx.fillStyle=bg;ctx.fillRect(0,0,1200,900);
    ctx.strokeStyle='#ffe0a0';ctx.lineWidth=3;ctx.beginPath();
    order.forEach((i,j)=>{const [x,y]=positions[i];ctx[j?'lineTo':'moveTo'](x*10+100,y*6+100);});ctx.stroke();
    positions.forEach(([x,y],i)=>{ctx.fillStyle=order.includes(i)?'#fff2bb':'#a9b8d3';ctx.beginPath();ctx.arc(x*10+100,y*6+100,order.includes(i)?8:4,0,Math.PI*2);ctx.fill();});
    ctx.fillStyle='#fff3cb';ctx.font='36px Mali, sans-serif';ctx.textAlign='center';ctx.fillText(name.value.trim()||tr('กลุ่มดาวของฉัน','My constellation'),600,755,1100);ctx.font='24px Mali, sans-serif';ctx.fillText('Happy Birthday ✦',600,810);
    c.toBlob(blob=>{if(blob)saveFile('My-Constellation.png',blob);},'image/png');
  });
  action(tr('กลับ','Back'),more,'extra-close');
}
function future(){
  if(!open(tr('ถึงตัวฉันในวันเกิดปีหน้า','Dear future me'),tr('อยากบอกอะไรกับตัวเองในอีกหนึ่งปีข้างหน้า?','What would you like to tell yourself one year from now?')))return;
  const f=field('textarea',tr('ถึงตัวฉันในอนาคต…','Dear future me…'),tr('จดหมายถึงตัวเอง','Letter to yourself'),4000);
  privateNote();
  action(tr('เก็บจดหมายไว้เปิดปีหน้า','Save my letter for next year'),()=>{
    const now=new Date(), next=new Date(now);next.setFullYear(now.getFullYear()+1);
    const date=next.toLocaleDateString(document.documentElement.lang==='th'?'th-TH':'en-GB',{dateStyle:'long'});
    const content=tr('ถึงตัวฉันในวันเกิดปีหน้า','Dear future me')+'\n'+tr('เปิดอ่านวันที่ ','Open on ')+date+'\n\n'+f.value;
    saveFile('Letter-to-my-future-self.txt',new Blob([content],{type:'text/plain;charset=utf-8'}));
  });closeButton();
}
function more(){
  if(!open(tr('อีกนิดจากจักรวาล','A little more from the universe'),tr('ของขวัญเล็ก ๆ ที่คุณสร้างเองได้','Little gifts you can make for yourself.')))return;
  action(tr('✦ สร้างกลุ่มดาว','✦ Create your constellation'),constellation);
  action(tr('✉ จดหมายถึงตัวเองปีหน้า','✉ Write to your future self'),future);
  if(secretShown)action(tr('🐾 ของขวัญจากแมว','🐾 Gift from the cats'),secret);
  closeButton();
}
menu.addEventListener('click',more);
function secret(){
  if(!open(tr('ของขวัญลับจากแมว','A secret gift from the cats'),tr('แอบเก็บดาวดวงนี้ไว้ให้คุณโดยเฉพาะ','We saved this little star just for you.')))return;
  dialog.append(node('div','🐈 ✦ 🐈','extra-symbol'),node('p',tr('ขอให้ปีนี้มีคนใจดี มีอาหารอร่อย และมีอ้อมกอดที่ทำให้สบายใจเยอะ ๆ ♡','May your year be full of kind people, delicious food, and comforting hugs. ♡')));
  closeButton();
}
document.querySelectorAll('.cat').forEach((cat,i)=>cat.addEventListener('click',()=>{
  if(root.dataset.scene==='sending'||secretShown)return;
  taps[i]++;if(taps.every(n=>n>=3)&&!dialog.open&&!existing.open){secretShown=true;menu.hidden=false;secret();}
}));
function farewell(){
  if(!finished||farewellShown||document.hidden||dialog.open||existing.open)return;
  farewellShown=true;
  if(!open(tr('อ้าว ยังอยู่ตรงนี้เหรอ?','Oh, you’re still here?'),tr('งั้นขออีกเรื่องหนึ่งนะ…','Then one last thing…')))return;
  dialog.append(node('p',tr('ขอให้ปีที่กำลังมาถึงมีเหตุผลให้คุณยิ้มมากพอ ๆ กับดาวบนฟ้า\n\nดูแลตัวเองดี ๆ นะ ♡','I hope the coming year gives you as many reasons to smile as there are stars in the sky.\n\nTake care of yourself, okay? ♡')));
  const cats=node('div',null,'extra-waving');cats.append(node('span','🐈'),node('span','🐾'),node('span','🐈'));dialog.append(cats);closeButton(tr('แล้วพบกันใหม่','See you again'));
}
function scheduleFarewell(){clearTimeout(farewellTimer);if(finished&&!farewellShown)farewellTimer=setTimeout(farewell,15000);}
existing.addEventListener('close',()=>{
  if(currentStar!==finalIndex){scheduleFarewell();return;}
  finished=true;root.classList.add('extra-morning');menu.hidden=false;scheduleFarewell();
});
dialog.addEventListener('close',scheduleFarewell);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleFarewell();else clearTimeout(farewellTimer);});
el('replay').addEventListener('click',()=>{
  clearTimeout(farewellTimer);clearTimeout(lanternTimer);el('extra-lantern')?.remove();
  finished=false;farewellShown=false;secretShown=false;taps=[0,0];menu.hidden=true;root.classList.remove('extra-morning');
});
})();