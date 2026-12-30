import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const script = fileURLToPath(new URL('./propose-plugin-refresh.sh', import.meta.url));

function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'refresh-proposal-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const remote = path.join(root, 'remote.git');
  const work = path.join(root, 'work');
  const bin = path.join(root, 'bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'gh'), `#!/bin/sh
if [ "$2" = list ]; then cat "$PR_FILE"; else echo create >> "$CALLS"; echo https://example.com/pr/1; fi
`, { mode: 0o755 });
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, PR_FILE: path.join(root, 'pr'), CALLS: path.join(root, 'calls'), GITHUB_STEP_SUMMARY: path.join(root, 'summary') };
  fs.writeFileSync(env.PR_FILE, '');
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' }).trim();
  git(root, 'init', '--bare', remote);
  git(root, 'init', '-b', 'main', work);
  git(work, 'config', 'user.name', 'Tester');
  git(work, 'config', 'user.email', 'tester@example.com');
  fs.mkdirSync(path.join(work, 'src/data'), { recursive: true });
  const data = path.join(work, 'src/data/plugins.json');
  const write = value => fs.writeFileSync(data, JSON.stringify({ value }));
  write([1]);
  git(work, 'add', '.');
  git(work, 'commit', '-m', 'initial');
  git(work, 'remote', 'add', 'origin', remote);
  git(work, 'push', '-u', 'origin', 'main');
  const run = () => spawnSync('bash', [script], { cwd: work, env, encoding: 'utf8' });
  const reset = () => { git(work, 'switch', 'main'); git(work, 'branch', '-D', 'automation/refresh-plugins'); };
  return { root, remote, work, env, git, write, run, reset };
}

test('creates and updates one proposal without duplicate commits or PRs', t => {
  const { work, env, git, write, run, reset } = setup(t);
  write([1, 2]);
  let result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(fs.readFileSync(env.GITHUB_STEP_SUMMARY, 'utf8'), /not published until merged/);
  assert.equal(fs.readFileSync(env.CALLS, 'utf8'), 'create\n');
  const first = git(work, 'rev-parse', 'HEAD');
  fs.writeFileSync(env.PR_FILE, 'https://example.com/pr/1\n');
  reset();
  write([1, 2]);
  result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(git(work, 'rev-parse', 'HEAD'), first);
  assert.equal(fs.readFileSync(env.CALLS, 'utf8'), 'create\n');
  reset();
  write([1, 2, 3]);
  result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.notEqual(git(work, 'rev-parse', 'HEAD'), first);
  assert.equal(fs.readFileSync(env.CALLS, 'utf8'), 'create\n');
});

test('refuses unrelated branch changes without pushing', t => {
  const { work, git, write, run, reset } = setup(t);
  write([1, 2]);
  assert.equal(run().status, 0);
  fs.writeFileSync(path.join(work, 'unrelated'), 'keep');
  git(work, 'add', 'unrelated');
  git(work, 'commit', '-m', 'unrelated');
  git(work, 'push', 'origin', 'HEAD:automation/refresh-plugins');
  const previous = git(work, 'rev-parse', 'HEAD');
  reset();
  write([1, 3]);
  const result = run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unrelated changes/);
  assert.equal(git(work, 'rev-parse', 'origin/automation/refresh-plugins'), previous);
});

test('incorporates main advances while retaining one refresh proposal', t => {
  const { root, remote, work, env, git, write, run, reset } = setup(t);
  write([1, 2]);
  assert.equal(run().status, 0);
  fs.writeFileSync(env.PR_FILE, 'https://example.com/pr/1\n');
  reset();
  const other = path.join(root, 'other');
  git(root, 'clone', '-b', 'main', remote, other);
  git(other, 'config', 'user.name', 'Tester');
  git(other, 'config', 'user.email', 'tester@example.com');
  fs.writeFileSync(path.join(other, 'new-file'), 'new');
  git(other, 'add', '.');
  git(other, 'commit', '-m', 'advance main');
  git(other, 'push');
  git(work, 'pull', '--ff-only');
  write([1, 3]);
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readFileSync(path.join(work, 'new-file'), 'utf8'), 'new');
  assert.equal(git(work, 'show', 'HEAD:src/data/plugins.json'), '{"value":[1,3]}');
  assert.equal(fs.readFileSync(env.CALLS, 'utf8'), 'create\n');
});

test('refuses to publish a snapshot when main advanced during fetch', t => {
  const { root, remote, work, git, write, run } = setup(t);
  const other = path.join(root, 'other');
  git(root, 'clone', '-b', 'main', remote, other);
  git(other, 'config', 'user.name', 'Tester');
  git(other, 'config', 'user.email', 'tester@example.com');
  fs.writeFileSync(path.join(other, 'new-file'), 'new');
  git(other, 'add', '.');
  git(other, 'commit', '-m', 'advance main');
  git(other, 'push');
  write([1, 2]);
  const result = run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /main changed during refresh/);
  assert.equal(git(work, 'branch', '-r', '--list', 'origin/automation/refresh-plugins'), '');
});
