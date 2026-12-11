// The stage list every page reads. Your own progress lives in progress.js.
//
// Each stage has four steps: learn (an interactive page), build (a session in Logic or BandLab),
// log (a write-up in LOG.md) and boss (5 questions with Claude plus a build check).
// XP per step unless a step sets its own: learn 80, build 120, log 40, boss 60 (300 per stage).
// requires: the stage that must be cleared first (null = open from the start).
// branch: which skill fader the stage moves (Ear, Write, Produce, Mix, Business).
// phase: the build phase that adds the stage's Learn page (see PHASES.md).
// Links checked on 2026-12-11. Logic steps follow Apple's Logic Pro 13 User Guide (PDF, read
// 2026-12-11). BandLab's help centre blocks automated checks, so its link was not verified.

window.OCTAVE_REPO = "https://github.com/vireakpanhaccc/project-code-octave";

window.OCTAVE_STAGES = [
  {
    id: 0,
    title: "Your studio",
    tagline: "Logic on the Mac, BandLab on the phone, and good habits from day one",
    requires: null,
    branch: "Produce",
    badge: "Studio Open",
    phase: 1,
    skills: ["The five areas every music app has", "A Logic project from scratch", "Sketching ideas in BandLab", "Safe listening levels and saving versions"],
    resources: [
      { label: "Logic Pro User Guide (Apple, Logic Pro 13)", url: "https://support.apple.com/guide/logicpro/welcome/mac" },
      { label: "BandLab Help Center", url: "https://help.bandlab.com/" },
      { label: "Learning Music (Ableton, free, interactive)", url: "https://learningmusic.ableton.com/" },
      { label: "Safe listening (World Health Organization)", url: "https://www.who.int/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening" }
    ],
    learn: {
      title: "Every studio has five areas",
      desc: "Tap around a simple studio map and find where tracks, the timeline, the mixer, the library and the editor live.",
      page: "learn/00-studio.html",
      tasks: ["Play the studio map to the end", "Find each of the five areas in Logic"]
    },
    build: {
      title: "Set up your studio",
      desc: "One Logic project and one BandLab sketch, joined up.",
      tasks: ["Make a Logic project with a drum track, an instrument track and an audio track", "Sketch a 30-second idea in BandLab on your phone", "Bring the sketch into Logic and export (bounce) a file"],
      logic: ["File › New (Shift-Command-N), then choose Software Instrument in the New Tracks dialog", "Track › New Tracks to add a Drummer (a Session Player) and an audio track", "Set the tempo in the Tempo field of the LCD at the top, then save the project with a clear name and date", "File › Bounce › Project or Section to export an audio file"],
      bandlab: ["Open Studio, start a new project and record a voice or instrument idea", "Keep it short: one melody, beat or chord loop", "Export it (or share the project) and import the audio into Logic"]
    },
    boss: { name: "The Blank Session", check: "An exported audio file from your first Logic project" }
  },
  {
    id: 1,
    title: "Beats, notes and chords",
    tagline: "The grid, the scale and the chords that hold every song up",
    requires: 0,
    branch: "Write",
    badge: "First Groove",
    phase: 1,
    skills: ["Tempo, bars and the beat grid", "Notes, octaves and the major scale", "Major and minor chords", "Progressions that carry a song", "Song sections: intro, verse, chorus"],
    resources: [
      { label: "Learning Music (Ableton): beats, notes, chords", url: "https://learningmusic.ableton.com/" },
      { label: "musictheory.net lessons", url: "https://www.musictheory.net/lessons" },
      { label: "Hooktheory TheoryTab: chords of real songs", url: "https://www.hooktheory.com/theorytab" }
    ],
    learn: {
      title: "Build a groove and a progression",
      desc: "Program a beat, find the major scale on a keyboard, stack chords and play a four-chord progression, guessing before each sound.",
      page: "learn/01-basics.html",
      tasks: ["Program a beat in the step grid", "Build a major and a minor chord", "Play a four-chord progression"]
    },
    build: {
      title: "Your first 60-second loop",
      desc: "Drums plus chords, arranged into a short intro, verse and chorus.",
      tasks: ["Program a 4-bar drum loop in Logic", "Play a four-chord progression over it in your genre", "Arrange 60 seconds: intro, verse, chorus, then bounce it"],
      genres: {
        pop: "Pop: I–V–vi–IV (C–G–Am–F) at 100–120 BPM, four-on-the-floor or a clap on 2 and 4.",
        rnb: "R&B: Imaj7–vi7–ii7–V7 (Cmaj7–Am7–Dm7–G7) at 70–90 BPM, with a little swing on the hi-hats.",
        rock: "Indie rock: I–IV–vi–V (C–F–Am–G) at 120–140 BPM, straight eighth-note hats and a driving bass."
      },
      logic: ["Use Step Sequencer or Drummer for the beat", "Add a Software Instrument (piano or keys) and record or draw the chords", "Copy regions to build sections, then bounce"],
      bandlab: ["Use the Drum Machine for the beat", "Add a keys instrument and record the chords", "Export the loop and keep it as your sketch"]
    },
    boss: { name: "The Off-Beat", check: "A 60-second loop with drums and chords, exported" }
  },
  {
    id: 2,
    title: "Ears on",
    tagline: "Hear intervals, chord colours and frequency bands before you mix anything",
    requires: 1,
    branch: "Ear",
    badge: "Golden Ears",
    phase: 1,
    skills: ["Intervals", "Chord quality", "Frequency bands", "Listening with reference tracks"],
    resources: [
      { label: "musictheory.net ear-training exercises", url: "https://www.musictheory.net/exercises" },
      { label: "Learning Synths (Ableton): hear what sound is made of", url: "https://learningsynths.ableton.com/" }
    ],
    learn: {
      title: "Ear gym",
      desc: "Short drills in the browser: intervals, chord quality and which EQ band was boosted. Missed answers come back more often.",
      page: "ear.html",
      tasks: ["Score 80% on intervals (medium) over your last 20", "Score 80% on chord quality (easy) over your last 20", "Score 70% on EQ bands (easy) over your last 20"]
    },
    build: {
      title: "Reference ears",
      desc: "Listen like a producer to songs you love.",
      tasks: ["Pick 3 reference songs in your genre", "For each, write the tempo, the sections and every instrument you hear", "Mark one moment per song where the energy changes, and why"],
      logic: ["Import a reference into a spare track and loop a section", "Turn on the metronome and change the Tempo in the LCD until the click lines up with the beat"],
      bandlab: ["Use a phone-friendly player and note timestamps as you listen"]
    },
    boss: { name: "The Tone-Deaf Ghost", check: "Ear gym scores at the targets above, plus your reference notes" }
  },
  {
    id: 3,
    title: "Songwriting",
    tagline: "Hooks, lyrics, melody and structure: write your first full song",
    requires: 2, branch: "Write", badge: "Hook Smith", phase: 2,
    skills: ["Hooks and toplines", "Lyrics: imagery, rhyme and syllables", "Melody over chords", "Arrangement: energy across a song", "A full demo"],
    resources: [
      { label: "Hooktheory TheoryTab", url: "https://www.hooktheory.com/theorytab" },
      { label: "Berklee free online courses (MOOCs)", url: "https://www.berklee.edu/berklee-moocs" }
    ],
    learn: { title: "Hook and lyric lab", desc: "Coming in Phase 2.", tasks: [] },
    build: { title: "Your first demo", desc: "A full song with verses, chorus and a bridge, sketched in BandLab and demoed in Logic.", tasks: ["Write a chorus hook and two verses", "Record a rough vocal over your loop", "Export a full demo"] },
    boss: { name: "Writer's Block", check: "A full demo, exported" }
  },
  {
    id: 4,
    title: "Production",
    tagline: "Record, program and produce at home",
    requires: 3, branch: "Produce", badge: "Home Recordist", phase: 2,
    skills: ["Gain staging and recording vocals", "MIDI drums and bass", "Guitars through amp simulators", "Synths and sound design", "Editing and comping takes"],
    resources: [
      { label: "Learning Synths (Ableton)", url: "https://learningsynths.ableton.com/" },
      { label: "Logic Pro User Guide (Apple, Logic Pro 13)", url: "https://support.apple.com/guide/logicpro/welcome/mac" }
    ],
    learn: { title: "Recording levels you can see", desc: "Coming in Phase 2.", tasks: [] },
    build: { title: "Produce your demo", desc: "Turn the demo into a produced track.", tasks: ["Record a clean lead vocal", "Program drums and bass that fit your genre", "Comp the best takes into one"] },
    boss: { name: "The Clipping Gremlin", check: "A produced track with no clipped recordings" }
  },
  {
    id: 5,
    title: "Mixing",
    tagline: "Balance, EQ, compression and space",
    requires: 4, branch: "Mix", badge: "Balance Keeper", phase: 3,
    skills: ["Levels and panning", "EQ", "Compression", "Reverb and delay", "Mixing against a reference"],
    resources: [{ label: "Cambridge-MT free multitracks for mixing practice", url: "https://cambridge-mt.com/ms/" }],
    learn: { title: "EQ and compression you can hear", desc: "Coming in Phase 3.", tasks: [] },
    build: { title: "Mix two songs", desc: "One practice multitrack, then your own song.", tasks: ["Mix a Cambridge-MT multitrack", "Mix your own track", "Compare both with a reference"] },
    boss: { name: "The Muddy Middle", check: "Your mix next to a reference, with notes on what you changed" }
  },
  {
    id: 6,
    title: "Mastering",
    tagline: "Loudness, true peak and the right files for streaming",
    requires: 5, branch: "Mix", badge: "Loudness Aware", phase: 3,
    skills: ["Loudness (LUFS) and true peak", "Master bus basics", "Comparing with references", "Exporting the right files"],
    resources: [{ label: "Spotify: loudness normalization (aim for -14 LUFS)", url: "https://support.spotify.com/artists/article/loudness-normalization/" }],
    learn: { title: "Loudness checker", desc: "Coming in Phase 3.", tasks: [] },
    build: { title: "Master your single", desc: "A master that's ready for streaming.", tasks: ["Master to about -14 LUFS integrated", "Keep the true peak under -1 dBTP", "Export a high-quality WAV"] },
    boss: { name: "The Loudness War", check: "A master that meets the loudness and peak targets" }
  },
  {
    id: 7,
    title: "Release",
    tagline: "Distributor, metadata, cover art and pitching",
    requires: 6, branch: "Business", badge: "Released", phase: 4,
    skills: ["Choosing a distributor", "Metadata, ISRC and credits", "Cover art", "Pitching at least 7 days ahead", "YouTube and short videos"],
    resources: [{ label: "Spotify: pitching to playlist editors", url: "https://support.spotify.com/artists/article/pitching-music-to-playlist-editors/" }],
    learn: { title: "Release planner", desc: "Coming in Phase 4.", tasks: [] },
    build: { title: "Release your single", desc: "Your song, out on streaming platforms.", tasks: ["Pick a distributor and a release date", "Deliver the master, cover art and metadata", "Pitch it and plan the launch week"] },
    boss: { name: "Release your first single", check: "Your single is live on streaming platforms" }
  },
  {
    id: 8,
    title: "Rights and money",
    tagline: "Recording and songwriting royalties, splits and registration",
    requires: 7, branch: "Business", badge: "Rights Aware", phase: 4,
    skills: ["Recording vs songwriting royalties", "Splits with co-writers", "Registering your songs", "Collecting societies"],
    resources: [{ label: "Spotify: royalties guide", url: "https://artists.spotify.com/royalties-guide" }],
    learn: { title: "Money map", desc: "Coming in Phase 4.", tasks: [] },
    build: { title: "Set up your rights", desc: "Make sure your songs can earn.", tasks: ["Write a split sheet for your single", "Register the song where you can", "Check where each royalty will be paid"] },
    boss: { name: "The Missing Royalty", check: "A split sheet and a list of where each royalty is paid" }
  },
  {
    id: 9,
    title: "Grow",
    tagline: "Release plans, content, shows and stats",
    requires: 8, branch: "Business", badge: "Headliner", phase: 4,
    skills: ["A release plan", "Short-form content", "Live shows", "A press kit (EPK)", "Reading your stats"],
    resources: [],
    learn: { title: "Plan your next 90 days", desc: "Coming in Phase 4.", tasks: [] },
    build: { title: "Your next release", desc: "A plan you actually follow.", tasks: ["Plan the next release", "Post content for 4 weeks", "Play one show or live session"] },
    boss: { name: "The Algorithm", check: "Four weeks of posts and a plan for the next release" }
  }
];
