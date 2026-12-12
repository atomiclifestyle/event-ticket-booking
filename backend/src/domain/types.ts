export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

/** A user together with the stored password hash. Never leaves the service layer. */
export interface UserWithHash extends User {
  passwordHash: string;
}
