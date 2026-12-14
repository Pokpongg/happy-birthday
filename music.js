// A small, local music box. No audio files, microphone or network connection.
function birthdayMusic(change) {
  const Engine = window.AudioContext || window.webkitAudioContext;
  let context, master, musicBus, effectBus, limiter, timer, playing = false, muted = false, position = 0, origin;
  let revision = 0, cleanupTimer, active = false, lastChime = -Infinity;
  const voices = new Set();
  const beat = .72;
  let keys, bass, strings, bells;
  const tune = [
    // Pickup, then eight bars of Happy Birthday.
    [0,60],[.68,60],[1,62],[2,60],[3,65],[4,64],
    [6,60],[6.68,60],[7,62],[8,60],[9,67],[10,65],
    [12,60],[12.68,60],[13,72],[14,69],[15,65],[16,64],[17,62],
    [18,70],[18.68,70],[19,69],[20,65],[21,67],[22,65],
    // A quieter answering phrase.
    [25,69],[26.5,72],[27,76],[28,74],[29.5,72],[30,69],
    [31,67],[32,65],[33,64],[34,67],[35.5,69],[36,72],
    [37,74],[38,72],[39,69],[40,67],[41,65],[42,62],
    [43,60],[44,64],[45,67],[46,65],[47,72],[48,77]
  ].map(([at,note],i) => ({
    at:at+(i%3)*.009,note,part:'keys',
    level:(at<25?.118:.098)*(at%3===1?1.08:at%1?.76:.94)
  }));
  // F major, 3/4. Let the first phrase breathe before the strings enter.
  const chords = [
    [41,48,57,60],[40,48,55,60],[36,46,52,55],[41,48,57,60],
    [45,53,57,60],[34,41,53,58],[36,43,52,58],[41,48,57,60],
    [38,45,53,60],[34,41,50,57],[36,43,52,58],[45,52,57,60],
    [34,41,53,57],[43,50,53,58],[36,43,52,58],[41,48,57,60]
  ];
  chords.forEach(([root,fifth,third,top],bar) => {
    const t=1+3*bar;
    tune.push({at:t,note:root,level:.064,part:'bass'});
    const roll=bar%2 ? [fifth,top,third] : [fifth,third,top];
    roll.forEach((note,i)=>tune.push({at:t+[.53,1.05,2.04][i],note,
      level:[.033,.039,.026][i],part:'keys'}));
    if(bar>=2) [third,top].forEach((note,i)=>tune.push({
      at:t+.04*i,note,part:'strings',level:bar<4?.012:bar<8?.021:.016
    }));
  });
  // A glockenspiel answers the long notes, then a soft F6/9 turnaround.
  for(const [at,note] of [[5,79],[5.5,76],[11,81],[11.5,77],[23,84],[24,81],[36.5,79],[48.5,84],[49.5,81],[50,79]]){
    tune.push({at,note,part:'bells',level:.021});
  }
  for(const [at,note] of [[49,41],[49.55,48],[50.1,57],[51,62],[52,60]]){
    tune.push({at,note,part:note<48?'bass':'keys',level:.038});
  }
  tune.sort((a,b) => a.at - b.at);

  // Keep one audio graph throughout the experience; scene changes never rebuild it.
  function init() {
    if (context) return;
    context = new Engine({latencyHint:'playback'});
    master = context.createGain();
    musicBus = context.createGain();
    effectBus = context.createGain();
    limiter = context.createDynamicsCompressor();
    master.gain.value = 0;
    musicBus.gain.value = .52;
    effectBus.gain.value = .22;
    limiter.threshold.value = -18;
    limiter.knee.value = 18;
    limiter.ratio.value = 5;
    limiter.attack.value = .006;
    limiter.release.value = .24;
    // A short stereo room with no feedback. Keep the bass centered.
    function seat(pan) {
      if (!context.createStereoPanner) return musicBus;
      const node=context.createStereoPanner();
      node.pan.value=pan; node.connect(musicBus);
      return node;
    }
    keys=seat(-.09); bass=musicBus; strings=seat(.22); bells=seat(.34);
    const room=context.createConvolver();
    const ir=context.createBuffer(2,Math.floor(context.sampleRate*1.45),context.sampleRate);
    for(let channel=0;channel<2;channel++){
      const data=ir.getChannelData(channel);
      let v=0;
      for(let i=Math.floor(.026*ir.sampleRate);i<data.length;i++){
        v=.72*v+.28*(Math.random()*2-1);
        data[i]=v*(1-i/data.length)**3;
      }
    }
    room.buffer=ir;
    const wet=context.createGain(); wet.gain.value=.17;
    musicBus.connect(room).connect(wet).connect(limiter);
    musicBus.connect(limiter);
    effectBus.connect(limiter);
    limiter.connect(master);
    master.connect(context.destination);
  }
  function ring(midi, when, gain, effect = false, part = "keys") {
    if (!active || context.state !== 'running') return;
    const frequency = 440 * Math.pow(2,(midi - 69) / 12);
    const pad=part==='strings', bell=part==='bells', low=part==='bass';
    const output=effect?effectBus:pad?strings:bell?bells:low?bass:keys;
    const length=effect?1.1:pad?2.95:low?2.55:bell?2.3:1.95;
    const harmonics=effect?[[1,1,1],[2,.10,.5]]:
      pad?[[.997,.6,1],[1.003,.55,1],[2,.14,.95]]:
      bell?[[1,1,1],[2.01,.14,.5]]:
      [[1,1,1],[2.001,low?.4:.23,.72],[3.005,.08,.44],[4.01,.022,.3]];
    for (const [ratio,volume,tail] of harmonics) {
      if (voices.size >= 64) break;
      const oscillator = context.createOscillator();
      oscillator.frequency.value = frequency * ratio;
      const envelope = context.createGain();
      const level = envelope.gain, end = when + length * tail;
      level.setValueAtTime(.00001,when);
      level.linearRampToValueAtTime(gain * volume,when + (effect ? .075 : pad ? .58 : low ? .08 : .032));
      if (!effect) level.exponentialRampToValueAtTime(gain*volume*(pad?.82:.33),
        when+length*tail*(pad?.7:.34));
      level.exponentialRampToValueAtTime(.00001,end);
      level.linearRampToValueAtTime(0,end + .025);
      oscillator.connect(envelope).connect(output);
      const voice = {oscillator,envelope};
      voices.add(voice);
      oscillator.onended = () => {
        voices.delete(voice);
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(when);
      oscillator.stop(end + .035);
    }
  }
  function clearVoices() {
    for (const {oscillator,envelope} of voices) {
      try { oscillator.stop(); } catch {}
      oscillator.disconnect(); envelope.disconnect();
    }
    voices.clear();
  }
  function schedule() {
    if (!active || !playing || document.hidden || context.state !== 'running') return;
    const now = context.currentTime;
    const loop = 54*beat;
    if (now > origin + loop) {
      origin += Math.floor((now-origin)/loop)*loop;
      position = 0;
    }
    // Skip stale events; never schedule a burst to catch up after a UI stall.
    while (origin + tune[position].at * beat < now + .65) {
      const event = tune[position++];
      const when = origin + event.at * beat;
      if (when >= now + .012) ring(event.note,when,event.level,false,event.part);
      if (position === tune.length) { position = 0; origin += loop; }
    }
  }
  function fade(value, seconds = .20) {
    if (!master) return;
    const g = master.gain, now = context.currentTime;
    if (typeof g.cancelAndHoldAtTime === 'function') g.cancelAndHoldAtTime(now);
    else { const current = g.value; g.cancelScheduledValues(now); g.setValueAtTime(current,now); }
    g.linearRampToValueAtTime(value,now+seconds);
  }
  function silence() {
    const g=master.gain, now=context.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(0,now);
  }
  function pause(suspend = false) {
    const token = ++revision;
    active = false;
    clearInterval(timer); clearTimeout(cleanupTimer);
    if (!context) return;
    fade(0,.16);
    cleanupTimer = setTimeout(() => {
      if (token !== revision) return;
      silence(); clearVoices();
      if (suspend && document.hidden) context.suspend().catch(()=>{});
    },210);
  }
  function resume(delay = .15) {
    const token = ++revision;
    clearInterval(timer); clearTimeout(cleanupTimer);
    active = false;
    // Clear frozen or already-scheduled notes before resuming the audio clock.
    silence(); clearVoices();
    context.resume().then(() => {
      if (token !== revision || !playing || document.hidden) return;
      active = true; lastChime = -Infinity;
      origin = context.currentTime + Math.max(.12,delay);
      position = 0;
      fade(.8,.35);
      schedule();
      timer = setInterval(schedule,70);
    }).catch(() => { if(token === revision) stop(); });
  }
  function start(delay) {
    if (!Engine || playing) return;
    try {
      init();
      playing = true; change(true);
      if (!document.hidden) resume(delay);
    } catch { stop(); }
  }
  function stop() {
    playing = false;
    pause();
    change(false);
  }
  function visibility() {
    if (!context || !playing) return;
    if (document.hidden) pause(true);
    else resume();
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',() => { if (playing) pause(true); });
  window.addEventListener('pageshow',event => { if(event.persisted && playing && !document.hidden) resume(); });
  return {
    supported: Boolean(Engine),
    toggle() { muted = playing; if (playing) stop(); else start(.15); },
    wish() { if (!muted && !playing) start(.8); },
    chime(index) {
      if (!playing || !active || document.hidden || context.state !== 'running') return;
      const now=context.currentTime;
      if(now-lastChime < .3) return;
      lastChime=now;
      ring([72,76,79,81,84][index] || 72,now+.06,.045,true);
    }
  };
}
