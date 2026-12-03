import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventMap } from '../EventMap';
import { type Category } from '../events';
import { useEventHub } from '../store';
import { directions } from '../locations';
import type { Tabs } from '../navigation';
import { color, shadow } from '../theme';
import { CategoryPills, EventRow, Header, IconButton, LinkButton, Screen, ui } from '../ui';

export function MapScreen({ navigation }: BottomTabScreenProps<Tabs, 'Map'>) {
  const { catalog } = useEventHub();
  const [category, setCategory] = useState<Category>();
  const [selected, setSelected] = useState(catalog[0]);
  const [error, setError] = useState('');
  const items = category ? catalog.filter((event) => event.category === category) : catalog;
  const index = items.findIndex((event) => event.id === selected.id);
  const current = index < 0 ? 0 : index;
  const event = items[current];

  return (
    <Screen tab>
      <Header title="Bản đồ sự kiện" action={<IconButton name="search" label="Tìm sự kiện" onPress={() => navigation.getParent()?.navigate('Search')} />} />
      <View style={s.map}>
        <EventMap items={items} selected={event} onSelect={setSelected} />
        <View style={s.filters} pointerEvents="box-none">
          <CategoryPills value={category} onChange={(next) => { setCategory(next); setError(''); }} />
        </View>
      </View>
      <View style={s.card}>
        <View style={ui.between}>
          <Text style={ui.label}>TP. Hồ Chí Minh · {current + 1}/{items.length}</Text>
          <View style={ui.row}>
            <IconButton name="chevron-left" label="Ghim trước" onPress={() => setSelected(items[(current + items.length - 1) % items.length])} style={s.arrow} />
            <IconButton name="chevron-right" label="Ghim tiếp" onPress={() => setSelected(items[(current + 1) % items.length])} style={s.arrow} />
          </View>
        </View>
        <EventRow event={event} onPress={() => navigation.getParent()?.navigate('Event', { id: event.id })} />
        <LinkButton title="Mở chỉ đường Google Maps" onPress={() => { void directions(event).catch(() => setError('Không mở được Google Maps.')); }} />
        {!!error && <Text style={ui.body}>{error}</Text>}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  map: { flex: 1, position: 'relative', backgroundColor: '#E9EBEF' },
  filters: { position: 'absolute', top: 10, left: 0, right: 0 },
  card: { backgroundColor: color.paper, gap: 7, paddingHorizontal: 21, paddingTop: 8, paddingBottom: 3, ...shadow },
  arrow: { width: 36, height: 36, borderRadius: 11 },
});
