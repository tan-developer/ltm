import React, { useEffect, useState } from 'react';
import './Leaderboard.css';

function Leaderboard({ socket, onBack }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [sortBy, setSortBy] = useState('totalPoints'); // totalPoints, wins, winrate

  useEffect(() => {
    socket.emit('getLeaderboard');

    socket.on('leaderboardData', (data) => {
      setLeaderboard(data);
    });

    return () => {
      socket.off('leaderboardData');
    };
  }, [socket]);

  const getSortedLeaderboard = () => {
    const sorted = [...leaderboard];
    switch (sortBy) {
      case 'totalPoints':
        return sorted.sort((a, b) => b.totalPoints - a.totalPoints);
      case 'wins':
        return sorted.sort((a, b) => b.wins - a.wins);
      case 'winrate':
        return sorted.sort((a, b) => parseFloat(b.winrate) - parseFloat(a.winrate));
      default:
        return sorted;
    }
  };

  const getMedal = (index) => {
    switch (index) {
      case 0:
        return '🥇';
      case 1:
        return '🥈';
      case 2:
        return '🥉';
      default:
        return `#${index + 1}`;
    }
  };

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-box">
        <div className="leaderboard-header">
          <h2>📊 Bảng Xếp Hạng</h2>
          <button className="btn btn-secondary" onClick={onBack}>
            ⬅️ Quay Lại
          </button>
        </div>

        <div className="sort-options">
          <label>Sắp xếp theo:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="totalPoints">Tổng Điểm</option>
            <option value="wins">Số Trận Thắng</option>
            <option value="winrate">Tỷ Lệ Thắng</option>
          </select>
        </div>

        <div className="leaderboard-content">
          {leaderboard.length === 0 ? (
            <p className="no-data">Chưa có dữ liệu xếp hạng</p>
          ) : (
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Hạng</th>
                  <th>Tên</th>
                  <th>Tổng Điểm</th>
                  <th>Trận Thắng</th>
                  <th>Trận Thua</th>
                  <th>Tổng Trận</th>
                  <th>Tỷ Lệ Thắng</th>
                </tr>
              </thead>
              <tbody>
                {getSortedLeaderboard().map((player, index) => (
                  <tr key={player.username} className={index < 3 ? 'top-player' : ''}>
                    <td className="rank-cell">
                      <span className="rank">{getMedal(index)}</span>
                    </td>
                    <td className="name-cell">{player.username}</td>
                    <td className="points-cell">{player.totalPoints}</td>
                    <td className="wins-cell">{player.wins}</td>
                    <td className="losses-cell">{player.losses}</td>
                    <td>{player.gamesPlayed}</td>
                    <td className="winrate-cell">{player.winrate}%</td>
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

export default Leaderboard;
