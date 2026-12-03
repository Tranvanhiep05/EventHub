import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { categories, type Event } from './events';
import { eventCoordinates } from './locations';
import { color } from './theme';

export type EventMapProps = { items: Event[]; selected: Event; onSelect: (event: Event) => void };

export function EventMap({ items, selected, onSelect }: EventMapProps) {
  const map = useRef<MapView>(null);
  const ready = useRef(false);
  const location = eventCoordinates(selected);

  useEffect(() => {
    if (ready.current) map.current?.animateCamera({ center: location }, { duration: 350 });
  }, [location]);

  return (
    <MapView
      ref={map}
      accessibilityLabel="Bản đồ sự kiện"
      style={StyleSheet.absoluteFill}
      onMapReady={() => { ready.current = true; }}
      initialRegion={{ latitude: 10.7735, longitude: 106.694, latitudeDelta: 0.046, longitudeDelta: 0.050 }}
    >
      {items.map((event) => (
        <Marker key={event.id} title={event.name} description={event.area} coordinate={eventCoordinates(event)}
          pinColor={event.id === selected.id ? color.primary : categories.find((category) => category.name === event.category)?.color}
          onPress={() => onSelect(event)} />
      ))}
    </MapView>
  );
}
