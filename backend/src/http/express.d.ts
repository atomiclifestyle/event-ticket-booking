import type { TokenClaims } from '../services/tokenService.js';

declare global {
  namespace Express {
    interface Request {
      /** Set by the `authenticate` middleware on protected routes. */
      auth?: TokenClaims;
    }
  }
}

export {};
