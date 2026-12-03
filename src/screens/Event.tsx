import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Platform, Share, StyleSheet, Text, View } from 'react-native';
import { eventDate, formatPrice } from '../events';
import { directions } from '../locations';
import type { Root } from '../navigation';
import { useEventHub } from '../store';
import { color, shadow } from '../theme';
import { Button, Content, DetailLine, Empty, Glyph, IconButton, LinkButton, Screen, ui } from '../ui';

export function EventScreen({ navigation, route }: NativeStackScreenProps<Root, 'Event'>) {
  const { catalog, saved, toggleSaved } = useEventHub();
  const [message, setMessage] = useState('');
  const event = catalog.find((item) => item.id === route.params.id);
  if (!event) return <Screen><Content><Empty icon="calendar" title="Sự kiện không có sẵn" message="Bạn có thể tìm các sự kiện khác." action="Quay lại" onPress={navigation.goBack} /></Content></Screen>;

  const isSaved = saved.includes(event.id);
  const share = async () => {
    const text = [event.name, eventDate(event) + ' · ' + event.time, event.venue].join('\n');
    try {
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(text);
        setMessage('Đã sao chép thông tin sự kiện.');
      } else {
        await Share.share({ message: text });
      }
    } catch {
      setMessage('Chưa chia sẻ được sự kiện.');
    }
  };

  return (
    <Screen>
      <Content style={s.scroll}>
        <View style={s.cover}>
          <Image source={event.image} style={s.coverImage} />
          <LinearGradient colors={['rgba(12,10,26,0.75)', 'transparent']} style={s.gradient} />
          <View style={s.coverTools}>
            <IconButton name="arrow-left" label="Quay lại" light onPress={navigation.goBack} />
            <Text style={s.coverLabel}>Chi tiết sự kiện</Text>
            <IconButton name="bookmark" label={isSaved ? 'Bỏ lưu sự kiện' : 'Lưu sự kiện'} light active={isSaved}
              style={isSaved && { backgroundColor: color.primary }} onPress={() => toggleSaved(event.id)} />
          </View>
        </View>
        <View style={s.attendees}>
          <View style={s.people}>
            <View style={[s.bubble, { backgroundColor: '#FFDBD0' }]}><Glyph name="user" size={14} ink="#A24B3F" /></View>
            <View style={[s.bubble, s.overlap, { backgroundColor: '#DBD7FF' }]}><Glyph name="user" size={14} ink="#5743BD" /></View>
            <View style={[s.bubble, s.overlap, { backgroundColor: '#C8F4EC' }]}><Glyph name="user" size={14} ink="#0B7465" /></View>
          </View>
          <Text style={s.going}>+{event.going} tham gia</Text>
          <IconButton name="share-2" label="Chia sẻ sự kiện" onPress={() => { void share(); }} style={s.share} />
        </View>
        <View style={s.body}>
          <Text style={s.category}>{event.category}</Text>
          <Text accessibilityRole="header" style={ui.title}>{event.name}</Text>
          <DetailLine icon="calendar" title={eventDate(event)} detail={event.weekday + ' · ' + event.time} />
          <View style={ui.between}>
            <View style={{ flex: 1 }}><DetailLine icon="map-pin" title={event.venue} detail={event.area + ' · TP. Hồ Chí Minh'} /></View>
            <IconButton name="navigation" label="Chỉ đường tới sự kiện" onPress={() => { void directions(event).catch(() => setMessage('Không mở được Google Maps.')); }} />
          </View>
          <DetailLine icon="users" title={event.host} detail="Đơn vị tổ chức" />
          {!!event.about && <>
            <Text accessibilityRole="header" style={ui.heading}>Giới thiệu sự kiện</Text>
            <Text style={ui.body}>{event.about}</Text>
          </>}
          <LinkButton title="Xem các ghim trên bản đồ" onPress={() => navigation.popTo('Main', { screen: 'Map' })} />
          {!!message && <Text accessibilityLiveRegion="polite" style={ui.body}>{message}</Text>}
        </View>
      </Content>
      <View style={ui.footer}>
        <Button title={'Đặt vé · ' + formatPrice(event.price)} onPress={() => navigation.navigate('Checkout', { id: event.id })} />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: 0, paddingVertical: 0, gap: 0 },
  cover: { minHeight: 217 },
  coverImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  gradient: { ...StyleSheet.absoluteFill },
  coverTools: { flexDirection: 'row', alignItems: 'center', padding: 17, gap: 11 },
  coverLabel: { flex: 1, color: color.paper, fontSize: 17, fontWeight: '800' },
  attendees: { marginTop: -25, marginHorizontal: 23, borderRadius: 15, minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, backgroundColor: color.paper, ...shadow },
  people: { flexDirection: 'row' },
  bubble: { width: 29, height: 29, borderRadius: 15, borderWidth: 2, borderColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  overlap: { marginLeft: -7 },
  going: { flex: 1, color: color.purple, fontWeight: '800', fontSize: 12 },
  share: { width: 37, height: 37, borderRadius: 11 },
  body: { paddingHorizontal: 23, paddingVertical: 20, gap: 13 },
  category: { color: color.purple, fontSize: 12, fontWeight: '800' },
});
