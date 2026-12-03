import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Tabs } from './navigation';
import { color, shadow } from './theme';
import { Glyph, type Icon } from './ui';

const icons: Record<keyof Tabs, Icon> = {
  Explore: 'compass', Tickets: 'calendar', Map: 'map-pin', Profile: 'user',
};

export function MainTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View style={[s.shell, { paddingBottom: bottom }]} pointerEvents="box-none">
      <View style={s.background} pointerEvents="none" />
      <View accessibilityRole="tablist" style={s.items}>
        {state.routes.map((route, index) => {
          const active = state.index === index;
          const { options } = descriptors[route.key];
          const title = options.title ?? route.name;
          const tab = (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={options.tabBarAccessibilityLabel ?? title}
              aria-selected={active}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!active && !event.defaultPrevented) navigation.navigate(route.name, route.params);
              }}
              onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
              style={({ pressed }) => [s.tab, pressed && s.pressed]}
            >
              <View style={[s.icon, active && s.iconActive]}>
                <Glyph name={icons[route.name as keyof Tabs]} ink={active ? color.paper : color.faint} size={17} />
              </View>
              <Text numberOfLines={1} style={[s.label, active && s.labelActive]}>{title}</Text>
            </Pressable>
          );
          return index === 2 ? [<View key="create-space" style={s.spacer} />, tab] : tab;
        })}
      </View>
      <View pointerEvents="box-none" style={s.createPosition}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tạo sự kiện"
          onPress={() => navigation.getParent()?.navigate('CreateEvent')}
          style={({ pressed }) => [s.create, pressed && s.pressed]}
        >
          <View style={s.createGlyph}><Glyph name="plus" ink={color.primary} size={17} /></View>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  shell: { paddingTop: 16, marginTop: -16 },
  background: { ...StyleSheet.absoluteFill, top: 16, backgroundColor: color.paper, borderTopWidth: 1, borderColor: color.line },
  items: { flexDirection: 'row', alignItems: 'stretch', minHeight: 59 },
  spacer: { width: 58 },
  tab: { flex: 1, minWidth: 0, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 2 },
  icon: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  iconActive: { backgroundColor: color.primary },
  label: { color: color.faint, fontSize: 11, lineHeight: 15, fontWeight: '600', textAlign: 'center' },
  labelActive: { color: color.purple, fontWeight: '900' },
  createPosition: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  create: { ...shadow, shadowOpacity: 0.2, shadowColor: color.purple, width: 52, height: 52, borderRadius: 26, backgroundColor: color.primary, alignItems: 'center', justifyContent: 'center' },
  createGlyph: { width: 21, height: 21, borderRadius: 6, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.73 },
});
