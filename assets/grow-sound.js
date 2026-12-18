/* Optional gentle sound for Grow Mode, made live with the browser's audio (no audio files).
   Off until the player turns it on; it follows the state of the forest. */
(function () {
  var G = window.keGrow;
  if (!G) return;
  var btn = G.panel.querySelector('[data-grow="sound"]');
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!btn || !AC) { if (btn) btn.hidden = true; return; }
  var ctx, master, wind, river, rain, on = false, timer;
  function noise(filterType, freq, q) {
    var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), i;
    for (i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q || 0.7;
    var g = ctx.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(master); src.start();
    return g;
  }
  function blip(freq, dur, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 1.35, t + dur * 0.5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function update() {
    if (!on || !ctx) return;
    var s = G.state(), t = ctx.currentTime + 0.5;
    wind.gain.linearRampToValueAtTime(0.05 + 0.06 * Math.min(1, s.land), t);
    river.gain.linearRampToValueAtTime(0.015 + 0.07 * s.water, t);
    rain.gain.linearRampToValueAtTime(s.season === 'monsoon' ? 0.07 : 0, t);
    if (s.fire) { blip(90 + Math.random() * 200, 0.05, 0.03); }
    else if (s.night) { if (s.land > 0.2 && Math.random() < 0.7) { blip(4200, 0.07, 0.012); setTimeout(function () { if (on) blip(4200, 0.07, 0.012); }, 120); } }
    else if (s.land > 0.15 && Math.random() < 0.15 + 0.5 * s.land) { var f = 2200 + Math.random() * 1600; blip(f, 0.12, 0.03); if (Math.random() < 0.5) setTimeout(function () { if (on) blip(f * 1.12, 0.1, 0.025); }, 150); }
  }
  function start() {
    if (!ctx) {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      wind = noise('lowpass', 500, 0.5); river = noise('bandpass', 1400, 0.8); rain = noise('highpass', 3000, 0.5);
    }
    if (ctx.resume) ctx.resume();
    on = true; clearInterval(timer); timer = setInterval(update, 1000); update();
  }
  function stop() { on = false; clearInterval(timer); if (ctx && ctx.suspend) ctx.suspend(); }
  btn.addEventListener('click', function () { if (on) stop(); else start(); btn.setAttribute('aria-pressed', String(on)); });
  new MutationObserver(function () { if (G.panel.hasAttribute('hidden') && on) { stop(); btn.setAttribute('aria-pressed', 'false'); } }).observe(G.panel, { attributes: true, attributeFilter: ['hidden', 'open'] });
})();
