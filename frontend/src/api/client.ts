import type { AuthResponse, Booking, EventInput, EventItem } from './types';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

let authToken: string | null = null;
let onUnauthorized: () => void = () => {};

export const setAuthToken = (token: string | null) => {
  authToken = token;
};
/** Lets the auth context log the user out when the server rejects an expired token. */
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // A 401 on a protected call means the session expired; login/register 401s are plain errors.
    if (response.status === 401 && authToken) onUnauthorized();
    throw new ApiError(response.status, data?.error?.message ?? 'Something went wrong. Please try again.');
  }
  return data as T;
}

export const api = {
  register: (input: { name: string; email: string; password: string }) =>
    request<AuthResponse>('POST', '/auth/register', input),
  login: (input: { email: string; password: string }) => request<AuthResponse>('POST', '/auth/login', input),

  listEvents: () => request<EventItem[]>('GET', '/events'),
  searchEvents: (query: string) => request<EventItem[]>('GET', `/events/search?${query}`),
  createEvent: (input: EventInput) => request<EventItem>('POST', '/events', input),
  updateEvent: (id: number, input: Partial<EventInput>) => request<EventItem>('PUT', `/events/${id}`, input),
  deleteEvent: (id: number) => request<void>('DELETE', `/events/${id}`),
  addSeats: (id: number, seats: number) => request<EventItem>('POST', `/events/${id}/add-seats`, { seats }),

  bookTickets: (eventId: number, tickets: number) => request<Booking>('POST', `/events/${eventId}/book`, { tickets }),
  myBookings: () => request<Booking[]>('GET', '/bookings/me'),
  cancelBooking: (id: number) => request<Booking>('POST', `/bookings/${id}/cancel`),
};
