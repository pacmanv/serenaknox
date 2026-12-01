import { useSyncExternalStore } from 'react';
import { getState, subscribe } from '../lib/bookingStore.js';

/** Live snapshot of `{ bookings, settings }` from the booking repository. */
export function useBookingStore() {
  return useSyncExternalStore(subscribe, getState, getState);
}
