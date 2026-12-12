import type { z } from 'zod';
import { ValidationError } from '../errors.js';

/** Parses untrusted input with a zod schema, raising a 400 with a readable message. */
export function parseOrThrow<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const field = issue?.path.join('.');
  throw new ValidationError(field && !issue?.message.startsWith(field) ? `${field}: ${issue?.message}` : (issue?.message ?? 'Invalid input'));
}
