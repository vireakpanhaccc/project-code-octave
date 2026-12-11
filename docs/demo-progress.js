// Sample progress for demo mode (?demo). Your real progress is in progress.js.
(function () {
  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  window.OCTAVE_DEMO = {
    name: "Demo Artist",
    done: [
      { level: 0, step: "learn", date: daysAgo(30) },
      { level: 0, step: "build", date: daysAgo(27) },
      { level: 0, step: "log", date: daysAgo(26) },
      { level: 0, step: "boss", date: daysAgo(24) },
      { level: 1, step: "learn", date: daysAgo(17) },
      { level: 1, step: "build", date: daysAgo(12) },
      { level: 1, step: "log", date: daysAgo(10) },
      { level: 1, step: "boss", date: daysAgo(9) },
      { level: 2, step: "learn", date: daysAgo(3) }
    ],
    tasks: { "2-build": 1, "2-topics": 2 }
  };
  window.OCTAVE_DEMO_SONGS = [
    { title: "Late Bus Home", genre: "R&B", stage: "demo", started: daysAgo(20),
      links: [{ label: "BandLab sketch", url: "https://www.bandlab.com/" }],
      notes: "Chorus works. Verse 2 needs words." },
    { title: "Paper Planes Over Phnom Penh", genre: "Indie rock", stage: "idea", started: daysAgo(6),
      links: [], notes: "Riff recorded as a voice memo." },
    { title: "First Loop", genre: "Pop", stage: "mixed", started: daysAgo(28),
      links: [], notes: "The Stage 1 loop, turned into a short instrumental." }
  ];
})();
