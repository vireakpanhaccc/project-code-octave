// Sound engine: which piano sample plays each note, the sample files and credits, and the switch from tones to samples.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { DOCS } = require('./helpers.js');

const SRC = fs.readFileSync(path.join(DOCS, 'assets', 'audio.js'), 'utf8');

// a fake Web Audio API that records what starts, plus an optional fetch for the sample files
function load({ withFetch = false, failFile = null, leadIn = 0 } = {}) {
  const started = [];
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = (kind) => ({ kind, connect() {}, start(t, off) { started.push({ kind, buffer: this.buffer, rate: this.playbackRate && this.playbackRate.value, off }); }, stop() {},
    gain: param(), frequency: param(), Q: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), playbackRate: param(), type: '' });
  function fakeBuffer(name) {
    const sr = 44100, d = new Float32Array(sr); // one second: silence for leadIn samples, then a tone
    for (let i = leadIn; i < d.length; i++) d[i] = 0.5 * Math.sin(i / 10);
    return { name, sampleRate: sr, duration: 1, getChannelData: () => d };
  }
  const decodeAudioData = (ab, ok) => { ok(fakeBuffer(ab.name)); return Promise.resolve(); };
  class Ctx {
    constructor() { this.state = 'running'; this.sampleRate = 8000; this.destination = {}; this.currentTime = 0; }
    resume() {} createGain() { return node('gain'); } createOscillator() { return node('osc'); } createBiquadFilter() { return node('filter'); }
    createDynamicsCompressor() { return node('comp'); } createBufferSource() { return node('src'); }
    createBuffer(ch, len) { const d = new Float32Array(len); return { getChannelData: () => d }; }
  }
  Ctx.prototype.decodeAudioData = decodeAudioData;
  class Offline { decodeAudioData(ab, ok, fail) { return decodeAudioData(ab, ok, fail); } }
  const win = { AudioContext: Ctx, OfflineAudioContext: Offline, URL, Math };
  win.document = { currentScript: { src: 'https://example.test/project-code-octave/assets/audio.js' } };
  const asked = [];
  if (withFetch) {
    win.fetch = (url) => {
      asked.push(url);
      const name = url.split('/').pop();
      if (name === failFile) return Promise.resolve({ ok: false, status: 404 });
      return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve({ name: name.replace(/\.(mp3|wav)$/, '') }) });
    };
  }
  const ctx = { window: win, document: win.document, URL, Math };
  ctx.window.window = win;
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx);
  return { A: win.OctaveAudio, started, asked };
}
const settle = () => new Promise(r => setTimeout(r, 0));

test('each note plays from the nearest piano sample, never more than one semitone away from C2 to C6', () => {
  const { A } = load();
  assert.equal(A.pick(60).name, 'piano-C4'); assert.equal(A.pick(60).rate, 1);
  assert.equal(A.pick(61).name, 'piano-C4');
  assert.ok(Math.abs(A.pick(61).rate - Math.pow(2, 1 / 12)) < 1e-12);
  assert.equal(A.pick(62).name, 'piano-Ds4');
  assert.ok(Math.abs(A.pick(62).rate - Math.pow(2, -1 / 12)) < 1e-12);
  assert.equal(A.pick(41).name, 'piano-Fs2');
  assert.equal(A.pick(79).name, 'piano-Fs5');
  for (let m = 36; m <= 84; m++) {
    const semis = Math.abs(12 * Math.log2(A.pick(m).rate));
    assert.ok(semis <= 1 + 1e-9, `note ${m} is ${semis} semitones from its sample`);
  }
});

test('every sample file exists, is not empty, and the set stays small for phones', () => {
  const { A } = load();
  let total = 0;
  for (const f of A.files()) {
    const p = path.join(DOCS, 'audio', f);
    assert.ok(fs.existsSync(p), f);
    const size = fs.statSync(p).size;
    assert.ok(size > 1000, `${f} is ${size} bytes`);
    total += size;
  }
  assert.equal(A.files().length, 20);
  assert.ok(total < 1.2 * 1024 * 1024, `samples total ${total} bytes`);
});

test('the piano credit names the author, licence and changes, and the credits file covers both sources', () => {
  const { A } = load();
  assert.match(A.CREDIT, /Salamander Grand Piano/);
  assert.match(A.CREDIT, /Alexander Holm/);
  assert.match(A.CREDIT, /creativecommons\.org\/licenses\/by\/3\.0/);
  assert.match(A.CREDIT, /trimmed/);
  const md = fs.readFileSync(path.join(DOCS, 'audio', 'CREDITS.md'), 'utf8');
  for (const s of ['Alexander Holm', 'CC BY 3.0', 'Versilian Community Sample Library', 'CC0', 'Changes']) assert.ok(md.includes(s), s);
});

test('without a way to fetch the samples, simple tones play', () => {
  const { A, started } = load();
  assert.equal(A.status(), 'tones');
  A.note(60, 0, 0.5);
  assert.ok(started.some(s => s.kind === 'osc'));
  assert.equal(A.playEq({ boosted: false, source: 'music' }), 'noise');
});

test('once the samples load, notes and drums play them, starting where the sound starts', async () => {
  const { A, started, asked } = load({ withFetch: true, leadIn: 1000 });
  assert.equal(A.status(), 'loading');
  const seen = []; A.onStatus(s => seen.push(s));
  await settle(); await settle();
  assert.equal(A.status(), 'samples');
  assert.deepEqual(seen, ['loading', 'samples']);
  assert.equal(asked.length, 20);
  assert.ok(asked.every(u => u.startsWith('https://example.test/project-code-octave/audio/')), asked[0]);
  A.note(61, 0, 0.5);
  const s = started.filter(x => x.kind === 'src').pop();
  assert.equal(s.buffer.name, 'piano-C4');
  assert.ok(Math.abs(s.rate - Math.pow(2, 1 / 12)) < 1e-9);
  assert.ok(Math.abs(s.off - (1000 - 44) / 44100) < 1e-9, `offset ${s.off}`);
  A.kick(0); A.snare(0); A.hat(0);
  assert.deepEqual(started.filter(x => x.kind === 'src').slice(-3).map(x => x.buffer.name), ['kick', 'snare', 'hat']);
  assert.equal(A.playEq({ boosted: true, hz: 100, source: 'music' }), 'music');
  assert.equal(A.playEq({ boosted: true, hz: 100, source: 'noise' }), 'noise');
});

test('if any sample fails to load, the engine stays on simple tones', async () => {
  const { A, started } = load({ withFetch: true, failFile: 'snare.wav' });
  await settle(); await settle();
  assert.equal(A.status(), 'tones');
  A.note(60, 0, 0.5);
  assert.ok(started.every(s => s.kind !== 'src'));
  assert.ok(started.some(s => s.kind === 'osc'), 'a simple tone plays instead');
});
