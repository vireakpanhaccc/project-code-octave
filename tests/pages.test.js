// Pages: every local link and script exists, every script parses (inline ones too),
// the five pages load the shared scripts in order, and each page renders real and demo
// progress without broken markup or unsafe links.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../docs/assets/octave-core.js');
const { DOCS, SHARED, loadStages, scriptsOf, runPage, tagProblems } = require('./helpers');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}
const files = walk(DOCS);
const htmlFiles = files.filter(f => f.endsWith('.html'));
const jsFiles = files.filter(f => f.endsWith('.js'));
const PAGES = { 'index.html': 'home.js', 'map.html': 'map.js', 'lesson.html': 'lesson.js', 'ear.html': 'ear.js', 'songs.html': 'tracker.js' };

test('every script parses, including the inline scripts in the HTML files', () => {
  for (const f of jsFiles) {
    assert.doesNotThrow(() => new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }), path.relative(DOCS, f));
  }
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, 'utf8');
    for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => new vm.Script(m[1], { filename: f }), path.relative(DOCS, f) + ' inline script');
    }
  }
});

test('every local src and href in the HTML files points to a real file', () => {
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, 'utf8');
    for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      const url = m[1];
      if (/^(https?:|data:|mailto:|#)/.test(url)) continue;
      const target = path.join(path.dirname(f), url.split(/[?#]/)[0]);
      assert.ok(fs.existsSync(target), `${path.relative(DOCS, f)} links to missing ${url}`);
    }
  }
});

test('the five pages load the shared scripts in order, then their own script last', () => {
  for (const [page, script] of Object.entries(PAGES)) {
    assert.ok(fs.existsSync(path.join(DOCS, page)), `${page} is missing`);
    const srcs = scriptsOf(page);
    assert.deepEqual(srcs.slice(0, SHARED.length), SHARED, page);
    assert.equal(srcs[srcs.length - 1], 'assets/' + script, page);
  }
});

test('your progress.js is valid: every line names a real stage, step and a past date', () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(DOCS, 'progress.js'), 'utf8'), ctx);
  const progress = ctx.window.OCTAVE_PROGRESS;
  assert.ok(progress && Array.isArray(progress.done), 'progress.js must set window.OCTAVE_PROGRESS with a done list');
  const s = C.compute(loadStages(), progress);
  assert.deepEqual(s.problems.map(i => JSON.stringify(progress.done[i])), [], 'fix or remove these lines in docs/progress.js');
});

test('your songs.js is valid: titles, known stages and https links', () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(DOCS, 'songs.js'), 'utf8'), ctx);
  const songs = ctx.window.OCTAVE_SONGS;
  assert.ok(Array.isArray(songs), 'songs.js must set window.OCTAVE_SONGS to a list');
  const stages = ['idea', 'demo', 'recorded', 'mixed', 'mastered', 'released'];
  songs.forEach((x, i) => {
    assert.ok(x && typeof x.title === 'string' && x.title, `song ${i + 1} needs a title`);
    assert.ok(stages.includes(x.stage), `song "${x.title}": stage must be one of ${stages.join(', ')}`);
    for (const l of x.links || []) assert.match(l.url, /^https:\/\//, `song "${x.title}" link ${l.label}`);
  });
});

function rendered(page, opts) {
  const r = runPage(page, opts);
  const html = r.els.main.innerHTML;
  assert.deepEqual(tagProblems(html), [], page + ' markup');
  assert.deepEqual(tagProblems(r.els.topbar.innerHTML), [], page + ' header markup');
  assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/, page + ' shows a broken value');
  return Object.assign(r, { html, nav: r.els.nav.innerHTML });
}

test('every page renders a fresh start and demo progress', () => {
  for (const page of Object.keys(PAGES)) {
    rendered(page);
    const d = rendered(page, { search: '?demo' });
    assert.match(d.els.topbar.innerHTML, /DEMO MODE/, page);
    assert.match(d.nav, /aria-current="page"/, page + ' marks its nav key');
  }
});

test('Home: fresh start continues to Stage 0; demo continues to Stage 2 and keeps demo in links', () => {
  const h = rendered('index.html');
  assert.match(h.html, /BEDROOM PRODUCER/);
  assert.match(h.html, /href="lesson\.html\?stage=0"/);
  assert.match(h.html, /Nothing yet/);
  const d = rendered('index.html', { search: '?demo' });
  assert.match(d.html, /href="lesson\.html\?stage=2&amp;demo=1"/);
  assert.match(d.html, /OPEN MIC/);
  assert.match(d.html, /Late Bus Home/);
  assert.match(d.html, /Sample scores/);
});

test('Home: Ear gym pads read saved scores from this browser', () => {
  const mem = { v: 1, boxes: {}, history: { 'chords:easy': Array(20).fill(1) } };
  const h = rendered('index.html', { storage: { 'octave-ear': JSON.stringify(mem) } });
  assert.match(h.html, /class="pad right"[^>]*href="ear\.html\?drill=chords&amp;level=easy"/);
  assert.match(h.html, /<small>100% · easy<\/small><small>Target met<\/small>/);
  assert.match(h.html, /aria-label="Chord quality, easy: 100% over 20 answers, target met"/);
  assert.match(h.html, /<small>medium · new<\/small><small>Target 80%<\/small>/);
});

test('Stages: shows all ten units, opens the current one, and ?stage opens another', () => {
  const m = rendered('map.html');
  assert.equal((m.html.match(/<details/g) || []).length, 10);
  assert.match(m.html, /id="stage-0" open/);
  assert.match(m.html, /Opens after Stage 0: Your studio/);
  const s = rendered('map.html', { search: '?stage=5' });
  assert.match(s.html, /id="stage-5" open/);
  assert.doesNotMatch(s.html, /id="stage-0" open/);
});

test('Stage page: odd ?stage values fall back to the current stage', () => {
  for (const q of ['?stage=constructor', '?stage=__proto__', '?stage=99', '?stage=']) {
    const l = rendered('lesson.html', { search: q });
    assert.match(l.html, /<h1 id="stage-h">Your studio<\/h1>/, q);
  }
});

test('Stage page: Gear up reading list, cheat sheet and checks; later stages say which phase brings them', () => {
  const l = rendered('lesson.html', { search: '?stage=0' });
  assert.equal((l.html.match(/class="inset gear-item"/g) || []).length, 6);
  assert.match(l.html, /0 of 6 read/);
  assert.match(l.html, /<table class="cheat">/);
  assert.match(l.html, /Octave: check stage 0/);
  assert.equal((l.html.match(/<summary>Show answer<\/summary>/g) || []).length, 4);
  assert.match(l.html, /File &gt; Bounce &gt; Project or Section\./);
  assert.match(l.html, /href="learn\/00-studio\.html"/);
  assert.match(l.html, /In Logic Pro \(Mac\)/);
  assert.match(l.html, /Nothing to save/);
  const later = rendered('lesson.html', { search: '?stage=4' });
  assert.match(later.html, /Locked: clear Stage 3 first/);
  assert.match(later.html, /reading list arrives with its phase/);
  const one = rendered('lesson.html', { search: '?stage=1&demo' });
  assert.match(one.html, /data-genre="rnb"/);
  assert.match(one.html, /Cleared on/);
  assert.match(one.html, /I finished Learn <span class="lbl">saved · /);
});

const TICKS = JSON.stringify({ v: 1, sets: { '0-build': [0, 2], '0-topics': [1], '0-gear': [0], '0-learn': [0] }, steps: { '0-learn': '2026-12-10', '0-log': '2099-01-01' } });

test('Stage page: ticks saved in this browser turn into lines for progress.js', () => {
  const l = rendered('lesson.html', { search: '?stage=0', storage: { 'octave-ticks': TICKS } });
  assert.match(l.html, /3 unsaved/);
  assert.match(l.html, /\{ level: 0, step: &quot;learn&quot;, date: &quot;2026-12-10&quot; \},/);
  assert.match(l.html, /&quot;0-build&quot;: \[0, 2\],/);
  assert.match(l.html, /&quot;0-topics&quot;: \[1\],/);
  assert.doesNotMatch(l.html, /&quot;0-learn&quot;: \[/, 'a step ticked as finished needs no task line');
  assert.doesNotMatch(l.html, /2099/, 'a future date is not offered');
  assert.match(l.html, /1 of 6 read/);
  assert.match(l.html, /id="t-0-build-2" data-tick="0-build" data-i="2" checked/);
  assert.match(l.html, /href="https:\/\/github\.com\/vireakpanhaccc\/project-code-octave\/edit\/main\/docs\/progress\.js"/);
});

test('Stage page: ticks already in progress.js are not offered again, and demo mode ignores saved ticks', () => {
  const progress = { name: 'T', done: [{ level: 0, step: 'learn', date: '2026-12-10' }], tasks: { '0-build': [0, 2] } };
  const l = rendered('lesson.html', { search: '?stage=0', storage: { 'octave-ticks': TICKS }, progress });
  assert.match(l.html, /1 unsaved/);
  assert.match(l.html, /&quot;0-topics&quot;: \[1\],/);
  assert.match(l.html, /id="t-0-build-0" data-tick="0-build" data-i="0" checked disabled/);
  const d = rendered('lesson.html', { search: '?stage=0&demo', storage: { 'octave-ticks': TICKS } });
  assert.match(d.html, /0 unsaved/);
});

test('Stage page: Ear gym targets you have met tick Stage 2 Learn tasks', () => {
  const mem = JSON.stringify({ v: 1, boxes: {}, history: { 'chords:easy': Array(20).fill(1) } });
  const l = rendered('lesson.html', { search: '?stage=2', storage: { 'octave-ear': mem } });
  assert.match(l.html, /&quot;2-learn&quot;: \[1\],/);
  assert.match(l.html, /tick themselves when you hit each target/);
});

test('Home: points to unsaved ticks', () => {
  const h = rendered('index.html', { storage: { 'octave-ticks': TICKS } });
  assert.match(h.html, /3 ticked items not saved/);
  assert.match(h.html, /href="lesson\.html\?stage=0#save"/);
});

test('Ear gym: the EQ drill offers a band loop or pink noise, and remembers the choice', () => {
  const e = rendered('ear.html', { search: '?drill=eq' });
  assert.match(e.html, /data-eqsrc="music" aria-pressed="true">Band loop/);
  assert.match(e.html, /data-eqsrc="noise" aria-pressed="false">Pink noise/);
  assert.match(e.html, /Alexander Holm/);
  const n = rendered('ear.html', { search: '?drill=eq', storage: { 'octave-eq-source': 'noise' } });
  assert.match(n.html, /data-eqsrc="noise" aria-pressed="true"/);
  const i = rendered('ear.html', { search: '?drill=intervals' });
  assert.doesNotMatch(i.html, /data-eqsrc/);
});

test('Ear gym: picks drill and level from the address, with A/B keys for EQ', () => {
  const e = rendered('ear.html', { search: '?drill=eq&level=hard' });
  assert.match(e.html, /data-drill="eq" aria-pressed="true"/);
  assert.match(e.html, /data-level="hard" aria-pressed="true"/);
  assert.match(e.html, /A · flat/);
  assert.equal((e.html.match(/data-answer=/g) || []).length, 8);
  assert.match(e.html, /cannot play sound/, 'no Web Audio in Node, so the page says so');
  const bad = rendered('ear.html', { search: '?drill=toString&level=constructor' });
  assert.match(bad.html, /data-drill="intervals" aria-pressed="true"/);
});

test('Ear gym: demo starts from the same sample scores Home shows', () => {
  const e = rendered('ear.html', { search: '?demo&drill=chords&level=easy' });
  assert.match(e.html, /lcd-big">90%</);
});

test('Ear gym: an answer before the question has played is not scored', () => {
  const r = rendered('ear.html');
  r.docListeners.keydown({ key: '1', target: {}, preventDefault() {} });
  assert.equal(r.store['octave-ear'], undefined, 'nothing saved');
  assert.match(r.els['ear-status'].textContent, /aren’t scored/);
});

test('Home: songs with an unknown stage count as ideas, as on the Songs page', () => {
  const h = rendered('index.html', { songs: [{ title: 'Odd', stage: 'mixing' }, { title: 'B', stage: 'demo' }, { stage: 'idea' }] });
  assert.match(h.html, /2 songs · 1 idea · 1 demo/);
});

test('Home: after the last ready stage, says the next one opens with its phase', () => {
  const done = [0, 1, 2].flatMap(level => ['learn', 'build', 'log', 'boss'].map(step => ({ level, step, date: '2026-12-01' })));
  const h = rendered('index.html', { progress: { name: 'T', done, tasks: {} } });
  assert.match(h.html, /Stage 3 opens when Phase 2 ships/);
  const l = rendered('lesson.html', { search: '?stage=3', progress: { name: 'T', done, tasks: {} } });
  assert.match(l.html, /still being built/);
  assert.doesNotMatch(l.html, /I finished Learn/, 'no Learn tick until the page exists');
  assert.match(l.html, /I finished Build/);
});

test('Stage page: says reading ticks stay in this browser', () => {
  assert.match(rendered('lesson.html', { search: '?stage=0' }).html, /reading ticks stay in this browser/);
});

test('Songs: a start date in the future is flagged, not shown as today', () => {
  const f = rendered('songs.html', { songs: [{ title: 'Soon', stage: 'idea', started: '2099-01-01' }] });
  assert.match(f.html, /Start date 2099-01-01 is in the future/);
  assert.doesNotMatch(f.html, /Started today/);
});

test('Songs: empty state, demo cards, unknown stages, escaping and unsafe links', () => {
  const empty = rendered('songs.html');
  assert.match(empty.html, /No songs yet/);
  const d = rendered('songs.html', { search: '?demo' });
  assert.equal((d.html.match(/<article class="tape"/g) || []).length, 3);
  const evil = rendered('songs.html', { songs: [
    { title: '<img src=x onerror=alert(1)>', stage: 'mixed', links: [{ label: 'bad', url: 'javascript:alert(1)' }, { label: 'ok', url: 'https://example.com/' }] },
    { title: 'Odd', stage: 'mixing' }
  ] });
  assert.doesNotMatch(evil.html, /<img/);
  assert.doesNotMatch(evil.html, /javascript:/);
  assert.match(evil.html, /href="https:\/\/example\.com\/"/);
  assert.match(evil.html, /Unknown stage "mixing"/);
});
