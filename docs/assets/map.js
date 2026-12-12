/* Project Code Octave: Stages. Every stage as a rack unit you can open: status, steps, topics, boss and resources. */
(function () {
  'use strict';
  var C = window.OctaveCore, UI = window.OctaveUI;
  var p = UI.init('stages');
  var s = p.state, esc = p.esc, icon = p.icon, link = p.link;
  var main = document.getElementById('main');
  var ticks = UI.loadTicks();

  // which unit starts open: ?stage=N if it exists, otherwise the current one
  var want = p.param('stage');
  var openKey = want !== null && Object.prototype.hasOwnProperty.call(s.byKey, want) ? want : (s.current ? s.current.key : null);

  function topics(lv) {
    return '<ul class="checks">' + lv.topics.map(function (t, i) {
      var done = lv.topicTicked[i] || UI.hasTick(ticks, lv.key + '-topics', i);
      return '<li>' + UI.led(done ? 'green' : '') + '<span>' + esc(t) + (done ? '<span class="sr"> (done)</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
  }

  function steps(lv) {
    return '<ul class="stack" style="gap:6px">' + C.STEPS.map(function (k) {
      var st = lv.steps[k], state = UI.STEP_STATE[st.state];
      return '<li class="between inset"><span class="status">' + UI.led(state[0]) + '<span><strong>' + esc(st.name) + '</strong> · ' + esc(st.title) + '</span></span>' +
        '<span class="lbl">' + esc(state[1]) + ' · ' + st.xp + ' XP</span></li>';
    }).join('') + '</ul>';
  }

  function resources(lv) {
    var items = lv.resources.map(function (r) {
      var url = p.safeUrl(r.url);
      return url ? '<li><a class="link" href="' + esc(url) + '" rel="noopener">' + esc(r.label) + '</a></li>' : '';
    }).join('');
    return items ? '<div><h3 class="lbl">Free resources</h3><ul class="links">' + items + '</ul></div>' : '';
  }

  function unit(lv) {
    var phase = lv.src.phase || 1;
    var ready = phase <= 1;
    var note = lv.state === 'locked' && lv.requiresLevel ? 'Opens after ' + C.levelName(lv.requiresLevel) + ': ' + lv.requiresLevel.title + '.' : '';
    return '<details class="unit' + (lv.state === 'locked' ? ' locked' : '') + '" id="stage-' + esc(lv.key) + '"' + (lv.key === openKey ? ' open' : '') + '>' +
      '<summary><span class="unit-num" aria-hidden="true">' + esc(('0' + lv.key).slice(-2)) + '</span>' +
      '<span style="min-width:0"><strong>' + esc(C.levelName(lv)) + ': ' + esc(lv.title) + '</strong><br><span class="small muted">' + esc(lv.tagline) + '</span></span>' +
      UI.levelStatus(lv) + '</summary>' +
      '<div class="unit-body">' +
      UI.stepLeds(lv) +
      (note ? '<p class="small">' + icon('lock', 14) + ' ' + esc(note) + '</p>' : '') +
      (!ready ? '<p class="small"><span class="chip">Phase ' + phase + '</span> Its Learn page is still being built.</p>' : '') +
      '<div class="grid2"><div class="stack" style="gap:8px"><h3 class="lbl">Topics · ' + lv.topics.filter(function (t, i) { return lv.topicTicked[i] || UI.hasTick(ticks, lv.key + '-topics', i); }).length + ' of ' + lv.topics.length + '</h3>' + topics(lv) + '</div>' +
      '<div class="stack" style="gap:8px"><h3 class="lbl">Steps · ' + lv.xpEarned + ' of ' + lv.xpTotal + ' XP</h3>' + steps(lv) + '</div></div>' +
      '<p class="small"><strong>Boss: ' + esc(lv.boss.name) + '.</strong> ' + esc(lv.boss.check) + '.</p>' +
      resources(lv) +
      '<div class="keys"><a class="key' + (lv.current ? ' main grow' : '') + '" href="' + esc(link('lesson.html', { stage: lv.key })) + '">' + icon('arrow', 16) + 'Open stage</a></div>' +
      '</div></details>';
  }

  var c = s.counts;
  main.innerHTML = '<section class="module" aria-labelledby="map-h"><div class="between"><h1 id="map-h">Stages</h1>' +
    '<span class="lbl">' + c.mainCleared + ' of ' + c.mainTotal + ' cleared</span></div>' +
    '<p class="small muted">From an empty studio to your first release. Each stage has four steps: Learn, Build, Log, then a boss battle. Clearing one opens the next.</p>' +
    '<div class="led-row" role="img" aria-label="' + c.mainCleared + ' of ' + c.mainTotal + ' stages cleared">' +
    s.levels.map(function (lv) { return UI.led(lv.state === 'cleared' ? 'green' : lv.current ? 'accent' : ''); }).join('') + '</div></section>' +
    '<div class="rack">' + s.levels.map(unit).join('') + '</div>';
})();
