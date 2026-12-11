/* Project Code Octave: a tiny sound engine on the Web Audio API. Nothing plays until the learner taps,
   and everything goes through one quiet master level and a safety limiter. */
(function () {
  'use strict';
  var ctx = null, master = null, active = [], pinkBuf = null, whiteBuf = null;

  function supported() { return !!(window.AudioContext || window.webkitAudioContext); }

  function get() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10; limiter.knee.value = 0; limiter.ratio.value = 20;
      limiter.attack.value = 0.003; limiter.release.value = 0.1;
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(limiter);
      limiter.connect(ctx.destination);
    }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    return ctx;
  }

  function keep(node) {
    active.push(node);
    node.onended = function () { var i = active.indexOf(node); if (i >= 0) active.splice(i, 1); };
  }

  function stopAll() {
    active.slice().forEach(function (n) { try { n.stop(); } catch (e) { /* already stopped */ } });
    active = [];
  }

  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  // a soft keys-like note: triangle body plus a quiet sine an octave up
  function note(midi, when, dur, vol) {
    var c = get(); if (!c) return;
    var t = c.currentTime + (when || 0), v = vol || 0.3, d = dur || 0.6;
    var env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(v, t + 0.01);
    env.gain.exponentialRampToValueAtTime(v * 0.4, t + 0.3);
    env.gain.setValueAtTime(v * 0.4, t + Math.max(0.31, d));
    env.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25);
    env.connect(master);
    [['triangle', 1, 1], ['sine', 2, 0.2]].forEach(function (o) {
      var osc = c.createOscillator(), g = c.createGain();
      osc.type = o[0]; osc.frequency.value = freq(midi) * o[1]; g.gain.value = o[2];
      osc.connect(g); g.connect(env);
      osc.start(t); osc.stop(t + d + 0.3);
      keep(osc);
    });
  }

  function chord(midis, when, dur) { midis.forEach(function (m) { note(m, when, dur, 0.2); }); }

  function noiseBuffer(c, pink) {
    var len = Math.floor(c.sampleRate * 2), buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      if (!pink) { data[i] = w; continue; }
      // Paul Kellet's pink-noise filter
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    return buf;
  }

  function noiseHit(when, dur, filterType, hz, vol) {
    var c = get(); if (!c) return;
    whiteBuf = whiteBuf || noiseBuffer(c, false);
    var t = c.currentTime + (when || 0);
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = whiteBuf; f.type = filterType; f.frequency.value = hz;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.02);
    keep(src);
  }

  function kick(when) {
    var c = get(); if (!c) return;
    var t = c.currentTime + (when || 0), osc = c.createOscillator(), g = c.createGain();
    osc.frequency.setValueAtTime(150, t); osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + 0.4);
    keep(osc);
  }
  function snare(when) { noiseHit(when, 0.18, 'bandpass', 1800, 0.6); note(55, when, 0.05, 0.12); }
  function hat(when) { noiseHit(when, 0.05, 'highpass', 7000, 0.35); }

  // pink noise through one peaking EQ band (flat when boosted is false); opts.when delays it
  function playEq(opts) {
    var c = get(); if (!c) return;
    pinkBuf = pinkBuf || noiseBuffer(c, true);
    var t = c.currentTime + (opts.when || 0), secs = opts.seconds || 2.5;
    var src = c.createBufferSource(), eq = c.createBiquadFilter(), g = c.createGain();
    src.buffer = pinkBuf; src.loop = true;
    eq.type = 'peaking'; eq.frequency.value = opts.hz || 1000; eq.Q.value = 1.4; eq.gain.value = opts.boosted ? (opts.gainDb || 9) : 0;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
    g.gain.setValueAtTime(0.5, t + secs - 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
    src.connect(eq); eq.connect(g); g.connect(master);
    src.start(t); src.stop(t + secs + 0.05);
    keep(src);
  }

  function now() { var c = get(); return c ? c.currentTime : 0; }

  window.OctaveAudio = { supported: supported, start: get, now: now, note: note, chord: chord, kick: kick, snare: snare, hat: hat, playEq: playEq, stopAll: stopAll, freq: freq };
})();
