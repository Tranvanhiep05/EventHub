import { Linking } from 'react-native';

import type { Event } from './events';

const coordinates = {
  'saigon-live': { latitude: 10.77668, longitude: 106.71287 },
  'jazz-night': { latitude: 10.7788, longitude: 106.7007 },
  'ceramics': { latitude: 10.7863, longitude: 106.6907 },
  'food-market': { latitude: 10.7548, longitude: 106.6701 },
  'river-run': { latitude: 10.77514, longitude: 106.7066 },
  'light-art': { latitude: 10.7646, longitude: 106.7062 },
} as Record<string, { latitude: number; longitude: number }>;

export function eventCoordinates(event: Event) {
  return coordinates[event.locationId ?? event.id];
}

export function directions(event: Event) {
  const pin = eventCoordinates(event);
  return Linking.openURL('https://www.google.com/maps/dir/?api=1&destination=' + pin.latitude + '%2C' + pin.longitude);
}
