import type { EventMapProps } from './EventMap';
import { coordinates } from './locations';

export function EventMap({ selected }: EventMapProps) {
  const { latitude, longitude } = coordinates[selected.id];
  const point = encodeURIComponent(latitude + ',' + longitude);
  const url = 'https://maps.google.com/maps?q=' + point + '&z=14&output=embed';

  return (
    <iframe title={'Bản đồ · ' + selected.name} src={url}
      style={{ border: 0, position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
  );
}
