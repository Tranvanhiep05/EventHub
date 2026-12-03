import type { EventMapProps } from './EventMap';
import { coordinates } from './locations';

export function EventMap({ selected }: EventMapProps) {
  const { latitude, longitude } = coordinates[selected.id];
  const bbox = [longitude - 0.016, latitude - 0.012, longitude + 0.016, latitude + 0.012].join(',');
  const url = 'https://www.openstreetmap.org/export/embed.html?bbox=' + bbox
    + '&layer=mapnik&marker=' + latitude + ',' + longitude;

  return (
    <iframe title={'Bản đồ · ' + selected.name} src={url} style={{ border: 0, width: '100%', height: '100%' }} />
  );
}
