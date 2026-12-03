import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps, ReactNode } from 'react';
import {
  Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categories, type Category, type Event, formatPrice } from './events';
import { useEventHub } from './store';
import { color, shadow } from './theme';

export type Icon = ComponentProps<typeof Feather>['name'];

export function Glyph({ name, size = 20, ink = color.ink }: { name: Icon; size?: number; ink?: string }) {
  return <Feather name={name} size={size} color={ink} accessible={false} aria-hidden />;
}

export function Brand() {
  return (
    <View style={s.brand}>
      <Image source={require('../assets/eventhub-mark.png')} style={s.brandMark} accessible={false} />
      <Text style={s.brandText}>Event<Text style={s.brandAccent}>Hub</Text></Text>
    </View>
  );
}

export function IconButton({ name, label, onPress, light = false, active = false, style, dot }: {
  name: Icon; label: string; onPress: () => void; light?: boolean; active?: boolean;
  style?: StyleProp<ViewStyle>; dot?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [s.iconButton, light && s.iconLight, active && s.iconActive, style, pressed && s.pressed]}>
      <Glyph name={name} ink={light ? color.paper : active ? color.primary : color.ink} />
      {dot && <View style={s.dot} />}
    </Pressable>
  );
}

export function Button({ title, onPress, icon = 'arrow-right', kind = 'primary', disabled = false }: {
  title: string; onPress: () => void; icon?: Icon; kind?: 'primary' | 'outline' | 'white'; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [
        s.button, kind === 'outline' && s.buttonOutline, kind === 'white' && s.buttonWhite,
        disabled && { opacity: 0.45 }, pressed && s.pressed,
      ]}>
      <Text style={[s.buttonText, kind !== 'primary' && { color: color.purple }]}>{title}</Text>
      <View style={[s.buttonIcon, kind !== 'primary' && { backgroundColor: color.tint }]}>
        <Glyph name={icon} size={16} ink={kind === 'primary' ? color.paper : color.primary} />
      </View>
    </Pressable>
  );
}

export function LinkButton({ title, onPress, ink = color.purple }: { title: string; onPress: () => void; ink?: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6} style={({ pressed }) => [s.linkButton, pressed && s.pressed]}>
      <Text style={{ color: ink, fontSize: 14, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

export function Header({ title, back, action }: { title: string; back?: () => void; action?: ReactNode }) {
  return (
    <View style={s.header}>
      {back && <IconButton name="arrow-left" label="Quay lại" onPress={back} />}
      <Text accessibilityRole="header" numberOfLines={1} style={s.headerTitle}>{title}</Text>
      {action}
    </View>
  );
}

export function Screen({ children, tab = false, style }: { children: ReactNode; tab?: boolean; style?: StyleProp<ViewStyle> }) {
  return <SafeAreaView edges={tab ? ['top', 'left', 'right'] : ['top', 'bottom', 'left', 'right']} style={[s.screen, style]}>{children}</SafeAreaView>;
}

export function Content({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, style]} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export function Field({ icon, end, ...props }: TextInputProps & { icon: Icon; end?: ReactNode }) {
  return (
    <View style={s.field}>
      <Glyph name={icon} ink={color.faint} size={19} />
      <TextInput placeholderTextColor={color.faint} {...props} style={[s.fieldText, props.style]} />
      {end}
    </View>
  );
}

export function CategoryPills({ value, onChange, vivid = false, showAll = true }: {
  value?: Category; onChange: (category?: Category) => void; vivid?: boolean; showAll?: boolean;
}) {
  const items = vivid ? [categories[1], categories[0], ...categories.slice(2)] : categories;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
      style={s.pillScroll} contentContainerStyle={s.pills}>
      {showAll && <Pill label="Tất cả" icon="grid" selected={!value} fill={color.primary} tint={color.tint} ink={color.purple}
        onPress={() => onChange(undefined)} />}
      {items.map((item) => (
        <Pill key={item.name} label={item.name} icon={item.icon}
          selected={value === item.name} fill={item.color} tint={item.tint} ink={item.ink}
          vivid={vivid} onPress={() => onChange(item.name)} />
      ))}
    </ScrollView>
  );
}

function Pill({ label, icon, selected, fill, tint, ink, vivid, onPress }: {
  label: string; icon: Icon; selected: boolean; fill: string; tint: string; ink: string; vivid?: boolean; onPress: () => void;
}) {
  const filled = selected || vivid;
  const textColor = selected ? color.paper : filled ? '#171531' : ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress}
      style={({ pressed }) => [s.pill, vivid && s.pillVivid, { backgroundColor: selected ? color.purple : filled ? fill : tint }, pressed && s.pressed]}>
      <Glyph name={icon} size={14} ink={textColor} />
      <Text style={{ color: textColor, fontWeight: '700', fontSize: vivid ? 13 : 12 }}>{label}</Text>
    </Pressable>
  );
}

export function Empty({ icon, title, message, action, onPress }: {
  icon: Icon; title: string; message: string; action?: string; onPress?: () => void;
}) {
  return (
    <View style={s.empty}>
      <View style={s.emptyDisc}><Glyph name={icon} size={37} ink={color.primary} /></View>
      <Text accessibilityRole="header" style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptyMessage}>{message}</Text>
      {!!action && !!onPress && <Button title={action} onPress={onPress} />}
    </View>
  );
}

export function EventTile({ event, onPress }: { event: Event; onPress: () => void }) {
  const { saved, toggleSaved } = useEventHub();
  const isSaved = saved.includes(event.id);
  return (
    <View style={s.tile}>
      <Pressable accessibilityRole="button" accessibilityLabel={event.name} onPress={onPress}
        style={({ pressed }) => [s.tilePress, pressed && s.pressed]}>
        <View>
          <Image source={event.image} style={s.tileImage} />
          <View style={s.dateTag}>
            <Text style={s.dateDay}>{event.day}</Text>
            <Text style={s.dateMonth}>THG {event.month}</Text>
          </View>
        </View>
        <Text numberOfLines={1} style={s.tileName}>{event.name}</Text>
        <View style={s.attendance}>
          <View style={s.attendeeIcons} accessible={false}>
            <View style={[s.attendeeDot, s.attendeePeach]}><Glyph name="user" size={10} ink="#943B24" /></View>
            <View style={[s.attendeeDot, s.attendeeOverlap, s.attendeeLilac]}><Glyph name="user" size={10} ink={color.purple} /></View>
            <View style={[s.attendeeDot, s.attendeeOverlap, s.attendeeMint]}><Glyph name="user" size={10} ink={color.green} /></View>
          </View>
          <Text style={s.going}>{event.going > 0 ? '+' + event.going + ' người tham gia' : 'Mới tạo'}</Text>
        </View>
        <View style={s.metaRow}><Glyph name="map-pin" size={13} ink={color.faint} /><Text numberOfLines={1} style={[s.meta, { flex: 1 }]}>{event.venue}</Text></View>
      </Pressable>
      <IconButton name="bookmark" label={isSaved ? 'Bỏ lưu ' + event.name : 'Lưu ' + event.name} onPress={() => toggleSaved(event.id)}
        active={isSaved} style={s.tileSave} />
    </View>
  );
}

export function EventRow({ event, onPress, showSaved = true }: { event: Event; onPress: () => void; showSaved?: boolean }) {
  const { saved, toggleSaved } = useEventHub();
  const isSaved = saved.includes(event.id);
  return (
    <View style={s.listRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={event.name} onPress={onPress} style={({ pressed }) => [s.listPress, pressed && s.pressed]}>
        <Image source={event.image} style={s.listImage} />
        <View style={s.listBody}>
          <Text style={s.listDate}>{event.weekday} · {event.day}/{event.month} · {event.time.split(' – ')[0]}</Text>
          <Text numberOfLines={2} style={s.listName}>{event.name}</Text>
          <Text numberOfLines={1} style={s.meta}>{event.area} · {formatPrice(event.price)}</Text>
        </View>
      </Pressable>
      {showSaved && <IconButton name="bookmark" label={isSaved ? 'Bỏ lưu ' + event.name : 'Lưu ' + event.name}
        active={isSaved} onPress={() => toggleSaved(event.id)} style={s.rowSave} />}
    </View>
  );
}

export function DetailLine({ icon, title, detail }: { icon: Icon; title: string; detail: string }) {
  return (
    <View style={s.detailLine}>
      <View style={s.detailIcon}><Glyph name={icon} ink={color.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.listName}>{title}</Text>
        <Text style={s.meta}>{detail}</Text>
      </View>
    </View>
  );
}

export const ui = StyleSheet.create({
  title: { color: color.ink, fontSize: 30, lineHeight: 38, fontWeight: '800', letterSpacing: -0.9 },
  heading: { color: color.ink, fontSize: 19, fontWeight: '800' },
  body: { color: color.muted, fontSize: 14, lineHeight: 22 },
  label: { color: color.faint, fontSize: 12, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  footer: { borderTopWidth: 1, borderColor: color.line, paddingHorizontal: 21, paddingTop: 13, paddingBottom: 12, gap: 12, backgroundColor: color.paper },
  card: { borderRadius: 17, padding: 15, borderWidth: 1, borderColor: color.line, backgroundColor: color.paper, gap: 14 },
});

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.paper },
  content: { flexGrow: 1, gap: 16, paddingHorizontal: 22, paddingVertical: 17 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { width: 39, height: 39 },
  brandText: { color: color.ink, fontWeight: '800', fontSize: 27, letterSpacing: -1 },
  brandAccent: { color: '#4650E6' },
  iconButton: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: color.canvas, flexShrink: 0 },
  iconLight: { backgroundColor: 'rgba(255,255,255,0.18)' },
  iconActive: { backgroundColor: color.tint },
  dot: { position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 5, backgroundColor: '#FF827E' },
  pressed: { opacity: 0.73 },
  button: { minHeight: 54, paddingHorizontal: 17, paddingVertical: 10, borderRadius: 14, justifyContent: 'center', backgroundColor: color.primary },
  buttonOutline: { backgroundColor: color.paper, borderWidth: 1, borderColor: '#C9C8FE' },
  buttonWhite: { backgroundColor: color.paper },
  buttonText: { color: color.paper, textAlign: 'center', fontWeight: '800', fontSize: 15, paddingHorizontal: 27 },
  buttonIcon: { position: 'absolute', right: 12, width: 27, height: 27, borderRadius: 14, backgroundColor: 'rgba(18,16,127,0.22)', alignItems: 'center', justifyContent: 'center' },
  linkButton: { paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  header: { minHeight: 62, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 11, backgroundColor: color.paper },
  headerTitle: { flex: 1, color: color.ink, fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 13, borderWidth: 1, borderColor: '#E5E3EF', borderRadius: 12, minHeight: 53, backgroundColor: color.paper },
  fieldText: { flex: 1, minWidth: 0, paddingVertical: 12, color: color.ink, fontSize: 15 },
  pillScroll: { flexGrow: 0, flexShrink: 0 },
  pills: { gap: 8, paddingHorizontal: 22, paddingVertical: 2 },
  pill: { minHeight: 36, borderRadius: 20, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillVivid: { minHeight: 40, paddingHorizontal: 14, ...shadow },
  empty: { flex: 1, justifyContent: 'center', gap: 12, paddingVertical: 28 },
  emptyDisc: { alignSelf: 'center', width: 96, height: 96, borderRadius: 48, backgroundColor: color.tint, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  emptyTitle: { color: color.ink, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  emptyMessage: { fontSize: 14, color: color.muted, lineHeight: 22, textAlign: 'center', marginBottom: 9 },
  tile: { width: 244, borderRadius: 18, backgroundColor: color.paper, ...shadow },
  tilePress: { padding: 9, gap: 8 },
  tileImage: { width: '100%', height: 140, borderRadius: 12, backgroundColor: color.tint },
  dateTag: { position: 'absolute', top: 8, left: 8, borderRadius: 9, minWidth: 43, minHeight: 44, paddingHorizontal: 4, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.95)' },
  dateDay: { color: '#C14749', fontWeight: '900', fontSize: 16 },
  dateMonth: { color: '#C14749', fontWeight: '800', fontSize: 9 },
  tileName: { color: color.ink, fontSize: 17, fontWeight: '800', paddingHorizontal: 2 },
  attendance: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  attendeeIcons: { flexDirection: 'row', alignItems: 'center' },
  attendeeDot: { width: 21, height: 21, borderRadius: 11, borderWidth: 2, borderColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  attendeeOverlap: { marginLeft: -5 },
  attendeePeach: { backgroundColor: '#FFDBC8' },
  attendeeLilac: { backgroundColor: color.tint },
  attendeeMint: { backgroundColor: color.mint },
  going: { color: color.purple, fontSize: 12, fontWeight: '700', paddingHorizontal: 2 },
  tileSave: { position: 'absolute', top: 16, right: 16, width: 37, height: 37, borderRadius: 11, backgroundColor: color.paper },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 2, marginBottom: 3 },
  meta: { color: color.muted, fontSize: 12, lineHeight: 18 },
  listRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: color.line, backgroundColor: color.paper, borderRadius: 16, paddingRight: 6 },
  listPress: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11, minWidth: 0, padding: 7 },
  listImage: { width: 75, height: 73, borderRadius: 10, backgroundColor: color.tint },
  listBody: { flex: 1, gap: 2 },
  listDate: { color: color.purple, fontSize: 10, fontWeight: '700' },
  listName: { color: color.ink, fontSize: 15, lineHeight: 20, fontWeight: '800' },
  rowSave: { width: 38, height: 38, borderRadius: 11 },
  detailLine: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  detailIcon: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: color.tint },
});
