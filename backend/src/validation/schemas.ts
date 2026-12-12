import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'name is required').max(100),
  email: z.string().trim().toLowerCase().pipe(z.email('email must be a valid email address')),
  password: z.string().min(8, 'password must be at least 8 characters').max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'email is required'),
  password: z.string().min(1, 'password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

const trimmedText = (field: string, max = 100) =>
  z.string(`${field} is required`).trim().min(1, `${field} is required`).max(max);

/** Offsets are mandatory so an event never depends on the server's local time zone. */
const isoDateTime = z.iso
  .datetime({ offset: true, error: 'startsAt must be an ISO-8601 date-time with a time zone' })
  .transform((value) => new Date(value).toISOString());

export const newEventSchema = z.object({
  code: trimmedText('code', 30).transform((code) => code.toUpperCase()),
  name: trimmedText('name', 150),
  venue: trimmedText('venue', 150),
  category: trimmedText('category', 50).transform((category) => category.toLowerCase()),
  startsAt: isoDateTime,
  price: z.number('price must be a number').min(0, 'price cannot be negative').finite(),
  seatsAvailable: z
    .number('seatsAvailable must be a number')
    .int('seatsAvailable must be a whole number')
    .min(0, 'seatsAvailable cannot be negative'),
});

export type NewEventInput = z.infer<typeof newEventSchema>;

/** Query-string values arrive as strings; an empty string means "not provided". */
const optionalQuery = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const priceBound = (field: string) =>
  optionalQuery(
    z
      .string()
      .regex(/^\d+(\.\d+)?$/, `${field} must be a non-negative number`)
      .transform(Number),
  );

/** Accepts "2030-03-10" (whole-day semantics) or a full ISO date-time with an offset. */
const dateBound = (field: string, edge: 'start' | 'end') =>
  optionalQuery(
    z
      .union([z.iso.date(), z.iso.datetime({ offset: true })], {
        error: `${field} must be a date (YYYY-MM-DD) or an ISO-8601 date-time`,
      })
      .transform((value) => {
        const isDateOnly = value.length === 10;
        const dayEdge = edge === 'start' ? 'T00:00:00.000Z' : 'T23:59:59.999Z';
        return new Date(isDateOnly ? `${value}${dayEdge}` : value).toISOString();
      }),
  );

export const eventSearchSchema = z
  .object({
    name: optionalQuery(z.string().trim().min(1)),
    venue: optionalQuery(z.string().trim().min(1)),
    category: optionalQuery(z.string().trim().min(1).toLowerCase()),
    from: dateBound('from', 'start'),
    to: dateBound('to', 'end'),
    minPrice: priceBound('minPrice'),
    maxPrice: priceBound('maxPrice'),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    error: 'minPrice cannot be greater than maxPrice',
  })
  .refine((q) => q.from === undefined || q.to === undefined || q.from <= q.to, {
    error: 'from cannot be after to',
  });

export const updateEventSchema = newEventSchema.partial().refine(
  (patch) => Object.values(patch).some((value) => value !== undefined),
  { error: 'Provide at least one field to update' },
);

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const idSchema = z.coerce
  .number('id must be a positive whole number')
  .int('id must be a positive whole number')
  .positive('id must be a positive whole number');

export const bookTicketsSchema = z.object({
  tickets: z
    .number('tickets must be a whole number of at least 1')
    .int('tickets must be a whole number of at least 1')
    .min(1, 'tickets must be a whole number of at least 1'),
});

export const addSeatsSchema = z.object({
  seats: z
    .number('seats must be a whole number of at least 1')
    .int('seats must be a whole number of at least 1')
    .min(1, 'seats must be a whole number of at least 1'),
});
