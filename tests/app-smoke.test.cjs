const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('WorkDo app shell contains required product surfaces', () => {
  const html = read('index.html');
  for (const marker of ['id="sidebar"', 'id="mobileMenu"', 'id="view"', 'id="modalRoot"', 'id="toast"']) assert.ok(html.includes(marker), marker);
});

test('WorkDo routes and core actions are wired', () => {
  const app = read('app.js');
  for (const marker of [
    "case'home':", "case'projects':", "case'tasks':", "case'templates':",
    "case'components':", "case'styles':", "case'assets':", "case'skills':",
    "case'agents':", "case'docs':", "case'pricing':", "case'settings':",
    "case'showcase':", "case'blog':", "case'editor':",
    'data-action="prompt-suggestions"', 'data-action="export-project"',
    'data-action="create-version"', 'data-action="restore-version"',
    'data-action="backup-workspace"', 'data-action="clear-workspace"',
    'data-action="download-agent-guide"', 'data-action="copy-agent-guide"'
  ]) assert.ok(app.includes(marker), marker);
});

test('agent path has defensive validation and a restore checkpoint', () => {
  const app = read('app.js');
  assert.ok(app.includes('Core.validateAgentFiles(parsed)'));
  assert.ok(app.includes("new Function(parsed['app.js'])"));
  assert.ok(app.includes('Core.analyzeProject({files:parsed})'));
  assert.ok(app.includes('Core.createVersion(x,`Before agent:'));
  assert.ok(app.includes('Existing files were kept'));
});

test('responsive mobile navigation and focus safeguards exist', () => {
  const css = read('styles.css');
  const app = read('app.js');
  assert.ok(css.includes('.mobile-bottom-nav{display:flex'));
  assert.ok(css.includes('@media(max-width:780px)'));
  assert.ok(css.includes('button:focus-visible,a:focus-visible'));
  assert.ok(app.includes('function shellMobileNav(route)'));
  assert.ok(app.includes('role="dialog" aria-modal="true"'));
});

test('destructive workspace reset requires confirmation and backup restore validates structure', () => {
  const app = read('app.js');
  assert.ok(app.includes("if(confirm('Clear all WorkDo data from this browser?"));
  assert.ok(app.includes('Core.isValidWorkspaceBackup(data)'));
});


test('application shell includes installable PWA metadata and safe service-worker registration', () => {
  const html = read('index.html');
  assert.match(html, /rel="manifest"/);
  assert.match(html, /serviceWorker\.register\("\.\/sw\.js"\)/);
  assert.match(html, /location\.protocol/);
});


test('service worker caches the local app shell and only falls back for navigation', () => {
  const worker = read('sw.js');
  assert.match(worker, /cache\.addAll\(SHELL_FILES\)/);
  assert.match(worker, /request\.mode === 'navigate'/);
  assert.match(worker, /Response\.error\(\)/);
  assert.match(worker, /workdo-shell-v3/);
});


test('PWA manifest is valid and configured for standalone installation', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(manifest.icons.some(icon => icon.src === './icon.svg'));
});

test('project creation and chat edits use the keyless provider by default', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  assert.match(app, /async function generateDraftWithModel/);
  assert.match(app, /Generate with Kilo Nemotron/);
  assert.match(app, /if\(\(state\.settings\.provider\|\|'kilo'\)==='kilo'\|\|key\)/);
  assert.match(app, /Use offline starter instead/);
});

test('provider connection test can use unsaved settings from the form', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  assert.match(app, /async function callModel\(messages, settingsOverride=null, keyOverride=null\)/);
  assert.match(app, /const fd=new FormData\(form\)/);
  assert.match(app, /callModel\(\[\{role:'user',content:'Reply with exactly: WorkDo connection successful\.'\}\],settings,key\)/);
});
