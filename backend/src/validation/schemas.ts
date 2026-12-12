import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'name is required').max(100),
  email: z.string().trim().toLowerCase().pipe(z.email('email must be a valid email address')),
  password: z.string().min(8, 'password must be at least 8 characters').max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;
