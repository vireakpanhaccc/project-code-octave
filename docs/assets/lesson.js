/* Project Code Octave: one stage. Gear up (reading before Learn), Learn, Build (Logic and BandLab
   steps per genre), Log and Boss, with tick boxes saved in this browser and a panel that turns
   your ticks into lines for progress.js. */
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

  var ticks = UI.loadTicks();
  UI.syncEarTicks(s, ticks);
  var idx = s.levels.indexOf(lv);
  var prev = s.levels[idx - 1], next = s.levels[idx + 1];
  var GENRES = [['pop', 'Pop'], ['rnb', 'R&B'], ['rock', 'Indie rock']];
  var store = UI.storage();
  var saveFailed = false; // set when this browser refuses to keep the ticks
  var genre = 'pop';
  try { genre = (store && store.getItem('octave-genre')) || 'pop'; } catch (e) { /* blocked */ }
  if (!GENRES.some(function (g) { return g[0] === genre; })) genre = 'pop';

  // ---- one tick box. kind: learn, build, topics or gear
  function tickBox(kind, i, text, official) {
    var key = lv.key + '-' + kind, id = 't-' + key + '-' + i;
    var stepSaved = (kind === 'learn' || kind === 'build') && lv.steps[kind].done;
    var on = official || stepSaved || UI.hasTick(ticks, key, i);
    var saved = official || stepSaved;
    return '<label class="tick" for="' + id + '"><input type="checkbox" id="' + id + '" data-tick="' + key + '" data-i="' + i + '"' +
      (on ? ' checked' : '') + (saved ? ' disabled' : '') + '><span>' + text + (saved && kind !== 'gear' ? '<span class="lbl">saved</span>' : '') + '</span></label>';
  }

  function taskList(st) {
    if (!st.tasks.length) return '';
    var auto = st.key === 'learn' && st.page === 'ear.html';
    return '<div>' + st.tasks.map(function (t, i) { return tickBox(st.key, i, esc(t), st.ticked[i]); }).join('') + '</div>' +
      (auto ? '<p class="small muted">These tick themselves when you hit each target in the Ear gym.</p>' : '');
  }

  // "I finished this step" box
  function stepBox(st) {
    var key = lv.key + '-' + st.key, id = 's-' + key;
    var label = st.key === 'boss' ? 'I beat the boss' : 'I finished ' + st.name;
    if (st.done) {
      return '<label class="tick step-done" for="' + id + '"><input type="checkbox" id="' + id + '" checked disabled><span>' + esc(label) +
        ' <span class="lbl">saved · ' + esc(st.date) + '</span></span></label>';
    }
    var d = ticks.steps[key];
    return '<label class="tick step-done" for="' + id + '"><input type="checkbox" id="' + id + '" data-step="' + key + '"' + (d ? ' checked' : '') + '><span>' + esc(label) +
      (d ? ' <span class="lbl">ticked ' + esc(d) + ' · not saved yet</span>' : '') + '</span></label>';
  }

  function stepHead(st, id) {
    var state = UI.STEP_STATE[st.state];
    var title = String(st.title || '').toLowerCase() === String(st.name).toLowerCase() ? esc(st.name) : esc(st.name) + ': ' + esc(st.title);
    return '<div class="between"><h2 id="' + id + '-h">' + title + '</h2>' +
      '<span class="status lbl">' + UI.led(state[0]) + esc(state[1]) + ' · ' + st.xp + ' XP</span></div>' +
      '<p class="lbl">' + esc(UI.WHERE[st.key]) + '</p>';
  }

  function links(list) {
    var items = (list || []).map(function (r) {
      var url = p.safeUrl(r.url);
      return url ? '<li><a class="link" href="' + esc(url) + '" rel="noopener">' + esc(r.label) + '</a></li>' : '';
    }).join('');
    return items ? '<ul class="links">' + items + '</ul>' : '';
  }

  // ---- Gear up: the reading list, a cheat sheet and check-yourself questions
  function gear() {
    var g = lv.src.gear;
    if (!g) {
      return '<section class="module" id="gear" aria-labelledby="gear-h"><h2 id="gear-h">Gear up</h2>' +
        '<p class="small"><span class="chip">Phase ' + (lv.src.phase || 1) + '</span> This stage’s reading list arrives with its phase. For now, these free resources cover it:</p>' +
        links(lv.resources) + '</section>';
    }
    var read = g.items.filter(function (it, i) { return UI.hasTick(ticks, lv.key + '-gear', i); }).length;
    var items = g.items.map(function (it, i) {
      return '<li class="inset gear-item">' + tickBox('gear', i, '<strong>' + esc(it.title) + '</strong>', false) +
        '<div class="row" style="gap:6px;padding-left:32px"><span class="chip">' + esc(it.time) + '</span><span class="chip">' + esc(it.where) + '</span></div>' +
        '<p class="small" style="padding-left:32px"><strong>Look for:</strong> ' + esc(it.look) + '</p>' + links(it.links) + '</li>';
    }).join('');
    var cheat = (g.cheat || []).map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
    // each check is a question, or { q, a } with an answer you can reveal after answering in your head
    var check = (g.check || []).map(function (c) {
      var q = typeof c === 'string' ? c : c.q, a = typeof c === 'string' ? '' : c.a;
      return '<li><span>' + esc(q) + (a ? '<details class="answer"><summary>Show answer</summary><p class="small">' + esc(a) + '</p></details>' : '') + '</span></li>';
    }).join('');
    return '<section class="module" id="gear" aria-labelledby="gear-h"><div class="between"><h2 id="gear-h">Gear up</h2><span class="lbl">' + read + ' of ' + g.items.length + ' read</span></div>' +
      '<p class="small muted">Read these before Learn, in order. Tick each one when you’re done: reading ticks stay in this browser and don’t go into <code>progress.js</code>.</p>' +
      '<ol class="stack" style="gap:8px">' + items + '</ol>' +
      (cheat ? '<h3 class="lbl">Cheat sheet</h3><table class="cheat"><caption class="sr">Cheat sheet for ' + esc(C.levelName(lv)) + '</caption>' + cheat + '</table>' : '') +
      (check ? '<h3 class="lbl">Check yourself</h3><ol class="steps-list">' + check + '</ol>' +
        '<p class="small">Answer them to Claude in your own words. Say: <code>Octave: check stage ' + esc(lv.key) + '</code></p>' : '') +
      '</section>';
  }

  function learn() {
    var st = lv.steps.learn, phase = lv.src.phase || 1;
    var open = st.page && phase <= 1;
    return '<section class="module" id="learn" aria-labelledby="learn-h">' + stepHead(st, 'learn') +
      (st.desc ? '<p>' + esc(st.desc) + '</p>' : '') + taskList(st) +
      (open ? '<div class="keys"><a class="key main grow" href="' + esc(link(st.page)) + '">' + icon('play', 16) + 'Open the Learn page</a></div>'
        : '<p class="small"><span class="chip">Phase ' + phase + '</span> This Learn page is still being built.</p>') +
      (open || st.done ? stepBox(st) : '') + '</section>';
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
      (st.desc ? '<p>' + esc(st.desc) + '</p>' : '') + genres + taskList(st) +
      (ways ? '<div class="grid2">' + ways + '</div>' : '') +
      '<p class="small muted">No Logic? GarageBand is free on the Mac, and its projects open in Logic later.</p>' + stepBox(st) + '</section>';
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
      '<pre class="code">' + esc(logEntry()) + '</pre>' +
      '<div class="row"><button type="button" class="key" id="copy-log">' + icon('copy', 16) + 'Copy entry</button><span class="small" id="copy-log-status" aria-live="polite"></span></div>' +
      stepBox(st) + '</section>';
  }

  function boss() {
    var st = lv.steps.boss;
    return '<section class="module" id="boss" aria-labelledby="boss-h">' + stepHead(st, 'boss') +
      '<p><strong>' + lv.boss.questions + ' questions</strong> from Claude about this stage (pass with ' + lv.boss.pass + ').</p><p><strong>Work check:</strong> ' + esc(lv.boss.check) + '.</p>' +
      (st.state === 'locked' && !st.done ? '<p class="small row" style="gap:6px;flex-wrap:nowrap;align-items:flex-start">' + icon('lock', 14) + '<span>Comes after Log. You can read ahead, but finish the steps first.</span></p>' : '') +
      '<p class="small">To start, tell Claude: <code>Octave: boss battle stage ' + esc(lv.key) + '</code></p>' + stepBox(st) + '</section>';
  }

  // ---- everything ticked here but not in progress.js yet, ready to paste
  function savePanel() {
    var pend = UI.pending(s, ticks);
    var repo = p.safeUrl(window.OCTAVE_REPO);
    var edit = repo ? repo.replace(/\/$/, '') + '/edit/main/docs/progress.js' : '';
    var head = '<div class="between"><h2 id="save-h" class="lbl">Save your ticks</h2><span class="lbl">' + pend.count + ' unsaved</span></div>';
    if (!pend.count) {
      return '<section class="module" id="save" aria-labelledby="save-h">' + head +
        '<p class="small">' + (p.demo ? 'Demo mode: ticks here are not kept.' : 'Nothing to save. Ticks stay in this browser until you copy them into <code>progress.js</code>; only saved steps earn XP.') + '</p></section>';
    }
    function block(id, title, lines) {
      if (!lines.length) return '';
      return '<h3 class="lbl">' + title + '</h3><pre class="code">' + esc(lines.join('\n')) + '</pre>' +
        '<div class="row"><button type="button" class="key" id="' + id + '">' + icon('copy', 16) + 'Copy</button><span class="small" id="' + id + '-status" aria-live="polite"></span></div>';
    }
    if (p.demo) {
      return '<section class="module" id="save" aria-labelledby="save-h">' + head +
        '<p class="small">Demo mode: these ticks are not kept, and there’s nothing to paste. On your real Stage page, this is where your lines appear.</p>' +
        '<pre class="code">' + esc(pend.done.concat(pend.tasks).join('\n')) + '</pre></section>';
    }
    return '<section class="module" id="save" aria-labelledby="save-h">' + head +
      (saveFailed || !store ? '<p class="small inset">' + UI.led('amber') + ' This browser isn’t keeping your ticks (private browsing, or storage is blocked). Copy the lines below before you leave this page.</p>' : '') +
      '<p class="small">These are ticked here but not saved yet (all stages). Save them so they count and show on every device:</p>' +
      '<ol class="steps-list small">' +
      '<li><span>Open <code>docs/progress.js</code>' + (edit ? ' <a class="link" href="' + esc(edit) + '" rel="noopener">on GitHub</a> (works on a phone) or' : '') + ' on your Mac.</span></li>' +
      (pend.done.length ? '<li><span>Paste the finished steps inside <code>done: [ ]</code>.</span></li>' : '') +
      (pend.tasks.length ? '<li><span>Paste the tasks inside <code>tasks: { }</code>. If a line with the same name is there, replace it.</span></li>' : '') +
      '<li><span>Commit. The site updates in a minute or two.</span></li></ol>' +
      block('copy-done', 'Finished steps', pend.done) + block('copy-tasks', 'Ticked tasks', pend.tasks) + '</section>';
  }

  function topics() {
    var items = lv.topics.map(function (t, i) { return tickBox('topics', i, esc(t), lv.topicTicked[i]); }).join('');
    var ticked = lv.topics.filter(function (t, i) { return lv.topicTicked[i] || UI.hasTick(ticks, lv.key + '-topics', i); }).length;
    return '<section class="module" aria-labelledby="topics-h"><h2 id="topics-h" class="lbl">Topics · ' + ticked + ' of ' + lv.topics.length + '</h2>' +
      '<p class="small muted">Tick a topic when you could explain it to a bandmate.</p>' + items + '</section>';
  }

  function header() {
    var locked = lv.state === 'locked';
    return '<section class="module" aria-labelledby="stage-h"><span class="lbl">' + esc(C.levelName(lv)) + ' · ' + esc(lv.branch || '') + '</span>' +
      '<div class="between"><h1 id="stage-h">' + esc(lv.title) + '</h1>' + UI.levelStatus(lv) + '</div>' +
      '<p class="muted">' + esc(lv.tagline) + '</p>' + UI.stepLeds(lv) +
      '<p class="lbl">' + lv.xpTotal + ' XP total · ' + lv.xpEarned + ' earned</p>' +
      (lv.cleared ? '<p class="small">' + icon('check', 14) + ' Cleared on ' + esc(lv.clearedDate) + '.</p>' : '') +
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

  function render(focusId) {
    main.innerHTML = header() + '<div class="wide-2"><div class="stack">' + gear() + learn() + build() + log() + boss() + '</div>' +
      '<div class="stack">' + savePanel() + topics() + '</div></div>' + pager();
    wire();
    if (focusId) { var el = document.getElementById(focusId); if (el && el.focus) el.focus(); }
  }

  function wire() {
    UI.wireCopy('copy-log', logEntry(), 'copy-log-status');
    var pend = UI.pending(s, ticks);
    UI.wireCopy('copy-done', pend.done.join('\n'), 'copy-done-status');
    UI.wireCopy('copy-tasks', pend.tasks.join('\n'), 'copy-tasks-status');
    Array.prototype.forEach.call(main.querySelectorAll('[data-tick]'), function (box) {
      box.addEventListener('change', function () {
        if (store) ticks = UI.loadTicks(); // another tab may have saved ticks since this page loaded
        UI.setTick(ticks, box.getAttribute('data-tick'), Number(box.getAttribute('data-i')), box.checked);
        if (!UI.saveTicks(ticks)) saveFailed = true;
        render(box.id);
      });
    });
    Array.prototype.forEach.call(main.querySelectorAll('[data-step]'), function (box) {
      box.addEventListener('change', function () {
        var key = box.getAttribute('data-step');
        if (store) ticks = UI.loadTicks();
        if (box.checked) ticks.steps[key] = UI.todayIso(); else delete ticks.steps[key];
        if (!UI.saveTicks(ticks)) saveFailed = true;
        render(box.id);
      });
    });
    // genre keys swap the genre line and remember the choice
    var src = lv.src.build || {};
    Array.prototype.forEach.call(main.querySelectorAll('[data-genre]'), function (btn) {
      btn.addEventListener('click', function () {
        genre = btn.getAttribute('data-genre');
        try { if (store) store.setItem('octave-genre', genre); } catch (e) { /* blocked */ }
        Array.prototype.forEach.call(main.querySelectorAll('[data-genre]'), function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        var line = document.getElementById('genre-line');
        if (line) line.textContent = (src.genres && src.genres[genre]) || '';
      });
    });
  }

  // ticks changed in another tab, or this page came back from the back/forward cache
  function reload() { ticks = UI.loadTicks(); UI.syncEarTicks(s, ticks); render(); }
  if (window.addEventListener) {
    window.addEventListener('storage', function (e) { if (e.key === 'octave-ticks' || e.key === 'octave-ear') reload(); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) reload(); });
  }

  render();
})();
