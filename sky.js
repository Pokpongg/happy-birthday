// All paths are relative to the visible sky, so turning a phone won't move the wick.
function birthdaySky(canvas, wick) {
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  let w, h, unit, origin, frame, last = 0, start = -Infinity, paused = false;
  let bursts = [], taps = [], gathering = null;
  const stars = Array.from({ length: 82 }, (_,i) => ({
    x: Math.random(), y: Math.random() * .54,
    r: i % 9 ? .55 + Math.random() * .94 : 1.7 + Math.random() * 2.7,
    phase: Math.random() * tau, speed: .7 + Math.random() * 1.5
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect(), tip = wick.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    unit = Math.min(w, h);
    origin = [tip.left - rect.left, tip.top - rect.top];
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    if (reduce.matches) draw(performance.now());
  }

  function glint(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (r < 1.8) {
      ctx.arc(x, y, r, 0, tau);
    } else {
      ctx.moveTo(x, y - r * 1.35);
      ctx.quadraticCurveTo(x + .1*r, y - .15*r, x+r, y);
      ctx.quadraticCurveTo(x + .1*r, y + .15*r, x, y + r*1.35);
      ctx.quadraticCurveTo(x - .1*r, y + .15*r, x-r, y);
      ctx.quadraticCurveTo(x - .1*r, y - .15*r, x, y - r*1.35);
    }
    ctx.fill();
  }

  function night(t) {
    for (const s of stars) {
      const brightness = .5 + .5 * Math.sin(s.phase + t * s.speed);
      const center = Math.abs(s.x - .5) < .29 && s.y < .4;
      const wave = Math.max(0, 1-Math.abs((t*1000-start)-1200)/1100);
      ctx.globalAlpha = Math.min(1,(.13 + .78 * brightness) * (center ? .35 : 1) + wave*.75);
      glint(w * s.x, h * s.y, s.r * (.55 + .5 * brightness), '#ffe19e');
    }
    if (reduce.matches) return;
    // A shooting star high above the lettering, every few seconds.
    const cycle = (t + 4) % 10;
    if (cycle < 1.35) {
      const p = cycle / 1.35;
      const x = w * (.84 - .54 * p), y = h * (-.03 + .2 * p);
      const tail = ctx.createLinearGradient(x, y, x + unit * .21, y - unit * .07);
      tail.addColorStop(0, '#ffefbd');
      tail.addColorStop(1, '#fff3bc00');
      ctx.globalAlpha = .8 * Math.sin(p * Math.PI);
      ctx.strokeStyle = tail;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x + unit*.21,y - unit*.07);
      ctx.stroke();
      glint(x, y, 4, '#ffefbd');
    }
  }

  function trail(t) {
    const [x, y] = origin;
    if (t > .28 && t < 1.65) {
      const p = (t - .28) / 1.37;
      ctx.globalAlpha = .53 * Math.sin(p * Math.PI);
      ctx.lineWidth = 2 + p * 2;
      ctx.strokeStyle = '#f7e6ce';
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const k = (i / 36 + p * p) / 2;
        ctx.lineTo(x + Math.sin(12 * k - p * 5) * unit * .024 * k, y - h * .23 * k * Math.sqrt(p));
      }
      ctx.stroke();
    }
    if (t < .3 || t > 1.47) return;
    for (let i = 30; i >= 0; i--) {
      const p = t - .3 - i * .013;
      if (p < 0 || p > .88) continue;
      const f = p / .88;
      const u = x + Math.sin(tau * f) * unit * .07 * Math.sin(Math.PI * f);
      const v = y + (h * .21 - y) * f;
      ctx.globalAlpha = 1 - i / 31;
      glint(u, v, i === 0 ? 11 : 2.8 - i * .065, '#ffe297');
    }
  }

  function burst(time, x, y, color, heart = false, scale = 1) {
    const sparks = Array.from({ length: heart ? 94 : 50 }, (_,i) => {
      const a = tau * i / (heart ? 94 : 50);
      const speed = heart ? .95 + Math.random() * .06 : .47 + Math.random() * .5;
      const dx = heart ? Math.sin(a)**3 : Math.cos(a);
      const dy = heart ? (-13*Math.cos(a) + 5*Math.cos(2*a) + 2*Math.cos(3*a) + Math.cos(4*a))/16 : Math.sin(a);
      return {dx: dx*speed,dy: dy*speed, life: .9 + Math.random() * .7, color: i%3 ? color : '#fff1bf'};
    });
    bursts.push({time,x,y,sparks,scale});
  }

  function fireworks(now) {
    bursts = bursts.filter(b => now - b.time < 1700);
    for (const b of bursts) {
      const seconds = (now - b.time) / 1000;
      if (seconds < 0) continue;
      const radius = unit * .19 * b.scale;
      const dist = radius * (1 - Math.exp(-3 * seconds));
      const prev = radius * (1 - Math.exp(-3 * Math.max(0, seconds - .055)));
      const fall = seconds * seconds * unit * .045;
      for (const s of b.sparks) {
        const p = seconds / s.life;
        if (p > 1) continue;
        const x = b.x * w + dist * s.dx, y = b.y * h + dist * s.dy + fall;
        ctx.globalAlpha = 1 - p * p;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.6 * (1 - p) + .3;
        ctx.beginPath();
        ctx.moveTo(b.x*w + prev*s.dx, b.y*h + prev*s.dy + fall*.92);
        ctx.lineTo(x,y);
        ctx.stroke();
        glint(x, y, 2.8 * (1 - p), '#fff9db');
      }
    }
    taps = taps.filter(b => now - b.time < 900);
    for (const b of taps) {
      const p = (now - b.time) / 900;
      ctx.globalAlpha = 1 - p;
      for (let i = 0; i < 8; i++) {
        glint(b.x + Math.cos(i * tau / 8) * p * 47, b.y + Math.sin(i * tau / 8) * p * 42 - p * 25,
          4 * (1 - p/2), '#ffdf89');
      }
    }
  }

  // Sample text into a constellation; stars fly in, then reveal the real heading.
  function gather(title) {
    const rect = title.getBoundingClientRect(), base = canvas.getBoundingClientRect();
    const width = Math.min(rect.width*.85, unit*.84), height = Math.max(24, Math.min(rect.height, unit*.12));
    const off = document.createElement('canvas');
    off.width = Math.ceil(width); off.height = Math.ceil(height);
    const ink = off.getContext('2d');
    ink.font = 'bold '+Math.floor(height*.88)+'px Georgia';
    ink.textAlign = 'center'; ink.textBaseline = 'middle'; ink.fillStyle = '#fff';
    ink.fillText('Happy Birthday', width/2, height/2, width);
    const data = ink.getImageData(0,0,off.width,off.height).data;
    const points = [], step = Math.max(3,Math.round(width/125));
    for(let y=0;y<off.height;y+=step) for(let x=0;x<off.width;x+=step) {
      if(data[(y*off.width+x)*4+3]>140) points.push({
        x: (rect.left-base.left+rect.width/2-width/2+x)/w,
        y: (rect.top-base.top+rect.height/2-height/2+y)/h,
        sx:Math.random(),sy:Math.random()*.58
      });
    }
    gathering = {time:performance.now(),points};
  }
  function drawGather(now) {
    if(!gathering) return;
    const elapsed = now-gathering.time;
    if(elapsed>2250) { gathering=null; return; }
    const p=Math.min(1,elapsed/1350), e=1-Math.pow(1-p,3);
    ctx.globalAlpha=Math.min(1,elapsed/220)*Math.min(1,(2250-elapsed)/420);
    for(const s of gathering.points) glint(w*(s.sx+(s.x-s.sx)*e),h*(s.sy+(s.y-s.sy)*e),1.45,'#ffe6a5');
  }
  function draw(now) {
    ctx.clearRect(0,0,w,h);
    night(now / 1000);
    if (!reduce.matches) {
      trail((now - start) / 1000);
      fireworks(now);
      drawGather(now);
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const step = now - start < 4400 || taps.length || gathering || bursts.length ? 16 : 50;
    if (now - last >= step) {
      draw(now);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    if (document.hidden || paused) return;
    if (reduce.matches) draw(performance.now());
    else frame = requestAnimationFrame(tick);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',resume);
  reduce.addEventListener('change',resume);
  resume();

  return {
    finale(title) {
      if (reduce.matches) return;
      if(title) gather(title);
      const now = performance.now();
      burst(now + 100,.13,.17,'#ffd384',true,.5);
      burst(now + 450,.87,.17,'#ffc091',true,.5);
    },
    celebrate() {
      if (reduce.matches) return;
      start = performance.now();
      burst(start + 1180, .5, .21, '#ffd172', true, 1.02);
      burst(start + 1430, .2, .27, '#ffa893', false, .81);
      burst(start + 1670, .8, .19, '#a5eaff', false, .85);
      burst(start + 1970, .33, .11, '#f6c8ff', false, .53);
      burst(start + 2220, .68, .29, '#ffde8f', false, .62);
    },
    sprinkle(x, y) {
      if (!reduce.matches) taps = [...taps.slice(-5), {x, y, time: performance.now()}];
    },
    reset() { start = -Infinity; bursts = []; taps = []; gathering = null; },
    pause(value) { paused = value; resume(); }
  };
}
