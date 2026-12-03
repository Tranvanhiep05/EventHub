import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Root, Tabs } from '../navigation';
import { useEventHub } from '../store';
import { color } from '../theme';
import { Button, Content, Empty, EventRow, Glyph, Header, type Icon, LinkButton, Screen, ui } from '../ui';

export function Saved({ navigation }: NativeStackScreenProps<Root, 'Saved'>) {
  const { catalog, saved } = useEventHub();
  const items = catalog.filter((event) => saved.includes(event.id));
  return (
    <Screen>
      <Header title="Đã lưu" back={navigation.goBack} />
      <Content style={{ gap: 10 }}>
        {items.length === 0 ? (
          <Empty icon="bookmark" title="Chưa lưu sự kiện" message="Chạm biểu tượng đánh dấu trên sự kiện để lưu lại."
            action="Khám phá sự kiện" onPress={() => navigation.popTo('Main', { screen: 'Explore' })} />
        ) : items.map((event) => <EventRow key={event.id} event={event} onPress={() => navigation.navigate('Event', { id: event.id })} />)}
      </Content>
    </Screen>
  );
}

export function Profile({ navigation }: BottomTabScreenProps<Tabs, 'Profile'>) {
  const { profile, bookings, saved, unread, signOut } = useEventHub();
  const root = navigation.getParent();
  return (
    <Screen tab>
      <Header title="Hồ sơ" />
      <Content>
        <View style={s.profile}>
          <LinearGradient colors={['#E7DFFF', '#E5EDFF']} style={s.avatar}>
            {profile ? <Text style={s.initials}>{profile.name.slice(0, 2).toUpperCase()}</Text> : <Glyph name="user" size={38} ink={color.primary} />}
          </LinearGradient>
          <Text accessibilityRole="header" style={ui.heading}>{profile?.name ?? 'Khách khám phá'}</Text>
          <Text style={ui.body}>{profile?.email ?? 'Tài khoản khách EventHub'}</Text>
          <View style={s.stats}>
            <View style={s.stat}><Text style={ui.heading}>{bookings.reduce((sum, item) => sum + item.count, 0)}</Text><Text style={ui.label}>Vé đã đặt</Text></View>
            <View style={s.separator} />
            <View style={s.stat}><Text style={ui.heading}>{saved.length}</Text><Text style={ui.label}>Sự kiện đã lưu</Text></View>
          </View>
        </View>
        <View style={s.menu}>
          <MenuItem icon="calendar" title="Vé của tôi" onPress={() => navigation.navigate('Tickets')} />
          <MenuItem icon="bookmark" title="Sự kiện đã lưu" onPress={() => root?.navigate('Saved')} />
          <MenuItem icon="bell" title="Thông báo" count={unread} onPress={() => root?.navigate('Notifications')} />
        </View>
        {profile
          ? <Button title="Đăng xuất" kind="outline" icon="log-out" onPress={() => { signOut(); root?.reset({ index: 0, routes: [{ name: 'Welcome' }] }); }} />
          : <Button title="Đăng nhập demo" kind="outline" icon="log-in" onPress={() => root?.navigate('SignIn')} />}
      </Content>
    </Screen>
  );
}

function MenuItem({ icon, title, count, onPress }: { icon: Icon; title: string; count?: number; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.menuItem, pressed && { opacity: 0.6 }]}>
      <View style={s.menuGlyph}><Glyph name={icon} size={18} ink={color.primary} /></View>
      <Text style={s.menuTitle}>{title}</Text>
      {!!count && <Text style={s.pill}>{count}</Text>}
      <Glyph name="chevron-right" size={16} ink={color.faint} />
    </Pressable>
  );
}

export function Notifications({ navigation }: NativeStackScreenProps<Root, 'Notifications'>) {
  const { bookings, catalog, readIds, read, markAll, unread } = useEventHub();
  const notices = [
    ...bookings.map((booking) => ({
      id: booking.id, heading: 'Đã xác nhận đặt vé',
      text: catalog.find((event) => event.id === booking.eventId)?.name ?? 'Mở vé để xem chi tiết.',
      icon: 'check-circle' as const, when: new Date(booking.created).toLocaleDateString('vi-VN'),
      open: () => navigation.navigate('Ticket', { id: booking.id }),
    })),
    {
      id: 'weekend', heading: 'Sự kiện gần bạn', text: 'Khám phá các điểm hẹn cuối tuần ở Sài Gòn.', icon: 'map-pin' as const,
      when: 'EventHub', open: () => navigation.popTo('Main', { screen: 'Map' }),
    },
    {
      id: 'welcome', heading: 'Chào mừng đến EventHub', text: 'Xem các sự kiện sắp tới và lưu những sự kiện bạn thích.', icon: 'bell' as const,
      when: 'EventHub', open: () => navigation.navigate('Search'),
    },
  ];

  return (
    <Screen>
      <Header title="Thông báo" back={navigation.goBack}
        action={unread > 0 ? <LinkButton title="Đọc tất cả" onPress={markAll} /> : undefined} />
      <Content style={{ gap: 9 }}>
        {notices.map((notice) => {
          const seen = readIds.includes(notice.id);
          return (
            <Pressable key={notice.id} accessibilityRole="button" accessibilityLabel={notice.heading + (seen ? '' : ', chưa đọc')}
              onPress={() => { read(notice.id); notice.open(); }} style={[s.notice, !seen && s.noticeUnread]}>
              <View style={s.menuGlyph}><Glyph name={notice.icon} size={18} ink={color.primary} /></View>
              <View style={s.noticeBody}>
                <Text style={s.noticeTitle}>{notice.heading}</Text>
                <Text style={ui.body}>{notice.text}</Text>
                <Text style={ui.label}>{notice.when}</Text>
              </View>
              {!seen && <View style={s.unreadDot} />}
            </Pressable>
          );
        })}
      </Content>
    </Screen>
  );
}

const s = StyleSheet.create({
  profile: { alignItems: 'center', gap: 7, paddingTop: 4, paddingBottom: 14 },
  avatar: { width: 93, height: 93, borderRadius: 47, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  initials: { color: color.purple, fontWeight: '800', fontSize: 28 },
  stats: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  stat: { minWidth: 112, alignItems: 'center', gap: 3 },
  separator: { height: 29, width: 1, backgroundColor: color.line },
  menu: { borderWidth: 1, borderColor: color.line, borderRadius: 17, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 11, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: color.line, padding: 11 },
  menuGlyph: { width: 38, height: 38, borderRadius: 11, justifyContent: 'center', alignItems: 'center', backgroundColor: color.tint },
  menuTitle: { flex: 1, color: color.ink, fontWeight: '700', fontSize: 15 },
  pill: { color: color.purple, fontWeight: '800', fontSize: 12 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: 14, padding: 11, borderWidth: 1, borderColor: color.line, gap: 10 },
  noticeUnread: { backgroundColor: color.canvas },
  noticeBody: { flex: 1, gap: 2 },
  noticeTitle: { color: color.ink, fontSize: 15, fontWeight: '800' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.primary, marginTop: 7 },
});
