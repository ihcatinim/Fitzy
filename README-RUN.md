# Chạy FITZY

Mở Terminal riêng cho từng lệnh. File `.env` đã có sẵn; không cần tạo lại.

## 1. MongoDB

```sh
mongod --config /opt/homebrew/etc/mongod.conf
```

## 2. API

```sh
cd /Users/macos/Fitzy
npm run start --workspace fitzy-api
```

API: `http://localhost:4000`.

Kiểm tra API (Terminal khác): `curl http://localhost:4000/api/health`.

## 3. App mobile

```sh
cd /Users/macos/Fitzy
npm run mobile
```

Mở Expo Go hoặc simulator theo QR/màn hình Expo. `.env` hiện trỏ API qua ngrok, nên chạy `ngrok http 4000` ở Terminal riêng khi dùng app.

## 4. Trang quản trị

```sh
cd /Users/macos/Fitzy
npm run admin
```

Tk Tk: minhhpn17@gmail.com
Mật khẩu : FITZY-iQC64TYFR3lhGgQqrLCMeEZg

Mở URL được in trong Terminal, thường là `http://localhost:5173`.

## 5. Tunnel ngrok (mobile hiện tại và VNPay callbacks)

```sh
ngrok http 4000
```

Nhấn `Ctrl+C` trong từng Terminal để dừng dịch vụ.

Số thẻ 9704198526191432198
Tên chủ thẻ NGUYEN VAN A
Ngày phát hành 07/15

Bấm Tiếp tục/Xác thực, nhập OTP 123456, rồi xác nhận thanh toán.
