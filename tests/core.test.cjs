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
