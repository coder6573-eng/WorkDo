const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Android Kilo bridge is origin- and frame-restricted', () => {
  const java = fs.readFileSync(path.join(__dirname, '..', 'app/src/main/java/dev/workdo/app/MainActivity.java'), 'utf8');
  assert.match(java, /WebViewCompat\.addWebMessageListener/);
  assert.match(java, /Collections\.singleton\("\*"\)/);
  assert.match(java, /!isMainFrame/);
  assert.match(java, /!"null"\.equals\(sourceOrigin\.toString\(\)\)/);
  assert.doesNotMatch(java, /addJavascriptInterface/);
});

test('Android bridge pins Kilo endpoint and model without an Authorization header', () => {
  const java = fs.readFileSync(path.join(__dirname, '..', 'app/src/main/java/dev/workdo/app/MainActivity.java'), 'utf8');
  assert.match(java, /https:\/\/ai-gateway\.kilo\.ai\/api\/v1\/chat\/completions/);
  assert.match(java, /nvidia\/nemotron-3-ultra-550b-a55b:free/);
  assert.match(java, /setRequestProperty\("Content-Type", "application\/json"\)/);
  assert.doesNotMatch(java, /setRequestProperty\("Authorization"/);
  assert.match(java, /setConnectTimeout\(20000\)/);
  assert.match(java, /setReadTimeout\(90000\)/);
});

test('Android bridge bounds requests and responses', () => {
  const java = fs.readFileSync(path.join(__dirname, '..', 'app/src/main/java/dev/workdo/app/MainActivity.java'), 'utf8');
  assert.match(java, /MAX_REQUEST_BYTES = 1024 \* 1024/);
  assert.match(java, /MAX_RESPONSE_BYTES = 2 \* 1024 \* 1024/);
  assert.match(java, /totalChars > 750000/);
});
