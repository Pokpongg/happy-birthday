const words = {
  th: {
    greeting: 'ดีจังที่โลกใบนี้มีคุณอยู่ด้วย',
    blow: 'อธิษฐานแล้วเป่าเทียน', replay: 'จุดเทียนอีกครั้ง',
    sky: 'คืนนี้ยกดาวทั้งฟ้าให้คุณเลย',
    select: 'เก็บดาวทั้งสี่ดวง แต่ละดวงมีคำอวยพรซ่อนอยู่',
    collected: 'เก็บดาวแล้ว', finalLetter: 'จดหมายจากจักรวาล', finish: 'กลับไปดูดาว',
    finale: 'Happy Birthday', lastLine: 'ขอให้โลกใจดีกับคุณในทุก ๆ วันจากนี้',
    star0: 'เปิดจดหมายจากดาวสีชมพู — ความรัก', star1: 'เปิดจดหมายจากดาวสีทอง — ความฝัน', star2: 'เปิดจดหมายจากดาวสีฟ้า — ความสุข', star3: 'เปิดจดหมายจากดาวสีม่วง — การให้อภัยตัวเอง',
    read: 'อ่านแล้ว', close: 'ปิด', back: 'กลับไปอ่านจดหมาย', another: 'เลือกดาวอีกดวง',
    keep: 'เก็บการ์ดเป็นรูป', photo: 'ภาพการ์ดวันเกิด', save: 'ดาวน์โหลดรูป',
    saveTip: 'บนมือถือ แตะรูปค้างไว้เพื่อบันทึกได้เลย',
    error: 'สร้างรูปไม่ได้ ลองเปิดการ์ดในเบราว์เซอร์อีกครั้งนะ',
    play: 'เปิดเพลง', pause: 'ปิดเสียง', answered: 'เทียนดับแล้ว กำลังส่งคำขอขึ้นไปบนฟ้า',
    ginger: 'ลูบหัวแมวส้ม', cream: 'ลูบหัวแมวขาว',
    cats: [
      ['แบ่งเค้กให้คำหนึ่งได้มั้ย', 'สัญญาว่าจะไม่แอบกิน… มั้ง', 'วันนี้ให้เกาพุงฟรีเลยนะ'],
      ['ลูกโตสุดเก็บไว้ให้คุณนะ', 'อิ่มทั้งท้องทั้งใจเลยนะ', 'แถมกอดให้อีกหนึ่งที ♡']
    ],
    letters: [
      [
        'คุณอาจจำไม่ได้แล้ว\nว่าเคยทำให้ใครยิ้มได้บ้าง',
        'แต่ใครบางคนอาจยังจำได้ดี\nว่าวันธรรมดาวันหนึ่งน่ารักขึ้นแค่ไหน\nเพราะมีคุณอยู่ด้วย',
        'ปีนี้ขอให้ถึงตาคุณยิ้มเยอะ ๆ นะ'
      ],
      [
        'ถ้าคุณตอนเด็กได้นั่งข้าง ๆ\nแล้วเป่าเทียนด้วยกันคืนนี้',
        'คงมีเรื่องให้เล่ากันเต็มไปหมดเลยเนอะ\nว่าผ่านอะไรมาบ้าง\nกว่าจะโตมาถึงวันนี้',
        'ขอให้ความฝันที่ยังอยู่ในใจ\nค่อย ๆ เป็นจริงในจังหวะของคุณเอง'
      ],
      [
        'ขอให้ปีนี้มีหลาย ๆ วันที่คุณ\nมองนาฬิกาแล้วแอบคิดว่า',
        '“อยากให้วันนี้ยาวกว่านี้อีกนิดจัง”',
        'แล้วพอตื่นมาในเช้าวันถัดไป\nก็มีเรื่องดี ๆ รออยู่อีก'
      ],
      ['ไม่จำเป็นต้องทำทุกอย่างให้ถูกเสมอไป', 'ขอให้คุณให้อภัยตัวเอง\nสำหรับวันที่ทำได้เพียงเท่าที่ไหว', 'และเริ่มต้นใหม่ได้เสมอ\nโดยไม่ต้องโทษตัวเอง'],
      ['ในบรรดาดาวนับไม่ถ้วน\nและเรื่องราวมากมายในจักรวาล', 'ดีจังที่มีเรื่องราวของคุณอยู่ด้วย\nขอให้ปีนี้ได้เป็นตัวเองอย่างสบายใจ', 'ขอให้ได้รับความรักที่อบอุ่น\nและมีวันที่อยากจดจำอีกมากมาย', 'สุขสันต์วันเกิดนะ ✦']
    ]
  },
  en: {
    greeting: 'So glad you’re in this world.',
    blow: 'Make a wish & blow', replay: 'Light the candle again',
    sky: 'Tonight, the whole sky is yours.',
    select: 'Collect four stars. Each holds a wish for you.',
    collected: 'Stars collected', finalLetter: 'A letter from the universe', finish: 'Back to the stars',
    finale: 'Happy Birthday', lastLine: 'May the world be kind to you, every day.',
    star0: 'Open the pink star — love', star1: 'Open the gold star — dreams', star2: 'Open the blue star — happiness', star3: 'Open the violet star — self-forgiveness',
    read: 'Already read', close: 'Close', back: 'Back to the letter', another: 'Pick another star',
    keep: 'Keep this card', photo: 'Birthday card', save: 'Download',
    saveTip: 'On a phone, touch and hold the picture to save it.',
    error: 'Couldn’t make the picture. Try opening this card in your browser.',
    play: 'Play music', pause: 'Mute music', answered: 'The candle is out. Your wish is on its way.',
    ginger: 'Pet the ginger kitten', cream: 'Pet the white kitten',
    cats: [
      ['Can I have a tiny bite?', 'Just one. Probably.', 'Free belly rubs today!'],
      ['The biggest berry is yours.', 'A full tummy & a full heart!', 'One extra hug for you ♡']
    ],
    letters: [
      [
        'You might have forgotten\nall the times you made someone smile.',
        'But someone still remembers\nhow much sweeter an ordinary day felt\njust because you were there.',
        'This year, may it be your turn to smile.'
      ],
      [
        'Imagine the kid you used to be\nsitting right beside you tonight,\nhelping you blow out that candle.',
        'Think of all the stories you could tell\nabout how you got here.',
        'May the dreams you still carry\ncome true, in your own time.'
      ],
      [
        'May this year bring you plenty of days\nwhen you glance at the clock and think,',
        '“I wish today could last a little longer.”',
        'And when you wake up tomorrow,\nmay there be something lovely\nwaiting for you all over again.'
      ],
      ['You don’t have to get everything right.', 'May you forgive yourself\nfor the days you could only do your best.', 'You can always begin again\nwithout blaming yourself.'],
      ['Among countless stars\nand all the stories in the universe,', 'I’m glad yours is one of them.\nMay you feel free to be yourself this year.', 'May love be gentle with you,\nand may you find many days worth remembering.', 'Happy birthday ✦']
    ]
  }
};

const byId = id => document.getElementById(id);
const scene = byId('scene');
const cats = [...document.querySelectorAll('.cat')];
const stars = [...document.querySelectorAll('.choice')];
const gift = byId('gift');
const sound = byId('sound');
const sky = birthdaySky(byId('sky'), byId('wick'));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let lang = 'th', currentStar = 0, cardURL, cardOperation = 0, pattern = [];
let catTimer, catIndex = [0,0], finaleTimer;
const finalIndex = stars.length;
// A wish lives only in memory for the current birthday journey.
let birthdayWish = '';
function letterParagraphs(index) {
  const original = words[lang].letters[index];
  if (index !== finalIndex || !birthdayWish) return original;
  const reply = lang === 'th' ? [
    'จักรวาลยังจำคำอธิษฐานของคุณได้นะ',
    '“' + birthdayWish + '”',
    'ขอให้สิ่งที่คุณหวังไว้ค่อย ๆ เป็นจริง\nและขอให้ทุกก้าวพาคุณเข้าใกล้ความสุข'
  ] : [
    'The universe remembers your wish.',
    '“' + birthdayWish + '”',
    'May what you wish for come true, in its own time.\nMay every step bring you closer to happiness.'
  ];
  return [...original.slice(0,-1), ...reply, original[original.length-1]];
}
const prologue = byId('prologue');
function dismissOpening() { prologue.hidden = true; }
if (motion.matches) dismissOpening();
else { setTimeout(dismissOpening, 3600); prologue.addEventListener('pointerdown', dismissOpening); }
motion.addEventListener('change', () => { if (motion.matches) dismissOpening(); });
function updateProgress() {
  byId('progress').textContent = words[lang].collected + ' · ' + stars.filter(s=>s.classList.contains('visited')).length + '/' + stars.length;
}

function labelSound(playing) {
  sound.setAttribute('aria-pressed',String(playing));
  sound.setAttribute('aria-label',playing ? words[lang].pause : words[lang].play);
  sound.title = sound.getAttribute('aria-label');
}
const music = birthdayMusic(labelSound);
sound.hidden = !music.supported;
sound.addEventListener('click',music.toggle);

function translate() {
  const t = words[lang];
  const finished = scene.classList.contains('complete');
  byId('star-title').dataset.text = finished ? 'finale' : 'sky';
  document.querySelector('#constellation p').dataset.text = finished ? 'lastLine' : 'select';
  document.documentElement.lang = lang;
  byId('language').textContent = lang === 'th' ? 'EN' : 'ไทย';
  byId('language').setAttribute('aria-label',lang === 'th' ? 'Read in English' : 'อ่านภาษาไทย');
  document.querySelectorAll('[data-text]').forEach(node => node.textContent = t[node.dataset.text]);
  document.querySelectorAll('[data-label]').forEach(node => {
    const visited = node.classList.contains('visited') ? ' · ' + t.read : '';
    node.setAttribute('aria-label', t[node.dataset.label] + visited);
  });
  labelSound(sound.getAttribute('aria-pressed') === 'true');
  updateProgress();
}
byId('language').addEventListener('click',() => {
  clearCats();
  lang = lang === 'th' ? 'en' : 'th';
  translate();
});
translate();

function clearCats() {
  clearTimeout(catTimer);
  cats.forEach(cat => cat.classList.remove('speaks'));
  byId('status').textContent = '';
}
cats.forEach((cat,i) => cat.addEventListener('click', () => {
  if (scene.dataset.scene === 'sending') return;
  clearCats();
  const lines = words[lang].cats[i];
  const text = lines[catIndex[i]++ % lines.length];
  const bubble = cat.querySelector('.bubble');
  bubble.textContent = byId('status').textContent = text;
  // Replaying a tap should also restart the speech animation.
  void bubble.offsetWidth;
  cat.classList.add('speaks');
  music.chime(i);
  catTimer = setTimeout(clearCats,2800);
}));
scene.addEventListener('pointerdown',e => {
  if (!e.target.closest('.glass, .pill')) sky.sprinkle(e.clientX,e.clientY);
});

function makeWish() {
  if (scene.dataset.scene !== 'wish') return;
  dismissOpening();
  clearCats();
  byId('blow').disabled = true;
  byId('candle').hidden = true;
  scene.dataset.scene = 'sending';
  byId('status').textContent = words[lang].answered;
  music.wish();
  sky.celebrate();
  // A little different for every wish. Keep this sky for all three cards.
  pattern = Array.from({length:42}, () => [Math.random(),Math.random(),Math.random()]);
  setTimeout(() => {
    byId('intro').hidden = true;
    byId('blow').hidden = true;
    byId('constellation').hidden = false;
    byId('replay').hidden = false;
    scene.dataset.scene = 'stars';
    byId('star-title').focus({preventScroll:true});
    byId('status').textContent = '';
  }, motion.matches ? 30 : 2870);
}
byId('blow').addEventListener('click',makeWish);
byId('candle').addEventListener('click',makeWish);
byId('replay').addEventListener('click',() => {
  if (scene.dataset.scene !== 'stars') return;
  clearTimeout(finaleTimer);
  birthdayWish = '';
  byId('final-letter').hidden = true;
  byId('choices').classList.remove('gathered');
  sky.reset();
  clearCats();
  scene.dataset.scene = 'wish';
  scene.classList.remove('complete');
  byId('constellation').hidden = true;
  byId('replay').hidden = true;
  byId('intro').hidden = false;
  byId('blow').disabled = false;
  byId('blow').hidden = false;
  byId('candle').hidden = false;
  stars.forEach(star => star.classList.remove('visited'));
  translate();
  byId('blow').focus({preventScroll:true});
});

function showLetter(index) {
  clearCats();
  currentStar = index;
  clearTimeout(finaleTimer);
  const star = stars[index];
  const t = words[lang];
  if (star) {
    star.classList.add('visited');
    star.setAttribute('aria-label',t['star'+index] + ' · ' + t.read);
  }
  updateProgress();
  gift.style.setProperty('--star',star ? getComputedStyle(star).color : '#ffd273');
  byId('another').textContent = index === finalIndex ? t.finish : t.another;
  byId('message').replaceChildren(...letterParagraphs(index).map(paragraph => {
    const p = document.createElement('p');
    p.textContent = paragraph;
    return p;
  }));
  music.chime(index);
  showPaper();
  sky.pause(true);
  gift.showModal();
  gift.scrollTop = 0;
}
function showPaper() {
  byId('souvenir').hidden = true;
  byId('letter').hidden = false;
  byId('error').hidden = true;
  byId('keep').disabled = false;
  gift.setAttribute('aria-labelledby','letter-title');
  gift.scrollTop = 0;
}
stars.forEach((star,i) => star.addEventListener('click',() => showLetter(i)));
byId('final-letter').addEventListener('click',()=>showLetter(finalIndex));
for (const id of ['close','another','done']) byId(id).addEventListener('click',() => gift.close());
gift.addEventListener('click',event => {
  const rect = gift.getBoundingClientRect();
  if (event.target === gift && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) gift.close();
});
gift.addEventListener('close',() => {
  cardOperation++;
  sky.pause(false);
  (stars[currentStar] || byId('final-letter')).focus({preventScroll:true});
  if (!scene.classList.contains('complete') && stars.every(star => star.classList.contains('visited'))) {
    scene.classList.add('complete');
    translate();
    byId('status').textContent = words[lang].finale + ' ' + words[lang].lastLine;
    byId('choices').classList.add('gathered');
    byId('final-letter').hidden = false;
    sky.finale(byId('star-title'));
    finaleTimer = setTimeout(() => {
      if (scene.classList.contains('complete') && !gift.open) showLetter(finalIndex);
    }, motion.matches ? 0 : 2350);
  }
  clearImage();
});
function clearImage() {
  if (cardURL) URL.revokeObjectURL(cardURL);
  cardURL = null;
  byId('postcard').removeAttribute('src');
  byId('download').removeAttribute('href');
}
byId('back').addEventListener('click',() => {
  showPaper();
  byId('keep').focus({preventScroll:true});
  clearImage();
});
byId('keep').addEventListener('click',async () => {
  const operation = ++cardOperation;
  byId('keep').disabled = true;
  byId('error').hidden = true;
  try {
    const paragraphs = letterParagraphs(currentStar);
    const personalized = currentStar === finalIndex && Boolean(birthdayWish);
    const blob = await renderCard(paragraphs, currentStar, personalized);
    if (operation !== cardOperation || !gift.open) return;
    cardURL = URL.createObjectURL(blob);
    const img = byId('postcard');
    img.alt = 'Happy Birthday. ' + paragraphs.join(' ');
    img.src = byId('download').href = cardURL;
    byId('download').download = ['Happy-Birthday-Rose.png','Happy-Birthday-Gold.png','Happy-Birthday-Sky.png','Happy-Birthday-Violet.png','Happy-Birthday-Universe.png'][currentStar];
    byId('letter').hidden = true;
    byId('souvenir').hidden = false;
    gift.setAttribute('aria-labelledby','photo-title');
    gift.scrollTop = 0;
    byId('back').focus({preventScroll:true});
  } catch {
    byId('error').hidden = false;
    byId('keep').disabled = false;
  }
});

// Draw the selected letter on the portrait artwork at print resolution.
// Wrap personal text without relying on spaces (including Thai and long emoji strings).
function wrapWishLine(ctx, text, width) {
  const segment = (s, granularity) => typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(lang, {granularity}).segment(s), item => item.segment)
    : (granularity === 'word' ? s.split(/(\s+)/u) : Array.from(s));
  const rows = []; let row = '';
  for (const word of segment(text, 'word')) {
    if (ctx.measureText(row + word).width <= width) { row += word; continue; }
    if (row.trim()) rows.push(row.trimEnd());
    row = '';
    for (const char of segment(word.trimStart(), 'grapheme')) {
      if (row && ctx.measureText(row + char).width > width) { rows.push(row); row = ''; }
      row += char;
    }
  }
  if (row.trim()) rows.push(row.trimEnd());
  return rows.length ? rows : [''];
}
function personalCardLayout(ctx, paragraphs) {
  let lines, step, gap, height, size;
  for (size=38; size>=14; size--) {
    ctx.font = '500 '+size+'px Mali, sans-serif';
    lines = paragraphs.map(p => p.replace(/\s+/gu,' ').trim()).map(p => wrapWishLine(ctx,p,850));
    step = size*1.55; gap = size*.62;
    height = (lines.flat().length-1)*step + (lines.length-1)*gap;
    if (height <= 545) break;
  }
  return {lines,step,gap,size:Math.max(14,size),height};
}
async function renderCard(paragraphs, index, personalized = false) {
  const art = new Image();
  art.src = './assets/portrait.webp';
  await Promise.all([art.decode(), document.fonts.load('670 124px Dancing'), document.fonts.load('500 36px Mali')]);
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  c.width = 1080;
  c.height = 1920;
  ctx.drawImage(art,0,0,c.width,c.height);
  const tone = ['#ffb39e','#ffd579','#9de9f4','#d7b6ff','#ffd579'][index];
  for (const [x,y,s] of pattern) {
    const px = 36 + x * 1008, py = 100 + y * 830;
    if (px > 130 && px < 950 && py > 175) continue;
    ctx.beginPath();
    ctx.arc(px,py,s * 2.6+.7,0,Math.PI*2);
    ctx.fillStyle = s > .5 ? tone : '#ffe6a2';
    ctx.fill();
  }
  // The same star and the same lines as the opened letter, without any URL or signature.
  ctx.save();
  ctx.translate(540,179);
  ctx.rotate(-.12);
  ctx.fillStyle = tone;
  ctx.shadowColor = tone;
  ctx.shadowBlur = 27;
  ctx.beginPath();
  for (let i=0;i<10;i++) {
    const a = Math.PI*i/5 - Math.PI/2;
    const r = i%2 ? 19 : 39;
    ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.shadowColor = '#091434';
  ctx.shadowBlur = 9;
  ctx.fillStyle = '#fff0c0';
  ctx.font = '670 116px Dancing';
  ctx.fillText('Happy Birthday',540,345,690);

  if (personalized) {
    const {lines,step,gap,size,height}=personalCardLayout(ctx,paragraphs);
    ctx.font='500 '+size+'px Mali, sans-serif';
    let y=690-height/2;
    lines.forEach((part,i)=>{
      ctx.fillStyle=(i===lines.length-1||i===lines.length-3)?tone:'#fff7df';
      part.forEach(line=>{ctx.fillText(line,540,y);y+=step;});
      y+=gap;
    });
  } else {
  const lines = paragraphs.map(p => p.split('\n'));
  const count = lines.flat().length;
  const step = Math.min(69,437/count);
  let size = Math.min(41,step*.63);
  ctx.font = '500 '+size+'px Mali';
  size *= Math.min(1,846/Math.max(...lines.flat().map(s=>ctx.measureText(s).width)));
  ctx.font = '500 '+size+'px Mali';
  let y = 658 - ((count-1)*step + (lines.length-1)*26)/2;
  lines.forEach((part,i) => {
    ctx.fillStyle = i === lines.length-1 ? tone : '#fff7df';
    part.forEach(line => {
      ctx.fillText(line,540,y);
      y += step;
    });
    y += 26;
  });

  }

  ctx.translate(546,1197);
  const halo = ctx.createRadialGradient(0,-29,1,0,-29,138);
  halo.addColorStop(0,'#fff193ef');
  halo.addColorStop(.23,'#ffbd3b94');
  halo.addColorStop(1,'#ff922000');
  ctx.fillStyle = halo;
  ctx.fillRect(-145,-180,290,300);
  ctx.shadowColor = '#ffb130';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#ffca55';
  ctx.fill(new Path2D('M0 12 C-30 7 -3 -34 1 -66 C6 -25 33 2 0 12Z'));
  ctx.fillStyle = '#ffffdd';
  ctx.fill(new Path2D('M0 12 C-17 8 -4 -17 0 -37 C3 -17 20 8 0 12Z'));
  return new Promise((resolve,reject) => c.toBlob(blob => blob ? resolve(blob) : reject(), 'image/png'));
}
