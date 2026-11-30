import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveRequestPath } from '../scripts/static-path.js';

const ROOT = '/srv/app';

test('URL normalisation keeps dot-dot paths inside the root', () => {
  assert.equal(resolveRequestPath(ROOT, '/../etc/passwd'), null);
  assert.equal(resolveRequestPath(ROOT, '/src/../src/app.js'), '/srv/app/src/app.js');
});

test('serves files and directory indexes under the root', () => {
  assert.equal(resolveRequestPath(ROOT, '/styles.css'), '/srv/app/styles.css');
  assert.equal(resolveRequestPath(ROOT, '/'), '/srv/app/index.html');
  assert.equal(resolveRequestPath(ROOT, '/src/ui/view.js'), '/srv/app/src/ui/view.js');
});

test('serves only the app files, not package.json, tests, scripts or docs', () => {
  for (const url of [
    '/package.json',
    '/package-lock.json',
    '/node_modules/eslint/package.json',
    '/test/keyer.test.js',
    '/scripts/serve.js',
    '/README.md',
    '/srcx/app.js',
  ]) {
    assert.equal(resolveRequestPath(ROOT, url), null, url);
  }
});

test('refuses traversal, bad encoding, NUL bytes and dotfiles', () => {
  for (const url of ['/..%2f..%2fetc/passwd', '/%', '/a%00b', '/.git/config']) {
    assert.equal(resolveRequestPath(ROOT, url), null, url);
  }
});
