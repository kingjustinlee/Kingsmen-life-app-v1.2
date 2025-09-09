import React, { useState, useEffect } from 'react';
import './index.css';

export default function StepTracker() {
  const [stepData, setStepData] = useState(() => {
    const saved = localStorage.getItem('stepTrackerData');
    return saved ? JSON.parse(saved) : {};
  });

  const [todaySteps, setTodaySteps] = useState(0);
  const [goal, setGoal] = useState(10000);
  const [activeTab, setActiveTab] = useState('Day');
  const [showAddSteps, setShowAddSteps] = useState(false);
  const [manualEntry, setManualEntry] = useState('');
  const [weeklyData, setWeeklyData] = useState([]);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setTodaySteps(stepData[today] || 0);
    calculateWeeklyData();
  }, [stepData, today]);

  useEffect(() => {
    localStorage.setItem('stepTrackerData', JSON.stringify(stepData));
    window.dispatchEvent(new Event('storage'));
  }, [stepData]);

  const updateSteps = (steps) => {
    const newStepData = {
      ...stepData,
      [today]: steps
    };
    setStepData(newStepData);
    setTodaySteps(steps);
  };

  const addManualSteps = () => {
    if (manualEntry) {
      const additionalSteps = parseInt(manualEntry);
      const newTotal = todaySteps + additionalSteps;
      updateSteps(newTotal);
      setManualEntry('');
      setShowAddSteps(false);
    }
  };

  const calculateWeeklyData = () => {
    const weekData = [];
    // Start on Sunday (0) and go to Saturday (6)
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      // Calculate days from last Sunday
      const daysFromSunday = currentDay - i;
      date.setDate(date.getDate() - daysFromSunday);
      const dateString = date.toISOString().split('T')[0];
      const steps = stepData[dateString] || 0;
      weekData.push({
        date: dateString,
        steps,
        dayName: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][date.getDay()]
      });
    }
    setWeeklyData(weekData);
  };

  const progress = Math.min((todaySteps / goal) * 100, 100);
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const calculateCaloriesBurned = () => {
    return Math.round(todaySteps * 0.04);
  };

  const calculateDistance = () => {
    return (todaySteps / 2000).toFixed(1);
  };

  const getCurrentStreak = () => {
    let streak = 0;
    const sortedDates = Object.keys(stepData).sort().reverse();
    
    for (const date of sortedDates) {
      if (stepData[date] >= goal) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const getActiveTime = () => {
    const activeMinutes = Math.round(todaySteps / 100);
    const hours = Math.floor(activeMinutes / 60);
    const minutes = activeMinutes % 60;
    return hours > 0 ? `${hours}.${Math.round(minutes/6)}` : `0.${Math.round(minutes/6)}`;
  };

  const getWeeklyTotal = () => {
    return weeklyData.reduce((sum, day) => sum + day.steps, 0);
  };

  const getWeeklyAverage = () => {
    if (weeklyData.length === 0) return 0;
    return Math.round(getWeeklyTotal() / weeklyData.length);
  };

  return (
    <div className="step-tracker-app">
      {/* Logo at top */}
      <div className="step-tracker-logo-container">
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="step-tracker-logo"
        />
      </div>
      
      {/* Header */}
      <div className="step-header-bar">
        <button onClick={() => window.location.reload()} className="step-back-btn">
          ←
        </button>
        
        <div className="step-tabs-container">
          {['Day', 'Week', 'Month'].map(tab => (
            <button
              key={tab}
              className={`step-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <button 
          onClick={() => setShowAddSteps(true)}
          className="step-add-btn"
        >
          +
        </button>
      </div>

      {/* Day View */}
      {activeTab === 'Day' && (
        <div className="step-day-view">
          {/* Main Circle */}
          <div className="step-circle-section">
            <div className="step-circle-wrapper">
              <svg width="280" height="280" viewBox="0 0 280 280" className="step-progress-svg">
                <circle
                  cx="140"
                  cy="140"
                  r="120"
                  stroke="#2C2C2E"
                  strokeWidth="20"
                  fill="transparent"
                />
                <circle
                  cx="140"
                  cy="140"
                  r="120"
                  stroke="#B8860B"
                  strokeWidth="20"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  transform="rotate(-90 140 140)"
                  className="step-progress-ring"
                />
              </svg>
              
              <div className="step-circle-content">
                <div className="step-today-label">Today</div>
                <div className="step-count-large">{todaySteps.toLocaleString()}</div>
                <div className="step-goal-text">of {goal.toLocaleString()} steps</div>
              </div>
            </div>
          </div>

          {/* Metrics Row */}
          {/* Manual Add Steps Button */}
          <button 
            onClick={() => setShowAddSteps(true)}
            className="new-task-btn-kingsmen"
            style={{
              background: 'rgba(184, 134, 11, 0.2)',
              border: '2px solid #B8860B',
              color: '#B8860B',
              padding: '10px 16px',
              borderRadius: '25px',
              fontSize: '0.9rem',
              fontWeight: '600',
              margin: '20px auto 30px auto',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease',
              flexShrink: '0',
              cursor: 'pointer'
            }}
          >
            Add Steps
            <span style={{
              background: '#B8860B',
              color: '#000000',
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.8rem',
              fontWeight: 'bold'
            }}>+</span>
          </button>

          <div className="step-metrics-grid">
            <div className="step-metrics-row">
              <div className="step-metric-card">
                <div className="metric-icon">📈</div>
                <div className="metric-value">{getCurrentStreak()}</div>
                <div className="metric-label">Streak</div>
              </div>
              
              <div className="step-metric-card">
                <div className="metric-icon">🔥</div>
                <div className="metric-value">{calculateCaloriesBurned()}</div>
                <div className="metric-label">kcal</div>
              </div>
            </div>
            
            <div className="step-metrics-row">
              <div className="step-metric-card">
                <div className="metric-value">{calculateDistance()}</div>
                <div className="metric-label">mi</div>
              </div>
              
              <div className="step-metric-card">
                <div className="metric-value">{getActiveTime()}</div>
                <div className="metric-label">h</div>
              </div>
            </div>
          </div>

          {/* Daily Bar Chart */}
          <div className="step-daily-chart-section">
            <div className="step-chart-header">
              <h3>This Week</h3>
            </div>
            
            <div className="step-bar-chart-days">
              {weeklyData.map((day, index) => {
                const isToday = day.date === today;
                return (
                  <div key={index} className={`step-bar-day-label ${isToday ? 'today' : ''}`}>
                    {day.dayName}
                  </div>
                );
              })}
            </div>
            
            <div className="step-bar-chart-container">
              {weeklyData.map((day, index) => {
                const maxSteps = Math.max(...weeklyData.map(d => d.steps), goal);
                const height = Math.max((day.steps / maxSteps) * 120, 4);
                const isToday = day.date === today;
                const goalMet = day.steps >= goal;
                
                return (
                  <div key={index} className="step-bar-item">
                    <div className="step-count-above">{day.steps > 0 ? day.steps.toLocaleString() : ''}</div>
                    <div 
                      className={`step-bar ${isToday ? 'today-bar' : ''} ${goalMet ? 'goal-met' : ''}`}
                      style={{ height: `${height}px` }}
                    >
                      <div className="step-bar-fill"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Week View */}
      {activeTab === 'Week' && (
        <div className="step-week-view">
          <div className="week-header-section">
            <div className="week-total-display">
              <div className="week-total-number">{getWeeklyTotal().toLocaleString()}</div>
              <div className="week-total-label">Last Week</div>
            </div>
            <div className="week-average-badge">
              <span className="avg-label">AVG</span>
              <span className="avg-number">{getWeeklyAverage().toLocaleString()}</span>
              <span className="avg-icon">⚡</span>
            </div>
          </div>
          
          <div className="week-day-headers">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
              <div key={index} className="week-day-header">{day}</div>
            ))}
          </div>
          
          <div className="week-bars-section">
            {weeklyData.map((day, index) => {
              const maxSteps = Math.max(...weeklyData.map(d => d.steps), goal);
              const height = Math.max((day.steps / maxSteps) * 200, 20);
              const goalMet = day.steps >= goal;
              
              return (
                <div key={index} className="week-bar-container">
                  {goalMet && (
                    <div className="goal-star-badge">⭐</div>
                  )}
                  <div className="week-step-number">{day.steps.toLocaleString()}</div>
                  <div 
                    className={`week-bar ${goalMet ? 'goal-achieved' : ''}`}
                    style={{ height: `${height}px` }}
                  >
                    <div className="bar-fill-inner"></div>
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Week Metrics */}
          <div className="step-metrics-grid">
            <div className="step-metric-card">
              <div className="metric-icon">📈</div>
              <div className="metric-value">{getCurrentStreak()}</div>
              <div className="metric-label">Streak</div>
            </div>
            
            <div className="step-metric-card">
              <div className="metric-icon">🔥</div>
              <div className="metric-value">{Math.round(getWeeklyTotal() * 0.04)}</div>
              <div className="metric-label">kcal</div>
            </div>
            
            <div className="step-metric-card">
              <div className="metric-value">{(getWeeklyTotal() / 2000).toFixed(1)}</div>
              <div className="metric-label">mi</div>
            </div>
            
            <div className="step-metric-card">
              <div className="metric-value">{Math.round(getWeeklyTotal() / 100 / 60)}</div>
              <div className="metric-label">h</div>
            </div>
          </div>
        </div>
      )}

      {/* Add Steps Modal */}
      {showAddSteps && (
        <div className="add-steps-overlay">
          <div className="add-steps-modal">
            <div className="modal-header">
              <h3>Add Steps</h3>
              <button onClick={() => setShowAddSteps(false)} className="modal-close">×</button>
            </div>
            
            <div className="manual-entry-section">
              <input
                type="number"
                value={manualEntry}
                onChange={(e) => setManualEntry(e.target.value)}
                placeholder="Enter steps"
                className="manual-steps-input"
              />
              
              <div className="quick-add-buttons">
                <button onClick={() => setManualEntry('1000')}>+1K</button>
                <button onClick={() => setManualEntry('2500')}>+2.5K</button>
                <button onClick={() => setManualEntry('5000')}>+5K</button>
              </div>
              
              <button onClick={addManualSteps} className="add-steps-confirm">
                Add Steps
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Back Button */}
      <button onClick={() => window.location.reload()} className="back-btn-modern">
        ← Back to Main
      </button>
    </div>
  );
}