import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { type Event, type LocalEvent, events, withEventCover } from './events';

export type Profile = { name: string; email: string };
export type Booking = { id: string; eventId: string; count: number; created: number };

type Data = {
  onboardingDone: boolean;
  profile: Profile | null;
  saved: string[];
  bookings: Booking[];
  readIds: string[];
  localEvents: LocalEvent[];
};

const initial: Data = { onboardingDone: false, profile: null, saved: [], bookings: [], readIds: [], localEvents: [] };
const storageKey = 'eventhub.demo.v1';
const notificationIds = ['welcome', 'weekend'];

type Store = Data & {
  ready: boolean;
  catalog: Event[];
  createEvent: (event: Omit<LocalEvent, 'id' | 'going'>) => string;
  continueAs: (profile: Profile | null) => void;
  signOut: () => void;
  toggleSaved: (id: string) => void;
  book: (eventId: string, count: number) => string;
  read: (id: string) => void;
  markAll: () => void;
  unread: number;
};

const Context = createContext<Store | null>(null);

export function EventHubProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(initial);
  const [ready, setReady] = useState(false);
  const writes = useRef(Promise.resolve());
  const catalog = useMemo(() => [...data.localEvents.map(withEventCover), ...events], [data.localEvents]);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then((stored) => {
        if (active && stored) setData({ ...initial, ...JSON.parse(stored) });
      })
      .catch(() => {})
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    writes.current = writes.current
      .then(() => AsyncStorage.setItem(storageKey, JSON.stringify(data)))
      .catch((error: unknown) => console.warn('EventHub could not save demo data.', error));
  }, [data, ready]);

  const book = (eventId: string, count: number) => {
    const id = 'EH-' + Math.random().toString(36).slice(2, 10).toUpperCase();
    const booking = { id, eventId, count, created: Date.now() };
    setData((prev) => ({ ...prev, bookings: [booking, ...prev.bookings] }));
    return id;
  };

  return (
    <Context.Provider value={{
      ...data, ready, book, catalog,
      createEvent: (event) => {
        const id = 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
        setData((prev) => ({ ...prev, localEvents: [{ ...event, id, going: 0 }, ...prev.localEvents] }));
        return id;
      },
      continueAs: (profile) => setData((prev) => ({ ...prev, profile, onboardingDone: true })),
      signOut: () => setData((prev) => ({ ...prev, profile: null, onboardingDone: false })),
      toggleSaved: (id) => setData((prev) => ({
        ...prev,
        saved: prev.saved.includes(id) ? prev.saved.filter((item) => item !== id) : [...prev.saved, id],
      })),
      read: (id) => setData((prev) => prev.readIds.includes(id)
        ? prev : { ...prev, readIds: [...prev.readIds, id] }),
      markAll: () => setData((prev) => ({
        ...prev,
        readIds: [...notificationIds, ...prev.bookings.map((booking) => booking.id)],
      })),
      unread: [...notificationIds, ...data.bookings.map((booking) => booking.id)]
        .filter((id) => !data.readIds.includes(id)).length,
    }}>
      {children}
    </Context.Provider>
  );
}

export function useEventHub() {
  const store = useContext(Context);
  if (!store) throw new Error('EventHubProvider is missing.');
  return store;
}
