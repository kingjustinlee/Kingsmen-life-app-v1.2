import React, { useState, useEffect } from 'react';
import './index.css';

export default function FastingTracker({ onBack }) {
  const [fastingData, setFastingData] = useState(() => {
    const saved = localStorage.getItem('fastingData');
    return saved ? JSON.parse(saved) : {
      isActive: false,
      startTime: null,
      duration: 16, // hours
      completedFasts: []
    };
  });

  const [currentTime, setCurrentTime] = useState(new Date());
  const [showEditTime, setShowEditTime] = useState(false);
  const [editStartTime, setEditStartTime] = useState('');
  const [editStartDate, setEditStartDate] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('fastingData', JSON.stringify(fastingData));
    
    // Save completed days for calendar integration
    if (fastingData.completedFasts.length > 0) {
      const completedDays = fastingData.completedFasts.map(fast => 
        new Date(fast.startTime).toISOString().split('T')[0]
      );
      localStorage.setItem('fastingCompletedDays', JSON.stringify(completedDays));
      // Trigger storage event for calendar
      window.dispatchEvent(new Event('storage'));
    }
  }, [fastingData]);

  const startFast = () => {
    setFastingData({
      ...fastingData,
      isActive: true,
      startTime: new Date().toISOString()
    });
  };

  const endFast = () => {
    const today = new Date().toISOString().split('T')[0];
    const completedFast = {
      startTime: fastingData.startTime,
      endTime: new Date().toISOString(),
      duration: fastingData.duration
    };
    
    const newFastingData = {
      ...fastingData,
      isActive: false,
      startTime: null,
      completedFasts: [...fastingData.completedFasts, completedFast]
    };
    
    setFastingData(newFastingData);
    
    // Update completed fasting days immediately
    const completedDays = [...(JSON.parse(localStorage.getItem('fastingCompletedDays') || '[]')), today];
    localStorage.setItem('fastingCompletedDays', JSON.stringify(completedDays));
    
    // Trigger calendar updates
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('storageUpdate'));
  };

  const handleEditStartTime = () => {
    if (fastingData.startTime) {
      const startDate = new Date(fastingData.startTime);
      setEditStartDate(startDate.toISOString().split('T')[0]);
      setEditStartTime(startDate.toTimeString().slice(0, 5));
      setShowEditTime(true);
    }
  };

  const saveEditedStartTime = () => {
    if (editStartTime && editStartDate) {
      const combinedDateTime = `${editStartDate}T${editStartTime}:00`;
      const newStartTime = new Date(combinedDateTime).toISOString();
      
      setFastingData({
        ...fastingData,
        startTime: newStartTime
      });
      
      setShowEditTime(false);
      setEditStartTime('');
      setEditStartDate('');
    }
  };

  const cancelEditTime = () => {
    setShowEditTime(false);
    setEditStartTime('');
    setEditStartDate('');
  };

  const getTimeElapsed = () => {
    if (!fastingData.isActive || !fastingData.startTime) return { hours: 0, minutes: 0, seconds: 0 };
    
    const start = new Date(fastingData.startTime);
    const elapsed = currentTime - start;
    
    const hours = Math.floor(elapsed / (1000 * 60 * 60));
    const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((elapsed % (1000 * 60)) / 1000);
    
    return { hours, minutes, seconds };
  };

  const getProgress = () => {
    if (!fastingData.isActive || !fastingData.startTime) return 0;
    
    const start = new Date(fastingData.startTime);
    const elapsed = currentTime - start;
    const totalDuration = fastingData.duration * 60 * 60 * 1000;
    
    return Math.min((elapsed / totalDuration) * 100, 100);
  };

  const getFastingPhase = (elapsedHours) => {
    if (elapsedHours < 4) {
      return {
        phase: "Digestion Phase",
        description: "Your body is processing your last meal and storing energy. You're off to a great start!",
        icon: "🍽️"
      };
    } else if (elapsedHours < 12) {
      return {
        phase: "Fat Burning Phase",
        description: "Your body is starting to burn stored fat for energy. Keep going strong!",
        icon: "🔥"
      };
    } else if (elapsedHours < 18) {
      return {
        phase: "Ketosis Phase",
        description: "Your body is in full fat-burning mode and producing ketones. You're crushing it!",
        icon: "⚡"
      };
    } else {
      return {
        phase: "Deep Ketosis",
        description: "Maximum fat burning and cellular repair. You're in the elite zone!",
        icon: "🏆"
      };
    }
  };

  const formatTime = (hours, minutes, seconds) => {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).toUpperCase();
  };

  const timeElapsed = getTimeElapsed();
  const progress = getProgress();
  const phase = getFastingPhase(timeElapsed.hours);
  const isCompleted = progress >= 100;

  return (
    <div className="fasting-tracker-modern">
      <img 
        src="Kingsmen Gold Overlay.png"
        alt="Kingsmen Logo"
        className="fasting-logo-centered"
      />
      
      <div className="fasting-main">
        {fastingData.isActive ? (
          <>
            {/* Large Circular Timer */}
            <div className="fasting-timer-circle">
              <svg width="280" height="280" viewBox="0 0 280 280">
                <circle
                  cx="140"
                  cy="140"
                  r="120"
                  stroke="#2C2C2E"
                  strokeWidth="12"
                  fill="transparent"
                />
                <circle
                  cx="140"
                  cy="140"
                  r="120"
                  stroke="#B8860B"
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={`${(progress / 100) * 754} 754`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  transform="rotate(-90 140 140)"
                  style={{ transition: 'stroke-dasharray 0.5s ease' }}
                />
              </svg>
              <div className="timer-center">
                <div className="elapsed-time">
                  {formatTime(timeElapsed.hours, timeElapsed.minutes, timeElapsed.seconds)}
                </div>
                <div className="elapsed-label">
                  ELAPSED ({Math.round(progress)}%)
                </div>
              </div>
            </div>

            {/* Phase Information */}
            <div className="fasting-phase-container">
              <div className="phase-card">
                <div className="phase-icon">{phase.icon}</div>
                <div className="phase-content">
                  <div className="phase-title">{phase.phase}</div>
                  <div className="phase-description">{phase.description}</div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="fasting-timeline">
              <div className="timeline-item">
                <div className="timeline-label">STARTED</div>
                <div className="timeline-time">{formatDateTime(fastingData.startTime)}</div>
              </div>
              <div className="timeline-progress">
                <div className="timeline-bar">
                  <div className="timeline-fill" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="timeline-label">{fastingData.duration}H GOAL</div>
                <div className="timeline-time">
                  {formatDateTime(new Date(new Date(fastingData.startTime).getTime() + fastingData.duration * 60 * 60 * 1000).toISOString())}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="fasting-actions">
              <button 
                onClick={handleEditStartTime} 
                className="edit-time-btn"
                style={{ margin: '0 auto', display: 'block', transform: 'translateX(-20%)' }}
              >
                Edit Start Time
              </button>
              <button onClick={endFast} className="end-fast-btn-modern">
                End Fast
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Start Fast Interface */}
            <div className="start-fast-interface">
              <div className="fasting-timer-circle inactive">
                <svg width="280" height="280" viewBox="0 0 280 280">
                  <circle
                    cx="140"
                    cy="140"
                    r="120"
                    stroke="#2C2C2E"
                    strokeWidth="12"
                    fill="transparent"
                  />
                </svg>
                <div className="timer-center">
                  <div className="start-message">Ready to Start</div>
                  <div className="duration-display">{fastingData.duration} Hour Fast</div>
                </div>
              </div>

              {/* Duration Selector */}
              <div className="duration-selector-modern">
                <div className="duration-options">
                  {[12, 16, 18, 20, 24].map(hours => (
                    <button
                      key={hours}
                      className={`duration-option ${fastingData.duration === hours ? 'active' : ''}`}
                      onClick={() => setFastingData({...fastingData, duration: hours})}
                    >
                      {hours}h
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={startFast} className="start-fast-btn-modern">
                Start Fast
              </button>
            </div>
          </>
        )}

        {/* Stats */}
        <div className="fasting-stats-modern">
          <div className="stat-card-fasting">
            <div className="stat-number">{fastingData.completedFasts.length}</div>
            <div className="stat-label">Completed Fasts</div>
          </div>
        </div>
      </div>

      {/* Previous Fasts History */}
      <div className="fasting-history-section">
        <h2 className="history-title">Previous Fasts</h2>
        {fastingData.completedFasts.length > 0 ? (
          <div className="fasts-list">
            {fastingData.completedFasts
              .slice(-7) // Show last 7 fasts
              .reverse() // Most recent first
              .map((fast, index) => {
                const startDate = new Date(fast.startTime);
                const endDate = new Date(fast.endTime);
                const actualDuration = (endDate - startDate) / (1000 * 60 * 60); // hours
                const goalMet = actualDuration >= fast.duration;
                
                return (
                  <div key={index} className="fast-history-item">
                    <div className="fast-date-section">
                      <div className="fast-date">
                        {startDate.toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </div>
                      <div className="fast-time-range">
                        {startDate.toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit', 
                          hour12: true 
                        })} - {endDate.toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit', 
                          hour12: true 
                        })}
                      </div>
                    </div>
                    
                    <div className="fast-metrics">
                      <div className="fast-duration">
                        <span className="metric-value">{actualDuration.toFixed(1)}h</span>
                        <span className="metric-label">Actual</span>
                      </div>
                      <div className="fast-goal">
                        <span className="metric-value">{fast.duration}h</span>
                        <span className="metric-label">Goal</span>
                      </div>
                      <div className={`fast-status ${goalMet ? 'success' : 'partial'}`}>
                        {goalMet ? '✓' : '○'}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="no-fasts-message">
            <div className="no-fasts-icon">🍽️</div>
            <p>No completed fasts yet. Start your first fast to see your history here!</p>
          </div>
        )}
        
        {fastingData.completedFasts.length > 0 && (
          <div className="fasting-summary-stats">
            <div className="summary-stat">
              <span className="summary-number">{fastingData.completedFasts.length}</span>
              <span className="summary-label">Total Fasts</span>
            </div>
            <div className="summary-stat">
              <span className="summary-number">
                {(fastingData.completedFasts.reduce((sum, fast) => {
                  const duration = (new Date(fast.endTime) - new Date(fast.startTime)) / (1000 * 60 * 60);
                  return sum + duration;
                }, 0) / fastingData.completedFasts.length).toFixed(1)}h
              </span>
              <span className="summary-label">Avg Duration</span>
            </div>
            <div className="summary-stat">
              <span className="summary-number">
                {Math.round((fastingData.completedFasts.filter(fast => {
                  const actualDuration = (new Date(fast.endTime) - new Date(fast.startTime)) / (1000 * 60 * 60);
                  return actualDuration >= fast.duration;
                }).length / fastingData.completedFasts.length) * 100)}%
              </span>
              <span className="summary-label">Success Rate</span>
            </div>
          </div>
        )}
      </div>

      <button onClick={onBack} className="back-btn-modern">
        ← Back to Main
      </button>
      {/* Edit Start Time Modal */}
      {showEditTime && (
        <div className="edit-time-modal-overlay">
          <div className="edit-time-modal">
            <h3>Edit Fast Start</h3>
            <p>When did you actually start your fast?</p>
            
            <div className="edit-input-group">
              <label>Date:</label>
              <input
                type="date"
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="edit-input"
              />
            </div>
            
            <div className="edit-input-group">
              <label>Time:</label>
              <input
                type="time"
                value={editStartTime}
                onChange={(e) => setEditStartTime(e.target.value)}
                className="edit-input"
              />
            </div>
            
            <div className="edit-modal-actions">
              <button onClick={cancelEditTime} className="edit-cancel-btn">
                Cancel
              </button>
              <button onClick={saveEditedStartTime} className="edit-save-btn">
                Update Fast
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}