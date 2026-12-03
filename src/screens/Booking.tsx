import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { eventDate, formatPrice } from '../events';
import type { Root, Tabs } from '../navigation';
import { useEventHub } from '../store';
import { color, shadow } from '../theme';
import { Button, Content, DetailLine, Empty, Glyph, Header, IconButton, Screen, ui } from '../ui';

export function Checkout({ navigation, route }: NativeStackScreenProps<Root, 'Checkout'>) {
  const { book, catalog } = useEventHub();
  const [count, setCount] = useState(1);
  const committed = useRef(false);
  const event = catalog.find((item) => item.id === route.params.id);
  if (!event) return <MissingTicket back={navigation.goBack} />;
  const confirm = () => {
    if (committed.current) return;
    committed.current = true;
    const id = book(event.id, count);
    navigation.replace('Ticket', { id, fresh: true });
  };
  return (
    <Screen>
      <Header title="Đặt vé" back={navigation.goBack} />
      <Content>
        <View style={ui.card}>
          <Image source={event.image} style={s.cover} />
          <Text accessibilityRole="header" style={ui.heading}>{event.name}</Text>
          <DetailLine icon="calendar" title={eventDate(event)} detail={event.time} />
        </View>
        <Text accessibilityRole="header" style={ui.heading}>Chọn số lượng</Text>
        <View style={[ui.card, ui.between]}>
          <View style={{ flex: 1, gap: 5 }}>
            <Text style={s.strong}>Vé tiêu chuẩn</Text>
            <Text style={ui.body}>{formatPrice(event.price)}{event.price > 0 ? ' / vé' : ''}</Text>
          </View>
          <View style={ui.row}>
            <Counter symbol="minus" label="Giảm số lượng" disabled={count <= 1} onPress={() => setCount(count - 1)} />
            <Text accessibilityLabel={count + ' vé'} style={s.count}>{count}</Text>
            <Counter symbol="plus" label="Tăng số lượng" disabled={count >= 6} onPress={() => setCount(count + 1)} />
          </View>
        </View>
        <View style={s.info}><Glyph name="info" size={18} ink={color.primary} /><Text style={[ui.body, { flex: 1 }]}>Đặt vé mô phỏng. Bạn sẽ không bị tính phí.</Text></View>
      </Content>
      <View style={ui.footer}>
        <View style={ui.between}><Text style={ui.body}>Tổng cộng</Text><Text style={ui.heading}>{formatPrice(event.price * count)}</Text></View>
        <Button title="Xác nhận đặt vé" icon="check" onPress={confirm} />
      </View>
    </Screen>
  );
}

function Counter({ symbol, label, onPress, disabled }: { symbol: 'minus' | 'plus'; label: string; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.counter, (disabled || pressed) && { opacity: 0.4 }]}>
      <Glyph name={symbol} size={18} ink={color.purple} />
    </Pressable>
  );
}

export function Tickets({ navigation }: BottomTabScreenProps<Tabs, 'Tickets'>) {
  const { bookings, catalog } = useEventHub();
  return (
    <Screen tab>
      <Header title="Vé của tôi" />
      <Content>
        {bookings.length === 0 ? (
          <Empty icon="calendar" title="Bạn chưa có vé" message="Vé xuất hiện ở đây sau khi bạn đặt một sự kiện."
            action="Khám phá sự kiện" onPress={() => navigation.navigate('Explore')} />
        ) : bookings.map((booking) => {
          const event = catalog.find((item) => item.id === booking.eventId);
          if (!event) return null;
          return (
            <Pressable accessibilityRole="button" accessibilityLabel={'Xem vé ' + event.name} key={booking.id}
              onPress={() => navigation.getParent()?.navigate('Ticket', { id: booking.id })}
              style={({ pressed }) => [s.booking, pressed && { opacity: 0.7 }]}>
              <Image source={event.image} style={s.ticketThumb} />
              <View style={s.bookingText}>
                <Text style={ui.label}>{event.day}/{event.month} · {booking.count} vé</Text>
                <Text numberOfLines={2} style={s.strong}>{event.name}</Text>
                <Text style={s.code}>{booking.id}</Text>
              </View>
              <Glyph name="chevron-right" size={18} ink={color.primary} />
            </Pressable>
          );
        })}
      </Content>
    </Screen>
  );
}

export function Ticket({ navigation, route }: NativeStackScreenProps<Root, 'Ticket'>) {
  const { bookings, catalog } = useEventHub();
  const booking = bookings.find((item) => item.id === route.params.id);
  const event = catalog.find((item) => item.id === booking?.eventId);

  if (!booking || !event) return <MissingTicket back={navigation.goBack} />;

  return (
    <Screen style={s.ticketScreen}>
      <Header title="Chi tiết vé" back={navigation.goBack} />
      <Content style={s.ticketContent}>
        {route.params.fresh && <View style={s.success}><Glyph name="check-circle" size={20} ink={color.green} /><Text style={s.successText}>Đặt vé thành công</Text></View>}
        <View style={s.ticketCard}>
          <LinearGradient colors={[color.purple, color.primary]} style={s.ticketTop}>
            <Text style={s.ticketStatus}>{booking.count} vé tiêu chuẩn</Text>
            <Text accessibilityRole="header" style={s.ticketName}>{event.name}</Text>
            <Text style={s.ticketStatus}>{eventDate(event)} · {event.time}</Text>
          </LinearGradient>
          <View style={s.ticketDetails}>
            <DetailLine icon="map-pin" title={event.venue} detail={event.area + ' · TP. Hồ Chí Minh'} />
          </View>
          <View style={s.perforation}><View style={s.notchLeft} /><View style={s.dash} /><View style={s.notchRight} /></View>
          <View style={s.qr}>
            <View accessible accessibilityLabel={'Mã QR của vé ' + booking.id}>
              <QRCode value={'eventhub-demo:' + booking.id} size={148} quietZone={8} color={color.ink} />
            </View>
            <Text selectable style={s.ticketId}>{booking.id}</Text>
            <Text style={ui.label}>Mã vé demo</Text>
          </View>
        </View>
      </Content>
      {route.params.fresh && <View style={ui.footer}><Button title="Đến Vé của tôi" onPress={() => navigation.popTo('Main', { screen: 'Tickets' })} /></View>}
    </Screen>
  );
}

function MissingTicket({ back }: { back: () => void }) {
  return <Screen><Header title="Vé" back={back} /><Content><Empty icon="calendar" title="Không tìm thấy vé" message="Vé có thể chưa được lưu trên thiết bị này." action="Quay lại" onPress={back} /></Content></Screen>;
}

const s = StyleSheet.create({
  cover: { height: 126, width: '100%', borderRadius: 11 },
  strong: { color: color.ink, fontWeight: '800', fontSize: 16 },
  count: { minWidth: 21, color: color.ink, fontWeight: '800', fontSize: 16, textAlign: 'center' },
  counter: { width: 40, height: 40, borderRadius: 12, backgroundColor: color.tint, justifyContent: 'center', alignItems: 'center' },
  info: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 13, padding: 12, backgroundColor: color.canvas },
  booking: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 17, borderWidth: 1, borderColor: color.line, padding: 9 },
  ticketThumb: { width: 75, height: 72, borderRadius: 10 },
  bookingText: { flex: 1, gap: 3 },
  code: { color: color.purple, fontSize: 11, fontWeight: '800' },
  ticketScreen: { backgroundColor: color.canvas },
  ticketContent: { paddingVertical: 19 },
  success: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, gap: 7, backgroundColor: color.mint, borderRadius: 12 },
  successText: { color: color.green, fontWeight: '800' },
  ticketCard: { borderRadius: 21, backgroundColor: color.paper, ...shadow },
  ticketTop: { borderTopLeftRadius: 21, borderTopRightRadius: 21, padding: 19, gap: 8 },
  ticketName: { color: color.paper, fontWeight: '800', fontSize: 26, lineHeight: 33 },
  ticketStatus: { color: '#F3F2FF', fontSize: 13, fontWeight: '700' },
  ticketDetails: { padding: 17 },
  perforation: { flexDirection: 'row', alignItems: 'center', height: 19 },
  dash: { flex: 1, borderTopWidth: 1, borderColor: '#DAD7E9', borderStyle: 'dashed' },
  notchLeft: { width: 10, height: 19, borderTopRightRadius: 11, borderBottomRightRadius: 11, backgroundColor: color.canvas },
  notchRight: { width: 10, height: 19, borderTopLeftRadius: 11, borderBottomLeftRadius: 11, backgroundColor: color.canvas },
  qr: { alignItems: 'center', padding: 20, gap: 6 },
  ticketId: { color: color.ink, fontSize: 16, fontWeight: '800', letterSpacing: 1.25 },
});
