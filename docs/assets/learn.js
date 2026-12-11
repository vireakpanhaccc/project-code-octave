/* Project Code Octave: shared parts of the Learn pages (theme key, back link, guess-first questions, the progress line). */
(function () {
  'use strict';
  var demo = new URLSearchParams(window.location.search).has('demo');

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // back link keeps demo mode; the theme key matches the rest of the site
  function header(stage, title) {
    var back = '../lesson.html?stage=' + stage + (demo ? '&demo=1' : '');
    var el = document.getElementById('topbar');
    if (!el) return;
    el.innerHTML = '<div class="head"><a class="key" href="' + esc(back) + '">← Stage ' + esc(stage) + '</a>' +
      '<span class="lbl" style="text-align:center">Learn · ' + esc(title) + '</span>' +
      '<button type="button" class="key" id="theme-toggle" aria-label="Switch light or dark panel">◐</button></div>';
    var btn = document.getElementById('theme-toggle');
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('octave-theme', next); } catch (e) { /* private mode */ }
    });
  }

  // A guess-first question. opts: { q, options: [label], answer: index, explain, onAnswer(right) }
  // Fills the element and returns nothing; the explanation appears after any pick.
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

  // "Finished? Add this line to progress.js" with a Copy button
  function doneLine(el, stage) {
    if (!el) return;
    var line = '{ level: ' + stage + ', step: "learn", date: "' + today() + '" },';
    el.innerHTML = '<h2 class="lbl">Finished this page?</h2>' +
      '<p class="small">Add this line to the <code>done</code> list in <code>docs/progress.js</code>, then commit:</p>' +
      '<pre class="code">' + esc(line) + '</pre>' +
      '<div class="row"><button type="button" class="key" data-copy>Copy line</button><span class="small" aria-live="polite" data-status></span></div>';
    el.querySelector('[data-copy]').addEventListener('click', function () {
      var st = el.querySelector('[data-status]');
      function say(ok) { st.textContent = ok ? 'Copied.' : 'Copy failed: select the line and copy it yourself.'; }
      try { navigator.clipboard.writeText(line).then(function () { say(true); }, function () { say(false); }); } catch (e) { say(false); }
    });
  }

  // a task list whose lights come on as the page notices you doing each task
  function tasks(el, list) {
    if (!el) return { tick: function () {} };
    el.innerHTML = '<h2 class="lbl">This page’s tasks</h2><ul class="checks">' + list.map(function (t, i) {
      return '<li data-t="' + i + '"><span class="led" aria-hidden="true"></span><span>' + esc(t) + '<span class="sr" data-sr> (not done yet)</span></span></li>';
    }).join('') + '</ul>';
    return {
      tick: function (i) {
        var li = el.querySelector('[data-t="' + i + '"]');
        if (!li) return;
        li.querySelector('.led').classList.add('green');
        li.querySelector('[data-sr]').textContent = ' (done)';
      }
    };
  }

  window.OctaveLearn = { esc: esc, today: today, header: header, predict: predict, doneLine: doneLine, tasks: tasks, demo: demo };
})();
