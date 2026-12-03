import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { type Category, events } from '../events';
import type { Root } from '../navigation';
import { useEventHub } from '../store';
import { color } from '../theme';
import { Button, CategoryPills, Content, Field, Glyph, Header, Screen, ui } from '../ui';

export function CreateEvent({ navigation }: NativeStackScreenProps<Root, 'CreateEvent'>) {
  const { createEvent, profile } = useEventHub();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Âm nhạc');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState(events[0]);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const submitted = useRef(false);

  const submit = () => {
    if (submitted.current) return;
    if (name.trim().length < 2) return setError('Nhập tên sự kiện.');
    const parts = date.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!parts) return setError('Nhập ngày theo định dạng DD/MM/YYYY.');
    const [, dayText, monthText, yearText] = parts;
    const day = Number(dayText);
    const month = Number(monthText);
    const year = Number(yearText);
    const start = new Date(Date.UTC(year, month - 1, day));
    if (start.getUTCFullYear() !== year || start.getUTCMonth() !== month - 1 || start.getUTCDate() !== day) {
      return setError('Ngày tổ chức không hợp lệ.');
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time.trim())) return setError('Nhập giờ theo định dạng HH:MM.');
    const fee = Number(price.trim());
    if (!/^\d*$/.test(price.trim()) || !Number.isSafeInteger(fee)) return setError('Nhập giá vé bằng số nguyên, đơn vị đồng.');
    const weekday = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: 'UTC' }).format(start);
    submitted.current = true;
    const id = createEvent({
      name: name.trim(), category, day, month, year, weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
      time: time.trim(), venue: venue.venue, area: venue.area, locationId: venue.id,
      host: profile?.name ?? 'Nhà tổ chức EventHub', price: fee, about: description.trim(),
    });
    navigation.replace('Event', { id });
  };

  return (
    <Screen>
      <Header title="Tạo sự kiện" back={navigation.goBack} />
      <KeyboardAvoidingView style={s.layout} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Content style={s.form}>
          <Field icon="edit-3" accessibilityLabel="Tên sự kiện" placeholder="Tên sự kiện" value={name} onChangeText={setName} maxLength={80} />
          <View style={s.group}>
            <Text style={ui.heading}>Thể loại</Text>
            <View style={s.pills}><CategoryPills value={category} showAll={false} onChange={(next) => { if (next) setCategory(next); }} /></View>
          </View>
          <View style={s.group}>
            <Text style={ui.heading}>Ngày và giờ</Text>
            <Field icon="calendar" accessibilityLabel="Ngày tổ chức" placeholder="DD/MM/YYYY" value={date} onChangeText={setDate} maxLength={10} />
            <Field icon="clock" accessibilityLabel="Giờ bắt đầu" placeholder="HH:MM" value={time} onChangeText={setTime} maxLength={5} />
          </View>
          <View style={s.group}>
            <Text style={ui.heading}>Địa điểm demo</Text>
            {events.map((item) => {
              const chosen = venue.id === item.id;
              return (
                <Pressable key={item.id} accessibilityRole="radio" aria-checked={chosen} accessibilityLabel={item.venue}
                  onPress={() => setVenue(item)} style={[s.venue, chosen && s.venueActive]}>
                  <Glyph name={chosen ? 'check-circle' : 'map-pin'} size={17} ink={chosen ? color.purple : color.faint} />
                  <Text style={[s.venueText, chosen && s.venueTextActive]}>{item.venue}</Text>
                </Pressable>
              );
            })}
          </View>
          <Field icon="credit-card" accessibilityLabel="Giá vé" placeholder="Giá vé (đ), bỏ trống nếu miễn phí" value={price} keyboardType="number-pad" onChangeText={setPrice} maxLength={9} />
          <Field icon="align-left" accessibilityLabel="Mô tả sự kiện" placeholder="Mô tả sự kiện" value={description} onChangeText={setDescription} multiline maxLength={400} style={s.description} />
          {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          <Button title="Lưu sự kiện" icon="check" onPress={submit} />
        </Content>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  layout: { flex: 1 },
  form: { gap: 17 },
  group: { gap: 9 },
  pills: { marginHorizontal: -22 },
  venue: { flexDirection: 'row', gap: 9, alignItems: 'center', minHeight: 42, paddingHorizontal: 11, borderRadius: 11, backgroundColor: color.canvas },
  venueActive: { backgroundColor: color.tint },
  venueText: { flex: 1, color: color.ink, fontSize: 14 },
  venueTextActive: { fontWeight: '800', color: color.purple },
  description: { minHeight: 84, textAlignVertical: 'top' },
  error: { color: color.red, fontSize: 13, fontWeight: '600' },
});
