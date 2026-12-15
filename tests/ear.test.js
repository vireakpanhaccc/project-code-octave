// Ear gym logic: questions, the review boxes, scores and saved data.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../docs/assets/ear-core.js');

const fixed = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

test('interval and chord tables are correct', () => {
  const semis = Object.fromEntries(E.INTERVALS.map(i => [i.id, i.semis]));
  assert.deepEqual(semis, { m2: 1, M2: 2, m3: 3, M3: 4, P4: 5, TT: 6, P5: 7, m6: 8, M6: 9, m7: 10, M7: 11, P8: 12 });
  const notes = Object.fromEntries(E.CHORDS.map(c => [c.id, c.notes.join(',')]));
  assert.deepEqual(notes, { maj: '0,4,7', min: '0,3,7', dim: '0,3,6', aug: '0,4,8', maj7: '0,4,7,11', min7: '0,3,7,10', dom7: '0,4,7,10' });
});

test('every level only uses items that exist, and harder levels have more choices', () => {
  for (const [d, def] of Object.entries(E.DRILLS)) {
    for (const l of E.LEVELS) for (const id of def.levels[l]) assert.ok(E.item(d, id), `${d}/${l}/${id}`);
    assert.ok(def.levels.easy.length < def.levels.hard.length, d);
  }
  assert.deepEqual(E.DRILLS.eq.gainDb, { easy: 12, medium: 9, hard: 6 });
});

test('a question gives notes that match its answer', () => {
  const m = E.emptyMemory();
  const qi = E.makeQuestion(m, 'intervals', 'easy', fixed(0.5, 0));
  assert.equal(qi.notes[1] - qi.notes[0], E.item('intervals', qi.answer).semis);
  assert.ok(qi.root >= 48 && qi.root <= 60);
  const qc = E.makeQuestion(m, 'chords', 'hard', fixed(0.99, 0.5));
  assert.deepEqual(qc.notes.map(n => n - qc.root), E.item('chords', qc.answer).notes);
  const qe = E.makeQuestion(m, 'eq', 'medium', fixed(0));
  assert.equal(qe.hz, 100);
  assert.equal(qe.gainDb, 9);
});

test('unknown drill or level falls back instead of failing', () => {
  const q = E.makeQuestion(E.emptyMemory(), 'constructor', '__proto__', fixed(0));
  assert.equal(q.drill, 'intervals');
  assert.equal(q.level, 'easy');
});

test('missed answers come up more often, and the last answer is not repeated', () => {
  const m = E.emptyMemory();
  ['M3', 'P4', 'P5'].forEach(id => { m.boxes['intervals:' + id] = 5; });
  let p8 = 0;
  for (let i = 0; i < 200; i++) if (E.makeQuestion(m, 'intervals', 'easy', fixed((i + 0.5) / 200, 0)).answer === 'P8') p8++;
  assert.ok(p8 > 120, `P8 (box 1) should dominate, got ${p8}/200`);
  for (let i = 0; i < 50; i++) assert.notEqual(E.makeQuestion(m, 'intervals', 'easy', fixed(i / 50, 0), 'P8').answer, 'P8');
});

test('two-choice drills can repeat the last answer, so you cannot score by alternating', () => {
  const m = E.emptyMemory();
  const seen = new Set();
  for (let i = 0; i < 20; i++) seen.add(E.makeQuestion(m, 'chords', 'easy', fixed(i / 20, 0), 'maj').answer);
  assert.deepEqual([...seen].sort(), ['maj', 'min']);
});

test('demo scores are one shared sample: 90% on easy chords, 65% on medium intervals', () => {
  const d = E.demoMemory();
  assert.equal(E.accuracy(d, 'chords', 'easy').pct, 90);
  assert.equal(E.accuracy(d, 'intervals', 'medium').pct, 65);
  assert.notEqual(E.demoMemory(), d, 'a fresh copy each time');
});

test('grading moves boxes and keeps the last 20 answers per drill and level', () => {
  const m = E.emptyMemory();
  const q = { drill: 'chords', level: 'easy', answer: 'min' };
  assert.equal(E.grade(m, q, 'min'), true);
  assert.equal(E.box(m, 'chords', 'min'), 2);
  assert.equal(E.grade(m, q, 'maj'), false);
  assert.equal(E.box(m, 'chords', 'min'), 1);
  for (let i = 0; i < 30; i++) E.grade(m, q, 'min');
  assert.equal(m.history['chords:easy'].length, 20);
  assert.deepEqual(E.accuracy(m, 'chords', 'easy'), { answered: 20, right: 20, pct: 100 });
  assert.equal(E.box(m, 'chords', 'min'), 5);
});

test('targets need 20 answers at the target score', () => {
  const m = E.emptyMemory();
  m.history['intervals:medium'] = Array(19).fill(1);
  assert.equal(E.targets(m)[0].met, false, '19 answers is not enough');
  m.history['intervals:medium'] = Array(16).fill(1).concat([0, 0, 0, 0]);
  assert.equal(E.targets(m)[0].met, true, '80% over 20');
  m.history['eq:easy'] = Array(13).fill(1).concat(Array(7).fill(0));
  assert.equal(E.targets(m)[2].met, false, '65% is under the 70% EQ target');
});

test('saved data survives a round trip, and junk in storage is ignored', () => {
  const store = {};
  const s = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  const m = E.emptyMemory();
  E.grade(m, { drill: 'eq', level: 'easy', answer: '1000' }, '1000');
  assert.ok(E.saveMemory(s, m));
  assert.deepEqual(E.loadMemory(s), m);
  store[E.STORE_KEY] = JSON.stringify({ boxes: { 'eq:1000': 9, 'nope:x': 2, 'chords:min': 3 }, history: { 'eq:easy': [1, 'x', 0], 'eq:insane': [1] } });
  assert.deepEqual(E.loadMemory(s), { v: 1, boxes: { 'chords:min': 3 }, history: { 'eq:easy': [1, 0] } });
  store[E.STORE_KEY] = '{not json';
  assert.deepEqual(E.loadMemory(s), E.emptyMemory());
  assert.deepEqual(E.loadMemory(null), E.emptyMemory());
});
