# Project Code Octave build phases

Project Code Octave ships in four phases, so the course is usable early and grows a stage at a time.
Each phase ends with the tests passing (`node --test tests/*.test.js`), a check of every page on a phone, and a review before anything is published.

| Phase | What ships | Stages it opens up | Status |
|---|---|---|---|
| 1 | The Console site, Ear gym, Songs tracker, and the first three stages | 0 Your studio · 1 Beats, notes and chords · 2 Ears on | Live |
| 2 | Songwriting and production | 3 Songwriting · 4 Production | Planned |
| 3 | Mixing and mastering | 5 Mixing · 6 Mastering | Planned |
| 4 | Release, rights and growing an audience | 7 Release · 8 Rights and money · 9 Grow | Planned |

All ten stages are already listed in `docs/stages.js`, so the Stages page shows the whole road. A stage's Learn page appears when its phase ships.

## Phase 1: the console and the first three stages

- **Engine** reused from Project Code Zeta: XP, five ranks (Bedroom Producer, Open Mic, Local Act, Touring, Headliner), weekly streak, badges and unlocks, worked out from `docs/progress.js`.
- **Gear up** on each Stage page: an ordered reading list (time, phone or Mac, what to look for), a cheat sheet and check-yourself questions.
- **Real instrument sounds**: a sampled grand piano and acoustic drums on the Learn pages and in the Ear gym, and a band loop for the EQ drill (pink noise is still there as an option). Simple tones play until the samples load, or if they can't. Credits in `docs/audio/CREDITS.md`.
- **Tick to save**: tick reading, tasks and finished steps on the page. Ticks are kept in the browser, and the Stage page gathers them into the lines to paste into `docs/progress.js`.
- **Pages** in the Console style, light and dark: Home, Stages, Stage (lesson), Ear gym, Songs. `?demo` on any page shows sample progress.
- **Ear gym:** intervals, chord quality and EQ bands, each at three levels. Missed answers come back more often. Scores stay in the browser.
- **Songs tracker:** every song from idea to release, read from `docs/songs.js`, with the next step for each.
- **Learn pages:** `learn/00-studio.html` (the five areas every music app has, with a quiz) and `learn/01-basics.html` (beat grid, major scale, chords and a four-chord progression for pop, R&B and indie rock).
- **Content:** Stages 0 to 2 with Build steps in Logic Pro and BandLab.
- **Tests:** engine, Ear gym logic and every page (30 tests).

## Phase 2: songwriting and production

- Learn pages for Stage 3 (hooks, lyric syllables and rhyme, melody over chords, song structure) and Stage 4 (recording levels you can see, gain staging, MIDI drums and bass, amp simulators, comping takes).
- More Ear gym drills: swing or straight, clean or distorted, natural or tuned vocal, 7th chords by ear.
- Toolkit v1: metronome and tap tempo, a chord player, and a lyric syllable pad.

## Phase 3: mixing and mastering

- Learn pages for Stage 5 (levels, panning, EQ, compression, reverb and delay, with sounds you can switch on and off) and Stage 6 (loudness and true peak).
- Practice mixes on free Cambridge-MT multitracks.
- An in-browser loudness checker: drop in a bounce and see its LUFS and true peak next to the streaming targets.
- Ear gym drills for compression, loudness differences and panning.

## Phase 4: release, rights and growth

- **Release planner** that works backwards from a release date: master, artwork, metadata, distributor delivery, and pitching at least 7 days ahead.
- **Money map** of recording and songwriting royalties, plus a splits calculator for co-writers.
- **Grow:** a 90-day plan, short-form content, live shows and reading your stats.
- **Research first:** which distributors pay out to artists in Cambodia, and whether CAMCOS (Cambodia's collecting society) is active and how songwriters join.
- **Final boss:** release your first single.

## Later

- Khmer: a language switch, Khmer summaries and a glossary, and a songwriting topic on writing in Khmer and mixing Khmer with English.
- Guest mode: progress saved in the visitor's browser, so others can take the course without editing files.
- Offline use on a phone.
