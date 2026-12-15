/* Project Code Octave: shared parts of the Learn pages (theme key, back link, guess-first questions,
   task lights that save into the same browser ticks as the Stage page). */
(function () {
  'use strict';
  var demo = new URLSearchParams(window.location.search).has('demo');

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // back link keeps demo mode; the theme key matches the rest of the site
  function header(stage, title) {
    var back = '../lesson.html?stage=' + stage + (demo ? '&demo=1' : '');
    var el = document.getElementById('topbar');
    if (!el) return;
    el.innerHTML = '<div class="head"><a class="key" style="white-space:nowrap;flex-shrink:0" href="' + esc(back) + '">← Stage ' + esc(stage) + '</a>' +
      '<span class="lbl" style="text-align:center">Learn · ' + esc(title) + '</span>' +
      '<button type="button" class="key" id="theme-toggle" aria-label="Switch light or dark panel">◐</button></div>';
    var btn = document.getElementById('theme-toggle');
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      var st = storage();
      try { if (st) st.setItem('octave-theme', next); } catch (e) { /* blocked */ }
    });
  }

  // A guess-first question. opts: { q, options: [label], answer: index, explain, onAnswer(right) }
  // Fills the element; the explanation appears after any pick.
  function predict(el, opts) {
    if (!el) return;
    var id = 'p' + Math.random().toString(36).slice(2, 8);
    el.classList.add('inset');
    el.innerHTML = '<p class="lbl">Guess first</p><p id="' + id + '-q"><strong>' + esc(opts.q) + '</strong></p>' +
      '<div class="pads" role="group" aria-labelledby="' + id + '-q" style="margin-top:8px">' +
      opts.options.map(function (o, i) { return '<button type="button" class="pad" data-i="' + i + '">' + esc(o) + '</button>'; }).join('') +
      '</div><p class="feedback" aria-live="polite" style="margin-top:8px"></p>';
    var done = false;
    Array.prototype.forEach.call(el.querySelectorAll('[data-i]'), function (b) {
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        var i = +b.getAttribute('data-i'), right = i === opts.answer;
        b.classList.add(right ? 'right' : 'wrong');
        if (!right) el.querySelector('[data-i="' + opts.answer + '"]').classList.add('reveal');
        el.querySelector('.feedback').innerHTML = (right ? 'Right. ' : 'Not quite: it’s ' + esc(opts.options[opts.answer]) + '. ') +
          '<span style="font-weight:500">' + esc(opts.explain) + '</span>';
        if (opts.onAnswer) opts.onAnswer(right);
      });
    });
  }

  // ---- ticks shared with the Stage page (localStorage "octave-ticks"); demo mode never saves
  function storage() { try { var s = window.localStorage; s.getItem('octave-test'); return s; } catch (e) { return null; } }
  function readTicks() {
    var st = storage(), d = null;
    try { d = JSON.parse((st && st.getItem('octave-ticks')) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') d = {};
    return { v: 1, sets: d.sets && typeof d.sets === 'object' ? d.sets : {}, steps: d.steps && typeof d.steps === 'object' ? d.steps : {} };
  }
  function saveLearnTick(stage, i) {
    var st = demo ? null : storage();
    if (!st) return;
    var t = readTicks(), key = stage + '-learn', set = Array.isArray(t.sets[key]) ? t.sets[key] : [];
    if (set.indexOf(i) < 0) set.push(i);
    t.sets[key] = set.sort(function (a, b) { return a - b; });
    try { st.setItem('octave-ticks', JSON.stringify(t)); } catch (e) { /* full or blocked */ }
  }

  // tasks already saved in progress.js (when the page loads it): a count, a list, or a finished Learn step
  function savedTasks(stage, n) {
    var pr = demo ? null : window.OCTAVE_PROGRESS, out = [];
    if (!pr || typeof pr !== 'object') return out;
    var learnDone = (Array.isArray(pr.done) ? pr.done : []).some(function (d) { return d && String(d.level) === String(stage) && d.step === 'learn'; });
    var v = pr.tasks && pr.tasks[stage + '-learn'];
    for (var i = 0; i < n; i++) if (learnDone || (Array.isArray(v) ? v.indexOf(i) >= 0 : i < Math.floor(Number(v) || 0))) out.push(i);
    return out;
  }

  // a task list whose lights come on as the page notices you doing each task.
  // Ticks are saved for the Stage page; ones saved earlier (here or in progress.js) show as done.
  function tasks(el, list, stage) {
    if (!el) return { tick: function () {}, was: function () { return false; } };
    var mine = demo ? [] : readTicks().sets[stage + '-learn'];
    var before = (Array.isArray(mine) ? mine : []).concat(savedTasks(stage, list.length));
    el.innerHTML = '<h2 class="lbl">This page’s tasks</h2><ul class="checks">' + list.map(function (t, i) {
      var was = before.indexOf(i) >= 0;
      return '<li data-t="' + i + '"><span class="led' + (was ? ' green' : '') + '" aria-hidden="true"></span><span>' + esc(t) +
        '<span class="sr" data-sr>' + (was ? ' (done)' : ' (not done yet)') + '</span></span></li>';
    }).join('') + '</ul><p class="small muted">Ticks are saved for your Stage page' + (demo ? ', except in demo mode' : '') + '.</p>';
    return {
      tick: function (i) {
        var li = el.querySelector('[data-t="' + i + '"]');
        if (!li) return;
        li.querySelector('.led').classList.add('green');
        li.querySelector('[data-sr]').textContent = ' (done)';
        saveLearnTick(stage, i);
      },
      was: function (i) { return before.indexOf(i) >= 0; }
    };
  }

  // all tasks done: back to the Stage page to tick "I finished Learn" and save from there
  function doneLine(el, stage) {
    if (!el) return;
    var back = '../lesson.html?stage=' + stage + (demo ? '&demo=1' : '') + '#learn';
    el.innerHTML = '<h2 class="lbl">All tasks done</h2>' +
      '<p>Nice. Go back to the Stage page, tick <strong>I finished Learn</strong>, then save your ticks from there.</p>' +
      '<div class="keys"><a class="key main grow" href="' + esc(back) + '">← Back to Stage ' + esc(stage) + '</a></div>';
  }

  window.OctaveLearn = { esc: esc, header: header, predict: predict, doneLine: doneLine, tasks: tasks, demo: demo };
})();
