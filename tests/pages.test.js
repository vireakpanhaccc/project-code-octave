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
  assert.match(h.html, /100% · 20\/20/);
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

test('Stage page: shows the progress line for the step you are on, and locks later stages', () => {
  const l = rendered('lesson.html', { search: '?stage=0' });
  assert.match(l.html, /\{ level: 0, step: &quot;learn&quot;, date: &quot;\d{4}-\d{2}-\d{2}&quot; \},/);
  assert.match(l.html, /href="learn\/00-studio\.html"/);
  assert.match(l.html, /In Logic Pro \(Mac\)/);
  const later = rendered('lesson.html', { search: '?stage=4' });
  assert.match(later.html, /Locked: clear Stage 3 first/);
  assert.match(later.html, /Phase 2/);
  assert.doesNotMatch(later.html, /Copy line/);
  const one = rendered('lesson.html', { search: '?stage=1&demo' });
  assert.match(one.html, /data-genre="rnb"/);
  assert.match(one.html, /Cleared on/);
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
