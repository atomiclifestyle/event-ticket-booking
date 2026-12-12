import type { Database } from 'better-sqlite3';
import type { Role, UserWithHash } from '../domain/types.js';

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
}

const toUser = (row: UserRow): UserWithHash => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  passwordHash: row.password_hash,
});

/** Persistence for users. Knows SQL; knows nothing about HTTP or business rules. */
export class UserRepository {
  constructor(private readonly db: Database) {}

  findByEmail(email: string): UserWithHash | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    return row && toUser(row);
  }

  create(input: { name: string; email: string; passwordHash: string; role: Role }): UserWithHash {
    const result = this.db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(input.name, input.email, input.passwordHash, input.role);
    return { ...input, id: Number(result.lastInsertRowid) };
  }
}
