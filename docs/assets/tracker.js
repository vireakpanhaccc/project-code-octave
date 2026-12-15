/* Project Code Octave: Songs. Every song from songs.js as a tape card: where it is, what to do next, and its links. */
(function () {
  'use strict';
  var C = window.OctaveCore, UI = window.OctaveUI;
  var p = UI.init('songs');
  var s = p.state, esc = p.esc, icon = p.icon, link = p.link;
  var main = document.getElementById('main');

  var STAGES = [
    { id: 'idea', name: 'Idea', next: 'Record a rough demo: drums, chords and a guide vocal.', stage: 3 },
    { id: 'demo', name: 'Demo', next: 'Record the real parts: a clean vocal, drums and bass that fit the genre.', stage: 4 },
    { id: 'recorded', name: 'Recorded', next: 'Mix it: levels, EQ, compression and space, checked against a reference.', stage: 5 },
    { id: 'mixed', name: 'Mixed', next: 'Master it to about -14 LUFS with the true peak under -1 dBTP.', stage: 6 },
    { id: 'mastered', name: 'Mastered', next: 'Release it: distributor, cover art, credits, and pitch at least 7 days ahead.', stage: 7 },
    { id: 'released', name: 'Released', next: 'Share it, read your stats, and start the next one.', stage: 9 }
  ];
  function stageIndex(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i;
    return 0;
  }

  var songs = p.songs.filter(function (x) { return x && typeof x.title === 'string' && x.title; });

  function card(song, n) {
    var at = stageIndex(song.stage);
    var known = STAGES[at].id === song.stage;
    var leds = STAGES.map(function (st, i) {
      return '<span class="tape-stage">' + UI.led(i < at ? 'green' : i === at ? 'accent' : '') + esc(st.name) + '</span>';
    }).join('');
    var started = C.parseDate(song.started);
    var links = (Array.isArray(song.links) ? song.links : []).map(function (l) {
      var url = p.safeUrl(l && l.url);
      return url ? '<li><a class="link" href="' + esc(url) + '" rel="noopener">' + icon('link', 14) + ' ' + esc(l.label || url) + '</a></li>' : '';
    }).join('');
    var lesson = s.byKey[String(STAGES[at].stage)];
    return '<article class="tape" aria-labelledby="song-' + n + '">' +
      '<div class="between"><h2 id="song-' + n + '">' + esc(song.title) + '</h2>' +
      (song.genre ? '<span class="chip">' + esc(song.genre) + '</span>' : '') + '</div>' +
      (isNaN(started) ? '' : started > C.parseDate(s.today) ? '<p class="small">Start date ' + esc(song.started) + ' is in the future: check the year in songs.js.</p>'
        : '<p class="lbl">Started ' + esc(C.relDay(started, C.parseDate(s.today)).toLowerCase()) + '</p>') +
      '<div class="tape-stages" role="img" aria-label="Stage: ' + esc(STAGES[at].name) + ', ' + (at + 1) + ' of ' + STAGES.length + '">' + leds + '</div>' +
      (!known ? '<p class="small">' + icon('lock', 14) + ' Unknown stage "' + esc(song.stage) + '" in songs.js, shown as Idea.</p>' : '') +
      '<p class="inset small"><strong>Next:</strong> ' + esc(STAGES[at].next) +
      (lesson && at < STAGES.length - 1 ? ' <a class="link" href="' + esc(link('lesson.html', { stage: lesson.key })) + '">' + esc(C.levelName(lesson)) + '</a>' : '') + '</p>' +
      (song.notes ? '<p class="small">' + esc(song.notes) + '</p>' : '') +
      (links ? '<ul class="links small">' + links + '</ul>' : '') +
      '</article>';
  }

  var template = '{ title: "Song title", genre: "Pop", stage: "idea", started: "' + s.today + '",\n' +
    '  links: [{ label: "BandLab sketch", url: "https://www.bandlab.com/..." }],\n' +
    '  notes: "What works, what\'s next." },';

  // songs with an unknown stage count as ideas, as on their cards
  var counts = STAGES.map(function (st, i) {
    return { st: st, n: songs.filter(function (x) { return stageIndex(x.stage) === i; }).length };
  });

  var sorted = songs.slice().sort(function (a, b) {
    return stageIndex(b.stage) - stageIndex(a.stage) || String(b.started || '').localeCompare(String(a.started || ''));
  });

  main.innerHTML = '<section class="module" aria-labelledby="songs-h"><div class="between"><h1 id="songs-h">Songs</h1>' +
    '<span class="lbl">' + songs.length + ' song' + (songs.length === 1 ? '' : 's') + '</span></div>' +
    '<p class="small muted">Every song you start, from a voice-memo idea to a release. Audio stays in your own storage; this page only keeps the title, stage, notes and links.</p>' +
    '<div class="tape-stages">' + counts.map(function (c) {
      return '<span class="tape-stage">' + UI.led(c.n ? 'accent' : '') + esc(c.st.name) + ' · ' + c.n + '</span>';
    }).join('') + '</div></section>' +
    (sorted.length ? '<div class="grid2">' + sorted.map(card).join('') + '</div>'
      : '<section class="module"><h2>No songs yet</h2><p>Start with one idea: a melody, a beat or a line of lyrics. Sketch it in BandLab, then add it below.</p></section>') +
    '<section class="module" aria-labelledby="add-h"><h2 id="add-h" class="lbl">Add a song</h2>' +
    '<p class="small">Paste this into the list in <code>docs/songs.js</code>. Stage is one of: ' + STAGES.map(function (x) { return x.id; }).join(', ') + '.</p>' +
    '<pre class="code">' + esc(template) + '</pre>' +
    '<div class="row"><button type="button" class="key" id="copy-song">' + icon('copy', 16) + 'Copy template</button><span class="small" id="copy-song-status" aria-live="polite"></span></div></section>';

  UI.wireCopy('copy-song', template, 'copy-song-status');
})();
