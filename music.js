// A small, local music box. No audio files, microphone or network connection.
function birthdayMusic(change) {
  const Engine = window.AudioContext || window.webkitAudioContext;
  let context, master, timer, playing = false, muted = false, position = 0, origin;
  const beat = .66;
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
  ].map(([at,note]) => ({at,note,level:.12}));
  const chords = [
    [41,48,57],[36,48,55],[36,46,52],[41,48,57],
    [41,48,57],[34,46,53],[36,48,52],[41,48,57],
    [38,45,53],[34,41,50],[36,43,52],[41,48,57],
    [34,41,53],[38,45,53],[36,43,52],[41,48,57]
  ];
  chords.forEach((chord,bar) => {
    [0,1,1.5,2].forEach((offset,i) => {
      tune.push({at:1+3*bar+offset,note:chord[[0,1,2,1][i]],level:i ? .038 : .067});
    });
  });
  tune.sort((a,b) => a.at - b.at);

  function ring(midi, when, gain) {
    const frequency = 440 * Math.pow(2,(midi - 69) / 12);
    const length = midi < 50 ? 2.25 : 1.95;
    for (const [ratio,volume,tail] of [[1,1,1],[2.003,.22,.53],[3.014,.07,.28]]) {
      const oscillator = context.createOscillator();
      oscillator.frequency.value = frequency * ratio;
      const envelope = context.createGain();
      const level = envelope.gain;
      level.setValueAtTime(0,when);
      level.linearRampToValueAtTime(gain * volume,when + .018);
      level.exponentialRampToValueAtTime(.00001,when + length*tail);
      oscillator.connect(envelope).connect(master);
      oscillator.start(when);
      oscillator.stop(when + length*tail + .01);
    }
  }

  function schedule() {
    const now = context.currentTime;
    // Don't play a backlog of notes if a browser suspends timers.
    if (now > origin + 54*beat) { origin = now; position = 0; }
    while (origin + tune[position].at * beat < now + .24) {
      const event = tune[position++];
      const when = origin + event.at * beat;
      if (when >= now - .02) ring(event.note,Math.max(when,now),event.level);
      if (position === tune.length) { position = 0; origin += 54*beat; }
    }
  }
  function fade(value) {
    const g = master.gain;
    g.cancelScheduledValues(context.currentTime);
    g.setTargetAtTime(value, context.currentTime, .055);
  }
  function start(delay) {
    if (!Engine || playing) return;
    try {
      context ||= new Engine();
      context.resume().catch(stop);
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      fade(.55);
      origin = context.currentTime + delay;
      position = 0;
      playing = true;
      change(true);
      schedule();
      timer = setInterval(schedule, 110);
    } catch { stop(); }
  }
  function stop() {
    clearInterval(timer);
    playing = false;
    if (master) {
      fade(0);
      const old = master;
      setTimeout(() => old.disconnect(),500);
    }
    change(false);
  }
  function visibility() {
    if (!context || !playing) return;
    if (document.hidden) context.suspend().catch(()=>{});
    else context.resume().catch(stop);
  }
  document.addEventListener('visibilitychange',visibility);
  return {
    supported: Boolean(Engine),
    toggle() { muted = playing; if (playing) stop(); else start(.1); },
    wish() { if (!muted && !playing) start(.8); },
    chime(index) {
      if (playing) ring([81,84,86,89,93][index] || 81,context.currentTime+.02,.058);
    }
  };
}
