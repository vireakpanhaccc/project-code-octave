# Project Code Octave

An interactive course for becoming an indie artist: from an empty studio to your first released single, one stage at a time. It's built as a game with a hardware-console look: you earn XP for finished steps, climb from Bedroom Producer to Headliner, keep a weekly streak and train your ears in the browser.

**Live site:** https://vireakpanhaccc.github.io/project-code-octave/ (add `?demo` to see sample progress)

## The stages

| Stage | Topic | Skill |
|---|---|---|
| 0 | Your studio: Logic on the Mac, BandLab on the phone | Produce |
| 1 | Beats, notes and chords | Write |
| 2 | Ears on: intervals, chord colours, frequency bands | Ear |
| 3 | Songwriting | Write |
| 4 | Production | Produce |
| 5 | Mixing | Mix |
| 6 | Mastering | Mix |
| 7 | Release | Business |
| 8 | Rights and money | Business |
| 9 | Grow | Business |

Each stage has four steps: **Learn** (an interactive page), **Build** (a session in your music app), **Log** (a short write-up in [LOG.md](LOG.md)) and a **Boss battle**. Stages 0 to 2 are ready; the rest arrive in the phases described in [PHASES.md](PHASES.md).

## Pages

- **Home:** rank and XP, the stage you're on, skill faders, streak, songs and badges.
- **Stages:** every stage with its topics, steps, boss and free resources.
- **Stage:** Learn, Build (with Logic and BandLab steps, and pop, R&B or indie rock options), Log and Boss for one stage.
- **Ear gym:** intervals, chord quality and EQ bands at three levels. Scores are saved in your browser.
- **Songs:** each song from idea to release, with what to do next.

Add `?demo` to any page address to see it filled with sample progress.

## Using it

1. Open `docs/index.html` in a browser, or serve the folder: `npx http-server docs`.
2. When you finish a step, add a line to `docs/progress.js`, for example `{ level: 0, step: "learn", date: "2026-12-14" },`. Or tick things off on the Stage page: it keeps your ticks in this browser and gathers them into the lines to paste, with a link to edit the file on GitHub.
3. Add your songs to `docs/songs.js`. Audio files stay in your own storage.

Run the tests with `node --test tests/*.test.js`.

## Sounds

The Learn pages and the Ear gym play real instrument samples, which load in the background. Until they're ready, or if they can't load, simple tones play instead.

- **Piano:** [Salamander Grand Piano](https://github.com/Tonejs/audio/tree/master/salamander) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Trimmed, made mono and levelled.
- **Drums:** kick, snare and hi-hat from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL), CC0.

Full details and the changes made are in [docs/audio/CREDITS.md](docs/audio/CREDITS.md).

## Free resources it points to

[Ableton Learning Music](https://learningmusic.ableton.com/) · [Ableton Learning Synths](https://learningsynths.ableton.com/) · [musictheory.net](https://www.musictheory.net/) · [Hooktheory TheoryTab](https://www.hooktheory.com/theorytab) · [Cambridge-MT multitracks](https://cambridge-mt.com/ms/) · [Berklee free courses](https://www.berklee.edu/berklee-moocs) · Spotify for Artists help pages on [loudness](https://support.spotify.com/artists/article/loudness-normalization/), [pitching](https://support.spotify.com/artists/article/pitching-music-to-playlist-editors/) and [royalties](https://artists.spotify.com/royalties-guide).

Project Code Octave is an independent learning project, not affiliated with Apple, BandLab or any of the sites above. Its lessons and interactive pages are original.
