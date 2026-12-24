import { ROOMY_HOST } from './helpers/hardware.mjs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function freePort() {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('the API server setting gates all /v1 routes while keeping the Strata app host available', { timeout: 30000 }, async () => {
  const home = await mkdtemp(join(tmpdir(), 'strata-api-server-toggle-'));
  await mkdir(join(home, 'data'));
  await writeFile(join(home, 'data', 'state.json'), JSON.stringify({ serving: { pauseServing: true } }));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const host = spawn(process.execPath, ['server/index.mjs'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    env: { ...process.env, STRATA_HOME: home, STRATA_MODELS_DIR: join(home, 'models'), STRATA_REAL_ENGINE: '0', STRATA_TEST_HARDWARE: ROOMY_HOST, STRATA_PORT: String(port), STRATA_BIND: '127.0.0.1' },
    stdio: 'ignore',
  });

  async function call(path, method = 'GET', body) {
    const response = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let data = null;
    try { data = await response.json(); } catch { /* an empty response is valid for this helper */ }
    return { status: response.status, body: data };
  }

  try {
    let ready = false;
    for (let i = 0; i < 80; i++) {
      try { ready = (await call('/api/runtime')).status === 200; if (ready) break; } catch { /* host is starting */ }
      await delay(100);
    }
    assert.ok(ready, 'the Strata app host starts even when its model API is disabled');

    const disabled = await call('/v1/models');
    assert.equal(disabled.status, 503);
    assert.match(disabled.body?.error ?? '', /API server is disabled/i);

    const appStillWorks = await call('/api/runtime');
    assert.equal(appStillWorks.status, 200);

    const resumed = await call('/api/serving', 'PATCH', { pauseServing: false });
    assert.equal(resumed.status, 200);
    assert.equal(resumed.body.pauseServing, false);
    assert.equal((await call('/v1/models')).status, 200);

    const paused = await call('/api/serving', 'PATCH', { pauseServing: true });
    assert.equal(paused.status, 200);
    assert.equal(paused.body.pauseServing, true);
    const blockedGeneration = await call('/v1/chat/completions', 'POST', { model: 'test-model', messages: [{ role: 'user', content: 'hello' }] });
    assert.equal(blockedGeneration.status, 503);
    assert.match(blockedGeneration.body?.error ?? '', /API server is disabled/i);
  } finally {
    host.kill('SIGTERM');
    await new Promise(resolve => host.once('exit', resolve));
    await rm(home, { recursive: true, force: true });
  }
});
