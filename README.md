# EventHub

Bản demo React Native bằng Expo SDK 58 để khám phá sự kiện ở TP. Hồ Chí Minh, xem địa điểm trên bản đồ và đặt vé mô phỏng.

## Chạy bằng Expo Go

Cài Node.js LTS và phiên bản Expo Go tương thích SDK 58.

```sh
npm ci
npx expo start --go
```

Mở Expo Go và quét QR trên Android. Trên iOS, quét bằng Camera và đăng nhập Expo Go bằng cùng tài khoản Expo CLI (`npx expo login`). Dùng chung Wi-Fi, hoặc chạy `npx expo start --go --tunnel` nếu hai thiết bị ở khác mạng.

Xem trên trình duyệt bằng `npm run web`. Bản đồ trong Expo Go dùng Google Maps trên Android và Apple Maps trên iOS. Bản web dùng Google Maps. Nút chỉ đường mở Google Maps với tọa độ minh họa. [Tài liệu Expo về bản đồ](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/)

## 14 màn hình

1. Giới thiệu với ba bước
2. Đăng nhập
3. Đăng ký
4. Khám phá
5. Tìm kiếm và lọc
6. Chi tiết sự kiện
7. Bản đồ
8. Đặt vé
9. Vé của tôi
10. Chi tiết vé và mã QR
11. Sự kiện đã lưu
12. Thông báo
13. Hồ sơ
14. Tạo sự kiện

## Luồng demo

1. Bỏ qua phần giới thiệu để vào với tư cách khách, hoặc dùng email mẫu và mật khẩu từ 6 ký tự để xem luồng tài khoản.
2. Tìm và lưu một sự kiện, mở chi tiết rồi bấm **Đặt vé**.
3. Chọn số lượng, xác nhận và xem mã QR. Mở **Vé của tôi** để xem lại vé.
4. Chọn tab **Bản đồ** để đổi ghim, lọc theo loại sự kiện và mở chỉ đường.
5. Chọn nút **+** ở giữa thanh dưới để tạo sự kiện với ảnh theo thể loại và một địa điểm demo. Sự kiện được lưu trên thiết bị và xuất hiện trong Khám phá, Tìm kiếm và Bản đồ.
6. Vào **Hồ sơ → Sự kiện đã lưu** để mở lại các sự kiện đã đánh dấu.

Hồ sơ demo, vé, sự kiện đã lưu và trạng thái thông báo nằm trên thiết bị. Mật khẩu không được lưu. Sự kiện, đặt vé và mã QR đều là dữ liệu minh họa. Ứng dụng không thu tiền.

## Kiểm tra

```sh
npm run typecheck
npx expo-doctor@latest
npm run export:demo
```

## Tham khảo

Bố cục dựa trên ảnh EventHub do người dùng cung cấp và luồng màn hình được tham khảo từ [Ngocdt3102/EventHubApp](https://github.com/Ngocdt3102/EventHubApp). Mã ứng dụng và bộ ảnh sự kiện được tạo riêng cho bản demo. Ảnh trong `assets/events/` được tạo bằng ImageGen theo sáu chủ đề gồm đêm nhạc ngoài trời ở Sài Gòn, jazz, làm gốm, chợ đêm, chạy ven sông và triển lãm ánh sáng.

<details>
<summary>Prompt dùng để tạo bộ ảnh</summary>

Create one landscape contact sheet of six original editorial photographs, precisely equal rectangular image tiles in a 2-column by 3-row grid, with zero borders, zero gaps and no rounded corners. Each picture fills its own cell and is composed independently, no crossovers. This sheet will be cropped into six event covers for an independent Vietnam event discovery mobile app. Top left: a huge unbranded open-air indie music stage at night in Ho Chi Minh City, silhouettes of festival crowd hands, orange scarlet light halos and deep aubergine backdrop, atmospheric wide composition. Top right: intimate jazz club, young Vietnamese woman playing saxophone, rich blue and magenta stage lights, documentary photo. Middle left: Japanese-style ceramic pottery class in Saigon, overhead close shot of hands shaping clay beside tools on dusty pink table, warm sunlight. Middle right: outdoor evening Vietnamese street-food market with brightly lit stalls, hanging yellow lanterns and people browsing, mint green accent. Bottom left: morning group runners on riverside promenade in Ho Chi Minh City at sunrise, saturated orange and cool blue. Bottom right: interior of small contemporary digital art gallery with immersive violet and turquoise light installation and a few distant silhouettes. Realistic magazine photography with dramatic but believable lighting, crisp detail and coherent editorial color grading. Absolutely no signs with readable lettering, no text, no logos, no watermarks, no UI.

</details>
