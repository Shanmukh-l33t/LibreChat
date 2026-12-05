import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { isSnapshotDirectoryName } from './specs/mock/run-files-snapshot.helpers.ts';

const prefix = 'librechat-run-files-';

test('snapshot discovery accepts the names both platforms create', async () => {
  const posix = await mkdtemp(join(tmpdir(), prefix));
  try {
    assert.equal(isSnapshotDirectoryName(posix.slice(tmpdir().length + 1)), true);
  } finally {
    await rm(posix, { recursive: true, force: true });
  }
  // makeWindowsPrivateDirectory in packages/api/src/utils/windowsPrivate.ts: prefix + randomUUID()
  assert.equal(isSnapshotDirectoryName(`${prefix}${randomUUID()}`), true);
});

test('snapshot discovery ignores unrelated temp entries', () => {
  for (const name of ['librechat-run-files', 'other-run-files-abc123', `x${prefix}abc123`, '']) {
    assert.equal(isSnapshotDirectoryName(name), false, name);
  }
});
