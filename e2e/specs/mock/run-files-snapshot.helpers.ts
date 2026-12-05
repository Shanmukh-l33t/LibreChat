/** Matches `join(tmpdir(), 'librechat-run-files-')` in packages/api/src/agents/files/snapshots.ts. */
const SNAPSHOT_PREFIX = 'librechat-run-files-';

/** POSIX appends 6 mkdtemp characters, Windows a full UUID, so match on the prefix alone. */
export const isSnapshotDirectoryName = (name: string): boolean =>
  name.length > SNAPSHOT_PREFIX.length && name.startsWith(SNAPSHOT_PREFIX);
