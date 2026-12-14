// The stage list every page reads. Your own progress lives in progress.js.
//
// Each stage has four steps: learn (an interactive page), build (a session in Logic or BandLab),
// log (a write-up in LOG.md) and boss (5 questions with Claude plus a build check).
// XP per step unless a step sets its own: learn 80, build 120, log 40, boss 60 (300 per stage).
// requires: the stage that must be cleared first (null = open from the start).
// branch: which skill fader the stage moves (Ear, Write, Produce, Mix, Business).
// phase: the build phase that adds the stage's Learn page (see PHASES.md).
// gear: the "Gear up" list to read before Learn: items (title, time, where, what to look for, links),
// a cheat sheet of [thing, how] rows, and check-yourself questions to answer to Claude.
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
    gear: {
      items: [
        { title: "Logic's main window and its areas", time: "15 min", where: "phone", look: "For each page, match it to one of the five studio areas, and note how you open it.", links: [
          { label: "Main window interface", url: "https://support.apple.com/guide/logicpro/main-window-interface-lgcpe9cc403a/mac" },
          { label: "Tracks area interface", url: "https://support.apple.com/guide/logicpro/tracks-area-interface-lgcpe9cc3f60/mac" },
          { label: "Browser interface", url: "https://support.apple.com/guide/logicpro/browser-interface-lgcpe9cc40af/mac" },
          { label: "Mixer interface", url: "https://support.apple.com/guide/logicpro/mixer-interface-lgcpe9cc43f6/mac" },
          { label: "Piano Roll Editor interface", url: "https://support.apple.com/guide/logicpro/piano-roll-editor-interface-lgcpc788b136/mac" }] },
        { title: "Making a project", time: "15 min", where: "phone", look: "The steps you'll follow in Build: a new project, tracks, tempo, then save.", links: [
          { label: "Logic Pro project basics", url: "https://support.apple.com/guide/logicpro/logic-pro-project-basics-lgcpe9cc47b2/mac" },
          { label: "Create projects", url: "https://support.apple.com/guide/logicpro/create-projects-lgcpce0f09d9/mac" },
          { label: "Create tracks", url: "https://support.apple.com/guide/logicpro/create-tracks-lgcpff5da064/mac" },
          { label: "Set the project tempo", url: "https://support.apple.com/guide/logicpro/set-the-project-tempo-lgcpce0ff024/mac" },
          { label: "Save projects", url: "https://support.apple.com/guide/logicpro/save-projects-lgcpce128e82/mac" }] },
        { title: "Exporting (bouncing)", time: "5 min", where: "phone", look: "The menu path and the file type. Your boss check is an exported file.", links: [
          { label: "Bounce a project to an audio file", url: "https://support.apple.com/guide/logicpro/bounce-a-project-to-an-audio-file-lgcp785a41c3/mac" }] },
        { title: "Safe listening", time: "5 min", where: "phone", look: "The weekly limits, and the 60% volume rule. It applies to every session from now on.", links: [
          { label: "Safe listening (WHO)", url: "https://www.who.int/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening" }] },
        { title: "BandLab Studio on your phone", time: "10 min", where: "phone app", look: "BandLab's help site blocks automated checks, so explore the app itself: find record, loops, the mixer and export.", links: [
          { label: "BandLab Help Center", url: "https://help.bandlab.com/" }] },
        { title: "Make music in the browser", time: "10 min", where: "phone or Mac", look: "Just Get started, for the feel. Save the Beats chapter for Stage 1.", links: [
          { label: "Ableton Learning Music: Get started", url: "https://learningmusic.ableton.com/index.html" }] }
      ],
      cheat: [
        ["Find sounds, loops, one-shots", "The Browser: Browser button, or press B"],
        ["Open the Mixer", "Mixer button, or press X"],
        ["Edit notes", "Double-click a MIDI region, or the Editors button"],
        ["New project", "File > New (Shift-Command-N)"],
        ["Add tracks", "Track > New Tracks"],
        ["Set the tempo", "The Tempo field in the LCD"],
        ["Export", "File > Bounce > Project or Section"],
        ["Virtual band members", "Session Players: Drummer, Bass Player, Keyboard Player"],
        ["Safe listening (WHO)", "80 dB for up to 40 hours a week; 90 dB only 4 hours. Keep volume at 60% or less"]
      ],
      check: [
        { q: "Where would you find a piano sound in Logic, and what's the quickest way to open it?", a: "In the Browser, where Logic keeps its patches (sounds), loops and samples. Press B or click the Browser button, then search for a piano." },
        { q: "What's the difference between the Tracks area and the Mixer?", a: "The Tracks area is the timeline: one row per track, with regions placed in time, where you arrange the song. The Mixer shows each track as a channel strip with volume, pan and effects, where you balance how they sound together." },
        { q: "What does bouncing do, and which menu is it in?", a: "It turns your project, or part of it, into an audio file (like WAV or MP3) that plays anywhere. File > Bounce > Project or Section." },
        { q: "What's the safe weekly limit at 80 dB?", a: "Up to 40 hours a week, according to the WHO. At 90 dB it drops to 4 hours." }
      ]
    },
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
    gear: {
      items: [
        { title: "Beats and tempo", time: "20 min", where: "phone or Mac", look: "How tempo changes the feel, and what a backbeat is.", links: [
          { label: "Ableton Learning Music: Beats", url: "https://learningmusic.ableton.com/make-beats/make-beats.html" }] },
        { title: "Notes, scales and chords by ear", time: "25 min", where: "phone or Mac", look: "How major and minor sound different. The 1-5-6-4 lesson is the pop loop you'll build.", links: [
          { label: "Ableton Learning Music: Notes and scales", url: "https://learningmusic.ableton.com/notes-and-scales/notes-and-scales.html" },
          { label: "Ableton Learning Music: Chords", url: "https://learningmusic.ableton.com/chords/chords.html" }] },
        { title: "The theory behind it", time: "30 min", where: "phone", look: "Half and whole steps, the major scale pattern, and why the vi chord is minor.", links: [
          { label: "Measures and Time Signature", url: "https://www.musictheory.net/lessons/12" },
          { label: "Steps and Accidentals", url: "https://www.musictheory.net/lessons/20" },
          { label: "The Major Scale", url: "https://www.musictheory.net/lessons/21" },
          { label: "Introduction to Chords", url: "https://www.musictheory.net/lessons/40" },
          { label: "Diatonic Triads", url: "https://www.musictheory.net/lessons/43" },
          { label: "Roman Numeral Analysis: Triads", url: "https://www.musictheory.net/lessons/44" }] },
        { title: "Progressions in real songs", time: "10 min", where: "phone", look: "Find two songs in your genre that use I–V–vi–IV or something close.", links: [
          { label: "Hooktheory: popular chord progressions", url: "https://www.hooktheory.com/theorytab/popular-chord-progressions" },
          { label: "Hooktheory: chord progression explorer", url: "https://www.hooktheory.com/trends" }] },
        { title: "Beats and chords in Logic", time: "20 min", where: "phone", look: "Two ways to make a beat (Step Sequencer or the Drummer), and how to turn 4 bars into 60 seconds.", links: [
          { label: "Step Sequencer overview", url: "https://support.apple.com/guide/logicpro/step-sequencer-overview-lgcp39acefc9/mac" },
          { label: "Session Players overview", url: "https://support.apple.com/guide/logicpro/session-players-overview-lgcpbf624405/mac" },
          { label: "Piano Roll: Add notes", url: "https://support.apple.com/guide/logicpro/add-notes-lgcpa904cb3a/mac" },
          { label: "Loop regions", url: "https://support.apple.com/guide/logicpro/loop-regions-lgcpf7c0e0db/mac" },
          { label: "Repeat regions", url: "https://support.apple.com/guide/logicpro/repeat-regions-lgcpe51317b6/mac" }] }
      ],
      cheat: [
        ["One bar of 4/4", "4 beats = 16 steps (sixteenth notes)"],
        ["Tempo", "Beats per minute: 120 BPM is 2 beats a second"],
        ["Major scale", "W W H W W W H (whole and half steps)"],
        ["Major chord", "Root, +4 half steps, +3 more"],
        ["Minor chord", "Root, +3 half steps, +4 more"],
        ["Chords in C major", "I C · ii Dm · iii Em · IV F · V G · vi Am"],
        ["Genre loops", "Pop I–V–vi–IV · R&B Imaj7–vi7–ii7–V7 · Indie rock I–IV–vi–V"]
      ],
      check: [
        { q: "How many sixteenth-note steps are in one bar of 4/4?", a: "16: four beats, each split into four." },
        { q: "Spell the G major scale.", a: "G – A – B – C – D – E – F♯ – G. The pattern W W H W W W H gives one sharp, F♯." },
        { q: "Which one note is different between a C major and a C minor chord?", a: "The middle note, the third: E in C major (C–E–G), E♭ in C minor (C–E♭–G)." },
        { q: "What are the chords of I–V–vi–IV in C?", a: "C – G – Am – F." }
      ]
    },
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
    gear: {
      items: [
        { title: "Extra ear reps", time: "10 min a day", where: "phone", look: "The same skills as the Ear gym with different sounds. Pick the intervals you're practising.", links: [
          { label: "musictheory.net: Interval Ear Training", url: "https://www.musictheory.net/exercises/ear-interval" },
          { label: "musictheory.net: Chord Ear Training", url: "https://www.musictheory.net/exercises/ear-chord" }] },
        { title: "Interval names", time: "15 min", where: "phone", look: "Why a 3rd can be major or minor, and how half steps decide the name.", links: [
          { label: "Generic Intervals", url: "https://www.musictheory.net/lessons/30" },
          { label: "Specific Intervals", url: "https://www.musictheory.net/lessons/31" }] },
        { title: "Chord colours", time: "10 min", where: "phone", look: "The 7th chords R&B leans on: major 7th, minor 7th and dominant 7th.", links: [
          { label: "Seventh Chords", url: "https://www.musictheory.net/lessons/45" }] },
        { title: "What frequencies sound like", time: "15 min", where: "Mac (needs a recent browser)", look: "Play with the filter: cutting highs or lows is the same idea as the EQ drill.", links: [
          { label: "Ableton Learning Synths", url: "https://learningsynths.ableton.com/" }] },
        { title: "Reference listening in Logic", time: "15 min", where: "phone", look: "Bring a song in, loop a section, and line up the metronome to find its tempo.", links: [
          { label: "Import media files", url: "https://support.apple.com/guide/logicpro/import-media-files-lgcp71b8397b/mac" },
          { label: "Loop regions", url: "https://support.apple.com/guide/logicpro/loop-regions-lgcpf7c0e0db/mac" },
          { label: "Use the metronome", url: "https://support.apple.com/guide/logicpro/use-the-metronome-lgcp0534986f/mac" },
          { label: "Tempo overview", url: "https://support.apple.com/guide/logicpro/tempo-overview-lgcp3c2e8ef9/mac" }] }
      ],
      cheat: [
        ["Minor 3rd · Major 3rd", "3 half steps (darker) · 4 half steps (brighter)"],
        ["Perfect 5th · Octave", "7 half steps (open, power-chord sound) · 12 (same note, higher)"],
        ["Bass, about 20–250 Hz", "Weight and boom"],
        ["Low mids, about 250–500 Hz", "Warmth, or mud when there's too much"],
        ["Mids, about 500 Hz–2 kHz", "Body; can sound boxy or honky"],
        ["Upper mids, about 2–6 kHz", "Presence and bite; harsh when overdone"],
        ["Highs, about 6 kHz and up", "Air and sizzle, or hiss"],
        ["Stage 2 targets", "80% intervals (medium), 80% chords (easy), 70% EQ (easy), over your last 20"]
      ],
      check: [
        { q: "Which interval is 7 half steps?", a: "A perfect fifth, like C up to G." },
        { q: "A vocal sounds boxy and muddy. Which range would you check first?", a: "The low mids, roughly 200 to 500 Hz. Too much there makes things sound boxy or muddy, so try a small cut." },
        { q: "What makes a chord a dominant 7th?", a: "A major chord plus a minor 7th on top, 10 half steps above the root: G–B–D–F is G7." }
      ]
    },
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
