import { useIsFocused } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type Category, events, normalizeSearch } from '../events';
import type { Root, Tabs } from '../navigation';
import { useEventHub } from '../store';
import { color } from '../theme';
import { Button, CategoryPills, Content, Empty, EventRow, EventTile, Field, Glyph, Header, IconButton, LinkButton, Screen, ui } from '../ui';

export function Explore({ navigation }: BottomTabScreenProps<Tabs, 'Explore'>) {
  const { catalog, unread } = useEventHub();
  const focused = useIsFocused();
  const open = (id: string) => navigation.getParent()?.navigate('Event', { id });
  const search = (category?: Category, filter = false) => navigation.getParent()?.navigate('Search', { category, filter });

  return (
    <Screen tab style={s.exploreScreen}>
      {focused && <StatusBar style="light" />}
      <ScrollView style={s.feed} showsVerticalScrollIndicator={false} contentContainerStyle={s.exploreScroll}>
        <View>
          <LinearGradient colors={['#4840E6', '#5049F2']} style={s.hero}>
            <View style={ui.between}>
              <IconButton name="menu" label="Mở hồ sơ" onPress={() => navigation.navigate('Profile')} light />
              <View style={s.location}>
                <Text style={s.locationCaption}>Vị trí hiện tại</Text>
                <Text style={s.city}>TP. Hồ Chí Minh</Text>
              </View>
              <IconButton name="bell" label="Thông báo" dot={unread > 0} onPress={() => navigation.getParent()?.navigate('Notifications')} light />
            </View>
            <View style={ui.row}>
              <Pressable accessibilityRole="button" onPress={() => search()} style={s.heroSearch}>
                <Glyph name="search" ink={color.paper} />
                <Text style={s.searchText}>Tìm sự kiện...</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Tìm và lọc sự kiện" onPress={() => search(undefined, true)}
                style={({ pressed }) => [s.filterButton, pressed && { opacity: 0.73 }]}>
                <View style={s.filterGlyph}><Glyph name="sliders" size={13} ink={color.paper} /></View>
                <Text style={s.filterText}>Bộ lọc</Text>
              </Pressable>
            </View>
          </LinearGradient>
          <View style={s.heroPills}><CategoryPills vivid showAll={false} onChange={search} /></View>
        </View>

        <View style={s.section}>
          <View style={[ui.between, s.gutter]}>
            <Text accessibilityRole="header" style={ui.heading}>Sự kiện sắp tới</Text>
            <LinkButton title="Xem tất cả" onPress={() => search()} />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tiles}>
            {catalog.slice(0, 5).map((event) => <EventTile key={event.id} event={event} onPress={() => open(event.id)} />)}
          </ScrollView>
        </View>

        <View style={s.banner}>
          <View style={s.bannerCopy}>
            <Text style={s.bannerTitle}>Cuối tuần đi đâu?</Text>
            <Text style={ui.body}>Xem các điểm hẹn quanh thành phố.</Text>
            <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Map')} style={s.bannerButton}>
              <Text style={s.bannerLink}>Mở bản đồ</Text><Glyph name="arrow-up-right" size={15} ink={color.green} />
            </Pressable>
          </View>
          <View style={s.bannerIcon}><Glyph name="map" size={46} ink="#159F90" /></View>
        </View>

        <View style={[s.section, s.gutter]}>
          <View style={ui.between}>
            <Text accessibilityRole="header" style={ui.heading}>Gần bạn</Text>
            <LinkButton title="Xem tất cả" onPress={() => search()} />
          </View>
          {events.slice(3).map((event) => <EventRow key={event.id} event={event} onPress={() => open(event.id)} />)}
        </View>
      </ScrollView>
    </Screen>
  );
}

export function Search({ navigation, route }: NativeStackScreenProps<Root, 'Search'>) {
  const { catalog } = useEventHub();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(route.params?.category);
  const [free, setFree] = useState(false);
  const [filterOpen, setFilterOpen] = useState(route.params?.filter ?? false);
  const [draft, setDraft] = useState(false);
  const wanted = normalizeSearch(query.trim());
  const results = catalog.filter((event) =>
    (!category || event.category === category) &&
    (!free || event.price === 0) &&
    normalizeSearch([event.name, event.category, event.venue, event.area].join(' ')).includes(wanted),
  );

  return (
    <Screen>
      <Header title="Tìm kiếm" back={navigation.goBack} />
      <View style={[ui.row, s.searchTools]}>
        <View style={{ flex: 1 }}>
          <Field icon="search" placeholder="Tên sự kiện, địa điểm..." accessibilityLabel="Tìm sự kiện" value={query} onChangeText={setQuery}
            end={query ? <IconButton name="x" label="Xóa tìm kiếm" onPress={() => setQuery('')} style={s.clear} /> : undefined} />
        </View>
        <IconButton name="sliders" label="Bộ lọc" active={free} onPress={() => { setDraft(free); setFilterOpen(true); }} />
      </View>
      <CategoryPills value={category} onChange={setCategory} />
      <Content style={s.results}>
        {results.length === 0 ? (
          <Empty icon="search" title="Chưa tìm thấy sự kiện" message="Thử từ khóa khác hoặc bỏ bớt bộ lọc."
            action="Xóa bộ lọc" onPress={() => { setQuery(''); setCategory(undefined); setFree(false); }} />
        ) : (
          <>
            <Text style={ui.label}>{results.length} sự kiện{free ? ' · Miễn phí' : ''}</Text>
            {results.map((event) => <EventRow key={event.id} event={event} onPress={() => navigation.navigate('Event', { id: event.id })} />)}
          </>
        )}
      </Content>
      <Modal visible={filterOpen} transparent animationType="slide" onRequestClose={() => setFilterOpen(false)}>
        <View style={s.modal}>
          <Pressable accessibilityLabel="Đóng bộ lọc" onPress={() => setFilterOpen(false)} style={StyleSheet.absoluteFill} />
          <SafeAreaView edges={['bottom']} style={s.sheet}>
            <View style={s.handle} />
            <View style={ui.between}>
              <Text accessibilityRole="header" style={ui.heading}>Bộ lọc</Text>
              <IconButton name="x" label="Thoát bộ lọc" onPress={() => setFilterOpen(false)} />
            </View>
            <Text style={ui.label}>Giá vé</Text>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: draft }} onPress={() => setDraft(!draft)} style={s.option}>
              <Text style={ui.body}>Chỉ hiện sự kiện miễn phí</Text>
              <View style={[s.check, draft && { backgroundColor: color.primary, borderColor: color.primary }]}>
                {draft && <Glyph name="check" size={16} ink={color.paper} />}
              </View>
            </Pressable>
            <Button title="Áp dụng" onPress={() => { setFree(draft); setFilterOpen(false); }} />
            <LinkButton title="Đặt lại" onPress={() => setDraft(false)} />
          </SafeAreaView>
        </View>
      </Modal>
    </Screen>
  );
}

const s = StyleSheet.create({
  exploreScreen: { backgroundColor: '#4840E6' },
  feed: { backgroundColor: '#FBFBFF' },
  exploreScroll: { gap: 14, paddingBottom: 22 },
  hero: { borderBottomLeftRadius: 31, borderBottomRightRadius: 31, paddingHorizontal: 22, paddingTop: 17, paddingBottom: 34, gap: 15 },
  location: { alignItems: 'center', gap: 3 },
  locationCaption: { color: '#E3E0FF', fontSize: 12 },
  city: { color: color.paper, fontWeight: '800', fontSize: 17 },
  heroSearch: { flex: 1, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.17)' },
  searchText: { color: '#F7F5FF', fontSize: 15 },
  filterButton: { minHeight: 40, borderRadius: 19, paddingHorizontal: 10, gap: 6, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.17)' },
  filterGlyph: { height: 22, width: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)' },
  filterText: { color: color.paper, fontSize: 12, fontWeight: '700' },
  heroPills: { marginTop: -21 },
  section: { gap: 8 },
  gutter: { paddingHorizontal: 22 },
  tiles: { gap: 13, paddingVertical: 8, paddingHorizontal: 22 },
  banner: { backgroundColor: color.mint, borderRadius: 19, marginHorizontal: 22, flexDirection: 'row', alignItems: 'center', padding: 15, gap: 10 },
  bannerCopy: { flex: 1, gap: 3 },
  bannerTitle: { fontSize: 17, color: '#133D3A', fontWeight: '800' },
  bannerButton: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingVertical: 5 },
  bannerLink: { color: color.green, fontWeight: '800', fontSize: 13 },
  bannerIcon: { width: 75, height: 75, borderRadius: 22, backgroundColor: '#C1F3EA', justifyContent: 'center', alignItems: 'center', transform: [{ rotate: '9deg' }] },
  searchTools: { paddingHorizontal: 22, paddingVertical: 8 },
  clear: { width: 36, height: 36, backgroundColor: 'transparent' },
  results: { gap: 10 },
  modal: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(19,15,46,0.43)' },
  sheet: { width: '100%', maxWidth: 500, alignSelf: 'center', backgroundColor: color.paper, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 21, gap: 14 },
  handle: { width: 40, height: 4, backgroundColor: '#D8D5E4', borderRadius: 5, alignSelf: 'center' },
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 },
  check: { width: 25, height: 25, borderRadius: 7, borderWidth: 1, borderColor: '#CBC7DB', alignItems: 'center', justifyContent: 'center' },
});
