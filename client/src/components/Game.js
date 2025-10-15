import React, { useState, useEffect } from 'react';
import './Game.css';

function Game({ socket, user, gameData, onBackToLobby }) {
  const [currentWord, setCurrentWord] = useState('');
  const [submittedWords, setSubmittedWords] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(gameData.duration);
  const [message, setMessage] = useState('');
  const [gameEnded, setGameEnded] = useState(false);
  const [gameResult, setGameResult] = useState(null);
  const [availableLetters, setAvailableLetters] = useState([...gameData.letters]);
  const [selectedIndices, setSelectedIndices] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    socket.on('wordResult', ({ success, word, score: newScore, message: msg }) => {
      setMessage(msg);
      setTimeout(() => setMessage(''), 3000);

      if (success) {
        setSubmittedWords((prev) => [...prev, word]);
        setScore(newScore);
        setCurrentWord('');
        setSelectedIndices([]);
      }
    });

    socket.on('gameEnd', (result) => {
      setGameEnded(true);
      setGameResult(result);
    });

    return () => {
      socket.off('wordResult');
      socket.off('gameEnd');
    };
  }, [socket]);

  const handleLetterClick = (letter, index) => {
    if (selectedIndices.includes(index)) return; // Prevent reusing the same letter
    
    setCurrentWord((prev) => prev + letter);
    setSelectedIndices((prev) => [...prev, index]);
  };

  const handleClearWord = () => {
    setCurrentWord('');
    setSelectedIndices([]);
  };

  const handleSubmitWord = () => {
    if (currentWord.length < 2) {
      setMessage('Từ phải có ít nhất 2 chữ cái');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    socket.emit('submitWord', {
      roomId: gameData.roomId,
      word: currentWord,
      username: user.username
    });
  };

  const handleLeaveGame = () => {
    if (window.confirm('Bạn có chắc muốn thoát? Bạn sẽ thua trận này.')) {
      socket.emit('leaveGame', {
        roomId: gameData.roomId,
        username: user.username
      });
      onBackToLobby();
    }
  };

  const handlePlayAgain = (response) => {
    socket.emit('playAgainResponse', {
      roomId: gameData.roomId,
      username: user.username,
      response
    });
  };

  if (gameEnded && gameResult) {
    return (
      <div className="game-result-container">
        <div className="result-box">
          <h2>🎮 Kết Quả Trận Đấu 🎮</h2>
          
          <div className="result-summary">
            {gameResult.leftPlayer ? (
              <div className="winner-announcement">
                <h3>🏆 {gameResult.leftPlayer} đã rời khỏi trận đấu</h3>
                <p>Người còn lại chiến thắng!</p>
              </div>
            ) : gameResult.winner === 'Hòa' ? (
              <div className="winner-announcement">
                <h3>🤝 Trận Đấu Hòa!</h3>
              </div>
            ) : (
              <div className="winner-announcement">
                <h3>🏆 Người Chiến Thắng: {gameResult.winner}!</h3>
              </div>
            )}
          </div>

          <div className="players-result">
            <div className="player-result">
              <h4>{gameResult.player1.username}</h4>
              <p className="result-score">Điểm: {gameResult.player1.score}</p>
              <div className="result-words">
                <strong>Các từ đã tạo:</strong>
                <div className="word-list">
                  {gameResult.player1.words.length > 0 ? (
                    gameResult.player1.words.map((word, idx) => (
                      <span key={idx} className="word-chip">{word}</span>
                    ))
                  ) : (
                    <span className="no-words">Không có từ nào</span>
                  )}
                </div>
              </div>
            </div>

            <div className="vs-divider">VS</div>

            <div className="player-result">
              <h4>{gameResult.player2.username}</h4>
              <p className="result-score">Điểm: {gameResult.player2.score}</p>
              <div className="result-words">
                <strong>Các từ đã tạo:</strong>
                <div className="word-list">
                  {gameResult.player2.words.length > 0 ? (
                    gameResult.player2.words.map((word, idx) => (
                      <span key={idx} className="word-chip">{word}</span>
                    ))
                  ) : (
                    <span className="no-words">Không có từ nào</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="result-actions">
            <h4>Bạn có muốn chơi tiếp không?</h4>
            <div className="action-buttons">
              <button className="btn btn-success" onClick={() => handlePlayAgain(true)}>
                ✅ Chơi Tiếp
              </button>
              <button className="btn btn-danger" onClick={() => handlePlayAgain(false)}>
                ❌ Không, Cảm Ơn
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-box">
        <div className="game-header">
          <div className="game-info">
            <h2>Đối thủ: <span className="opponent">{gameData.opponent}</span></h2>
            <div className="game-stats">
              <span className="timer">⏱️ {timeLeft}s</span>
              <span className="score">🏆 Điểm: {score}</span>
            </div>
          </div>
          <button className="btn btn-danger" onClick={handleLeaveGame}>
            🚪 Thoát
          </button>
        </div>

        {message && (
          <div className={`message ${message.includes('hợp lệ') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <div className="letters-container">
          <h3>Các chữ cái có sẵn:</h3>
          <div className="letters-grid">
            {availableLetters.map((letter, index) => (
              <button
                key={index}
                className={`letter-btn ${selectedIndices.includes(index) ? 'used' : ''}`}
                onClick={() => handleLetterClick(letter, index)}
                disabled={selectedIndices.includes(index)}
              >
                {selectedIndices.includes(index) ? '·' : letter}
              </button>
            ))}
          </div>
        </div>

        <div className="word-input-section">
          <h3>Từ hiện tại:</h3>
          <div className="word-display">
            {currentWord || 'Chọn các chữ cái để tạo từ...'}
          </div>
          <div className="word-actions">
            <button className="btn btn-secondary" onClick={handleClearWord}>
              🔄 Xóa
            </button>
            <button className="btn btn-primary" onClick={handleSubmitWord}>
              📤 Gửi
            </button>
          </div>
        </div>

        <div className="submitted-words-section">
          <h3>Các từ đã gửi ({submittedWords.length}):</h3>
          <div className="submitted-words-list">
            {submittedWords.length > 0 ? (
              submittedWords.map((word, index) => (
                <span key={index} className="submitted-word">
                  ✅ {word}
                </span>
              ))
            ) : (
              <p className="no-words-yet">Chưa có từ nào được gửi</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Game;
