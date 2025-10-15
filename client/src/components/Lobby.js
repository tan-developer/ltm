import React from 'react';
import './Lobby.css';

function Lobby({ user, onlineUsers, onChallenge, onShowLeaderboard }) {
  const getStatusText = (status) => {
    switch (status) {
      case 'free':
        return '🟢 Rảnh';
      case 'busy':
        return '🟡 Bận';
      case 'ingame':
        return '🔴 Đang chơi';
      default:
        return status;
    }
  };

  const canChallenge = (targetUser) => {
    return targetUser.username !== user.username && 
           targetUser.status === 'free' && 
           user.status === 'free';
  };

  return (
    <div className="lobby-container">
      <div className="lobby-header">
        <div className="user-info">
          <h2>Xin chào, <span className="username">{user.username}</span>!</h2>
          <div className="user-stats">
            <span>🏆 Điểm: {user.totalPoints}</span>
            <span>✅ Thắng: {user.wins}</span>
            <span>❌ Thua: {user.losses}</span>
          </div>
        </div>
        <button className="btn btn-secondary" onClick={onShowLeaderboard}>
          📊 Bảng Xếp Hạng
        </button>
      </div>

      <div className="lobby-content">
        <h3>Người chơi đang online ({onlineUsers.length})</h3>
        <div className="users-list">
          {onlineUsers.length === 0 ? (
            <p className="no-users">Không có người chơi nào online</p>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Tên</th>
                  <th>Điểm</th>
                  <th>Thắng/Thua</th>
                  <th>Trạng thái</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {onlineUsers.map((targetUser) => (
                  <tr 
                    key={targetUser.username}
                    className={targetUser.username === user.username ? 'current-user' : ''}
                  >
                    <td className="username-cell">
                      {targetUser.username}
                      {targetUser.username === user.username && ' (Bạn)'}
                    </td>
                    <td>{targetUser.totalPoints}</td>
                    <td>{targetUser.wins}/{targetUser.losses}</td>
                    <td>
                      <span className={`status status-${targetUser.status}`}>
                        {getStatusText(targetUser.status)}
                      </span>
                    </td>
                    <td>
                      {canChallenge(targetUser) ? (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => onChallenge(targetUser.username)}
                        >
                          ⚔️ Thách Đấu
                        </button>
                      ) : (
                        <span className="disabled-text">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Lobby;
