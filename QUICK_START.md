# 🚀 Quick Start Guide - Game Vua Tiếng Việt

## Chạy Game Nhanh (3 Bước)

### Bước 1: Khởi động Server
Mở Terminal/Command Prompt thứ nhất:
```bash
cd /Users/TanPN/Documents/LTM/game-vua-tieng-viet/server
npm start
```

**Hoặc sử dụng script:**
```bash
./start-server.sh
```

✅ Server sẽ chạy tại: `http://localhost:5000`

Bạn sẽ thấy thông báo: `Server đang chạy trên port 5000`

---

### Bước 2: Khởi động Client
Mở Terminal/Command Prompt thứ hai (tab mới):
```bash
cd /Users/TanPN/Documents/LTM/game-vua-tieng-viet/client
npm start
```

**Hoặc sử dụng script:**
```bash
./start-client.sh
```

✅ Client sẽ tự động mở trình duyệt tại: `http://localhost:3000`

---

### Bước 3: Chơi Game!

1. **Đăng nhập**
   - Nhập tên người chơi (ví dụ: "Player1")
   - Click "Vào Game"

2. **Mở thêm tab/browser để test 2 người chơi**
   - Mở tab mới hoặc browser khác
   - Truy cập: `http://localhost:3000`
   - Đăng nhập với tên khác (ví dụ: "Player2")

3. **Thách đấu**
   - Player1: Click "⚔️ Thách Đấu" vào Player2
   - Player2: Chấp nhận hoặc từ chối thách đấu

4. **Chơi**
   - Ghép các chữ cái thành từ tiếng Việt
   - Click "Gửi" để submit
   - Người có nhiều điểm hơn sau 60 giây thắng!

---

## 🎯 Mẹo Chơi

- **Các từ 2-3 chữ dễ**: an, ăn, cá, gà, mèo, chó, bò...
- **Các từ dài hơn**: mẹ, ba, con, nhà, phòng, trời, mây...
- **Mỗi từ = 1 điểm**, nên tìm nhiều từ ngắn tốt hơn ít từ dài!
- **Không được lặp từ** đã gửi

---

## 🛠️ Xử Lý Sự Cố

### Port đã được sử dụng
```bash
# Giải phóng port 5000
lsof -ti:5000 | xargs kill -9

# Giải phóng port 3000
lsof -ti:3000 | xargs kill -9
```

### Client không kết nối được
- Đảm bảo Server đã chạy trước
- Kiểm tra URL: http://localhost:5000

### Từ không được chấp nhận
- Kiểm tra từ có trong từ điển tiếng Việt không
- Đảm bảo dùng đúng các chữ cái cho sẵn
- Không lặp từ đã gửi

---

## 📱 Cấu Trúc Màn Hình

### 1. Màn Hình Login
```
┌─────────────────────────┐
│   🏆 GAME VUA TIẾNG VIỆT │
│                          │
│   ┌──────────────────┐   │
│   │ Tên người chơi:  │   │
│   │ [_____________]  │   │
│   │                  │   │
│   │  [Vào Game]      │   │
│   └──────────────────┘   │
└─────────────────────────┘
```

### 2. Màn Hình Lobby
```
┌─────────────────────────────────────┐
│ Xin chào, Player1!                  │
│ 🏆 Điểm: 0  ✅ Thắng: 0  ❌ Thua: 0 │
│                    [Bảng Xếp Hạng] │
├─────────────────────────────────────┤
│ Người chơi online (2)               │
│                                     │
│ Tên      | Điểm | Thắng/Thua | ...│
│ Player1  |  0   |   0/0      | Bạn│
│ Player2  |  0   |   0/0      |[⚔️] │
└─────────────────────────────────────┘
```

### 3. Màn Hình Game
```
┌─────────────────────────────────────┐
│ Đối thủ: Player2  ⏱️ 60s  🏆 Điểm: 0│
├─────────────────────────────────────┤
│ Các chữ cái có sẵn:                 │
│ [a][n][m][e][o][c][h][g][i]...     │
├─────────────────────────────────────┤
│ Từ hiện tại:                        │
│ ┌─────────────────────────────────┐ │
│ │        CON                      │ │
│ └─────────────────────────────────┘ │
│      [🔄 Xóa]    [📤 Gửi]          │
├─────────────────────────────────────┤
│ Các từ đã gửi (2):                  │
│ ✅ mèo  ✅ con                       │
└─────────────────────────────────────┘
```

### 4. Màn Hình Kết Quả
```
┌─────────────────────────────────────┐
│    🎮 Kết Quả Trận Đấu 🎮          │
│                                     │
│  🏆 Người Chiến Thắng: Player1!     │
├─────────────────────────────────────┤
│  Player1          VS        Player2 │
│  Điểm: 5                   Điểm: 3  │
│  Từ: mèo, con,             Từ: gà,  │
│  chó, nhà, trời            bò, mẹ   │
├─────────────────────────────────────┤
│ Bạn có muốn chơi tiếp không?        │
│   [✅ Chơi Tiếp]  [❌ Không]        │
└─────────────────────────────────────┘
```

---

## 🎮 Các Tính Năng Chính

✅ **Đăng nhập đơn giản** - Chỉ cần tên người chơi
✅ **Xem người chơi online** - Real-time updates
✅ **Thách đấu** - Mời người chơi khác
✅ **Game 60 giây** - Ghép từ tiếng Việt
✅ **Kiểm tra từ tự động** - Server validate
✅ **Điểm số & thống kê** - Lưu trữ kết quả
✅ **Bảng xếp hạng** - Top players
✅ **Chơi lại** - Tiếp tục với cùng đối thủ

---

## 📊 Từ Điển Mẫu

Game đã có sẵn hơn 200 từ tiếng Việt trong từ điển, bao gồm:

**Động vật:** con, mèo, chó, bò, heo, vịt, gấu, cua, tôm, cá...
**Đồ ăn:** cơm, bánh, nước, trà, sữa, bún, phở, mì...
**Người:** mẹ, ba, con, em, anh, chị, ông, bà, cô, chú...
**Đồ vật:** nhà, phòng, cửa, bàn, ghế, tủ, giường, đèn...
**Thiên nhiên:** trời, mây, mưa, nắng, gió, sông, biển, núi...
**Màu sắc:** đỏ, vàng, xanh, đen, trắng, tím, hồng, nâu, cam...
**Số đếm:** một, hai, ba, bốn, năm, sáu, bảy, tám, chín, mười...
**Tính từ:** đẹp, xấu, to, nhỏ, cao, thấp, dài, ngắn...
**Động từ:** ăn, uống, ngủ, chơi, học, làm, đi, về...

---

## 🔧 Tùy Chỉnh

### Thêm từ vào từ điển
Mở file `server/server.js`, tìm `vietnameseDictionary` và thêm từ:
```javascript
const vietnameseDictionary = new Set([
  'an', 'ăn', 'bàn', // ... từ có sẵn
  'laptop', 'code', 'game' // thêm từ mới ở đây
]);
```

### Thay đổi thời gian chơi
Trong `server/server.js`, tìm `duration: 60000` và thay đổi:
```javascript
duration: 90000, // 90 giây
```

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề, kiểm tra:
1. ✅ Node.js đã được cài đặt (`node --version`)
2. ✅ Dependencies đã được install (`npm install`)
3. ✅ Server đã chạy trước Client
4. ✅ Port 5000 và 3000 không bị chiếm dụng

---

**Chúc bạn chơi game vui vẻ! 🎮🇻🇳**
