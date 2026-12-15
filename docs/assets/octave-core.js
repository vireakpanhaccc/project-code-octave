/* Project Code Octave: progress logic (reused from Project Code Zeta's engine).
   Turns the stage list (stages.js) and the learner's finished steps (progress.js)
   into XP, rank, streak, badges and level states. No page code here, so the
   tests in tests/ can run it in Node. */
(function (root) {
  'use strict';

  var DAY = 86400000;
  var STEPS = ['learn', 'build', 'log', 'boss'];
  var STEP_NAMES = { learn: 'Learn', build: 'Build', log: 'Log', boss: 'Boss battle' };
  var DEFAULT_XP = { learn: 80, build: 120, log: 40, boss: 60 };
  var RANKS = [
    { name: 'Bedroom Producer', xp: 0 },
    { name: 'Open Mic', xp: 300 },
    { name: 'Local Act', xp: 900 },
    { name: 'Touring', xp: 1800 },
    { name: 'Headliner', xp: 2700 }
  ];
  var BRANCHES = ['Ear', 'Write', 'Produce', 'Mix', 'Business'];
  var DEFAULT_PROMPTS = ['What surprised your ears?', 'What went wrong in the session, and how you fixed it', 'One idea you could explain to a bandmate'];

  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return NaN;
    var ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return isoDay(ms) === m[0] ? ms : NaN;
  }
  function isoDay(ms) { return new Date(ms).toISOString().slice(0, 10); }
  function weekStart(ms) { var dow = (new Date(ms).getUTCDay() + 6) % 7; return ms - dow * DAY; }
  function localToday() { var n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function levelLabel(lv) { return lv.bonus ? 'Bonus' : String(lv.id); }
  function levelName(lv) { return lv.bonus ? 'Bonus stage' : 'Stage ' + lv.id; }

  function relDay(ms, todayMs) {
    var days = Math.round((todayMs - ms) / DAY);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    var weeks = Math.round((weekStart(todayMs) - weekStart(ms)) / (7 * DAY));
    if (weeks === 0) return days + ' days ago';
    if (weeks === 1) return 'Last week';
    return weeks + ' weeks ago';
  }

  // a count (first n) or a list of positions -> one true/false per item
  function tickList(v, n) {
    var out = [], i;
    for (i = 0; i < n; i++) out.push(false);
    if (Array.isArray(v)) {
      v.forEach(function (x) { var j = Number(x); if (j === Math.floor(j) && j >= 0 && j < n) out[j] = true; });
    } else {
      var c = Math.max(0, Math.min(n, Math.floor(Number(v) || 0)));
      for (i = 0; i < c; i++) out[i] = true;
    }
    return out;
  }
  function count(list) { return list.filter(Boolean).length; }

  function sortLevels(levels) {
    return levels.slice().sort(function (a, b) {
      if (a.bonus !== b.bonus) return a.bonus ? 1 : -1;
      var x = typeof a.id === 'number' ? a.id : 999, y = typeof b.id === 'number' ? b.id : 999;
      return x - y;
    });
  }

  function makeLevel(src) {
    var lv = {
      id: src.id, key: String(src.id), title: src.title, tagline: src.tagline || '',
      bonus: !!src.bonus, branch: src.branch || null,
      requires: src.requires === undefined ? null : src.requires,
      badge: src.badge || null, topics: (src.skills || []).slice(),
      resources: (src.resources || []).slice(),
      boss: {
        name: (src.boss && src.boss.name) || 'The Boss',
        questions: (src.boss && src.boss.questions) || 5,
        pass: (src.boss && src.boss.pass) || 4,
        check: (src.boss && src.boss.check) || ''
      },
      steps: {}, topicsDone: 0, topicTicked: [], xpTotal: 0, xpEarned: 0, cleared: false, clearedDate: null, clearStep: null,
      unlocked: false, state: 'locked', current: false, src: src
    };
    STEPS.forEach(function (k) {
      var def = src[k] || {};
      var xp = typeof def.xp === 'number' ? def.xp : DEFAULT_XP[k];
      lv.steps[k] = {
        key: k, name: STEP_NAMES[k], xp: xp,
        title: def.title || (k === 'boss' ? lv.boss.name : STEP_NAMES[k]),
        desc: def.desc || '',
        tasks: k === 'learn' || k === 'build' ? (def.tasks || []).slice() : [],
        prompts: k === 'log' ? (def.prompts || DEFAULT_PROMPTS).slice() : [],
        page: def.page || null, folder: def.folder || null,
        done: false, date: null, ms: NaN, order: -1, tasksDone: 0, ticked: [], state: 'locked'
      };
      lv.xpTotal += xp;
    });
    return lv;
  }

  function compute(levels, progress, opts) {
    opts = opts || {};
    progress = progress || {};
    var todayMs = opts.today ? parseDate(opts.today) : localToday();
    var list = sortLevels(levels || []).map(makeLevel);
    var byKey = Object.create(null);
    list.forEach(function (lv) { byKey[lv.key] = lv; });

    // finished steps
    var events = [];
    var problems = [];
    (Array.isArray(progress.done) ? progress.done : []).forEach(function (d, i) {
      var lv = byKey[String(d && d.level)];
      var st = lv && Object.prototype.hasOwnProperty.call(lv.steps, d.step) ? lv.steps[d.step] : null;
      var ms = parseDate(d && d.date);
      if (!lv || !st || isNaN(ms) || ms > todayMs) { problems.push(i); return; }
      if (st.done) return;
      st.done = true; st.date = d.date; st.ms = ms; st.order = i;
      lv.xpEarned += st.xp;
      events.push({ level: lv, step: d.step, date: d.date, ms: ms, xp: st.xp, order: i });
    });

    // ticked tasks inside steps that are not finished yet, and topics. Either a count of the
    // first ones ("1-build": 2) or a list of positions counted from 0 ("1-build": [0, 2]).
    var ticks = progress.tasks || {};
    list.forEach(function (lv) {
      ['learn', 'build'].forEach(function (k) {
        var st = lv.steps[k];
        st.ticked = tickList(st.done ? st.tasks.length : ticks[lv.key + '-' + k], st.tasks.length);
        st.tasksDone = count(st.ticked);
      });
      lv.cleared = STEPS.every(function (k) { return lv.steps[k].done; });
      // a stage is cleared on the day of its last step, whichever step that was
      if (lv.cleared) {
        var last = null;
        STEPS.forEach(function (k) { var st = lv.steps[k]; if (!last || st.ms > last.ms || (st.ms === last.ms && st.order > last.order)) last = st; });
        lv.clearedDate = last.date; lv.clearStep = last.key;
      }
      lv.topicTicked = tickList(lv.cleared ? lv.topics.length : ticks[lv.key + '-topics'], lv.topics.length);
      lv.topicsDone = count(lv.topicTicked);
    });

    // unlocks, level states, step states
    list.forEach(function (lv) {
      var req = lv.requires === null ? null : byKey[String(lv.requires)];
      lv.requiresLevel = req || null;
      lv.unlocked = lv.requires === null || !!(req && req.cleared);
      lv.state = lv.cleared ? 'cleared' : lv.unlocked ? 'open' : 'locked';
      var open = lv.unlocked;
      STEPS.forEach(function (k) {
        var st = lv.steps[k];
        if (st.done) { st.state = 'done'; return; }
        if (open) { st.state = 'now'; open = false; return; }
        st.state = 'locked';
      });
    });
    var current = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].state === 'open') { current = list[i]; break; }
    }
    if (current) { current.current = true; current.state = 'current'; }

    // XP and rank
    var xp = list.reduce(function (s, lv) { return s + lv.xpEarned; }, 0);
    var rankIndex = 0;
    RANKS.forEach(function (r, idx) { if (xp >= r.xp) rankIndex = idx; });
    var rank = {
      index: rankIndex, name: RANKS[rankIndex].name, xp: RANKS[rankIndex].xp,
      next: RANKS[rankIndex + 1] || null
    };

    // skills: share of each branch's XP earned, 0 to 100
    var skills = {};
    BRANCHES.forEach(function (b) {
      var tot = 0, got = 0;
      list.forEach(function (lv) { if (lv.branch === b) { tot += lv.xpTotal; got += lv.xpEarned; } });
      skills[b] = tot ? Math.round(100 * got / tot) : 0;
    });

    // weekly streak (weeks start on Monday)
    var active = {};
    events.forEach(function (e) { active[weekStart(e.ms)] = true; });
    var thisWeek = weekStart(todayMs);
    var thisWeekDone = !!active[thisWeek];
    var weeks = 0;
    for (var w = thisWeekDone ? thisWeek : thisWeek - 7 * DAY; active[w]; w -= 7 * DAY) weeks++;
    var history = [];
    for (var k = 7; k >= 0; k--) {
      var ws = thisWeek - k * 7 * DAY;
      history.push({ start: isoDay(ws), done: !!active[ws], current: k === 0, weeksAgo: k });
    }
    var best = 0, run = 0, prev = null;
    Object.keys(active).map(Number).sort(function (a, b) { return a - b; }).forEach(function (ws) {
      run = prev !== null && ws - prev === 7 * DAY ? run + 1 : 1;
      if (run > best) best = run;
      prev = ws;
    });

    // badges
    events.sort(function (a, b) { return a.ms - b.ms || a.order - b.order; });
    var badges = [{
      id: 'first-step', name: 'First Step', desc: 'Finish any step', icon: 'flag',
      earned: events.length > 0, date: events.length ? events[0].date : null
    }];
    list.forEach(function (lv) {
      if (!lv.badge) return;
      badges.push({
        id: 'level-' + lv.key, name: lv.badge, desc: 'Clear ' + levelName(lv), level: lv,
        icon: ({ Ear: 'ear', Write: 'pen', Produce: 'mic', Mix: 'sliders', Business: 'chart' }[lv.branch] || 'star'),
        earned: lv.cleared, date: lv.clearedDate
      });
    });
    badges.push({ id: 'streak-4', name: '4-Week Streak', desc: 'Finish a step 4 weeks in a row', icon: 'flame', earned: best >= 4, date: null });

    // newest first for the activity feed
    var feed = events.slice().reverse().map(function (e) {
      var st = e.level.steps[e.step];
      return {
        level: e.level, step: e.step, date: e.date, xp: e.xp,
        title: e.level.clearStep === e.step ? 'Cleared ' + levelName(e.level) + ': ' + e.level.title
          : e.step === 'boss' ? 'Beat the boss: ' + e.level.boss.name
          : st.title === st.name ? 'Finished ' + st.name + ' for ' + levelName(e.level)
          : 'Finished ' + st.name + ': ' + st.title,
        when: relDay(e.ms, todayMs)
      };
    });

    var main = list.filter(function (lv) { return !lv.bonus; });
    var bonus = list.filter(function (lv) { return lv.bonus; });
    return {
      name: progress.name || 'Learner',
      today: isoDay(todayMs),
      levels: list, byKey: byKey, current: current,
      xp: xp, xpMax: list.reduce(function (s, lv) { return s + lv.xpTotal; }, 0),
      rank: rank, skills: skills,
      streak: { weeks: weeks, thisWeekDone: thisWeekDone, best: best, history: history },
      badges: badges, events: feed, problems: problems,
      counts: {
        mainCleared: main.filter(function (lv) { return lv.cleared; }).length, mainTotal: main.length,
        bonusCleared: bonus.filter(function (lv) { return lv.cleared; }).length, bonusTotal: bonus.length
      }
    };
  }

  var api = {
    STEPS: STEPS, STEP_NAMES: STEP_NAMES, DEFAULT_XP: DEFAULT_XP, RANKS: RANKS, BRANCHES: BRANCHES,
    compute: compute, tickList: tickList, fmt: fmt, levelLabel: levelLabel, levelName: levelName,
    parseDate: parseDate, isoDay: isoDay, weekStart: weekStart, relDay: relDay
  };
  root.OctaveCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
