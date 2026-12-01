const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../core.js');

test('creates a project with a usable multi-file starter and stable metadata', () => {
  const project = Core.createProject({ name: 'Study Planner', prompt: 'Build a study planner', type: 'web' });
  assert.equal(project.name, 'Study Planner');
  assert.equal(project.type, 'web');
  assert.ok(project.files['index.html'].includes('Study Planner'));
  assert.ok(project.files['styles.css'].length > 100);
  assert.ok(project.files['app.js'].length > 100);
  assert.ok(project.requirements.includes('Build a study planner'));
  assert.equal(project.versions.length, 1);
});

test('creates a responsive mobile project when mobile output is requested', () => {
  const project = Core.createProject({ name: 'Habit Tracker', prompt: 'Track daily habits', type: 'mobile' });
  assert.equal(project.type, 'mobile');
  assert.match(project.files['index.html'], /viewport/);
  assert.match(project.files['styles.css'], /max-width/);
});

test('applies offline edits without discarding existing project files', () => {
  const project = Core.createProject({ name: 'Portfolio', prompt: 'Make a portfolio', type: 'web' });
  const updated = Core.applyOfflineEdit(project, 'Change the heading to My Creative Portfolio');
  assert.notEqual(updated.files['index.html'], project.files['index.html']);
  assert.match(updated.files['index.html'], /My Creative Portfolio/);
  assert.ok(updated.files['styles.css']);
  assert.equal(updated.versions.length, 1);
});

test('creates immutable version snapshots and restores their files', () => {
  const project = Core.createProject({ name: 'Notes', prompt: 'Create notes', type: 'web' });
  const changed = Core.applyOfflineEdit(project, 'Change the heading to My Notes');
  const snapshot = Core.createVersion(changed, 'Before redesign');
  const edited = { ...snapshot, files: { ...snapshot.files, 'index.html': 'changed' } };
  const restored = Core.restoreVersion(edited, snapshot.versions[1].id);
  assert.notEqual(restored.files['index.html'], 'changed');
  assert.equal(restored.files['index.html'], snapshot.files['index.html']);
});

test('escapes user content before inserting it into generated HTML', () => {
  assert.equal(Core.escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('derives readable project names from plain-language prompts', () => {
  assert.equal(Core.titleFromPrompt('Build a simple online bookstore'), 'Simple online bookstore');
});

test('does not inject markup when changing a project heading', () => {
  const project = Core.createProject({ name: 'Safe app', prompt: 'Build a safe app' });
  const updated = Core.applyOfflineEdit(project, 'Change the heading to <img src=x onerror=alert(1)>');
  assert.match(updated.files['index.html'], /&lt;img/);
  assert.doesNotMatch(updated.files['index.html'], /<img src=x/);
});

test('exports project files as a valid ZIP archive', async () => {
  const blob = Core.zipFiles({ 'index.html': '<h1>Hello</h1>', 'styles.css': 'body{}' });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
  assert.ok(bytes.length > 100);
  assert.deepEqual([...bytes.slice(-22, -18)], [0x50, 0x4b, 0x05, 0x06]);
});

test('runs a static quality audit and flags missing mobile and SEO metadata', () => {
  const project = Core.createProject({ name: 'Quality demo', prompt: 'Build a quality demo' });
  const good = Core.analyzeProject(project);
  assert.ok(good.score >= 80);
  const poor = { ...project, files: { ...project.files, 'index.html': '<html><body><h1>Demo</h1></body></html>', 'styles.css': 'body{}' } };
  const report = Core.analyzeProject(poor);
  assert.ok(report.score < good.score);
  assert.ok(report.checks.some(c => c.id === 'viewport' && !c.passed));
});

test('quality audit detects accessible image and control regressions', () => {
  const project = Core.createProject({ name: 'A11y demo', prompt: 'Build an accessibility demo' });
  const poor = { ...project, files: { ...project.files, 'index.html': '<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body><h1>Demo</h1><img src="x"><button></button></body></html>' } };
  const report = Core.analyzeProject(poor);
  assert.ok(report.checks.some(c => c.id === 'images' && !c.passed));
  assert.ok(report.checks.some(c => c.id === 'buttons' && !c.passed));
});

test('plans multiple offline agent intents instead of treating every request as generic text', () => {
  const plan = Core.planEdit('Make the site dark and change the button color to violet');
  assert.deepEqual(plan.intents, ['dark-theme', 'button-color']);
  assert.ok(plan.confidence > 0.7);
});

test('offline agent applies multiple safe edits and records its plan', () => {
  const project = Core.createProject({ name: 'Agent demo', prompt: 'Build an agent demo' });
  const updated = Core.applyOfflineEdit(project, 'Make the site dark and change the button color to violet');
  assert.equal(updated.agentPlan.intents.length, 2);
  assert.match(updated.files['styles.css'], /color-scheme:dark/);
  assert.match(updated.files['styles.css'], /#7c3aed/);
});

test('normalizes and validates local table names and fields', () => {
  assert.deepEqual(Core.validateTableDefinition('  Project Tasks  ', ' title, status, created_at '), {
    ok: true,
    name: 'Project Tasks',
    columns: ['title', 'status', 'created_at']
  });
  assert.deepEqual(Core.validateTableDefinition('!!!', 'name'), {
    ok: false,
    error: 'Enter a table name using letters, numbers, spaces, underscores, or hyphens.'
  });
  assert.deepEqual(Core.validateTableDefinition('Customers', 'name, NAME'), {
    ok: false,
    error: 'Field names must be unique.'
  });
  assert.deepEqual(Core.validateTableDefinition('Customers', 'bad-field'), {
    ok: false,
    error: 'Field names can contain only letters, numbers, and underscores.'
  });
});

test('rejects unsafe imported backup shapes before replacing workspace data', () => {
  assert.equal(Core.isValidWorkspaceBackup({ projects: [], settings: {} }), true);
  assert.equal(Core.isValidWorkspaceBackup({ projects: 'not-an-array', settings: {} }), false);
  assert.equal(Core.isValidWorkspaceBackup({ projects: [], settings: null }), false);
  assert.equal(Core.isValidWorkspaceBackup(null), false);
});

test('rejects generated code agent responses that drop required core files', () => {
  assert.equal(Core.validateAgentFiles({ 'index.html': '<!doctype html><html><head><meta name="viewport"></head><body><h1>Test</h1></body></html>', 'styles.css': 'body{}', 'app.js': 'console.log(1)' }).ok, true);
  assert.equal(Core.validateAgentFiles({ 'index.html': '<html></html>', 'styles.css': 'body{}' }).ok, false);
  assert.equal(Core.validateAgentFiles({ 'index.html': '<html></html>', 'styles.css': 'body{}', 'app.js': 'x'.repeat(300000) }).ok, false);
});

test('preview source keeps scripts sandboxed and blocks external side effects', () => {
  const source = Core.previewSourceForFiles({
    'index.html': '<!doctype html><html><head></head><body><h1>Preview</h1><script src="app.js"></script></body></html>',
    'styles.css': 'body{}',
    'app.js': 'console.log("preview")'
  });
  assert.match(source, /object-src 'none'/);
  assert.match(source, /base-uri 'none'/);
  assert.match(source, /connect-src 'none'/);
});

test('create project form rejects a blank prompt and accepts a real description', () => {
  const blank = Core.validateProjectPrompt('   ');
  assert.deepEqual(blank, { ok: false, error: 'Describe what you want to build first.' });
  const valid = Core.validateProjectPrompt('Build a task tracker for students');
  assert.deepEqual(valid, { ok: true, prompt: 'Build a task tracker for students' });
});

test('agent changes always create a recoverable checkpoint before replacing files', () => {
  const project = Core.createProject({ name: 'Agent restore point', prompt: 'Build an example app' });
  const checkpoint = Core.createVersion(project, 'Before agent: redesign');
  assert.equal(checkpoint.versions.length, 2);
  assert.equal(checkpoint.versions[1].name, 'Before agent: redesign');
  assert.equal(checkpoint.versions[1].files['index.html'], project.files['index.html']);
});


test('workspace backup validation rejects malformed collections and oversized imports', () => {
  assert.equal(Core.isValidWorkspaceBackup({ projects: [], settings: {}, tasks: [] }), true);
  assert.equal(Core.isValidWorkspaceBackup({ projects: [], settings: {}, tasks: {} }), false);
  assert.equal(Core.isValidWorkspaceBackup({ projects: [], settings: {}, assets: Array.from({ length: 1001 }, () => ({})) }), false);
  assert.equal(Core.isValidWorkspaceBackup({ projects: [], settings: {}, tasks: [null] }), false);
  assert.equal(Core.isValidWorkspaceBackup({ projects: [], settings: [] }), false);
});

test('ZIP export rejects unsafe paths and duplicate names', () => {
  assert.throws(() => Core.zipFiles({ '../outside.txt': 'bad' }), /unsafe file path/);
  assert.throws(() => Core.zipFiles({ 'folder/../outside.txt': 'bad' }), /unsafe file path/);
});


test('agent file validation rejects unexpected files and malformed payloads', () => {
  const valid = { 'index.html': '<!doctype html><html><head></head><body><h1>Demo</h1></body></html>', 'styles.css': 'body{}', 'app.js': 'console.log(1)' };
  assert.equal(Core.validateAgentFiles(valid).ok, true);
  assert.equal(Core.validateAgentFiles({ ...valid, 'secret.txt': 'unexpected' }).ok, false);
  assert.equal(Core.validateAgentFiles([]).ok, false);
  assert.equal(Core.validateAgentFiles(null).ok, false);
});


test('model API endpoint validation prevents sending keys over insecure remote HTTP', () => {
  assert.equal(Core.validateModelEndpoint('https://api.example.com/v1/chat/completions').ok, true);
  assert.equal(Core.validateModelEndpoint('http://localhost:1234/v1').ok, true);
  assert.equal(Core.validateModelEndpoint('http://192.168.1.5:1234/v1').ok, false);
  assert.equal(Core.validateModelEndpoint('javascript:alert(1)').ok, false);
  assert.equal(Core.validateModelEndpoint('https://user:pass@example.com/v1').ok, false);
});


test('preview security policy is injected for lowercase, uppercase, and headless documents', () => {
  const policy = "Content-Security-Policy";
  const lower = Core.previewSourceForFiles({ 'index.html': '<!doctype html><html><head></head><body>ok</body></html>' });
  const upper = Core.previewSourceForFiles({ 'index.html': '<!doctype html><HTML><HEAD></HEAD><BODY>ok</BODY></HTML>' });
  const headless = Core.previewSourceForFiles({ 'index.html': '<!doctype html><html><body>ok</body></html>' });
  assert.ok(lower.includes(policy));
  assert.ok(upper.includes(policy));
  assert.ok(headless.includes(policy));
  assert.match(headless, /<head><meta http-equiv="Content-Security-Policy"/);
  assert.match(lower, /connect-src 'none'/);
  assert.match(lower, /form-action 'none'/);
});
