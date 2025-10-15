const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Data storage
const users = new Map(); // socketId -> user data
const onlineUsers = new Map(); // username -> user data
const gameRooms = new Map(); // roomId -> game data
const userStats = new Map(); // username -> {totalPoints, wins, losses, gamesPlayed}

// Vietnamese dictionary (simplified - can be expanded)
const vietnameseDictionary = new Set([
  // Common words
  'an', 'ăn', 'bàn', 'cá', 'của', 'đá', 'đàn', 'gà', 'hà', 'là',
  'má', 'nà', 'ôn', 'quà', 'rà', 'sá', 'tà', 'và', 'xá', 'ý',
  
  // Animals
  'con', 'mèo', 'chó', 'bò', 'heo', 'vịt', 'gấu', 'cua', 'tôm', 'cá',
  'ngựa', 'voi', 'hổ', 'sư', 'tử', 'khỉ', 'rắn', 'ếch', 'nhái', 'bướm',
  'ong', 'kiến', 'ruồi', 'muỗi', 'gián', 'chuột', 'thỏ', 'nai', 'hươu',
  
  // Food
  'cơm', 'bánh', 'nước', 'trà', 'sữa', 'bún', 'phở', 'mì', 'canh',
  'thịt', 'cá', 'rau', 'củ', 'quả', 'trái', 'cây', 'chè', 'xôi',
  'nem', 'giò', 'chả', 'bò', 'gà', 'lợn', 'tôm', 'cua', 'ốc',
  
  // Family
  'mẹ', 'ba', 'con', 'em', 'anh', 'chị', 'ông', 'bà', 'cô', 'chú',
  'dì', 'cậu', 'bác', 'thím', 'dượng', 'mợ', 'bố', 'cha', 'má', 'mạ',
  
  // House items
  'nhà', 'phòng', 'cửa', 'bàn', 'ghế', 'tủ', 'giường', 'đèn', 'quạt',
  'tường', 'nền', 'mái', 'cột', 'sàn', 'trần', 'kệ', 'gương', 'tranh',
  
  // Transportation
  'xe', 'tàu', 'máy', 'bay', 'đường', 'phố', 'núi', 'sông', 'biển',
  'thuyền', 'ca', 'nô', 'ô', 'tô', 'mô', 'tô', 'đò', 'xuồng',
  
  // Nature
  'trời', 'mây', 'mưa', 'nắng', 'gió', 'sấm', 'chớp', 'tuyết', 'sương',
  'đất', 'đá', 'cát', 'bùn', 'rừng', 'cỏ', 'hoa', 'lá', 'cành',
  
  // Colors
  'đỏ', 'vàng', 'xanh', 'đen', 'trắng', 'tím', 'hồng', 'nâu', 'cam',
  'xám', 'bạc', 'vàng', 'lục', 'lam', 'chàm', 'tía',
  
  // Numbers
  'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười',
  'trăm', 'nghìn', 'vạn', 'triệu', 'tỷ',
  
  // Adjectives
  'đẹp', 'xấu', 'to', 'nhỏ', 'cao', 'thấp', 'dài', 'ngắn', 'nhanh', 'chậm',
  'tốt', 'xấu', 'lành', 'dữ', 'hiền', 'ác', 'khỏe', 'yếu', 'mạnh', 'già',
  'trẻ', 'non', 'mới', 'cũ', 'sạch', 'bẩn', 'đẹp', 'xinh', 'đẹp', 'trai',
  
  // Emotions
  'yêu', 'thương', 'ghét', 'buồn', 'vui', 'giận', 'sợ', 'lo', 'nhớ',
  'thích', 'mến', 'quý', 'hận', 'ghen', 'tức', 'hờn', 'giận',
  
  // Verbs
  'ăn', 'uống', 'ngủ', 'chơi', 'học', 'làm', 'đi', 'về', 'đứng', 'ngồi',
  'nói', 'hỏi', 'trả', 'lời', 'viết', 'đọc', 'nghe', 'nhìn', 'thấy',
  'chạy', 'nhảy', 'bơi', 'bay', 'leo', 'trèo', 'bò', 'lết', 'đạp',
  'đánh', 'đá', 'đấm', 'vỗ', 'xoa', 'bóp', 'nắm', 'cầm', 'giữ',
  
  // Common words
  'có', 'không', 'được', 'chưa', 'rồi', 'mà', 'thì', 'vì', 'nên',
  'này', 'kia', 'đây', 'đó', 'kìa', 'ấy', 'nọ', 'nào', 'gì',
  'ai', 'đâu', 'sao', 'thế', 'như', 'thế', 'nào', 'bao', 'nhiêu',
  
  // Plants
  'hoa', 'cỏ', 'cây', 'lá', 'rễ', 'thân', 'ngọn', 'hạt', 'quả',
  'sen', 'hồng', 'lan', 'cúc', 'mai', 'đào', 'trúc', 'tùng', 'liễu',
  
  // School
  'sách', 'vở', 'bút', 'thước', 'bảng', 'phấn', 'lớp', 'trường', 'thầy',
  'cô', 'giáo', 'học', 'sinh', 'bài', 'tập', 'kiểm', 'tra', 'thi',
  
  // Clothes
  'áo', 'quần', 'giày', 'dép', 'mũ', 'nón', 'túi', 'ví', 'đồng',
  'váy', 'đầm', 'khăn', 'tất', 'găng', 'thắt', 'lưng', 'dây',
  
  // Money
  'tiền', 'vàng', 'bạc', 'đồng', 'của', 'cải', 'giàu', 'nghèo', 'khó',
  'dễ', 'mua', 'bán', 'trả', 'nợ', 'vay', 'cho', 'mượn',
  
  // Health
  'khỏe', 'yếu', 'đau', 'ốm', 'mệt', 'khỏi', 'thuốc', 'bác',
  'sĩ', 'bệnh', 'viện', 'gan', 'tim', 'phổi', 'thận', 'da',
  
  // Body parts
  'tay', 'chân', 'đầu', 'mắt', 'mũi', 'miệng', 'tai', 'lưng', 'bụng',
  'cơ', 'xương', 'máu', 'thịt', 'da', 'lông', 'tóc', 'râu',
  'má', 'trán', 'cằm', 'cổ', 'vai', 'ngực', 'lưng', 'mông',
  
  // Time
  'sáng', 'tối', 'trưa', 'chiều', 'đêm', 'hôm', 'ngày', 'tuần', 'tháng',
  'năm', 'thế', 'kỷ', 'giờ', 'phút', 'giây', 'sớm', 'muộn', 'khuya',
  'mai', 'mốt', 'kia', 'qua', 'hôm', 'nay', 'khuya',
  
  // Seasons & Holidays
  'xuân', 'hạ', 'thu', 'đông', 'tết', 'lễ', 'hội', 'tiệc', 'cưới',
  
  // Places
  'chùa', 'đình', 'đền', 'miếu', 'chợ', 'siêu', 'thị', 'công', 'viên',
  'vườn', 'ao', 'hồ', 'suối', 'thác', 'đồi', 'bãi', 'bờ', 'cầu',
  
  // Feelings
  'vui', 'vẻ', 'hạnh', 'phúc', 'may', 'mắn', 'tốt', 'lành', 'an',
  'toàn', 'bình', 'yên', 'hòa', 'thuận', 'kết', 'hợp', 'gắn', 'bó',
  
  // Two letter words
  'ôi', 'ơi', 'ối', 'ồ', 'ờ', 'ư', 'à', 'ạ', 'ấy', 'ây',
  'ơ', 'ô', 'ê', 'hả', 'hử', 'hở', 'hở', 'hỡ', 'hỡi',
  
  // Additional common words
  'cho', 'với', 'từ', 'tới', 'đến', 'trong', 'ngoài', 'trên', 'dưới',
  'sau', 'trước', 'giữa', 'bên', 'cạnh', 'gần', 'xa', 'lại', 'đi',
  'ra', 'vào', 'lên', 'xuống', 'qua', 'lại', 'về', 'tới', 'đến'
]);

function generateLetters() {
  const vowels = ['a', 'ă', 'â', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư', 'y'];
  const consonants = ['b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'q', 'r', 's', 't', 'v', 'x'];
  
  let letters = [];
  
  // Add 4-6 vowels
  const numVowels = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i < numVowels; i++) {
    letters.push(vowels[Math.floor(Math.random() * vowels.length)]);
  }
  
  // Add 6-8 consonants
  const numConsonants = 6 + Math.floor(Math.random() * 3);
  for (let i = 0; i < numConsonants; i++) {
    letters.push(consonants[Math.floor(Math.random() * consonants.length)]);
  }
  
  // Shuffle letters
  return letters.sort(() => Math.random() - 0.5);
}

function validateWord(word, availableLetters) {
  // Check if word exists in dictionary
  if (!vietnameseDictionary.has(word.toLowerCase())) {
    return { valid: false, reason: 'Từ không có trong từ điển' };
  }
  
  // Check if word can be formed from available letters
  const letterCount = {};
  availableLetters.forEach(letter => {
    letterCount[letter] = (letterCount[letter] || 0) + 1;
  });
  
  const wordLetters = word.toLowerCase().split('');
  for (let letter of wordLetters) {
    if (!letterCount[letter] || letterCount[letter] === 0) {
      return { valid: false, reason: 'Từ không thể tạo từ các chữ cái đã cho' };
    }
    letterCount[letter]--;
  }
  
  return { valid: true };
}

function initUserStats(username) {
  if (!userStats.has(username)) {
    userStats.set(username, {
      username,
      totalPoints: 0,
      wins: 0,
      losses: 0,
      gamesPlayed: 0
    });
  }
}

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('login', (username) => {
    if (onlineUsers.has(username)) {
      socket.emit('loginError', 'Tên người dùng đã tồn tại');
      return;
    }

    initUserStats(username);
    const stats = userStats.get(username);

    const user = {
      socketId: socket.id,
      username,
      status: 'free', // free, busy, ingame
      totalPoints: stats.totalPoints,
      wins: stats.wins,
      losses: stats.losses,
      gamesPlayed: stats.gamesPlayed
    };

    users.set(socket.id, user);
    onlineUsers.set(username, user);

    socket.emit('loginSuccess', user);
    io.emit('updateOnlineUsers', Array.from(onlineUsers.values()));
    console.log(`User ${username} logged in`);
  });

  socket.on('challenge', ({ challenger, challenged }) => {
    const challengedUser = onlineUsers.get(challenged);
    const challengerUser = onlineUsers.get(challenger);
    
    if (challengedUser && challengerUser && challengedUser.status === 'free' && challengerUser.status === 'free') {
      io.to(challengedUser.socketId).emit('challengeReceived', {
        challenger,
        challengerSocket: socket.id
      });
      challengerUser.status = 'busy';
      challengedUser.status = 'busy';
      io.emit('updateOnlineUsers', Array.from(onlineUsers.values()));
    }
  });

  socket.on('acceptChallenge', ({ challenger, challenged }) => {
    const challengerUser = onlineUsers.get(challenger);
    const challengedUser = onlineUsers.get(challenged);
    
    // Check if both users are still online
    if (!challengerUser || !challengedUser) {
      socket.emit('challengeError', 'Người chơi không còn online');
      return;
    }
    
    const roomId = `room_${Date.now()}`;
    const letters = generateLetters();
    
    const gameRoom = {
      roomId,
      players: {
        player1: {
          username: challenger,
          socketId: challengerUser.socketId,
          words: [],
          score: 0
        },
        player2: {
          username: challenged,
          socketId: socket.id,
          words: [],
          score: 0
        }
      },
      letters,
      startTime: Date.now(),
      duration: 60000, // 60 seconds
      status: 'playing'
    };

    gameRooms.set(roomId, gameRoom);

    const player1Socket = challengerUser.socketId;
    const player2Socket = socket.id;

    challengerUser.status = 'ingame';
    challengedUser.status = 'ingame';

    io.to(player1Socket).emit('gameStart', {
      roomId,
      opponent: challenged,
      letters,
      duration: 60
    });

    io.to(player2Socket).emit('gameStart', {
      roomId,
      opponent: challenger,
      letters,
      duration: 60
    });

    io.emit('updateOnlineUsers', Array.from(onlineUsers.values()));

    // Auto end game after duration
    setTimeout(() => {
      if (gameRooms.has(roomId) && gameRooms.get(roomId).status === 'playing') {
        endGame(roomId);
      }
    }, 60000);
  });

  socket.on('rejectChallenge', ({ challenger, challenged }) => {
    const challengerUser = onlineUsers.get(challenger);
    const challengedUser = onlineUsers.get(challenged);
    
    if (challengerUser) {
      io.to(challengerUser.socketId).emit('challengeRejected', challenged);
      challengerUser.status = 'free';
    }
    if (challengedUser) {
      challengedUser.status = 'free';
    }
    io.emit('updateOnlineUsers', Array.from(onlineUsers.values()));
  });

  socket.on('submitWord', ({ roomId, word, username }) => {
    const gameRoom = gameRooms.get(roomId);
    if (!gameRoom || gameRoom.status !== 'playing') {
      socket.emit('wordResult', { success: false, message: 'Game đã kết thúc' });
      return;
    }

    const player = gameRoom.players.player1.username === username ? 
                   gameRoom.players.player1 : gameRoom.players.player2;

    // Check if word already submitted
    if (player.words.includes(word.toLowerCase())) {
      socket.emit('wordResult', { 
        success: false, 
        word, 
        message: 'Từ đã được gửi trước đó' 
      });
      return;
    }

    const validation = validateWord(word, gameRoom.letters);
    
    if (validation.valid) {
      player.words.push(word.toLowerCase());
      player.score++;
      socket.emit('wordResult', { 
        success: true, 
        word, 
        score: player.score,
        message: 'Từ hợp lệ!' 
      });
    } else {
      socket.emit('wordResult', { 
        success: false, 
        word, 
        message: validation.reason 
      });
    }
  });

  socket.on('leaveGame', ({ roomId, username }) => {
    const gameRoom = gameRooms.get(roomId);
    if (gameRoom) {
      const opponent = gameRoom.players.player1.username === username ? 
                      gameRoom.players.player2 : gameRoom.players.player1;
      
      io.to(opponent.socketId).emit('opponentLeft', username);
      endGame(roomId, username);
    }
  });

  socket.on('playAgainResponse', ({ roomId, username, response }) => {
    const gameRoom = gameRooms.get(roomId);
    if (!gameRoom) return;

    if (!gameRoom.playAgainResponses) {
      gameRoom.playAgainResponses = {};
    }

    gameRoom.playAgainResponses[username] = response;

    const players = [gameRoom.players.player1.username, gameRoom.players.player2.username];
    
    if (players.every(p => gameRoom.playAgainResponses[p] !== undefined)) {
      if (players.every(p => gameRoom.playAgainResponses[p] === true)) {
        // Start new game
        const newRoomId = `room_${Date.now()}`;
        const letters = generateLetters();
        
        const newGameRoom = {
          roomId: newRoomId,
          players: {
            player1: {
              username: gameRoom.players.player1.username,
              socketId: gameRoom.players.player1.socketId,
              words: [],
              score: 0
            },
            player2: {
              username: gameRoom.players.player2.username,
              socketId: gameRoom.players.player2.socketId,
              words: [],
              score: 0
            }
          },
          letters,
          startTime: Date.now(),
          duration: 60000,
          status: 'playing'
        };

        gameRooms.delete(roomId);
        gameRooms.set(newRoomId, newGameRoom);

        io.to(newGameRoom.players.player1.socketId).emit('gameStart', {
          roomId: newRoomId,
          opponent: newGameRoom.players.player2.username,
          letters,
          duration: 60
        });

        io.to(newGameRoom.players.player2.socketId).emit('gameStart', {
          roomId: newRoomId,
          opponent: newGameRoom.players.player1.username,
          letters,
          duration: 60
        });

        setTimeout(() => {
          if (gameRooms.has(newRoomId) && gameRooms.get(newRoomId).status === 'playing') {
            endGame(newRoomId);
          }
        }, 60000);
      } else {
        // End match
        gameRooms.delete(roomId);
        io.to(gameRoom.players.player1.socketId).emit('matchEnded');
        io.to(gameRoom.players.player2.socketId).emit('matchEnded');
        
        // Update status if players are still online
        if (onlineUsers.has(gameRoom.players.player1.username)) {
          onlineUsers.get(gameRoom.players.player1.username).status = 'free';
        }
        if (onlineUsers.has(gameRoom.players.player2.username)) {
          onlineUsers.get(gameRoom.players.player2.username).status = 'free';
        }
        io.emit('updateOnlineUsers', Array.from(onlineUsers.values()));
      }
    }
  });

  socket.on('getLeaderboard', () => {
    const leaderboard = Array.from(userStats.values())
      .map(user => ({
        ...user,
        winrate: user.gamesPlayed > 0 ? ((user.wins / user.gamesPlayed) * 100).toFixed(1) : 0
      }))
      .sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        if (b.wins !== a.wins) return b.wins - a.wins;
        return b.winrate - a.winrate;
      });

    socket.emit('leaderboardData', leaderboard);
  });

  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      onlineUsers.delete(user.username);
      users.delete(socket.id);
      io.emit('updateOnlineUsers', Array.from(onlineUsers.values()));
      console.log(`User ${user.username} disconnected`);
    }
  });

  function endGame(roomId, leftPlayer = null) {
    const gameRoom = gameRooms.get(roomId);
    if (!gameRoom) return;

    gameRoom.status = 'finished';

    const player1 = gameRoom.players.player1;
    const player2 = gameRoom.players.player2;

    let winner, loser;
    
    if (leftPlayer) {
      winner = player1.username === leftPlayer ? player2 : player1;
      loser = player1.username === leftPlayer ? player1 : player2;
    } else {
      winner = player1.score > player2.score ? player1 : player2;
      loser = player1.score > player2.score ? player2 : player1;
      
      if (player1.score === player2.score) {
        winner = null;
      }
    }

    // Update stats
    if (winner) {
      const winnerStats = userStats.get(winner.username);
      winnerStats.wins++;
      winnerStats.totalPoints += winner.score;
      winnerStats.gamesPlayed++;
      
      // Update online user if still connected
      if (onlineUsers.has(winner.username)) {
        onlineUsers.get(winner.username).wins = winnerStats.wins;
        onlineUsers.get(winner.username).totalPoints = winnerStats.totalPoints;
      }

      const loserStats = userStats.get(loser.username);
      loserStats.losses++;
      loserStats.totalPoints += loser.score;
      loserStats.gamesPlayed++;
      
      // Update online user if still connected
      if (onlineUsers.has(loser.username)) {
        onlineUsers.get(loser.username).losses = loserStats.losses;
        onlineUsers.get(loser.username).totalPoints = loserStats.totalPoints;
      }
    } else {
      // Draw
      [player1, player2].forEach(player => {
        const stats = userStats.get(player.username);
        stats.totalPoints += player.score;
        stats.gamesPlayed++;
        
        // Update online user if still connected
        if (onlineUsers.has(player.username)) {
          onlineUsers.get(player.username).totalPoints = stats.totalPoints;
        }
      });
    }

    const result = {
      player1: {
        username: player1.username,
        score: player1.score,
        words: player1.words
      },
      player2: {
        username: player2.username,
        score: player2.score,
        words: player2.words
      },
      winner: winner ? winner.username : 'Hòa',
      leftPlayer
    };

    io.to(player1.socketId).emit('gameEnd', result);
    io.to(player2.socketId).emit('gameEnd', result);

    io.emit('updateOnlineUsers', Array.from(onlineUsers.values()));
  }
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server đang chạy trên port ${PORT}`);
});
