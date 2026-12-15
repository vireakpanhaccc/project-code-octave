/* Project Code Octave: a small sound engine on the Web Audio API. Nothing plays until the learner taps,
   and everything goes through one quiet master level and a safety limiter.

   Real instrument samples load in the background as soon as the page opens:
   - piano: Salamander Grand Piano by Alexander Holm, CC BY 3.0, one note every three semitones from C2 to C6,
     trimmed to 3.5 s, made mono and levelled; notes in between are pitched from the nearest sample;
   - drums: kick, snare and closed hi-hat from the Versilian Community Sample Library, CC0, trimmed.
   Until they are ready, or if they cannot load, simple synth tones play instead. Credits: docs/audio/CREDITS.md */
(function () {
  'use strict';
  var ctx = null, master = null, active = [], pinkBuf = null, whiteBuf = null;

  // ---- the sample set
  var PIANO = ['C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6'];
  var DRUMS = { kick: 0.9, snare: 0.55, hat: 0.3 }; // name: level
  var PIANO_GAIN = 3.5; // the samples sit near -19 LUFS; this puts a note at vol 0.3 close to the old tone's level
  var STEP = { C: 0, Ds: 3, Fs: 6, A: 9 };
  function midiOf(name) { var m = /^(C|Ds|Fs|A)(\d)$/.exec(name); return 12 * (Number(m[2]) + 1) + STEP[m[1]]; }
  var PIANO_MIDI = PIANO.map(midiOf);
  function files() { return PIANO.map(function (n) { return 'piano-' + n + '.mp3'; }).concat(Object.keys(DRUMS).map(function (d) { return d + '.wav'; })); }

  // nearest sample and the playback rate that turns it into this note (never more than 1.5 semitones away inside C2-C6)
  function pick(midi) {
    var best = 0;
    for (var i = 1; i < PIANO_MIDI.length; i++) if (Math.abs(PIANO_MIDI[i] - midi) < Math.abs(PIANO_MIDI[best] - midi)) best = i;
    return { name: 'piano-' + PIANO[best], rate: Math.pow(2, (midi - PIANO_MIDI[best]) / 12) };
  }

  // ---- loading: 'loading' -> 'samples', or 'tones' when this browser or network can't
  var bufs = {}, offsets = {}, state = 'tones', listeners = [], waitingForContext = [];
  function setState(s) { state = s; listeners.slice().forEach(function (fn) { try { fn(s); } catch (e) { /* a page's listener */ } }); }
  function onStatus(fn) { listeners.push(fn); fn(state); }
  function ready() { return state === 'samples' && !!ctx; }

  // where the first real sound starts, so a decoder's padding never puts piano and drums out of time
  function onsetOf(buf) {
    var d = buf.getChannelData(0), n = Math.min(d.length, Math.floor(buf.sampleRate * 0.3)), peak = 0, i;
    for (i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
    if (!peak) return 0;
    for (i = 0; i < n; i++) if (Math.abs(d[i]) > peak * 0.03) break;
    return Math.max(0, (i - 44) / buf.sampleRate);
  }

  function decodeWith(c, ab, done, fail) {
    try {
      var p = c.decodeAudioData(ab, done, fail); // callback form also works on older Safari
      if (p && p.then) p.then(null, function () { /* reported through fail */ });
    } catch (e) { fail(e); }
  }

  function preload() {
    var base = null;
    try {
      var me = document.currentScript;
      if (me && me.src) base = new URL('../audio/', me.src).href;
    } catch (e) { base = null; }
    var O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!base || typeof window.fetch !== 'function' || !supported()) return;
    var decoder = null;
    try { if (O) decoder = new O(1, 1, 44100); } catch (e) { decoder = null; } // decodes before any tap, with no autoplay rules
    setState('loading');
    var list = files(), left = list.length, failed = false;
    function fail() { if (!failed) { failed = true; setState('tones'); } }
    list.forEach(function (f) {
      window.fetch(base + f).then(function (r) {
        if (!r.ok) throw new Error(f + ': ' + r.status);
        return r.arrayBuffer();
      }).then(function (ab) {
        function decode(c) {
          decodeWith(c, ab, function (buf) {
            var key = f.replace(/\.(mp3|wav)$/, '');
            bufs[key] = buf; offsets[key] = onsetOf(buf);
            if (--left === 0 && !failed) setState('samples');
          }, fail);
        }
        if (decoder) decode(decoder); else if (ctx) decode(ctx); else waitingForContext.push(decode);
      }).then(null, fail);
    });
  }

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
      waitingForContext.splice(0).forEach(function (decode) { decode(ctx); });
    }
    // iOS can leave the context 'interrupted' (after a call or Siri), not only 'suspended'
    if (ctx.state !== 'running' && ctx.state !== 'closed' && ctx.resume) {
      var r = ctx.resume();
      if (r && r.catch) r.catch(function () { /* still blocked: the next tap tries again */ });
    }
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

  // one sample: held at vol for dur seconds then released over 0.25 s (no dur: plays out)
  function playBuf(key, t, rate, vol, dur, dest) {
    var c = ctx, buf = bufs[key], src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf;
    if (src.playbackRate) src.playbackRate.value = rate;
    var length = (buf.duration - offsets[key]) / rate, end = dur ? Math.min(length, dur + 0.25) : length;
    g.gain.setValueAtTime(vol, t);
    if (dur && dur + 0.25 < length) {
      g.gain.setValueAtTime(vol, t + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
    }
    src.connect(g); g.connect(dest || master);
    src.start(t, offsets[key]); src.stop(t + end + 0.02);
    keep(src);
  }

  // ---- notes: piano when the samples are ready, otherwise a soft keys-like tone
  function note(midi, when, dur, vol, dest) {
    var c = get(); if (!c) return;
    var t = c.currentTime + (when || 0), v = vol || 0.3, d = dur || 0.6;
    if (ready()) { var s = pick(midi); playBuf(s.name, t, s.rate, v * PIANO_GAIN, d, dest); return; }
    var env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(v, t + 0.01);
    env.gain.exponentialRampToValueAtTime(v * 0.4, t + 0.3);
    env.gain.setValueAtTime(v * 0.4, t + Math.max(0.31, d));
    env.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25);
    env.connect(dest || master);
    [['triangle', 1, 1], ['sine', 2, 0.2]].forEach(function (o) {
      var osc = c.createOscillator(), g = c.createGain();
      osc.type = o[0]; osc.frequency.value = freq(midi) * o[1]; g.gain.value = o[2];
      osc.connect(g); g.connect(env);
      osc.start(t); osc.stop(t + d + 0.3);
      keep(osc);
    });
  }

  function chord(midis, when, dur, dest) { midis.forEach(function (m) { note(m, when, dur, 0.2, dest); }); }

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

  function noiseHit(when, dur, filterType, hz, vol, dest) {
    var c = get(); if (!c) return;
    whiteBuf = whiteBuf || noiseBuffer(c, false);
    var t = c.currentTime + (when || 0);
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = whiteBuf; f.type = filterType; f.frequency.value = hz;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest || master);
    src.start(t); src.stop(t + dur + 0.02);
    keep(src);
  }

  // ---- drums: samples when ready, otherwise synthesized
  function drum(name, when, dest) {
    var c = get(); if (!c) return false;
    if (!ready()) return false;
    playBuf(name, c.currentTime + (when || 0), 1, DRUMS[name], 0, dest);
    return true;
  }
  function kick(when, dest) {
    if (drum('kick', when, dest)) return;
    var c = get(); if (!c) return;
    var t = c.currentTime + (when || 0), osc = c.createOscillator(), g = c.createGain();
    osc.frequency.setValueAtTime(150, t); osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    osc.connect(g); g.connect(dest || master); osc.start(t); osc.stop(t + 0.4);
    keep(osc);
  }
  function snare(when, dest) { if (drum('snare', when, dest)) return; noiseHit(when, 0.18, 'bandpass', 1800, 0.6, dest); note(55, when, 0.05, 0.12, dest); }
  function hat(when, dest) { if (drum('hat', when, dest)) return; noiseHit(when, 0.05, 'highpass', 7000, 0.35, dest); }

  // ---- EQ drill: a short band loop (or pink noise) through one peaking EQ band, flat when boosted is false.
  // opts: { boosted, hz, gainDb, seconds, when, source: 'music' | 'noise' }. Music needs the samples; otherwise noise plays.
  function eqSource(opts) { return opts.source === 'noise' || !ready() ? 'noise' : 'music'; }
  function playEq(opts) {
    var c = get(); if (!c) return 'none';
    var t = c.currentTime + (opts.when || 0), secs = opts.seconds || 2.5, source = eqSource(opts);
    var eq = c.createBiquadFilter(), g = c.createGain();
    eq.type = 'peaking'; eq.frequency.value = opts.hz || 1000; eq.Q.value = 1.4; eq.gain.value = opts.boosted ? (opts.gainDb || 9) : 0;
    // the band loop is kept low so a 9 dB boost stays under the limiter, which would otherwise flatten it
    var level = source === 'music' ? 0.25 : 0.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + 0.02);
    g.gain.setValueAtTime(level, t + secs - 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
    eq.connect(g); g.connect(master);
    if (source === 'noise') {
      pinkBuf = pinkBuf || noiseBuffer(c, true);
      var src = c.createBufferSource();
      src.buffer = pinkBuf; src.loop = true;
      src.connect(eq); src.start(t); src.stop(t + secs + 0.05);
      keep(src);
      return source;
    }
    // 120 BPM: hats on every 8th, kick on beats 1 and 3 plus the "and" of 2, snare on 2 and 4,
    // and a wide C major chord from C2 up so every band from 63 Hz to 8 kHz has something in it
    var w = opts.when || 0, eighth = 0.25, k;
    chord([36, 48, 55, 64, 67, 72, 76], w, secs - 0.15, eq);
    for (k = 0; k * eighth < secs - 0.1; k++) {
      hat(w + k * eighth, eq);
      if (k % 4 === 0 || k % 8 === 3) kick(w + k * eighth, eq);
      if (k % 4 === 2) snare(w + k * eighth, eq);
    }
    return source;
  }

  function now() { var c = get(); return c ? c.currentTime : 0; }
  function status() { return state; }

  window.OctaveAudio = {
    supported: supported, start: get, now: now, note: note, chord: chord, kick: kick, snare: snare, hat: hat,
    playEq: playEq, eqSource: eqSource, stopAll: stopAll, freq: freq,
    status: status, onStatus: onStatus, pick: pick, files: files,
    CREDIT: 'Piano: <a href="https://github.com/Tonejs/audio/tree/master/salamander" rel="noopener">Salamander Grand Piano</a> by Alexander Holm, ' +
      '<a href="https://creativecommons.org/licenses/by/3.0/" rel="noopener">CC BY 3.0</a>, trimmed, made mono and levelled. ' +
      'Drums: <a href="https://github.com/sgossner/VCSL" rel="noopener">Versilian Community Sample Library</a>, CC0.'
  };
  preload();
})();
