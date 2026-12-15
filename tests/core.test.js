// Engine: XP, ranks, unlocks, streaks, badges and bad progress lines, plus checks on the stage list itself.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../docs/assets/octave-core.js');
const { DOCS, loadStages } = require('./helpers');

const STAGES = loadStages();
const TODAY = '2026-12-16'; // a Wednesday
const run = (done, tasks) => C.compute(STAGES, { name: 'T', done, tasks: tasks || {} }, { today: TODAY });
const all = (level, dates) => ['learn', 'build', 'log', 'boss'].map((step, i) => ({ level, step, date: dates[i] }));

test('the stage list: ten stages in a chain, each with a known skill and the steps the pages need', () => {
  assert.equal(STAGES.length, 10);
  STAGES.forEach((s, i) => {
    assert.equal(s.id, i, 'ids run 0 to 9');
    assert.equal(s.requires, i === 0 ? null : i - 1, `stage ${i} requires the one before`);
    assert.ok(C.BRANCHES.includes(s.branch), `stage ${i} branch ${s.branch}`);
    assert.ok([1, 2, 3, 4].includes(s.phase), `stage ${i} phase`);
    assert.ok(s.title && s.tagline && s.badge && s.boss && s.boss.name && s.boss.check, `stage ${i} has title, tagline, badge and boss`);
    assert.ok(s.skills.length >= 3, `stage ${i} topics`);
    assert.ok(s.build && s.build.tasks.length >= 1, `stage ${i} build tasks`);
    for (const r of s.resources) assert.match(r.url, /^https:\/\//, `stage ${i} resource ${r.label}`);
  });
});

test('Phase 1 stages have a Learn page that exists; later ones say which phase brings it', () => {
  for (const s of STAGES) {
    if (s.phase === 1) {
      assert.ok(s.learn.page, `stage ${s.id} needs a Learn page`);
      assert.ok(fs.existsSync(path.join(DOCS, s.learn.page)), `stage ${s.id}: ${s.learn.page} is missing`);
      assert.ok(s.learn.tasks.length >= 2, `stage ${s.id} learn tasks`);
    } else {
      assert.equal(s.learn.page, undefined, `stage ${s.id} is Phase ${s.phase}: no Learn page yet`);
      assert.match(s.learn.desc, new RegExp('Phase ' + s.phase));
    }
  }
});

test('a fresh start: 0 XP, Bedroom Producer, Stage 0 is current and everything else is locked', () => {
  const s = run([]);
  assert.equal(s.xp, 0);
  assert.equal(s.rank.name, 'Bedroom Producer');
  assert.equal(s.rank.next.name, 'Open Mic');
  assert.equal(s.current.key, '0');
  assert.equal(s.levels[0].steps.learn.state, 'now');
  assert.ok(s.levels.slice(1).every(lv => lv.state === 'locked'));
  assert.equal(s.xpMax, 3000);
});

test('clearing Stage 0 gives 300 XP, Open Mic, the Studio Open badge and opens Stage 1', () => {
  const s = run(all(0, ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']));
  assert.equal(s.xp, 300);
  assert.equal(s.rank.name, 'Open Mic');
  assert.equal(s.levels[0].state, 'cleared');
  assert.equal(s.current.key, '1');
  assert.ok(s.badges.find(b => b.name === 'Studio Open').earned);
  assert.equal(s.skills.Produce, 50, 'Stage 0 is half of the Produce stages (0 and 4)');
});

test('a boss line alone does not clear a stage, and steps must come in order to show as Now', () => {
  const s = run([{ level: 0, step: 'boss', date: '2026-12-10' }]);
  assert.equal(s.levels[0].cleared, false);
  assert.equal(s.levels[0].steps.learn.state, 'now');
  assert.equal(s.events[0].title, 'Beat the boss: The Blank Session');
});

test('a stage is cleared on the date of its last step, and the feed marks the clear on that step', () => {
  const s = run([
    { level: 0, step: 'boss', date: '2026-12-10' },
    { level: 0, step: 'learn', date: '2026-12-08' },
    { level: 0, step: 'build', date: '2026-12-09' },
    { level: 0, step: 'log', date: '2026-12-12' }
  ]);
  assert.equal(s.levels[0].clearedDate, '2026-12-12');
  assert.equal(s.badges.find(b => b.name === 'Studio Open').date, '2026-12-12');
  assert.equal(s.events[0].title, 'Cleared Stage 0: ' + STAGES[0].title);
  assert.equal(s.events[1].title, 'Beat the boss: The Blank Session');
});

test('bad lines are skipped and reported: unknown stage or step, bad or future dates', () => {
  const s = run([
    { level: 42, step: 'learn', date: '2026-12-01' },
    { level: 0, step: 'nap', date: '2026-12-01' },
    { level: 0, step: 'learn', date: '2026-02-30' },
    { level: 0, step: 'learn', date: '2027-01-01' },
    { level: 'constructor', step: 'learn', date: '2026-12-01' },
    { level: 0, step: 'learn', date: '2026-12-01' }
  ]);
  assert.deepEqual(s.problems, [0, 1, 2, 3, 4]);
  assert.equal(s.xp, 80);
});

test('weekly streak counts weeks in a row with a finished step, from last week if this week is empty', () => {
  const s = run([
    { level: 0, step: 'learn', date: '2026-11-24' },
    { level: 0, step: 'build', date: '2026-12-02' },
    { level: 0, step: 'log', date: '2026-12-09' }
  ]);
  assert.equal(s.streak.thisWeekDone, false);
  assert.equal(s.streak.weeks, 3);
  const t = run([{ level: 0, step: 'learn', date: '2026-12-15' }]);
  assert.equal(t.streak.thisWeekDone, true);
  assert.equal(t.streak.weeks, 1);
});

test('ticked tasks and topics count only up to the list length', () => {
  const s = run([], { '0-build': 9, '0-topics': 2, '0-learn': -3 });
  assert.equal(s.levels[0].steps.build.tasksDone, 3);
  assert.equal(s.levels[0].steps.learn.tasksDone, 0);
  assert.equal(s.levels[0].topicsDone, 2);
});

test('ticked tasks can be a list of positions; bad positions are ignored', () => {
  const s = run([], { '0-build': [0, 2, 9, -1, 'x', 1.5], '0-topics': [3] });
  assert.deepEqual(s.levels[0].steps.build.ticked, [true, false, true]);
  assert.equal(s.levels[0].steps.build.tasksDone, 2);
  assert.deepEqual(s.levels[0].topicTicked, [false, false, false, true]);
});

test('Gear up lists: Phase 1 stages have reading items with time, place, what to look for and https links', () => {
  for (const s of STAGES.filter(x => x.phase === 1)) {
    assert.ok(s.gear && s.gear.items.length >= 3, `stage ${s.id} gear`);
    for (const it of s.gear.items) {
      assert.ok(it.title && it.time && it.where && it.look, `stage ${s.id}: ${it.title}`);
      assert.ok(it.links.length >= 1, `stage ${s.id}: ${it.title} links`);
      for (const l of it.links) assert.match(l.url, /^https:\/\//, `stage ${s.id}: ${l.label}`);
    }
    assert.ok(s.gear.cheat.every(r => r.length === 2 && r[0] && r[1]), `stage ${s.id} cheat rows`);
    assert.ok(s.gear.check.length >= 3, `stage ${s.id} check questions`);
    for (const c of s.gear.check) assert.ok(c.q && c.a && c.a.length > 5, `stage ${s.id}: every check question has an answer`);
  }
});

test('ranks climb with XP up to Headliner', () => {
  const done = [];
  for (let i = 0; i < 10; i++) done.push(...all(i, ['2026-11-0' + 1, '2026-11-02', '2026-11-03', '2026-11-04']));
  const s = run(done);
  assert.equal(s.xp, 3000);
  assert.equal(s.rank.name, 'Headliner');
  assert.equal(s.rank.next, null);
  assert.equal(s.current, null);
  assert.equal(s.counts.mainCleared, 10);
});
