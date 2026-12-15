/* Project Code Octave: Ear gym logic (no sound, no page code), so tests can run it in Node.
   Answers you miss come back more often: each answer sits in a box from 1 to 5.
   A wrong answer sends it to box 1; a right one moves it up one box.
   Lower boxes are picked more often. The last 20 answers per drill and level give the score. */
(function (root) {
  'use strict';

  var INTERVALS = [
    { id: 'm2', name: 'Minor 2nd', semis: 1 }, { id: 'M2', name: 'Major 2nd', semis: 2 },
    { id: 'm3', name: 'Minor 3rd', semis: 3 }, { id: 'M3', name: 'Major 3rd', semis: 4 },
    { id: 'P4', name: 'Perfect 4th', semis: 5 }, { id: 'TT', name: 'Tritone', semis: 6 },
    { id: 'P5', name: 'Perfect 5th', semis: 7 }, { id: 'm6', name: 'Minor 6th', semis: 8 },
    { id: 'M6', name: 'Major 6th', semis: 9 }, { id: 'm7', name: 'Minor 7th', semis: 10 },
    { id: 'M7', name: 'Major 7th', semis: 11 }, { id: 'P8', name: 'Octave', semis: 12 }
  ];
  var CHORDS = [
    { id: 'maj', name: 'Major', notes: [0, 4, 7] }, { id: 'min', name: 'Minor', notes: [0, 3, 7] },
    { id: 'dim', name: 'Diminished', notes: [0, 3, 6] }, { id: 'aug', name: 'Augmented', notes: [0, 4, 8] },
    { id: 'maj7', name: 'Major 7th', notes: [0, 4, 7, 11] }, { id: 'min7', name: 'Minor 7th', notes: [0, 3, 7, 10] },
    { id: 'dom7', name: 'Dominant 7th', notes: [0, 4, 7, 10] }
  ];
  var BANDS = [63, 100, 125, 250, 300, 500, 1000, 2000, 3000, 4000, 8000].map(function (hz) {
    return { id: String(hz), name: hz >= 1000 ? (hz / 1000) + ' kHz' : hz + ' Hz', hz: hz };
  });

  var DRILLS = {
    intervals: {
      name: 'Intervals', hint: 'Two notes, one after the other, then together. How far apart are they?', items: INTERVALS,
      levels: { easy: ['M3', 'P4', 'P5', 'P8'], medium: ['m3', 'M3', 'P4', 'P5', 'M6', 'm7', 'P8'], hard: INTERVALS.map(function (i) { return i.id; }) }
    },
    chords: {
      name: 'Chord quality', hint: 'One chord, played together and then one note at a time. What colour is it?', items: CHORDS,
      levels: { easy: ['maj', 'min'], medium: ['maj', 'min', 'dim', 'aug'], hard: ['maj', 'min', 'maj7', 'min7', 'dom7'] }
    },
    eq: {
      name: 'EQ bands', hint: 'Play A (flat), then B (one band boosted). Which band went up?', items: BANDS,
      levels: { easy: ['100', '1000', '8000'], medium: ['100', '300', '1000', '3000', '8000'], hard: ['63', '125', '250', '500', '1000', '2000', '4000', '8000'] },
      gainDb: { easy: 12, medium: 9, hard: 6 }
    }
  };
  var LEVELS = ['easy', 'medium', 'hard'];
  var TARGETS = [
    { drill: 'intervals', level: 'medium', pct: 80 },
    { drill: 'chords', level: 'easy', pct: 80 },
    { drill: 'eq', level: 'easy', pct: 70 }
  ];
  var WINDOW = 20;
  var WEIGHT = [0, 8, 4, 2, 1, 1];
  var STORE_KEY = 'octave-ear';

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isDrill(d) { return has(DRILLS, d); }
  function isLevel(l) { return LEVELS.indexOf(l) >= 0; }

  function item(drill, id) {
    if (!isDrill(drill)) return null;
    var list = DRILLS[drill].items;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function emptyMemory() { return { v: 1, boxes: {}, history: {} }; }

  // read saved memory, keeping only well-formed entries
  function loadMemory(storage) {
    var mem = emptyMemory();
    var raw = null;
    try { raw = storage && storage.getItem(STORE_KEY); } catch (e) { raw = null; }
    if (!raw) return mem;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return mem; }
    if (!data || typeof data !== 'object') return mem;
    Object.keys(data.boxes || {}).forEach(function (k) {
      var parts = k.split(':'), b = data.boxes[k];
      if (parts.length === 2 && item(parts[0], parts[1]) && b >= 1 && b <= 5) mem.boxes[k] = Math.floor(b);
    });
    Object.keys(data.history || {}).forEach(function (k) {
      var parts = k.split(':'), h = data.history[k];
      if (parts.length === 2 && isDrill(parts[0]) && isLevel(parts[1]) && Array.isArray(h)) {
        mem.history[k] = h.filter(function (x) { return x === 0 || x === 1; }).slice(-WINDOW);
      }
    });
    return mem;
  }

  // sample scores for ?demo, the same on Home and in the Ear gym
  function demoMemory() {
    var m = emptyMemory();
    function h(right) { var a = []; for (var i = 0; i < WINDOW; i++) a.push(i < right ? 1 : 0); return a; }
    m.history['intervals:medium'] = h(13);
    m.history['chords:easy'] = h(18);
    return m;
  }

  function saveMemory(storage, mem) {
    try { storage.setItem(STORE_KEY, JSON.stringify(mem)); return true; } catch (e) { return false; }
  }

  function box(mem, drill, id) {
    var b = mem.boxes[drill + ':' + id];
    return b >= 1 && b <= 5 ? b : 1;
  }

  // weighted pick: lower boxes come up more often. With 4 or more answers the last one isn't repeated;
  // with 2 or 3 it can be, or you could score by ruling out the last answer instead of listening.
  function pick(mem, drill, ids, rand, last) {
    var weights = ids.map(function (id) { return id === last && ids.length >= 4 ? 0 : WEIGHT[box(mem, drill, id)]; });
    var total = weights.reduce(function (s, w) { return s + w; }, 0);
    var r = rand() * total;
    for (var i = 0; i < ids.length; i++) {
      r -= weights[i];
      if (r < 0) return ids[i];
    }
    return ids[ids.length - 1];
  }

  function makeQuestion(mem, drill, level, rand, last) {
    rand = rand || Math.random;
    if (!isDrill(drill)) drill = 'intervals';
    if (!isLevel(level)) level = 'easy';
    var ids = DRILLS[drill].levels[level];
    var answer = pick(mem, drill, ids, rand, last);
    var q = { drill: drill, level: level, answer: answer, options: ids.slice() };
    if (drill === 'eq') {
      q.hz = item('eq', answer).hz;
      q.gainDb = DRILLS.eq.gainDb[level];
    } else {
      q.root = 48 + Math.floor(rand() * 13); // C3 to C4
      q.notes = drill === 'intervals' ? [q.root, q.root + item('intervals', answer).semis]
        : item('chords', answer).notes.map(function (n) { return q.root + n; });
    }
    return q;
  }

  function grade(mem, q, choice) {
    var right = choice === q.answer;
    var key = q.drill + ':' + q.answer;
    mem.boxes[key] = right ? Math.min(5, box(mem, q.drill, q.answer) + 1) : 1;
    var hk = q.drill + ':' + q.level;
    mem.history[hk] = (mem.history[hk] || []).concat(right ? 1 : 0).slice(-WINDOW);
    return right;
  }

  function accuracy(mem, drill, level) {
    var h = mem.history[drill + ':' + level] || [];
    var right = h.reduce(function (s, x) { return s + x; }, 0);
    return { answered: h.length, right: right, pct: h.length ? Math.round(100 * right / h.length) : null };
  }

  function targets(mem) {
    return TARGETS.map(function (t) {
      var a = accuracy(mem, t.drill, t.level);
      return {
        drill: t.drill, level: t.level, pct: t.pct, name: DRILLS[t.drill].name,
        answered: a.answered, score: a.pct, met: a.answered >= WINDOW && a.pct >= t.pct
      };
    });
  }

  var api = {
    INTERVALS: INTERVALS, CHORDS: CHORDS, BANDS: BANDS, DRILLS: DRILLS, LEVELS: LEVELS, TARGETS: TARGETS, WINDOW: WINDOW, STORE_KEY: STORE_KEY,
    item: item, isDrill: isDrill, isLevel: isLevel, emptyMemory: emptyMemory, demoMemory: demoMemory, loadMemory: loadMemory, saveMemory: saveMemory,
    box: box, makeQuestion: makeQuestion, grade: grade, accuracy: accuracy, targets: targets
  };
  root.OctaveEar = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
