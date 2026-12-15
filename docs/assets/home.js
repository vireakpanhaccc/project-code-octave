/* Project Code Octave: Home. Rank and XP on the LCD, the stage knob, skill faders, Ear gym pads, streak, songs and badges. */
(function () {
  'use strict';
  var C = window.OctaveCore, UI = window.OctaveUI, E = window.OctaveEar;
  var p = UI.init('home');
  var s = p.state, esc = p.esc, icon = p.icon, link = p.link;
  var main = document.getElementById('main');
  var ticks = UI.loadTicks();
  UI.syncEarTicks(s, ticks);
  var pend = UI.pending(s, ticks);

  // ---- LCD: rank and XP toward the next rank
  function lcd() {
    var next = s.rank.next;
    var from = s.rank.xp, to = next ? next.xp : s.xpMax;
    var pct = to > from ? Math.max(0, Math.min(100, Math.round(100 * (s.xp - from) / (to - from)))) : 100;
    var on = Math.round(pct / 5);
    var segs = '';
    for (var i = 0; i < 20; i++) segs += '<span class="seg' + (i < on ? ' on' : '') + '"></span>';
    return '<section class="lcd" aria-label="Rank and XP">' +
      '<div class="between"><span class="lbl">Rank</span><span style="font-weight:600">' + esc(s.rank.name.toUpperCase()) + '</span></div>' +
      '<div><span class="lcd-big">' + C.fmt(s.xp) + '</span> <span class="dim">/ ' + C.fmt(to) + ' XP</span></div>' +
      '<div class="segs" role="img" aria-label="' + pct + '% of the way to ' + esc(next ? next.name : 'the end of the course') + '">' + segs + '</div>' +
      '<div class="dim small">' + (next ? 'NEXT: ' + esc(next.name.toUpperCase()) + ' · ' + C.fmt(next.xp - s.xp) + ' XP TO GO' : 'TOP RANK · HEADLINER') + '</div>' +
      '</section>';
  }

  // ---- big keys
  function keys() {
    var cur = s.current;
    var go = cur ? link('lesson.html', { stage: cur.key }) : link('map.html');
    var logHref = cur ? link('lesson.html', { stage: cur.key }) + '#log' : link('map.html');
    return '<div class="keys">' +
      '<a class="key main grow" href="' + esc(go) + '">' + icon('play', 16) + (cur ? 'CONTINUE' : 'ALL STAGES') + '</a>' +
      '<a class="key square" href="' + esc(logHref) + '">' + icon('pen', 18) + 'Log</a>' +
      '<a class="key square" href="' + esc(link('ear.html')) + '">' + icon('ear', 18) + 'Ear</a>' +
      '<a class="key square" href="' + esc(link('map.html')) + '">' + icon('rack', 18) + 'Map</a>' +
      '</div>';
  }

  // ---- the stage knob: ten positions on a 270-degree arc
  function knob() {
    var cx = 62, cy = 64, n = s.levels.length;
    var at = s.current ? s.levels.indexOf(s.current) : n - 1;
    function pt(i, r) {
      var a = (-135 + i * (270 / Math.max(1, n - 1))) * Math.PI / 180;
      return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    }
    var marks = s.levels.map(function (lv, i) {
      var q = pt(i, 47), t = pt(i, 57);
      var color = lv.state === 'cleared' ? 'var(--green)' : lv.current ? 'var(--accent)' : 'var(--led-off)';
      return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.5" style="fill:' + color + ';stroke:var(--led-rim)" stroke-width="1"/>' +
        '<text x="' + t[0].toFixed(1) + '" y="' + (t[1] + 3).toFixed(1) + '" text-anchor="middle" style="fill:var(--label)" font-family="IBM Plex Mono, monospace" font-size="9" font-weight="600">' + esc(C.levelLabel(lv)) + '</text>';
    }).join('');
    var tip = pt(at, 26);
    var label = s.current ? 'Stage knob at stage ' + s.current.key + ' of ' + (n - 1) : 'Stage knob at the last stage: every stage cleared';
    return '<svg class="knob" width="124" height="124" viewBox="0 0 124 124" role="img" aria-label="' + esc(label) + '">' + marks +
      '<circle cx="62" cy="64" r="38" style="fill:var(--slot)"/>' +
      '<circle cx="62" cy="64" r="31" style="fill:var(--pad);stroke:var(--led-rim)" stroke-width="2"/>' +
      '<line x1="62" y1="64" x2="' + tip[0].toFixed(1) + '" y2="' + tip[1].toFixed(1) + '" style="stroke:var(--accent)" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="62" cy="64" r="4" style="fill:var(--led-rim)"/></svg>';
  }

  function current() {
    var cur = s.current;
    if (!cur) {
      return '<section class="module" aria-labelledby="now-h"><div class="knob-wrap">' + knob() +
        '<div class="stack" style="gap:6px"><span class="lbl">All ' + s.levels.length + ' stages cleared</span>' +
        '<h2 id="now-h">You made it to Headliner</h2><p class="small muted">Keep releasing. Your Songs page tracks the next one.</p></div></div></section>';
    }
    var st = UI.nowStep(cur);
    return '<section class="module" aria-labelledby="now-h"><div class="knob-wrap">' + knob() +
      '<div class="stack" style="gap:6px;min-width:0">' +
      '<span class="lbl">' + esc(C.levelName(cur)) + ' · ' + esc(cur.branch || '') + '</span>' +
      '<h2 id="now-h">' + esc(cur.title) + '</h2>' +
      (st ? '<p class="small"><strong>Now: ' + esc(st.name) + (st.title !== st.name ? ' · ' + esc(st.title) : '') + '</strong><br><span class="muted">' + st.xp + ' XP · ' + esc(UI.WHERE[st.key]) + '</span></p>' : '') +
      UI.stepLeds(cur) + '</div></div>' +
      ((cur.src.phase || 1) > 1 && st && st.key === 'learn' ? '<p class="small inset">You’ve finished every stage that’s ready. ' + esc(C.levelName(cur)) + ' opens when Phase ' + cur.src.phase + ' ships. Until then, keep your ears sharp in the Ear gym and keep writing songs.</p>' : '') +
      unsaved(cur) + '</section>';
  }

  // ticks waiting to be copied into progress.js
  function unsaved(cur) {
    if (!pend.count) return '';
    return '<p class="small inset">' + UI.led('amber') + ' ' + pend.count + ' ticked item' + (pend.count === 1 ? '' : 's') + ' not saved to <code>progress.js</code> yet. ' +
      '<a class="link" href="' + esc(link('lesson.html', { stage: cur.key }) + '#save') + '">Save them</a></p>';
  }

  // ---- skill faders
  function faders() {
    var strips = C.BRANCHES.map(function (b) {
      var pct = s.skills[b] || 0, lit = Math.round(pct / 10), seg = '';
      for (var i = 10; i >= 1; i--) seg += '<span class="' + (i <= lit ? (i >= 9 ? 'a' : 'g') : '') + '"></span>';
      var top = Math.round((1 - pct / 100) * (128 - 14));
      return '<div class="strip"><div class="strip-body" aria-hidden="true"><div class="meter">' + seg + '</div>' +
        '<div class="fader"><span class="cap" style="top:' + top + 'px"></span></div></div>' +
        '<span class="strip-name">' + esc(b.toUpperCase()) + '</span><span class="lbl">' + pct + '%</span></div>';
    }).join('');
    return '<section class="module" aria-labelledby="skills-h"><div class="between"><h2 id="skills-h" class="lbl">Skill levels</h2><span class="lbl">5 ch</span></div>' +
      '<div class="faders">' + strips + '</div>' +
      '<p class="small muted">Each fader is the share of that skill’s stages you’ve finished.</p></section>';
  }

  // ---- Ear gym quick pads (scores live in this browser only)
  function earMemory() {
    if (!E) return null;
    return p.demo ? E.demoMemory() : E.loadMemory(UI.storage());
  }
  function earPads() {
    var mem = earMemory();
    if (!mem) return '';
    var pads = E.targets(mem).map(function (t) {
      var score = t.answered ? t.score + '% · ' + t.level : t.level + ' · new';
      return '<a class="pad' + (t.met ? ' right' : '') + '" href="' + esc(link('ear.html', { drill: t.drill, level: t.level })) + '"' +
        ' aria-label="' + esc(t.name + ', ' + t.level + ': ' + (t.answered ? t.score + '% over ' + t.answered + ' answers' : 'not started') + ', ' + (t.met ? 'target met' : 'target ' + t.pct + '%')) + '">' +
        esc(t.name) + '<small>' + esc(score) + '</small><small>' + (t.met ? 'Target met' : 'Target ' + t.pct + '%') + '</small></a>';
    }).join('');
    return '<section class="module" aria-labelledby="ear-h"><div class="between"><h2 id="ear-h" class="lbl">Ear gym · 2 min</h2>' +
      '<a class="link small" href="' + esc(link('ear.html')) + '">Open</a></div><div class="pads">' + pads + '</div>' +
      '<p class="small muted">' + (p.demo ? 'Sample scores.' : 'Scores are saved in this browser, over your last ' + E.WINDOW + ' answers.') + '</p></section>';
  }

  // ---- weekly streak
  function streak() {
    var st = s.streak;
    var leds = st.history.map(function (w) {
      return UI.led(w.done ? 'green' : w.current ? 'amber' : '');
    }).join('');
    var msg = st.thisWeekDone ? 'This week is done. See you next week.' : st.weeks ? 'Finish any step this week to keep your ' + st.weeks + '-week streak.' : 'Finish any step this week to start a streak.';
    return '<section class="module" aria-labelledby="streak-h"><div class="between"><h2 id="streak-h" class="lbl">Week streak</h2>' +
      '<span class="lbl">' + st.weeks + ' wk</span></div>' +
      '<div class="led-row" role="img" aria-label="Last 8 weeks: ' + st.history.filter(function (w) { return w.done; }).length + ' practised">' + leds + '</div>' +
      '<p class="small">' + esc(msg) + '</p></section>';
  }

  // ---- songs summary
  var SONG_STAGES = ['idea', 'demo', 'recorded', 'mixed', 'mastered', 'released'];
  function songs() {
    // same rules as the Songs page: a title is required, and an unknown stage counts as idea
    var list = p.songs.filter(function (x) { return x && typeof x.title === 'string' && x.title; });
    function stageOf(x) { return SONG_STAGES.indexOf(x.stage) >= 0 ? x.stage : 'idea'; }
    var head = '<div class="between"><h2 id="songs-h" class="lbl">Songs</h2><a class="link small" href="' + esc(link('songs.html')) + '">All songs</a></div>';
    if (!list.length) {
      return '<section class="module" aria-labelledby="songs-h">' + head + '<p class="small">No songs yet. Your first idea goes in <code>songs.js</code>; the Songs page has a template.</p></section>';
    }
    var counts = SONG_STAGES.map(function (k) {
      var n = list.filter(function (x) { return stageOf(x) === k; }).length;
      return n ? n + ' ' + k : '';
    }).filter(Boolean).join(' · ');
    var open = list.filter(function (x) { return stageOf(x) !== 'released'; }).slice(0, 2);
    var rows = open.map(function (x) {
      var i = SONG_STAGES.indexOf(stageOf(x));
      return '<li class="between inset"><span><strong>' + esc(x.title) + '</strong><br><span class="small muted">' + esc(x.genre || '') + '</span></span>' +
        '<span class="status lbl">' + UI.led('accent') + esc(SONG_STAGES[i]) + '</span></li>';
    }).join('');
    return '<section class="module" aria-labelledby="songs-h">' + head + '<p class="small muted">' + list.length + ' song' + (list.length === 1 ? '' : 's') + (counts ? ' · ' + esc(counts) : '') + '</p>' +
      (rows ? '<ul class="stack" style="gap:8px">' + rows + '</ul>' : '') + '</section>';
  }

  // ---- recent activity
  function recent() {
    var items = s.events.slice(0, 4).map(function (e) {
      return '<li class="between inset" style="flex-wrap:nowrap"><span>' + esc(e.title) + '<br><span class="small muted">' + esc(e.when) + '</span></span><span class="lbl" style="white-space:nowrap">+' + e.xp + ' XP</span></li>';
    }).join('');
    return '<section class="module" aria-labelledby="recent-h"><h2 id="recent-h" class="lbl">Recent</h2>' +
      (items ? '<ul class="stack" style="gap:8px">' + items + '</ul>' : '<p class="small">Nothing yet. Your first step is Stage 0: Learn. When you finish it, tick it on the Stage page and save your ticks to <code>progress.js</code>.</p>') +
      '</section>';
  }

  // ---- badges
  function badges() {
    var items = s.badges.map(function (b) {
      return '<li class="inset row" style="gap:8px;flex-wrap:nowrap;' + (b.earned ? '' : 'opacity:0.6') + '">' + icon(b.earned ? b.icon : 'lock', 18) +
        '<span><strong class="small">' + esc(b.name) + '</strong><br><span class="small muted">' + (b.earned ? 'Earned' : esc(b.desc)) + '</span></span></li>';
    }).join('');
    var got = s.badges.filter(function (b) { return b.earned; }).length;
    return '<section class="module" aria-labelledby="badges-h"><div class="between"><h2 id="badges-h" class="lbl">Badges</h2><span class="lbl">' + got + ' of ' + s.badges.length + '</span></div>' +
      '<ul class="grid2" style="gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' + items + '</ul></section>';
  }

  main.innerHTML = '<h1 class="sr">Project Code Octave home</h1><div class="wide-2">' +
    '<div class="stack">' + lcd() + keys() + current() + recent() + '</div>' +
    '<div class="stack">' + faders() + earPads() + streak() + songs() + badges() + '</div>' +
    '</div>';
})();
