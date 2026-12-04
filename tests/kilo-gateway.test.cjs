const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../core.js');
const fs = require('node:fs');
const path = require('node:path');

test('Kilo Nemotron request is keyless and pinned to the free model', () => {
  const request = Core.buildModelRequest({ provider: 'kilo', endpoint: 'https://untrusted.example/paid', model: 'paid/model' }, '', [{ role: 'user', content: 'hello' }]);
  assert.equal(request.endpoint, 'https://ai-gateway.kilo.ai/api/v1/chat/completions');
  assert.equal(request.init.method, 'POST');
  assert.equal(request.init.headers['Content-Type'], 'application/json');
  assert.equal(Object.hasOwn(request.init.headers, 'Authorization'), false);
  const body = JSON.parse(request.init.body);
  assert.equal(body.model, 'nvidia/nemotron-3-ultra-550b-a55b:free');
  assert.deepEqual(body.messages, [{ role: 'user', content: 'hello' }]);
  assert.equal(body.reasoning_effort, 'none');
  assert.deepEqual(body.chat_template_kwargs, { enable_thinking: false });
});

test('custom OpenAI-compatible providers still require and send a key', () => {
  const request = Core.buildModelRequest({ provider: 'custom', endpoint: 'https://example.com/v1/chat/completions', model: 'example/model' }, 'test-secret', [{ role: 'user', content: 'hello' }]);
  assert.equal(request.endpoint, 'https://example.com/v1/chat/completions');
  assert.equal(request.init.headers.Authorization, 'Bearer test-secret');
  assert.equal(JSON.parse(request.init.body).model, 'example/model');
});

test('custom provider rejects missing keys and unsafe endpoints', () => {
  assert.throws(() => Core.buildModelRequest({ provider: 'custom', endpoint: 'https://example.com/chat', model: 'example/model' }, '', [{ role: 'user', content: 'hello' }]), /No model API key/);
  assert.throws(() => Core.buildModelRequest({ provider: 'custom', endpoint: 'http://example.com/chat', model: 'example/model' }, 'secret', [{ role: 'user', content: 'hello' }]), /HTTPS/);
});

test('model requests reject empty messages', () => {
  assert.throws(() => Core.buildModelRequest({ provider: 'kilo' }, '', []), /at least one model message/);
});

test('AI provider UI exposes keyless Kilo as the default and a custom option', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  assert.match(app, /provider: 'kilo'/);
  assert.match(app, /id="modelProvider"/);
  assert.match(app, /Kilo Gateway — Nemotron 3 Ultra \(free, keyless\)/);
  assert.match(app, /Custom OpenAI-compatible provider \(API key required\)/);
  assert.match(app, /NVIDIA marks its free Ultra endpoint as trial use/);
});

test('Kilo requests use the Android native bridge rather than browser CORS', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  assert.match(app, /function callKiloNative\(requestBody\)/);
  assert.match(app, /window\.WorkDoNative/);
  assert.match(app, /does not expose browser CORS/);
  assert.match(app, /data=await callKiloNative\(request\.init\.body\)/);
});
