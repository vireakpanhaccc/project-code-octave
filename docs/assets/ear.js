/* Project Code Octave: Ear gym. Hear it, pick an answer, compare. Scores are kept in this browser
   (localStorage "octave-ear"); demo mode uses a throwaway copy so your real scores stay untouched. */
(function () {
  'use strict';
  var UI = window.OctaveUI, E = window.OctaveEar, A = window.OctaveAudio;
  var p = UI.init('ear');
  var esc = p.esc, icon = p.icon;
  var main = document.getElementById('main');

  var store = p.demo ? null : UI.storage();
  var mem = p.demo ? E.demoMemory() : store ? E.loadMemory(store) : E.emptyMemory();
  var drill = E.isDrill(p.param('drill')) ? p.param('drill') : 'intervals';
  var level = E.isLevel(p.param('level')) ? p.param('level') : 'easy';
  var q = null, answered = false, heard = false, lastAnswer = null, asked = 0; // heard: the question has been played
  var canPlay = !!(A && A.supported());
  // EQ drill sound: a short band loop (default) or pink noise; remembered in this browser, not in demo mode
  var eqSrc = 'music';
  try { if (store && store.getItem('octave-eq-source') === 'noise') eqSrc = 'noise'; } catch (e) { /* blocked */ }
  function playEqSrc(opts) { opts.source = eqSrc; return A.playEq(opts); }
  function eqNote(used) { return used === 'noise' && eqSrc === 'music' ? ' Pink noise plays until the samples load.' : ''; }

  function save() { if (store) E.saveMemory(store, mem); }

  function soundFor(id, compare) {
    if (!canPlay || !q) return;
    A.stopAll();
    if (q.drill === 'eq') {
      var hz = E.item('eq', id).hz;
      playEqSrc({ boosted: true, hz: hz, gainDb: q.gainDb, seconds: 1.8 });
      return;
    }
    var notes = q.drill === 'intervals' ? [q.root, q.root + E.item('intervals', id).semis]
      : E.item('chords', id).notes.map(function (n) { return q.root + n; });
    if (q.drill === 'intervals') {
      A.note(notes[0], 0, 0.6); A.note(notes[1], 0.7, 0.6);
      A.note(notes[0], 1.5, 1.0, 0.22); A.note(notes[1], 1.5, 1.0, 0.22);
    } else {
      A.chord(notes, 0, 1.1);
      notes.forEach(function (n, i) { A.note(n, 1.4 + i * 0.28, 0.45, 0.25); });
    }
    if (!compare) setStatus('');
  }

  function playQuestion() {
    if (!canPlay || !q) return;
    heard = true;
    if (q.drill === 'eq') {
      A.stopAll();
      var used = playEqSrc({ boosted: false, seconds: 1.6 });
      playEqSrc({ boosted: true, hz: q.hz, gainDb: q.gainDb, seconds: 1.6, when: 1.9 });
      setStatus('A (flat), then B (one band boosted).' + eqNote(used));
      return;
    }
    soundFor(q.answer, false);
  }

  function setStatus(text) {
    var el = document.getElementById('ear-status');
    if (el) el.textContent = text;
  }

  function newQuestion() {
    q = E.makeQuestion(mem, drill, level, Math.random, lastAnswer);
    answered = false; heard = false;
    asked++;
  }

  // ---- drawing
  function selectors() {
    var drills = Object.keys(E.DRILLS).map(function (d) {
      return '<button type="button" class="key" data-drill="' + d + '" aria-pressed="' + (d === drill) + '">' + esc(E.DRILLS[d].name) + '</button>';
    }).join('');
    var levels = E.LEVELS.map(function (l) {
      return '<button type="button" class="key" data-level="' + l + '" aria-pressed="' + (l === level) + '">' + esc(l) + '</button>';
    }).join('');
    return '<section class="module" aria-labelledby="ear-h"><div class="between"><h1 id="ear-h">Ear gym</h1><span class="lbl">2 min a day</span></div>' +
      '<div class="seg-keys" role="group" aria-label="Drill">' + drills + '</div>' +
      '<div class="seg-keys" role="group" aria-label="Level">' + levels + '</div></section>';
  }

  function lcd() {
    var acc = E.accuracy(mem, drill, level);
    var hist = mem.history[drill + ':' + level] || [];
    var segs = '';
    for (var i = 0; i < E.WINDOW; i++) {
      var x = hist[i];
      segs += '<span class="seg' + (x === 1 ? ' on' : x === 0 ? ' miss' : '') + '"></span>';
    }
    var target = E.TARGETS.filter(function (t) { return t.drill === drill && t.level === level; })[0];
    var tline = target ? 'STAGE 2 TARGET: ' + target.pct + '% OVER ' + E.WINDOW + (acc.answered < E.WINDOW ? ' · ' + (E.WINDOW - acc.answered) + ' MORE TO GO' : '') : 'PRACTICE LEVEL · NO TARGET';
    return '<section class="lcd" aria-label="Score">' +
      '<div class="between"><span class="lbl">' + esc(E.DRILLS[drill].name.toUpperCase()) + ' · ' + esc(level.toUpperCase()) + '</span><span class="lbl">Q ' + asked + '</span></div>' +
      '<div><span class="lcd-big">' + (acc.pct === null ? '--' : acc.pct + '%') + '</span> <span class="dim">' + acc.right + '/' + acc.answered + ' · last ' + E.WINDOW + '</span></div>' +
      '<div class="segs" role="img" aria-label="Last ' + acc.answered + ' answers: ' + acc.right + ' right">' + segs + '</div>' +
      '<div class="dim small">' + esc(tline) + '</div></section>';
  }

  function pads() {
    return q.options.map(function (id, i) {
      var it = E.item(drill, id);
      var cls = '';
      if (answered) {
        if (id === q.answer) cls = id === q.picked ? ' right' : ' reveal';
        else if (id === q.picked) cls = ' wrong';
      }
      return '<button type="button" class="pad' + cls + '" data-answer="' + esc(id) + '">' + esc(it.name) +
        '<small>' + (i < 9 ? 'key ' + (i + 1) : '') + (answered ? (i < 9 ? ' · ' : '') + 'tap to hear' : '') + '</small></button>';
    }).join('');
  }

  function trainer() {
    var eq = drill === 'eq';
    var playKeys = '<button type="button" class="key main grow" id="ear-play"' + (canPlay ? '' : ' disabled') + '>' + icon('play', 16) + (eq ? 'Play A then B' : 'Play') + '</button>' +
      (eq ? '<button type="button" class="key" id="ear-a"' + (canPlay ? '' : ' disabled') + '>A · flat</button><button type="button" class="key" id="ear-b"' + (canPlay ? '' : ' disabled') + '>B · boosted</button>' : '') +
      '<button type="button" class="key" id="ear-next">Next' + icon('arrow', 16) + '</button>';
    return '<section class="module" aria-labelledby="q-h"><h2 id="q-h" class="lbl">Question ' + asked + '</h2>' +
      '<p>' + esc(E.DRILLS[drill].hint) + '</p>' +
      (eq ? '<div class="seg-keys" role="group" aria-label="EQ sound"><button type="button" class="key" id="eqsrc-music" data-eqsrc="music" aria-pressed="' + (eqSrc === 'music') + '">Band loop</button>' +
        '<button type="button" class="key" id="eqsrc-noise" data-eqsrc="noise" aria-pressed="' + (eqSrc === 'noise') + '">Pink noise</button></div>' : '') +
      '<div class="keys" style="flex-wrap:wrap">' + playKeys + '</div>' +
      '<div class="pads" id="ear-pads" role="group" aria-label="Answers">' + pads() + '</div>' +
      '<p class="feedback" id="ear-feedback" aria-live="polite">' + feedbackText() + '</p>' +
      '<p class="small muted" id="ear-status" aria-live="polite">' + (canPlay ? '' : 'This browser cannot play sound, so the Ear gym will not work here.') + '</p>' +
      '<p class="small muted kbd-hint">Keyboard: P plays, 1 to ' + Math.min(9, q.options.length) + ' answer, N goes to the next question.</p></section>';
  }

  function feedbackText() {
    if (!answered) return '';
    var it = E.item(drill, q.answer);
    if (q.picked === q.answer) return 'Right: ' + esc(it.name) + '.';
    return 'Not quite: it was ' + esc(it.name) + ', you picked ' + esc(E.item(drill, q.picked).name) + '. Tap both pads to compare, then Next.';
  }

  function targets() {
    var rows = E.targets(mem).map(function (t) {
      var score = t.answered ? t.score + '% over ' + t.answered + '/' + E.WINDOW : 'Not started';
      return '<li class="between inset"><span class="status">' + UI.led(t.met ? 'green' : t.answered ? 'amber' : '') +
        '<span><strong>' + esc(t.name) + '</strong> · ' + esc(t.level) + '<br><span class="small muted">' + esc(score) + ' · target ' + t.pct + '%</span></span></span>' +
        '<button type="button" class="key" data-go="' + t.drill + ':' + t.level + '">Practise</button></li>';
    }).join('');
    var met = E.targets(mem).filter(function (t) { return t.met; }).length;
    return '<section class="module" aria-labelledby="targets-h"><div class="between"><h2 id="targets-h" class="lbl">Stage 2 targets</h2><span class="lbl">' + met + ' of 3 met</span></div>' +
      '<ul class="stack" style="gap:8px">' + rows + '</ul>' +
      '<p class="small muted">' + (p.demo ? 'Demo mode: answers here are not saved.' : store ? 'Saved in this browser only. A different phone or browser starts fresh.' : 'This browser blocks saving, so scores last until you leave the page.') + '</p>' +
      (p.demo || !store ? '' : '<div class="row"><button type="button" class="key" id="ear-reset">Reset my scores</button></div>') + '</section>';
  }

  function tips() {
    return '<section class="module" aria-labelledby="tips-h"><h2 id="tips-h" class="lbl">Before you start</h2><ul class="checks">' +
      '<li>' + UI.led('amber') + '<span>Headphones help, especially for EQ bands. Start with the volume low.</span></li>' +
      '<li>' + UI.led('amber') + '<span>On an iPhone, turn off silent mode or the sound may not play.</span></li>' +
      '<li>' + UI.led('amber') + '<span>Missed answers come back more often until you get them right.</span></li></ul>' +
      '<p class="small" id="ear-sound" aria-live="polite">' + esc(soundText()) + '</p>' +
      (A ? '<p class="small muted">' + A.CREDIT + '</p>' : '') + '</section>';
  }

  function soundText() {
    var st = A && canPlay ? A.status() : 'none';
    return st === 'samples' ? 'Sound: real piano and drums.' : st === 'loading' ? 'Sound: loading the piano and drum samples. Simple tones play until they are ready.'
      : st === 'none' ? 'Sound: this browser cannot play sound.' : 'Sound: simple tones (the piano and drum samples could not load).';
  }
  if (A && canPlay) A.onStatus(function () { var el = document.getElementById('ear-sound'); if (el) el.textContent = soundText(); });

  function render(focusId) {
    main.innerHTML = '<div class="wide-2"><div class="stack">' + selectors() + lcd() + trainer() + '</div><div class="stack">' + targets() + tips() + '</div></div>';
    wire();
    if (focusId) { var el = document.getElementById(focusId); if (el && el.focus) el.focus(); }
  }

  function answer(id) {
    if (!q) return;
    if (answered) { soundFor(id, true); return; }
    // an answer only counts once you've heard the question
    if (!heard) { setStatus(canPlay ? 'Press Play first, then pick an answer.' : 'This browser cannot play sound, so answers aren’t scored here.'); return; }
    q.picked = id;
    E.grade(mem, q, id);
    save();
    // a target met now ticks its Stage 2 Learn task straight away, not on the next visit to Home
    if (store) UI.syncEarTicks(p.state, UI.loadTicks());
    answered = true;
    lastAnswer = q.answer;
    render('ear-next');
  }

  function next() {
    newQuestion();
    render('ear-play');
    playQuestion();
  }

  function setUrl() {
    try { window.history.replaceState(null, '', p.link('ear.html', { drill: drill, level: level })); } catch (e) { /* file:// */ }
    UI.refreshDemoExit();
  }

  function wire() {
    function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }
    on('ear-play', playQuestion);
    on('ear-next', next);
    on('ear-a', function () { if (canPlay) { A.stopAll(); setStatus('A: flat.' + eqNote(playEqSrc({ boosted: false, seconds: 1.8 }))); } });
    on('ear-b', function () { if (canPlay && q) { heard = true; A.stopAll(); setStatus('B: one band boosted.' + eqNote(playEqSrc({ boosted: true, hz: q.hz, gainDb: q.gainDb, seconds: 1.8 }))); } });
    Array.prototype.forEach.call(main.querySelectorAll('[data-eqsrc]'), function (b) {
      b.addEventListener('click', function () {
        eqSrc = b.getAttribute('data-eqsrc') === 'noise' ? 'noise' : 'music';
        try { if (store) store.setItem('octave-eq-source', eqSrc); } catch (e) { /* blocked */ }
        if (canPlay) A.stopAll();
        render(b.id);
      });
    });
    on('ear-reset', function () {
      if (!window.confirm('Reset all your Ear gym scores in this browser?')) return;
      mem = E.emptyMemory(); save(); lastAnswer = null; newQuestion(); render('ear-play');
    });
    Array.prototype.forEach.call(main.querySelectorAll('[data-answer]'), function (b) {
      b.addEventListener('click', function () { answer(b.getAttribute('data-answer')); });
    });
    Array.prototype.forEach.call(main.querySelectorAll('[data-drill]'), function (b) {
      b.addEventListener('click', function () { switchTo(b.getAttribute('data-drill'), level, 'data-drill'); });
    });
    Array.prototype.forEach.call(main.querySelectorAll('[data-level]'), function (b) {
      b.addEventListener('click', function () { switchTo(drill, b.getAttribute('data-level'), 'data-level'); });
    });
    Array.prototype.forEach.call(main.querySelectorAll('[data-go]'), function (b) {
      b.addEventListener('click', function () { var g = b.getAttribute('data-go').split(':'); switchTo(g[0], g[1]); });
    });
  }

  function switchTo(d, l) {
    if (!E.isDrill(d) || !E.isLevel(l)) return;
    if (A && canPlay) A.stopAll();
    drill = d; level = l; lastAnswer = null; asked = 0;
    setUrl(); newQuestion(); render('ear-play');
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var t = ev.target && ev.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
    var k = String(ev.key || '').toLowerCase();
    if (k === 'p') { ev.preventDefault(); playQuestion(); }
    else if (k === 'n') { ev.preventDefault(); next(); }
    else if (/^[1-9]$/.test(k) && q && +k <= q.options.length) { ev.preventDefault(); answer(q.options[+k - 1]); }
  });

  newQuestion();
  render();
})();
