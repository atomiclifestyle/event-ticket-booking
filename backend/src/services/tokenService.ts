import jwt from 'jsonwebtoken';
import type { Role, User } from '../domain/types.js';
import { UnauthorizedError } from '../errors.js';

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

  /** Returns the claims of a valid token; any problem (bad signature, expiry, shape) is a 401. */
  verify(token: string): TokenClaims {
    try {
      const payload = jwt.verify(token, this.secret);
      if (typeof payload === 'string') throw new Error('unexpected payload');
      const userId = Number(payload.sub);
      const role = payload.role;
      if (!Number.isInteger(userId) || (role !== 'user' && role !== 'admin')) {
        throw new Error('malformed claims');
      }
      return { userId, role };
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}
