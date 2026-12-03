import type { ImageSourcePropType } from 'react-native';

export const categories = [
  { name: 'Âm nhạc', icon: 'music', color: '#F47D4E', ink: '#9B3917', tint: '#FFF0E5' },
  { name: 'Thể thao', icon: 'activity', color: '#F26573', ink: '#A7344A', tint: '#FFECEF' },
  { name: 'Ẩm thực', icon: 'coffee', color: '#11AF89', ink: '#087464', tint: '#E1FAF0' },
  { name: 'Nghệ thuật', icon: 'aperture', color: '#8162F3', ink: '#523BBD', tint: '#F1EAFF' },
  { name: 'Workshop', icon: 'edit-3', color: '#347FE8', ink: '#245BAA', tint: '#EAF3FF' },
] as const;

export type Category = (typeof categories)[number]['name'];

export type Event = {
  id: string;
  name: string;
  category: Category;
  day: number;
  month: number;
  year?: number;
  weekday: string;
  time: string;
  venue: string;
  locationId?: string;
  area: string;
  host: string;
  price: number;
  going: number;
  image: ImageSourcePropType;
  about: string;
};

export const events: Event[] = [
  {
    id: 'saigon-live', name: 'Saigon Live Festival', category: 'Âm nhạc',
    day: 9, month: 1, weekday: 'Thứ Bảy', time: '19:00 – 22:30',
    venue: 'Công viên bờ sông Thủ Thiêm', area: 'TP. Thủ Đức', host: 'Saigon Live Studio',
    price: 350000, going: 248, image: require('../assets/events/festival.webp'),
    about: 'Một đêm nhạc ngoài trời bên sông Sài Gòn với các ban nhạc indie, sân khấu ánh sáng và khu ẩm thực. Cổng mở lúc 18:00 để bạn có thời gian tham quan và chọn vị trí trước giờ diễn.',
  },
  {
    id: 'jazz-night', name: 'Jazz Đêm Sài Gòn', category: 'Âm nhạc',
    day: 15, month: 1, weekday: 'Thứ Sáu', time: '20:00 – 22:00',
    venue: 'Blue Note Room', area: 'Quận 1', host: 'Blue Note Collective',
    price: 220000, going: 86, image: require('../assets/events/jazz.webp'),
    about: 'Một buổi diễn jazz trong khán phòng nhỏ với saxophone, piano và contrabass. Đến sớm 15 phút để chọn chỗ và thưởng thức không khí trước buổi diễn.',
  },
  {
    id: 'ceramics', name: 'Chạm Đất · Làm Gốm', category: 'Workshop',
    day: 16, month: 1, weekday: 'Thứ Bảy', time: '09:00 – 11:30',
    venue: 'Đất Mộc Studio', area: 'Quận 3', host: 'Đất Mộc Studio',
    price: 280000, going: 24, image: require('../assets/events/ceramics.webp'),
    about: 'Thử nặn chiếc cốc hoặc chiếc bát đầu tiên của bạn dưới sự hướng dẫn của nghệ nhân. Vé đã bao gồm đất sét, dụng cụ và một lần nung sản phẩm.',
  },
  {
    id: 'food-market', name: 'Phố Vị · Chợ Đêm', category: 'Ẩm thực',
    day: 17, month: 1, weekday: 'Chủ Nhật', time: '17:00 – 21:30',
    venue: 'Sân vườn Bình An', area: 'Quận 5', host: 'Phố Vị Market',
    price: 0, going: 132, image: require('../assets/events/food.webp'),
    about: 'Dạo qua các quầy ăn đường phố, thử món theo mùa và nghe nhạc acoustic. Vé vào cửa miễn phí. Bạn có thể mua món trực tiếp tại từng quầy.',
  },
  {
    id: 'river-run', name: 'Sunrise Run Club', category: 'Thể thao',
    day: 23, month: 1, weekday: 'Thứ Bảy', time: '06:00 – 08:00',
    venue: 'Bến Bạch Đằng', area: 'Quận 1', host: 'Saigon Striders',
    price: 0, going: 64, image: require('../assets/events/run.webp'),
    about: 'Chạy 5 km dọc bờ sông cùng nhóm trong buổi sáng cuối tuần. Tất cả tốc độ đều được chào đón. Hẹn gặp ở điểm tập trung trước giờ xuất phát 15 phút.',
  },
  {
    id: 'light-art', name: 'Miền Ánh Sáng', category: 'Nghệ thuật',
    day: 24, month: 1, weekday: 'Chủ Nhật', time: '10:00 – 18:00',
    venue: 'Studio 8', area: 'Quận 4', host: 'Studio 8 Arts',
    price: 180000, going: 103, image: require('../assets/events/art.webp'),
    about: 'Triển lãm ánh sáng tương tác với các phòng trình chiếu, âm thanh và màu sắc thay đổi theo bước chân. Bạn có thể tham quan tự do trong khung giờ mở cửa.',
  },
];

export type LocalEvent = Omit<Event, 'image'>;

export function withEventCover(event: LocalEvent): Event {
  const cover = events.find((item) => item.category === event.category) ?? events[0];
  return { ...event, image: cover.image };
}

export const formatPrice = (price: number) =>
  price === 0 ? 'Miễn phí' : price.toLocaleString('vi-VN') + ' đ';

export const eventDate = (event: Event) => event.day + ' tháng ' + event.month + ', ' + (event.year ?? 2027);

export const normalizeSearch = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
