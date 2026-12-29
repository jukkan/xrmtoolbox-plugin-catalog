import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fetchData, refreshPlugins } from './refresh-plugins.js';

const apiUrl = 'https://www.xrmtoolbox.com/_api/mctools_plugins';
const outputPath = new URL('../src/data/plugins.json', import.meta.url);
const fastOptions = { timeoutMs: 50, retryDelayMs: 1 };

function stubRequests(t, outcomes) {
  const requests = [];
  const responses = [];
  const logs = [];
  for (const method of ['log', 'warn', 'error']) {
    t.mock.method(console, method, (...args) => logs.push(args.join(' ')));
  }
  t.mock.method(https, 'get', (url, options, callback) => {
    const request = new EventEmitter();
    request.destroy = t.mock.fn(error => {
      process.nextTick(() => request.emit('error', error));
    });
    requests.push(request);
    const outcome = outcomes[requests.length - 1];
    assert.ok(outcome, 'Unexpected extra request');
    process.nextTick(() => {
      if (outcome.error) {
        request.emit('error', outcome.error);
        return;
      }
      if (outcome.hang) return;
      const response = new EventEmitter();
      response.statusCode = outcome.statusCode ?? 200;
      response.statusMessage = 'Test response';
      response.destroy = t.mock.fn();
      responses.push(response);
      callback(response);
      if (response.statusCode !== 200) return;
      if (outcome.responseError) {
        response.emit('error', outcome.responseError);
      } else if (outcome.aborted) {
        response.emit('aborted');
      } else if (!outcome.bodyHang) {
        response.emit('data', outcome.body ?? '{"value":[]}');
        response.emit('end');
      }
    });
    return request;
  });
  return { requests, responses, logs };
}

test('successful requests do not retry', async t => {
  const { requests, logs } = stubRequests(t, [{}]);
  assert.deepEqual(await fetchData(apiUrl, fastOptions), { value: [] });
  assert.equal(requests.length, 1);
  assert.ok(logs.some(line => line.includes('attempt 1/4')));
});

for (const code of ['ETIMEDOUT', 'ENETUNREACH', 'ECONNRESET']) {
  test(`retries ${code} and succeeds`, async t => {
    const error = Object.assign(new Error('Network failure'), { code });
    const { requests, logs } = stubRequests(t, [{ error }, {}]);
    assert.deepEqual(await fetchData(apiUrl, fastOptions), { value: [] });
    assert.equal(requests.length, 2);
    assert.ok(logs.some(line => line.includes(code) && line.includes('retrying')));
    assert.ok(logs.some(line => line.includes('attempt 2/4')));
  });
}

test('retries aggregate connection errors with empty messages', async t => {
  const error = new AggregateError([
    Object.assign(new Error('IPv4 timeout'), { code: 'ETIMEDOUT' }),
    Object.assign(new Error('IPv6 unreachable'), { code: 'ENETUNREACH' })
  ]);
  stubRequests(t, [{ error }, {}]);
  assert.deepEqual(await fetchData(apiUrl, fastOptions), { value: [] });
});

for (const statusCode of [429, 500, 502, 503, 599]) {
  test(`retries HTTP ${statusCode} and releases the failed response`, async t => {
    const { requests, responses } = stubRequests(t, [{ statusCode }, {}]);
    assert.deepEqual(await fetchData(apiUrl, fastOptions), { value: [] });
    assert.equal(requests.length, 2);
    assert.equal(responses[0].destroy.mock.callCount(), 1);
  });
}

test('exhausts four attempts with exponential backoff and jitter', async t => {
  const error = Object.assign(new Error('Connection reset'), { code: 'ECONNRESET' });
  const { requests, logs } = stubRequests(t, Array(4).fill({ error }));
  t.mock.method(Math, 'random', () => 0.5);
  await assert.rejects(fetchData(apiUrl, { ...fastOptions, retryDelayMs: 2 }), error);
  assert.equal(requests.length, 4);
  for (const delay of [3, 6, 12]) {
    assert.ok(logs.some(line => line.includes(`retrying in ${delay}ms`)));
  }
  assert.ok(logs.some(line => line.includes('failed after 4 attempt(s)')));
  assert.equal(logs.filter(line => line.includes('retrying')).length, 3);
});

for (const statusCode of [429, 503]) {
  test(`HTTP ${statusCode} stops after the retry budget`, async t => {
    const { requests } = stubRequests(t, Array(4).fill({ statusCode }));
    await assert.rejects(fetchData(apiUrl, fastOptions), { statusCode });
    assert.equal(requests.length, 4);
  });
}

for (const outcome of [{ hang: true }, { bodyHang: true }]) {
  test(`bounds ${outcome.hang ? 'connection setup' : 'response body'} time and retries`, async t => {
    const { requests, logs } = stubRequests(t, [outcome, {}]);
    assert.deepEqual(await fetchData(apiUrl, { ...fastOptions, timeoutMs: 10 }), { value: [] });
    assert.equal(requests[0].destroy.mock.callCount(), 1);
    assert.equal(requests[0].destroy.mock.calls[0].arguments[0].code, 'ETIMEDOUT');
    assert.ok(logs.some(line => line.includes('timed out after 10ms')));
  });
}

test('repeated timeouts exhaust the budget and destroy every request', async t => {
  const { requests } = stubRequests(t, Array(4).fill({ hang: true }));
  await assert.rejects(fetchData(apiUrl, { ...fastOptions, timeoutMs: 10 }), { code: 'ETIMEDOUT' });
  assert.equal(requests.length, 4);
  assert.ok(requests.every(request => request.destroy.mock.callCount() === 1));
});

for (const outcome of [
  { aborted: true },
  { responseError: Object.assign(new Error('Body reset'), { code: 'ECONNRESET' }) }
]) {
  test('retries interrupted response streams', async t => {
    stubRequests(t, [outcome, {}]);
    assert.deepEqual(await fetchData(apiUrl, fastOptions), { value: [] });
  });
}

for (const outcome of [
  { statusCode: 400 },
  { statusCode: 404 },
  { body: 'invalid JSON' },
  { error: Object.assign(new Error('Invalid certificate'), { code: 'CERT_HAS_EXPIRED' }) }
]) {
  test('permanent failures stop immediately', async t => {
    const { requests } = stubRequests(t, [outcome]);
    await assert.rejects(fetchData(apiUrl, fastOptions));
    assert.equal(requests.length, 1);
  });
}

test('a later-page failure preserves existing plugin data and sets a failing exit code', async t => {
  const original = fs.readFileSync(outputPath);
  const { requests } = stubRequests(t, [
    { body: JSON.stringify({ value: [{ mctools_name: 'First page' }], '@odata.nextLink': apiUrl }) },
    { statusCode: 404 }
  ]);
  const write = t.mock.method(fs, 'writeFileSync', () => assert.fail('Must not write after failed fetch'));
  const exitCode = process.exitCode;
  try {
    assert.equal(await refreshPlugins(), false);
    assert.equal(process.exitCode, 1);
    assert.equal(requests.length, 2);
    assert.equal(write.mock.callCount(), 0);
    assert.deepEqual(fs.readFileSync(outputPath), original);
  } finally {
    process.exitCode = exitCode;
  }
});

test('invalid page structure preserves existing plugin data', async t => {
  const original = fs.readFileSync(outputPath);
  stubRequests(t, [{ body: '{"unexpected":[]}' }]);
  const write = t.mock.method(fs, 'writeFileSync', () => assert.fail('Must not write invalid data'));
  const exitCode = process.exitCode;
  try {
    assert.equal(await refreshPlugins(), false);
    assert.equal(process.exitCode, 1);
    assert.equal(write.mock.callCount(), 0);
    assert.deepEqual(fs.readFileSync(outputPath), original);
  } finally {
    process.exitCode = exitCode;
  }
});

test('a retried later page is saved once with existing public-plugin filtering', async t => {
  const plugin = { statuscode: 180000000, statecode: 0, mctools_validated: true };
  const { requests } = stubRequests(t, [
    { body: JSON.stringify({ value: [plugin], '@odata.nextLink': apiUrl }) },
    { error: Object.assign(new Error('Network reset'), { code: 'ECONNRESET' }) },
    { body: JSON.stringify({ value: [plugin, { statuscode: 0 }] }) }
  ]);
  const write = t.mock.method(fs, 'writeFileSync', () => {});
  assert.equal(await refreshPlugins({ force: true }), true);
  assert.equal(requests.length, 3);
  assert.equal(write.mock.callCount(), 1);
  assert.deepEqual(JSON.parse(write.mock.calls[0].arguments[1]), { value: [plugin, plugin] });
});

test('a sharp drop in plugin count preserves existing data unless forced', async t => {
  const plugin = { statuscode: 180000000, statecode: 0, mctools_validated: true };
  const original = fs.readFileSync(outputPath);
  const body = JSON.stringify({ value: [plugin] });
  stubRequests(t, [{ body }, { body }]);
  const write = t.mock.method(fs, 'writeFileSync', () => {});
  const exitCode = process.exitCode;
  try {
    assert.equal(await refreshPlugins(), false);
    assert.equal(process.exitCode, 1);
    assert.equal(write.mock.callCount(), 0);
    assert.deepEqual(fs.readFileSync(outputPath), original);
    process.exitCode = exitCode;
    assert.equal(await refreshPlugins({ force: true }), true);
    assert.equal(write.mock.callCount(), 1);
  } finally {
    process.exitCode = exitCode;
  }
});

test('a small count change is saved without force', async t => {
  const existing = JSON.parse(fs.readFileSync(outputPath, 'utf8')).value;
  const plugin = { statuscode: 180000000, statecode: 0, mctools_validated: true };
  stubRequests(t, [{ body: JSON.stringify({ value: existing.map(() => plugin) }) }]);
  const write = t.mock.method(fs, 'writeFileSync', () => {});
  assert.equal(await refreshPlugins(), true);
  assert.equal(write.mock.callCount(), 1);
});

test('CLI exits non-zero without changing plugin data on permanent failure', () => {
  const original = fs.readFileSync(outputPath);
  const script = new URL('./refresh-plugins.js', import.meta.url);
  assert.throws(() => execFileSync(process.execPath, ['--input-type=module', '--eval', `
    import https from 'node:https';
    import { EventEmitter } from 'node:events';
    https.get = () => {
      const request = new EventEmitter();
      process.nextTick(() => request.emit('error', new Error('Permanent failure')));
      return request;
    };
    process.argv[1] = ${JSON.stringify(script.pathname)};
    await import(${JSON.stringify(script.href)});
  `], { stdio: 'pipe', timeout: 5000 }), error => {
    assert.equal(error.status, 1);
    assert.match(error.stderr.toString(), /failed after 1 attempt/);
    return true;
  });
  assert.deepEqual(fs.readFileSync(outputPath), original);
});
