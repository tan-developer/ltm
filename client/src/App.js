import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Login from './components/Login';
import Lobby from './components/Lobby';
import Game from './components/Game';
import Leaderboard from './components/Leaderboard';
import './App.css';

const socket = io('http://localhost:5001');

function App() {
  const [currentView, setCurrentView] = useState('login'); // login, lobby, game, leaderboard
  const [user, setUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [gameData, setGameData] = useState(null);
  const [challengeRequest, setChallengeRequest] = useState(null);

  useEffect(() => {
    socket.on('loginSuccess', (userData) => {
      setUser(userData);
      setCurrentView('lobby');
    });

    socket.on('loginError', (message) => {
      alert(message);
    });

    socket.on('updateOnlineUsers', (users) => {
      setOnlineUsers(users);
    });

    socket.on('challengeReceived', ({ challenger, challengerSocket }) => {
      setChallengeRequest({ challenger, challengerSocket });
    });

    socket.on('challengeRejected', (rejectedBy) => {
      alert(`${rejectedBy} đã từ chối thách đấu`);
    });

    socket.on('gameStart', (data) => {
      setGameData(data);
      setCurrentView('game');
      setChallengeRequest(null);
    });

    socket.on('opponentLeft', (username) => {
      alert(`${username} đã rời khỏi trận đấu`);
      setCurrentView('lobby');
      setGameData(null);
    });

    socket.on('matchEnded', () => {
      setCurrentView('lobby');
      setGameData(null);
    });

    return () => {
      socket.off('loginSuccess');
      socket.off('loginError');
      socket.off('updateOnlineUsers');
      socket.off('challengeReceived');
      socket.off('challengeRejected');
      socket.off('gameStart');
      socket.off('opponentLeft');
      socket.off('matchEnded');
    };
  }, []);

  const handleLogin = (username) => {
    socket.emit('login', username);
  };

  const handleChallenge = (challengedUser) => {
    socket.emit('challenge', {
      challenger: user.username,
      challenged: challengedUser
    });
  };

  const handleAcceptChallenge = () => {
    socket.emit('acceptChallenge', {
      challenger: challengeRequest.challenger,
      challenged: user.username
    });
    setChallengeRequest(null);
  };

  const handleRejectChallenge = () => {
    socket.emit('rejectChallenge', {
      challenger: challengeRequest.challenger,
      challenged: user.username
    });
    setChallengeRequest(null);
  };

  const showLeaderboard = () => {
    setCurrentView('leaderboard');
  };

  const backToLobby = () => {
    setCurrentView('lobby');
  };

  return (
    <div className="App">
      <div className="app-header">
        <h1>🏆 GAME VUA TIẾNG VIỆT 🏆</h1>
        <p className="team-name">Nhóm 4</p>
      </div>

      {currentView === 'login' && (
        <Login onLogin={handleLogin} />
      )}

      {currentView === 'lobby' && (
        <Lobby
          user={user}
          onlineUsers={onlineUsers}
          onChallenge={handleChallenge}
          onShowLeaderboard={showLeaderboard}
        />
      )}

      {currentView === 'game' && gameData && (
        <Game
          socket={socket}
          user={user}
          gameData={gameData}
          onBackToLobby={backToLobby}
        />
      )}

      {currentView === 'leaderboard' && (
        <Leaderboard
          socket={socket}
          onBack={backToLobby}
        />
      )}

      {challengeRequest && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Thách Đấu!</h2>
            <p><strong>{challengeRequest.challenger}</strong> muốn thách đấu với bạn</p>
            <div className="modal-buttons">
              <button className="btn btn-success" onClick={handleAcceptChallenge}>
                Chấp Nhận
              </button>
              <button className="btn btn-danger" onClick={handleRejectChallenge}>
                Từ Chối
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
