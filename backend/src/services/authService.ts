import bcrypt from 'bcryptjs';
import type { User } from '../domain/types.js';
import { ConflictError } from '../errors.js';
import type { UserRepository } from '../repositories/userRepository.js';
import type { RegisterInput } from '../validation/schemas.js';
import type { TokenService } from './tokenService.js';

export interface AuthResult {
  token: string;
  user: User;
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
    private readonly bcryptRounds = 10,
  ) {}

  /** Registers a regular user. Admins are never created through the public API. */
  async register(input: RegisterInput): Promise<AuthResult> {
    if (this.users.findByEmail(input.email)) {
      throw new ConflictError('Email is already registered');
    }
    const passwordHash = await bcrypt.hash(input.password, this.bcryptRounds);
    const { passwordHash: _omit, ...user } = this.users.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'user',
    });
    return { token: this.tokens.issue(user), user };
  }
}
