/* Project Code Octave: shared page pieces (header, bottom keys, theme switch, icons, links, copy buttons).
   Each page calls OctaveUI.init('<page>') and gets back the computed state. */
(function () {
  'use strict';
  var C = window.OctaveCore;

  var ICONS = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    rack: '<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="11" width="18" height="5" rx="1"/><path d="M6 6.5h.01M6 13.5h.01M3 19h18"/>',
    ear: '<path d="M7 10a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 10a2 2 0 0 1 4 0"/>',
    tape: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8.5" cy="12" r="2"/><circle cx="15.5" cy="12" r="2"/><path d="M8.5 14h7"/>',
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    sliders: '<path d="M6 4v16M12 4v16M18 4v16"/><rect x="4" y="13" width="4" height="3" rx="1"/><rect x="10" y="7" width="4" height="3" rx="1"/><rect x="16" y="11" width="4" height="3" rx="1"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    flame: '<path d="M12 3s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-7.5z"/>',
    check: '<path d="M5 12l4 4 10-10"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    book: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
    sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function icon(name, size, strokeWidth) {
    size = size || 18;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (strokeWidth || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.star) + '</svg>';
  }

  // only http(s) links from data files are ever turned into <a href>
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : ''; }

  var params = new URLSearchParams(window.location.search);
  var demo = params.has('demo');

  // internal links keep demo mode on
  function link(page, query) {
    var p = new URLSearchParams();
    Object.keys(query || {}).forEach(function (k) { p.set(k, query[k]); });
    if (demo) p.set('demo', '1');
    var s = p.toString();
    return page + (s ? '?' + s : '');
  }

  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function themeButton() {
    var dark = currentTheme() === 'dark';
    return '<button type="button" class="key" id="theme-toggle" aria-label="Switch to the ' + (dark ? 'light' : 'dark') + ' panel">' +
      icon(dark ? 'sun' : 'moon', 18) + '</button>';
  }

  function wireTheme() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('octave-theme', next); } catch (e) { /* private mode */ }
      btn.outerHTML = themeButton();
      wireTheme();
      document.getElementById('theme-toggle').focus();
    });
  }

  function header(s) {
    return '<div class="head">' +
      '<a class="brand" href="' + esc(link('index.html')) + '" aria-label="Project Code Octave, home"><span class="brand-mark" aria-hidden="true">8va</span><span class="brand-name">CODE OCTAVE</span></a>' +
      '<div class="head-end"><span class="mini-lcd" title="Your XP">' + C.fmt(s.xp) + ' XP</span>' + themeButton() + '</div>' +
      '</div>';
  }

  function nav(active) {
    var items = [
      ['home', 'index.html', 'Home'],
      ['stages', 'map.html', 'Stages'],
      ['ear', 'ear.html', 'Ear gym'],
      ['songs', 'songs.html', 'Songs']
    ];
    return items.map(function (n) {
      return '<a class="key" href="' + esc(link(n[1])) + '"' + (active === n[0] ? ' aria-current="page"' : '') + '><span class="bar" aria-hidden="true"></span>' + n[2] + '</a>';
    }).join('');
  }

  // the same page and query without ?demo
  function realHref() {
    var p = new URLSearchParams(window.location.search);
    p.delete('demo');
    var q = p.toString();
    var real = window.location.pathname.split('/').pop() || 'index.html';
    return real + (q ? '?' + q : '');
  }

  function demoNote() {
    return '<p class="demo-note"><span>DEMO MODE: sample progress, so you can see the screens filled in.</span>' +
      '<a id="demo-exit" href="' + esc(realHref()) + '">See my real progress</a></p>';
  }

  // call after changing the address (history.replaceState) so the demo exit link follows
  function refreshDemoExit() {
    var a = demo && document.getElementById('demo-exit');
    if (a) a.setAttribute('href', realHref());
  }

  function footer() {
    var repo = safeUrl(window.OCTAVE_REPO);
    return '<footer class="footer"><span>Project Code Octave · from first idea to first release, one stage at a time.</span>' +
      (repo ? '<a class="link" href="' + esc(repo) + '">Source on GitHub</a>' : '') + '</footer>';
  }

  // a Copy button for a line of text; status goes into a live region
  function wireCopy(buttonId, text, statusId) {
    var btn = document.getElementById(buttonId);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var status = document.getElementById(statusId);
      function done(ok) { if (status) status.textContent = ok ? 'Copied.' : 'Copy failed: select the text and copy it yourself.'; }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else { done(false); }
      } catch (e) { done(false); }
    });
  }

  // today's date on this device as YYYY-MM-DD, read fresh each time (a page can stay open past midnight)
  function todayIso() { var n = new Date(); return C.isoDay(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); }

  // browser storage, or null where it's blocked (some private modes and embedded previews)
  function storage() {
    try { var s = window.localStorage; s.getItem('octave-test'); return s; } catch (e) { return null; }
  }

  // ---- ticks: tasks, topics, reading items and finished steps, saved in this browser until the
  // learner copies them into progress.js. Demo mode keeps them in memory only.
  var TICK_KEY = 'octave-ticks', memTicks = null;
  function emptyTicks() { return { v: 1, sets: {}, steps: {} }; }
  function loadTicks() {
    if (demo) return memTicks || (memTicks = emptyTicks());
    var st = storage(), t = emptyTicks(), d = null;
    try { d = JSON.parse((st && st.getItem(TICK_KEY)) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') return t;
    Object.keys(d.sets || {}).forEach(function (k) {
      if (/^\d+-(learn|build|topics|gear)$/.test(k) && Array.isArray(d.sets[k])) {
        t.sets[k] = d.sets[k].filter(function (i) { return typeof i === 'number' && i === Math.floor(i) && i >= 0 && i < 100; });
      }
    });
    Object.keys(d.steps || {}).forEach(function (k) {
      // a date after today (a wrong clock, or a hand-edited value) is dropped
      var ms = C.parseDate(d.steps[k]);
      if (/^\d+-(learn|build|log|boss)$/.test(k) && !isNaN(ms) && ms <= C.parseDate(todayIso())) t.steps[k] = d.steps[k];
    });
    return t;
  }
  function saveTicks(t) {
    if (demo) { memTicks = t; return true; }
    var st = storage();
    if (!st) return false;
    try { st.setItem(TICK_KEY, JSON.stringify(t)); return true; } catch (e) { return false; }
  }
  function setTick(t, key, i, on) {
    var set = (t.sets[key] || []).filter(function (x) { return x !== i; });
    if (on) set.push(i);
    t.sets[key] = set.sort(function (a, b) { return a - b; });
  }
  function hasTick(t, key, i) { return (t.sets[key] || []).indexOf(i) >= 0; }

  // Stage 2's Learn tasks are the Ear gym targets: tick the ones already met
  function syncEarTicks(s, t) {
    var E = window.OctaveEar;
    if (!E || demo) return false;
    var met = E.targets(E.loadMemory(storage()));
    var changed = false;
    s.levels.forEach(function (lv) {
      if (lv.steps.learn.page !== 'ear.html') return;
      met.forEach(function (m, i) {
        if (m.met && i < lv.steps.learn.tasks.length && !hasTick(t, lv.key + '-learn', i)) { setTick(t, lv.key + '-learn', i, true); changed = true; }
      });
    });
    if (changed) saveTicks(t);
    return changed;
  }

  // what's ticked here but not in progress.js yet, as lines to paste
  function pending(s, t) {
    var done = [], tasks = [];
    function list(flags) { var out = []; flags.forEach(function (v, i) { if (v) out.push(i); }); return out; }
    s.levels.forEach(function (lv) {
      C.STEPS.forEach(function (k) {
        var d = t.steps[lv.key + '-' + k];
        if (d && !lv.steps[k].done && C.parseDate(d) <= C.parseDate(todayIso())) done.push(progressLine(lv, k, d));
      });
      ['learn', 'build'].forEach(function (k) {
        var st = lv.steps[k], key = lv.key + '-' + k;
        if (st.done || t.steps[key]) return;
        var merged = st.ticked.map(function (v, i) { return v || hasTick(t, key, i); });
        if (merged.some(function (v, i) { return v && !st.ticked[i]; })) tasks.push('"' + key + '": [' + list(merged).join(', ') + '],');
      });
      if (!lv.cleared) {
        var tk = lv.key + '-topics';
        var mt = lv.topicTicked.map(function (v, i) { return v || hasTick(t, tk, i); });
        if (mt.some(function (v, i) { return v && !lv.topicTicked[i]; })) tasks.push('"' + tk + '": [' + list(mt).join(', ') + '],');
      }
    });
    return { done: done, tasks: tasks, count: done.length + tasks.length };
  }

  // status lights shared by the pages
  var LEVEL_STATE = { cleared: ['green', 'Cleared'], current: ['accent', 'Now'], open: ['amber', 'Open'], locked: ['', 'Locked'] };
  var STEP_STATE = { done: ['green', 'Done'], now: ['accent', 'Now'], locked: ['', 'Locked'] };
  var WHERE = { learn: 'phone or Mac', build: 'on your Mac', log: 'phone or Mac', boss: 'chat with Claude' };

  function led(color) { return '<span class="led' + (color ? ' ' + color : '') + '" aria-hidden="true"></span>'; }
  function levelStatus(lv) {
    var s = LEVEL_STATE[lv.state] || LEVEL_STATE.locked;
    return '<span class="status lbl">' + led(s[0]) + s[1] + '</span>';
  }
  function stepLeds(lv) {
    return '<span class="led-row" style="flex-wrap:wrap">' + C.STEPS.map(function (k) {
      var st = lv.steps[k], s = STEP_STATE[st.state];
      return '<span class="status lbl">' + led(s[0]) + esc(k === 'boss' ? 'Boss' : st.name) + '<span class="sr">: ' + s[1] + '</span></span>';
    }).join('') + '</span>';
  }
  function nowStep(lv) {
    for (var i = 0; i < C.STEPS.length; i++) if (lv.steps[C.STEPS[i]].state === 'now') return lv.steps[C.STEPS[i]];
    return null;
  }
  function progressLine(lv, step, today) {
    return '{ level: ' + lv.key + ', step: "' + step + '", date: "' + today + '" },';
  }

  function init(active) {
    var progress = demo ? (window.OCTAVE_DEMO || {}) : (window.OCTAVE_PROGRESS || {});
    var state = C.compute(window.OCTAVE_STAGES || [], progress);
    var songs = (demo ? window.OCTAVE_DEMO_SONGS : window.OCTAVE_SONGS) || [];
    var top = document.getElementById('topbar');
    if (top) {
      top.innerHTML = header(state) + (demo ? demoNote() : '');
      wireTheme();
    }
    var bottom = document.getElementById('nav');
    if (bottom) bottom.innerHTML = nav(active);
    var foot = document.getElementById('footer');
    if (foot) foot.outerHTML = footer();
    if (state.problems.length && window.console) {
      console.warn('progress.js: these entries were skipped (check level, step and date):', state.problems);
    }
    return {
      state: state, songs: songs, demo: demo, esc: esc, icon: icon, link: link, safeUrl: safeUrl,
      param: function (name) { return params.get(name); }
    };
  }

  window.OctaveUI = {
    init: init, esc: esc, icon: icon, link: link, safeUrl: safeUrl, wireCopy: wireCopy, refreshDemoExit: refreshDemoExit, ICONS: ICONS,
    storage: storage, todayIso: todayIso, loadTicks: loadTicks, saveTicks: saveTicks, setTick: setTick, hasTick: hasTick, syncEarTicks: syncEarTicks, pending: pending,
    led: led, levelStatus: levelStatus, stepLeds: stepLeds, nowStep: nowStep, progressLine: progressLine, WHERE: WHERE, STEP_STATE: STEP_STATE
  };
})();
