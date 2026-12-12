import type { Database } from 'better-sqlite3';

/** Runs `work` atomically: everything commits together or rolls back on a thrown error. */
export type Transaction = <T>(work: () => T) => T;

export const sqliteTransaction =
  (db: Database): Transaction =>
  (work) =>
    db.transaction(work)();
