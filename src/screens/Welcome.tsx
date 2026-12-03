import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { events } from '../events';
import type { Root } from '../navigation';
import { useEventHub } from '../store';
import { color, shadow } from '../theme';
import { Brand, Button, Content, Glyph, LinkButton, Screen, ui } from '../ui';

const slides = [
  { title: 'Khám phá sự kiện quanh bạn', description: 'Tìm đêm nhạc, workshop và những cuộc hẹn hay ở Sài Gòn.', icon: 'compass' },
  { title: 'Lịch hẹn cho cuối tuần', description: 'Lưu sự kiện bạn thích và đặt vé ngay khi đã có kế hoạch.', icon: 'calendar' },
  { title: 'Tìm điểm hẹn trên bản đồ', description: 'Xem các sự kiện gần nhau và mở chỉ đường từ từng địa điểm.', icon: 'map-pin' },
] as const;

export function Welcome({ navigation }: NativeStackScreenProps<Root, 'Welcome'>) {
  const [index, setIndex] = useState(0);
  const { continueAs } = useEventHub();
  const slide = slides[index];
  const skip = () => {
    continueAs(null);
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };
  const next = () => {
    if (index === slides.length - 1) navigation.navigate('SignIn');
    else setIndex(index + 1);
  };

  return (
    <Screen style={s.screen}>
      <Content style={s.content}>
        <View style={s.brand}><Brand /></View>
        <LinearGradient colors={['#F8F7FF', '#E8E7FF', '#F7FAFF']} style={s.stage}>
          <View style={s.circle} />
          <View style={s.preview} accessible={false} importantForAccessibility="no-hide-descendants">
            <View style={s.previewTop}>
              <Glyph name={slide.icon} ink={color.paper} size={19} />
              <Text style={s.previewTitle}>{['Khám phá', 'Sự kiện của bạn', 'Bản đồ sự kiện'][index]}</Text>
            </View>
            <Image source={events[index].image} style={s.previewImage} />
            <Text numberOfLines={1} style={s.previewEvent}>{events[index].name}</Text>
            <Text style={s.previewMeta}>{events[index].day}/01 · {events[index].area}</Text>
            <View style={s.miniTiles}>
              <Image source={events[3].image} style={s.miniImage} />
              <Image source={events[5].image} style={s.miniImage} />
            </View>
          </View>
        </LinearGradient>
        <LinearGradient colors={['#605FFF', '#4B4CE9']} style={s.panel}>
          <Text accessibilityRole="header" style={s.title}>{slide.title}</Text>
          <Text style={s.description}>{slide.description}</Text>
          <View style={s.dots} accessibilityLabel={'Bước ' + (index + 1) + ' trên ' + slides.length}>
            {slides.map((item, at) => <View key={item.title} style={[s.dot, at === index && s.dotActive]} />)}
          </View>
          <Button title={index === slides.length - 1 ? 'Bắt đầu' : 'Tiếp theo'} kind="white" onPress={next} />
          <View style={ui.between}>
            <LinkButton title="Bỏ qua" onPress={skip} ink="#F0EFFF" />
            <LinkButton title="Đăng nhập" onPress={() => navigation.navigate('SignIn')} ink="#FFFFFF" />
          </View>
        </LinearGradient>
      </Content>
    </Screen>
  );
}

const s = StyleSheet.create({
  screen: { backgroundColor: '#FBFAFF' },
  content: { paddingHorizontal: 0, paddingVertical: 0, gap: 0 },
  brand: { alignItems: 'center', paddingTop: 20, paddingBottom: 14 },
  stage: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  circle: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: '#F8F7FF' },
  preview: { width: 211, padding: 8, gap: 7, backgroundColor: color.paper, borderColor: '#E4E5F3', borderWidth: 6, borderRadius: 27, transform: [{ rotate: '-6deg' }], ...shadow },
  previewTop: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 10, marginBottom: 2, borderRadius: 11, backgroundColor: color.primary },
  previewTitle: { color: color.paper, fontSize: 13, fontWeight: '800' },
  previewImage: { width: '100%', height: 84, borderRadius: 9 },
  previewEvent: { color: color.ink, fontWeight: '800', fontSize: 13 },
  previewMeta: { color: color.purple, fontSize: 10, fontWeight: '700' },
  miniTiles: { flexDirection: 'row', gap: 6 },
  miniImage: { flex: 1, height: 36, borderRadius: 7 },
  panel: { paddingHorizontal: 24, paddingTop: 26, paddingBottom: 12, gap: 12, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  title: { color: color.paper, fontSize: 28, lineHeight: 35, fontWeight: '800', textAlign: 'center', letterSpacing: -0.4 },
  description: { color: '#F0EFFF', fontSize: 14, lineHeight: 21, textAlign: 'center', paddingHorizontal: 15 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: 4 },
  dot: { height: 6, width: 6, borderRadius: 4, backgroundColor: '#A2A1FF' },
  dotActive: { width: 19, backgroundColor: color.paper },
});
