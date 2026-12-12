import type { RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors.js';
import type { TokenService } from '../services/tokenService.js';

/** Requires a valid `Authorization: Bearer <jwt>` header and sets `req.auth`. */
export function authenticate(tokens: TokenService): RequestHandler {
  return (req, _res, next) => {
    const header = req.header('Authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError();
    }
    req.auth = tokens.verify(token);
    next();
  };
}

/** Must run after `authenticate`. Restricts a route to admins. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.auth?.role !== 'admin') {
    throw new ForbiddenError('Admin access required');
  }
  next();
};
