# 🏆 Game Vua Tiếng Việt - Nhóm 4

Game ghép chữ tiếng Việt đa người chơi với kiến trúc client-server sử dụng Node.js và React.js.

## 📋 Mô Tả Game

Game Vua Tiếng Việt là một trò chơi ghép chữ trực tuyến nơi người chơi thách đấu với nhau để tạo ra nhiều từ tiếng Việt hợp lệ nhất từ một tập hợp các chữ cái cho trước trong thời gian giới hạn.

### Tính Năng Chính

- **🔐 Hệ thống đăng nhập**: Người chơi đăng nhập với tên người dùng
- **👥 Danh sách người chơi online**: Xem tất cả người chơi đang trực tuyến với trạng thái và thông tin
- **⚔️ Hệ thống thách đấu**: Thách đấu người chơi khác hoặc chấp nhận/từ chối lời mời
- **🎮 Chế độ chơi**: 
  - Ghép các chữ cái thành từ có nghĩa
  - Thời gian: 60 giây
  - Server kiểm tra tính hợp lệ của từ
  - Mỗi từ hợp lệ được 1 điểm
- **🏅 Thống kê và xếp hạng**:
  - Tổng điểm
  - Số trận thắng/thua
  - Tỷ lệ thắng
  - Bảng xếp hạng toàn hệ thống
- **🔄 Chơi lại**: Sau mỗi trận có thể mời chơi tiếp

## 🛠️ Công Nghệ Sử Dụng

### Backend (Server)
- **Node.js**: Nền tảng runtime
- **Express.js**: Web framework
- **Socket.IO**: WebSocket communication cho real-time game
- **CORS**: Xử lý cross-origin requests

### Frontend (Client)
- **React.js**: UI framework
- **Socket.IO Client**: WebSocket client
- **CSS3**: Styling với animations và responsive design

## 📁 Cấu Trúc Dự Án

```
game-vua-tieng-viet/
├── server/
│   ├── server.js          # Server chính với Socket.IO
│   └── package.json       # Dependencies cho server
├── client/
│   ├── public/
│   │   └── index.html     # HTML template
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js       # Component đăng nhập
│   │   │   ├── Lobby.js       # Component phòng chờ
│   │   │   ├── Game.js        # Component chơi game
│   │   │   └── Leaderboard.js # Component bảng xếp hạng
│   │   ├── App.js         # Component chính
│   │   ├── App.css        # Styles cho App
│   │   └── index.js       # Entry point
│   └── package.json       # Dependencies cho client
└── README.md
```

## 🚀 Cài Đặt và Chạy

### Yêu Cầu Hệ Thống
- Node.js (v14 trở lên)
- npm hoặc yarn

### Bước 1: Cài đặt Dependencies

#### Server
```bash
cd server
npm install
```

#### Client
```bash
cd client
npm install
```

### Bước 2: Chạy Ứng Dụng

#### Chạy Server (Terminal 1)
```bash
cd server
npm start
```
Server sẽ chạy tại `http://localhost:5000`

#### Chạy Client (Terminal 2)
```bash
cd client
npm start
```
Client sẽ mở tại `http://localhost:3000`

### Chạy Nhiều Client

Để test game với nhiều người chơi, mở nhiều tab browser hoặc nhiều browser khác nhau và truy cập `http://localhost:3000` với tên người dùng khác nhau.

## 🎯 Hướng Dẫn Chơi

1. **Đăng nhập**: Nhập tên người chơi và bấm "Vào Game"

2. **Phòng chờ (Lobby)**:
   - Xem danh sách người chơi online
   - Xem thống kê của bản thân
   - Thách đấu người chơi khác bằng cách bấm "⚔️ Thách Đấu"
   - Xem bảng xếp hạng

3. **Trong game**:
   - Nhận được một tập hợp các chữ cái ngẫu nhiên
   - Click vào các chữ cái để ghép thành từ
   - Bấm "📤 Gửi" để submit từ
   - Bấm "🔄 Xóa" để bắt đầu lại
   - Mỗi từ hợp lệ được 1 điểm
   - Thời gian: 60 giây

4. **Kết thúc trận**:
   - Xem kết quả và các từ của cả hai người chơi
   - Chọn "Chơi Tiếp" hoặc "Không, Cảm Ơn"

5. **Bảng xếp hạng**:
   - Xem xếp hạng theo tổng điểm, số trận thắng, hoặc tỷ lệ thắng
   - Top 3 được highlight đặc biệt 🥇🥈🥉

## 📝 Quy Tắc Game

- Mỗi từ phải có ít nhất 2 chữ cái
- Từ phải được ghép từ các chữ cái cho sẵn
- Mỗi chữ cái chỉ được dùng một lần trong một từ
- Từ phải có trong từ điển tiếng Việt của hệ thống
- Không được gửi từ trùng lặp
- Người có nhiều điểm hơn sau 60 giây sẽ thắng

## 🎨 Tính Năng Nổi Bật

- ✨ Giao diện đẹp mắt với gradient và animations
- 📱 Responsive design, chơi được trên mobile
- ⚡ Real-time updates với WebSocket
- 🎭 Hiệu ứng và feedback trực quan
- 🔊 Thông báo rõ ràng cho mọi hành động
- 🏆 Hệ thống điểm và thống kê chi tiết

## 🔧 Tùy Chỉnh

### Thay đổi thời gian chơi
Trong `server/server.js`, tìm và sửa:
```javascript
duration: 60000, // 60 seconds - đổi giá trị này (milliseconds)
```

### Thêm từ vào từ điển
Trong `server/server.js`, thêm từ vào `vietnameseDictionary`:
```javascript
const vietnameseDictionary = new Set([
  'an', 'ăn', 'bàn', 'cá', // ... thêm từ mới ở đây
]);
```

### Thay đổi số chữ cái
Trong `server/server.js`, function `generateLetters()`:
```javascript
const numVowels = 4 + Math.floor(Math.random() * 3); // 4-6 nguyên âm
const numConsonants = 6 + Math.floor(Math.random() * 3); // 6-8 phụ âm
```

## 🐛 Xử Lý Lỗi

### Server không khởi động được
- Kiểm tra port 5000 có đang được sử dụng không
- Chạy: `lsof -ti:5000 | xargs kill -9` để giải phóng port

### Client không kết nối được server
- Kiểm tra server đã chạy chưa
- Kiểm tra URL trong `client/src/App.js`:
```javascript
const socket = io('http://localhost:5000');
```

### Từ không được chấp nhận
- Kiểm tra từ có trong từ điển không
- Đảm bảo từ được ghép từ các chữ cái cho sẵn
- Mỗi chữ cái chỉ dùng 1 lần

## 👥 Nhóm Phát Triển

**Nhóm 4**

## 📄 License

MIT License - Tự do sử dụng cho mục đích học tập và phát triển.

## 🙏 Cảm Ơn

Cảm ơn đã sử dụng Game Vua Tiếng Việt! Chúc bạn chơi game vui vẻ! 🎮🇻🇳
