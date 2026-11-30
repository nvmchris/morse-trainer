import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveRequestPath } from '../scripts/static-path.js';

const ROOT = '/srv/app';

test('serves files and directory indexes under the root', () => {
  assert.equal(resolveRequestPath(ROOT, '/styles.css'), '/srv/app/styles.css');
  assert.equal(resolveRequestPath(ROOT, '/'), '/srv/app/index.html');
});

test('refuses traversal, bad encoding, NUL bytes and dotfiles', () => {
  for (const url of ['/../etc/passwd', '/%2e%2e/etc/passwd', '/%', '/a%00b', '/.git/config']) {
    assert.equal(resolveRequestPath(ROOT, url), null, url);
  }
});
