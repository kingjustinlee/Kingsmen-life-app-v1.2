import React, { useState, useEffect } from "react";
import "./index.css";
import ProgressRing from "./ProgressRing.jsx";
import FriendManager from "./FriendManager.jsx";
import EncouragementModal from "./EncouragementModal.jsx";

const mockPlatoon = [
  { 
    id: 1,
    name: "Skyler", 
    avatar: "👊", 
    progress: { Body: true, Mind: true, Spirit: false, Financial: true, Nutrition: false },
    streak: 12,
    completionRate: 60,
    phone: "(555) 123-4567"
  },
  { 
    id: 2,
    name: "Nick", 
    avatar: "🦁", 
    progress: { Body: true, Mind: false, Spirit: true, Financial: false, Nutrition: true },
    streak: 8,
    completionRate: 60,
    phone: "(555) 234-5678"
  },
  { 
    id: 3,
    name: "Justin", 
    avatar: "🔥", 
    progress: { Body: true, Mind: true, Spirit: true, Financial: true, Nutrition: true },
    streak: 25,
    completionRate: 100,
    phone: "(555) 345-6789"
  },
  { 
    id: 4,
    name: "Kwan", 
    avatar: "🛡️", 
    progress: { Body: false, Mind: true, Spirit: true, Financial: false, Nutrition: false },
    streak: 5,
    completionRate: 40,
    phone: "(555) 456-7890"
  }
];

const getRank = (streak) => {
  if (streak >= 60) return "🟩 Captain";
  if (streak >= 45) return "🟨 Lieutenant";
  if (streak >= 30) return "🟥 Sergeant";
  if (streak >= 20) return "🟦 Corporal";
  if (streak >= 10) return "🟪 Private";
  if (streak >= 5) return "🟫 Recruit";
  return "🟫 Recruit";
};

const pillarColors = {
  Body: '#FF6B35',
  Mind: '#4ECDC4',
  Spirit: '#45B7D1',
  Financial: '#96CEB4',
  Nutrition: '#FFEAA7'
};
export default function Platoon() {
  const [view, setView] = useState("main"); // main, manage
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [platoonMembers, setPlatoonMembers] = useState(() => {
    const stored = localStorage.getItem("platoonMembers");
    return stored ? JSON.parse(stored) : mockPlatoon;
  });

  useEffect(() => {
    localStorage.setItem("platoonMembers", JSON.stringify(platoonMembers));
  }, [platoonMembers]);

  const handleEncourage = (friend) => {
    setSelectedFriend(friend);
    setShowEncouragement(true);
  };

  const handleSendEncouragement = (message) => {
    // Simulate sending message
    console.log(`Sending to ${selectedFriend.name}: ${message}`);
    // In a real app, this would send via SMS or push notification
    alert(`Message sent to ${selectedFriend.name}! 📱`);
  };

  const calculateTeamAverage = () => {
    const total = platoonMembers.reduce((sum, member) => sum + member.completionRate, 0);
    return Math.round(total / platoonMembers.length);
  };

  const getTopPerformer = () => {
    return platoonMembers.reduce((top, member) => 
      member.streak > top.streak ? member : top
    );
  };

  if (view === "manage") {
    return <FriendManager onBack={() => setView("main")} />;
  }

  return (
    <div className="platoon-view">
      <div className="platoon-header">
        <h2 className="section-title">Your Platoon</h2>
        <button 
          onClick={() => setView("manage")}
          className="manage-friends-btn"
        >
          + Add Friends
        </button>
      </div>

      <div className="platoon-stats-top">
        <div className="stat-card-modern">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <span className="stat-number">{platoonMembers.length}</span>
            <span className="stat-label">Active Members</span>
          </div>
        </div>
        <div className="stat-card-modern">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <span className="stat-number">{calculateTeamAverage()}%</span>
            <span className="stat-label">Team Average</span>
          </div>
        </div>
        <div className="stat-card-modern">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <span className="stat-number">{getTopPerformer().streak}</span>
            <span className="stat-label">Top Streak</span>
          </div>
        </div>
      </div>

      <div className="platoon-list">
        {platoonMembers.map((member) => (
          <div key={member.id} className="platoon-member-tile">
            <div className="member-avatar-section">
              <div className="member-avatar">{member.avatar}</div>
            </div>
            
            <div className="member-info-section">
              <div className="member-name-row">
                <button 
                  className="member-name-btn"
                  onClick={() => handleEncourage(member)}
                >
                  {member.name} <span className="member-rank">{getRank(member.streak)}</span>
                </button>
                <div className="member-stats">
                  <span className="member-streak">🔥 {member.streak} <span className="stat-label-inline">Active Streak</span></span>
                  <span className="member-completion">{member.completionRate}% <span className="stat-label-inline">Completed</span></span>
                </div>
              </div>
              
              <div className="member-progress-rings">
                {Object.keys(member.progress).map((pillar) => (
                  <div key={pillar} className="member-mini-ring">
                    <div className="daily-progress-ring">
                      <svg width="35" height="35" viewBox="0 0 35 35">
                        <circle
                          cx="17.5"
                          cy="17.5"
                          r="14"
                          stroke="#2C2C2E"
                          strokeWidth="3"
                          fill="transparent"
                        />
                        {member.progress[pillar] && (
                          <circle
                            cx="17.5"
                            cy="17.5"
                            r="14"
                            stroke={pillarColors[pillar]}
                            strokeWidth="3"
                            fill="transparent"
                            strokeDasharray="87.96"
                            strokeDashoffset="0"
                            strokeLinecap="round"
                            transform="rotate(-90 17.5 17.5)"
                          />
                        )}
                        {member.progress[pillar] && (
                          <text
                            x="17.5"
                            y="21"
                            textAnchor="middle"
                            fontSize="12"
                            fill={pillarColors[pillar]}
                            fontWeight="bold"
                          >
                            ✓
                          </text>
                        )}
                      </svg>
                    </div>
                    <span className="member-pillar-label">{pillar.charAt(0)}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="member-action-section">
              <button 
                className="encourage-btn"
                onClick={() => handleEncourage(member)}
              >
                💪
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="motivation-section">
        <h3>Today's Challenge</h3>
        <div className="challenge-card">
          <div className="challenge-icon">🎯</div>
          <div className="challenge-content">
            <h4>Push Each Other Forward</h4>
            <p>Send encouragement to a friend who's building their streak. Your support could be the motivation they need today.</p>
          </div>
        </div>
      </div>
      
      <button onClick={() => window.location.reload()} className="back-btn-modern">
        ← Back to Main
      </button>

      {showEncouragement && selectedFriend && (
        <EncouragementModal
          friend={selectedFriend}
          onClose={() => setShowEncouragement(false)}
          onSend={handleSendEncouragement}
        />
      )}
    </div>
  );
}