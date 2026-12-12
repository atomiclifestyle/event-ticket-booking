import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors.js';

/** Single place where errors become the API's `{ error: { message } }` envelope. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { message: err.message } });
    return;
  }
  // body-parser raises a SyntaxError-like error for malformed JSON
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { message: 'Request body is not valid JSON' } });
    return;
  }
  console.error(err);
  res.status(500).json({ error: { message: 'Internal server error' } });
};
