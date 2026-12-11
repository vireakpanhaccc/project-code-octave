/* Project Code Octave: one stage. Learn, Build (with Logic and BandLab steps per genre), Log, Boss,
   and the line to add to progress.js when a step is done. */
(function () {
  'use strict';
  var C = window.OctaveCore, UI = window.OctaveUI;
  var p = UI.init('stages');
  var s = p.state, esc = p.esc, icon = p.icon, link = p.link;
  var main = document.getElementById('main');

  // ?stage=N, falling back to the current stage (or the first) for anything unknown
  var want = p.param('stage');
  var lv = want !== null && Object.prototype.hasOwnProperty.call(s.byKey, want) ? s.byKey[want] : (s.current || s.levels[0]);
  if (!lv) { main.innerHTML = '<p class="module">No stages found in stages.js.</p>'; return; }
  document.title = 'Project Code Octave · ' + C.levelName(lv) + ': ' + lv.title;

  var idx = s.levels.indexOf(lv);
  var prev = s.levels[idx - 1], next = s.levels[idx + 1];
  var GENRES = [['pop', 'Pop'], ['rnb', 'R&B'], ['rock', 'Indie rock']];
  var genre = 'pop';
  try { genre = localStorage.getItem('octave-genre') || 'pop'; } catch (e) { /* private mode */ }
  if (!GENRES.some(function (g) { return g[0] === genre; })) genre = 'pop';

  function tasks(st) {
    if (!st.tasks.length) return '';
    return '<ul class="checks">' + st.tasks.map(function (t, i) {
      var done = i < st.tasksDone;
      return '<li>' + UI.led(done ? 'green' : '') + '<span>' + esc(t) + (done ? '<span class="sr"> (done)</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
  }

  function stepHead(st, id) {
    var state = UI.STEP_STATE[st.state];
    return '<div class="between"><h2 id="' + id + '-h">' + esc(st.name) + ': ' + esc(st.title) + '</h2>' +
      '<span class="status lbl">' + UI.led(state[0]) + esc(state[1]) + ' · ' + st.xp + ' XP</span></div>' +
      '<p class="lbl">' + esc(UI.WHERE[st.key]) + '</p>';
  }

  function learn() {
    var st = lv.steps.learn, phase = lv.src.phase || 1;
    var open = st.page && phase <= 1;
    return '<section class="module" id="learn" aria-labelledby="learn-h">' + stepHead(st, 'learn') +
      (st.desc ? '<p>' + esc(st.desc) + '</p>' : '') + tasks(st) +
      (open ? '<div class="keys"><a class="key main grow" href="' + esc(link(st.page)) + '">' + icon('play', 16) + 'Open the Learn page</a></div>'
        : '<p class="small"><span class="chip">Phase ' + phase + '</span> This Learn page is still being built.</p>') +
      '</section>';
  }

  function build() {
    var st = lv.steps.build, src = lv.src.build || {};
    var genres = src.genres ? '<div class="stack" style="gap:8px"><div class="seg-keys" role="group" aria-label="Genre">' +
      GENRES.map(function (g) {
        return '<button type="button" class="key" data-genre="' + g[0] + '" aria-pressed="' + (g[0] === genre) + '">' + esc(g[1]) + '</button>';
      }).join('') + '</div><p class="inset" id="genre-line" aria-live="polite">' + esc(src.genres[genre] || '') + '</p></div>' : '';
    function how(title, list) {
      return list && list.length ? '<div class="stack" style="gap:6px"><h3 class="lbl">' + esc(title) + '</h3><ol class="steps-list">' +
        list.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ol></div>' : '';
    }
    var ways = how('In Logic Pro (Mac)', src.logic) + how('In BandLab (phone sketch)', src.bandlab);
    return '<section class="module" id="build" aria-labelledby="build-h">' + stepHead(st, 'build') +
      (st.desc ? '<p>' + esc(st.desc) + '</p>' : '') + genres + tasks(st) +
      (ways ? '<div class="grid2">' + ways + '</div>' : '') +
      '<p class="small muted">No Logic? GarageBand is free on the Mac, and its projects open in Logic later.</p></section>';
  }

  function logEntry() {
    var st = lv.steps.log;
    return '## ' + C.levelName(lv) + ' · ' + lv.title + ' · ' + s.today + '\n' +
      st.prompts.map(function (q) { return '- ' + q + (/[?:]$/.test(q) ? ' ' : ': '); }).join('\n') + '\n';
  }

  function log() {
    var st = lv.steps.log;
    return '<section class="module" id="log" aria-labelledby="log-h">' + stepHead(st, 'log') +
      '<p>Write a few lines in <code>LOG.md</code> in your own words. Short is fine; honest is better.</p>' +
      '<pre class="code" id="log-text">' + esc(logEntry()) + '</pre>' +
      '<div class="row"><button type="button" class="key" id="copy-log">' + icon('copy', 16) + 'Copy entry</button><span class="small" id="copy-log-status" aria-live="polite"></span></div>' +
      '</section>';
  }

  function boss() {
    var st = lv.steps.boss;
    var locked = st.state === 'locked';
    return '<section class="module" id="boss" aria-labelledby="boss-h">' + stepHead(st, 'boss') +
      '<p><strong>' + lv.boss.questions + ' questions</strong> from Claude about this stage (pass with ' + lv.boss.pass + '), plus a check of your work: ' + esc(lv.boss.check) + '.</p>' +
      (locked ? '<p class="small">' + icon('lock', 14) + ' Opens after Log. You can read ahead, but finish the steps first.</p>' : '') +
      '<p class="small">To start, tell Claude: <code>Octave: boss battle stage ' + esc(lv.key) + '</code></p></section>';
  }

  // the line to paste into progress.js for the step you're on
  function record() {
    var st = UI.nowStep(lv);
    if (lv.cleared) {
      return '<section class="module" aria-labelledby="rec-h"><h2 id="rec-h" class="lbl">Progress</h2><p>' + icon('check', 16) + ' Cleared on ' + esc(lv.clearedDate) + '. +' + lv.xpTotal + ' XP.</p></section>';
    }
    if (!st) {
      return '<section class="module" aria-labelledby="rec-h"><h2 id="rec-h" class="lbl">Progress</h2><p>' + icon('lock', 14) + ' Locked. ' +
        (lv.requiresLevel ? 'Clear ' + esc(C.levelName(lv.requiresLevel)) + ': ' + esc(lv.requiresLevel.title) + ' first.' : '') + '</p></section>';
    }
    var line = UI.progressLine(lv, st.key, s.today);
    return '<section class="module" aria-labelledby="rec-h"><h2 id="rec-h" class="lbl">Finished ' + esc(st.name) + '?</h2>' +
      '<p class="small">Add this line to the <code>done</code> list in <code>docs/progress.js</code> (change the date if you finished another day):</p>' +
      '<pre class="code">' + esc(line) + '</pre>' +
      '<div class="row"><button type="button" class="key" id="copy-line">' + icon('copy', 16) + 'Copy line</button><span class="small" id="copy-line-status" aria-live="polite"></span></div></section>';
  }

  function topics() {
    var items = lv.topics.map(function (t, i) {
      var done = i < lv.topicsDone;
      return '<li>' + UI.led(done ? 'green' : '') + '<span>' + esc(t) + '</span></li>';
    }).join('');
    var res = lv.resources.map(function (r) {
      var url = p.safeUrl(r.url);
      return url ? '<li><a class="link" href="' + esc(url) + '" rel="noopener">' + esc(r.label) + '</a></li>' : '';
    }).join('');
    return '<section class="module" aria-labelledby="topics-h"><h2 id="topics-h" class="lbl">Topics · ' + lv.topicsDone + ' of ' + lv.topics.length + '</h2>' +
      '<ul class="checks">' + items + '</ul>' + (res ? '<h3 class="lbl">Free resources</h3><ul class="links">' + res + '</ul>' : '') + '</section>';
  }

  function header() {
    var locked = lv.state === 'locked';
    return '<section class="module" aria-labelledby="stage-h"><span class="lbl">' + esc(C.levelName(lv)) + ' · ' + esc(lv.branch || '') + '</span>' +
      '<div class="between"><h1 id="stage-h">' + esc(lv.title) + '</h1>' + UI.levelStatus(lv) + '</div>' +
      '<p class="muted">' + esc(lv.tagline) + '</p>' + UI.stepLeds(lv) +
      '<p class="lbl">' + lv.xpTotal + ' XP total · ' + lv.xpEarned + ' earned</p>' +
      (locked && lv.requiresLevel ? '<p class="small inset">' + icon('lock', 14) + ' Locked: clear ' + esc(C.levelName(lv.requiresLevel)) + ' first. You can still read ahead.</p>' : '') +
      '</section>';
  }

  function pager() {
    function k(lvl, label, ic) {
      return lvl ? '<a class="key grow" href="' + esc(link('lesson.html', { stage: lvl.key })) + '">' + (ic === 'back' ? icon('back', 16) + label : label + icon('arrow', 16)) + '</a>' : '<span class="grow"></span>';
    }
    return '<div class="keys">' + k(prev, 'Stage ' + (prev && prev.key), 'back') +
      '<a class="key" href="' + esc(link('map.html', { stage: lv.key })) + '">' + icon('rack', 16) + 'All</a>' + k(next, 'Stage ' + (next && next.key), 'arrow') + '</div>';
  }

  main.innerHTML = header() + '<div class="wide-2"><div class="stack">' + learn() + build() + log() + boss() + '</div>' +
    '<div class="stack">' + record() + topics() + '</div></div>' + pager();

  UI.wireCopy('copy-log', logEntry(), 'copy-log-status');
  var st = UI.nowStep(lv);
  if (st && !lv.cleared) UI.wireCopy('copy-line', UI.progressLine(lv, st.key, s.today), 'copy-line-status');

  // genre keys swap the genre line and remember the choice
  var src = lv.src.build || {};
  Array.prototype.forEach.call(main.querySelectorAll('[data-genre]'), function (btn) {
    btn.addEventListener('click', function () {
      genre = btn.getAttribute('data-genre');
      try { localStorage.setItem('octave-genre', genre); } catch (e) { /* private mode */ }
      Array.prototype.forEach.call(main.querySelectorAll('[data-genre]'), function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var line = document.getElementById('genre-line');
      if (line) line.textContent = (src.genres && src.genres[genre]) || '';
    });
  });
})();
