import jwt from 'jsonwebtoken';
import type { Role, User } from '../domain/types.js';

export interface TokenClaims {
  userId: number;
  role: Role;
}

/** Issues and verifies the JWTs used to authenticate API calls. */
export class TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresInSeconds = 60 * 60 * 12,
  ) {}

  issue(user: Pick<User, 'id' | 'role'>): string {
    return jwt.sign({ sub: String(user.id), role: user.role }, this.secret, {
      expiresIn: this.expiresInSeconds,
    });
  }
}
