// Test helpers: load the site's scripts in Node without a browser.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const DOCS = path.join(__dirname, '..', 'docs');
const SHARED = ['stages.js', 'progress.js', 'songs.js', 'demo-progress.js', 'assets/octave-core.js', 'assets/octave-ui.js'];

// The stage list, as the pages see it.
function loadStages() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(DOCS, 'stages.js'), 'utf8'), ctx);
  return ctx.window.OCTAVE_STAGES;
}

// The <script src> list of a page, in order.
function scriptsOf(page) {
  const html = fs.readFileSync(path.join(DOCS, page), 'utf8');
  return [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
}

// A tiny stand-in for page elements: enough for the scripts to fill #topbar, #main, #nav, #footer.
function fakeElement(id) {
  return {
    id, innerHTML: '', outerHTML: '', textContent: '', attrs: {}, listeners: {}, children: {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return this.attrs[k] === undefined ? null : this.attrs[k]; },
    querySelector(sel) { return this.children[sel] || (this.children[sel] = fakeElement(sel)); },
    querySelectorAll() { return []; },
    focus() {}
  };
}

// Run a page (e.g. 'index.html') the way the browser would: its scripts, in its order.
// options.search is the address query, e.g. '?demo' or '?stage=2'.
// options.progress and options.songs stand in for docs/progress.js and docs/songs.js,
// so the tests never depend on the learner's real files (default: a fresh start).
// options.storage seeds localStorage (e.g. Ear gym scores).
function runPage(page, options = {}) {
  const els = {};
  const docListeners = {};
  const document = {
    documentElement: fakeElement('html'),
    getElementById(id) { return els[id] || (els[id] = fakeElement(id)); },
    addEventListener(type, fn) { docListeners[type] = fn; },
    querySelectorAll() { return []; }
  };
  document.documentElement.setAttribute('data-theme', options.theme || 'light');
  const store = Object.assign({}, options.storage || {});
  const ctx = {
    document, console, URLSearchParams, Date, Math, JSON,
    location: { search: options.search || '', pathname: '/project-code-octave/' + page },
    history: { replaceState(a, b, url) { ctx.lastUrl = url; } },
    localStorage: { getItem(k) { return k in store ? store[k] : null; }, setItem(k, v) { store[k] = String(v); } },
    setTimeout() {}, clearTimeout() {}, setInterval() { return 0; }, clearInterval() {}
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of scriptsOf(page)) {
    vm.runInContext(fs.readFileSync(path.join(DOCS, f), 'utf8'), ctx, { filename: f });
    if (f === 'progress.js') ctx.OCTAVE_PROGRESS = options.progress || { name: 'Tester', done: [], tasks: {} };
    if (f === 'songs.js') ctx.OCTAVE_SONGS = options.songs || [];
  }
  return { els, ctx, store, docListeners };
}

// Check that tags in a piece of generated HTML open and close in the right order.
// Returns a list of problems (empty when fine).
function tagProblems(html) {
  const problems = [];
  const stack = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    const [, closing, name, selfClosing] = m;
    const tag = name.toLowerCase();
    if (selfClosing || ['br', 'img', 'input', 'meta', 'link', 'hr'].includes(tag)) continue;
    if (!closing) { stack.push(tag); continue; }
    const top = stack.pop();
    if (top !== tag) { problems.push(`</${tag}> closes <${top || 'nothing'}> near: ${html.slice(Math.max(0, m.index - 60), m.index + 10)}`); break; }
  }
  if (!problems.length && stack.length) problems.push('left open: ' + stack.join(', '));
  return problems;
}

module.exports = { DOCS, SHARED, loadStages, scriptsOf, runPage, tagProblems, fakeElement };
