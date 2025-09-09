import React, { useState, useEffect } from 'react';
import './index.css';

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState({
    pillars: {},
    streak: 0,
    longestStreak: 0,
    completedDays: [],
    fastingDays: [],
    pomodoroBlocks: 0,
    todaySteps: 0,
    todaySleep: null,
    journalData: {},
    waterIntake: 0,
    waterGoal: 96,
    fastingProgress: null
  });

  const [showJournalEntry, setShowJournalEntry] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    // Load all data from localStorage
    const loadDashboardData = () => {
      const completed = JSON.parse(localStorage.getItem('completed') || '{}');
      const streak = parseInt(localStorage.getItem('streak') || '0');
      const longestStreak = parseInt(localStorage.getItem('longestStreak') || '0');
      const completedDays = JSON.parse(localStorage.getItem('completedDays') || '[]');
      const fastingDays = JSON.parse(localStorage.getItem('fastingCompletedDays') || '[]');
      
      // Get today's pomodoro blocks
      const pomodoroData = JSON.parse(localStorage.getItem('dailyPomodoroBlocks') || '{}');
      const todayPomodoroBlocks = pomodoroData[today] || 0;
      
      // Get step data
      const stepData = JSON.parse(localStorage.getItem('stepTrackerData') || '{}');
      const todaySteps = stepData[today] || 0;
      
      // Get sleep data
      const sleepData = JSON.parse(localStorage.getItem('sleepTrackerData') || '{}');
      const todaySleep = sleepData[today] || null;

      // Get journal data
      const journalData = JSON.parse(localStorage.getItem('dailyJournalData') || '{}');
      const todayJournal = journalData[today] || {};

      // Get water data
      const waterData = JSON.parse(localStorage.getItem('dailyWaterIntake') || '{}');
      const todayWater = waterData[today] || 0;

      // Get fasting data
      const fastingData = JSON.parse(localStorage.getItem('fastingData') || '{}');
      let fastingProgress = null;
      let todayFastingCredit = false;
      
      if (fastingData.isActive && fastingData.startTime) {
        const start = new Date(fastingData.startTime);
        const elapsed = (new Date() - start) / (1000 * 60 * 60); // hours
        fastingProgress = {
          elapsed: Math.floor(elapsed * 10) / 10, // Round to 1 decimal
          goal: fastingData.duration || 16
        };
        
        // Check if today qualifies for fasting credit (16+ hours)
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        
        // Calculate how many hours of today were spent fasting
        const fastStart = new Date(fastingData.startTime);
        const overlapStart = Math.max(fastStart.getTime(), todayStart.getTime());
        const overlapEnd = Math.min(new Date().getTime(), todayEnd.getTime());
        const todayFastingHours = Math.max(0, (overlapEnd - overlapStart) / (1000 * 60 * 60));
        
        if (todayFastingHours >= 16) {
          todayFastingCredit = true;
        }
      }
      
      // Check completed fasts for today's credit
      if (!todayFastingCredit && fastingData.completedFasts) {
        const today = new Date().toISOString().split('T')[0];
        
        for (const fast of fastingData.completedFasts) {
          const fastStart = new Date(fast.startTime);
          const fastEnd = new Date(fast.endTime);
          const todayStart = new Date(today + 'T00:00:00');
          const todayEnd = new Date(today + 'T23:59:59');
          
          // Check if this fast overlaps with today for 16+ hours
          const overlapStart = Math.max(fastStart.getTime(), todayStart.getTime());
          const overlapEnd = Math.min(fastEnd.getTime(), todayEnd.getTime());
          const todayFastingHours = Math.max(0, (overlapEnd - overlapStart) / (1000 * 60 * 60));
          
          if (todayFastingHours >= 16) {
            todayFastingCredit = true;
            break;
          }
        }
      }

      // Calculate water goal based on profile weight
      const profileData = JSON.parse(localStorage.getItem('userProfile') || '{}');
      const weight = parseFloat(profileData.weight) || 180;
      const waterGoal = Math.round(weight * 0.5); // 0.5 oz per pound

      setDashboardData({
        pillars: completed,
        streak,
        longestStreak,
        completedDays,
        fastingDays,
        pomodoroBlocks: todayPomodoroBlocks,
        todaySteps,
        todaySleep,
        journalData: todayJournal,
        waterIntake: todayWater,
        waterGoal,
        fastingProgress,
        todayFastingCredit
      });
    };

    loadDashboardData();
    
    // Refresh data when localStorage changes
    const handleStorageChange = () => loadDashboardData();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleStorageChange);
    window.addEventListener('storageUpdate', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleStorageChange);
      window.removeEventListener('storageUpdate', handleStorageChange);
    };
  }, [today]);

  // K Score Calculation Function
  const calculateKScore = () => {
    let score = 0;

    // 1. Daily Challenge Completion (5 Pillars) - 14 points each (max 70)
    const pillars = ['Body', 'Mind', 'Spirit', 'Financial', 'Nutrition'];
    pillars.forEach(pillar => {
      if (dashboardData.pillars[pillar]) {
        score += 14;
      }
    });

    // 2. Journaling (Morning + Evening) - 5 points each
    if (dashboardData.journalData.morningComplete) score += 5;
    if (dashboardData.journalData.eveningComplete) score += 5;

    // 3. Sleep (7+ hours) - 5 points
    if (dashboardData.todaySleep && dashboardData.todaySleep.totalSleep >= 7) score += 5;

    // 4. Steps (10,000+) - 5 points
    if (dashboardData.todaySteps >= 10000) score += 5;

    // 5. Water (User meets target) - 5 points
    if (dashboardData.waterIntake >= dashboardData.waterGoal) score += 5;

    // 6. Fasting (16+ hours today) - 5 points
    if (dashboardData.todayFastingCredit) score += 5;

    // 7. Focus Sessions (4+ pomodoros) - 5 points
    if (dashboardData.pomodoroBlocks >= 4) score += 5;

    return Math.min(score, 100);
  };

  const kScore = calculateKScore();
  const completedPillars = Object.values(dashboardData.pillars).filter(Boolean).length;
  const allPillarsComplete = completedPillars === 5;
  
  const getRank = () => {
    const streak = dashboardData.streak;
    if (streak >= 365) return { title: "Kingsman Elite", description: "Master of All Domains", color: "#FFD700" };
    if (streak >= 180) return { title: "Kingsman Commander", description: "Leading by Example", color: "#C0C0C0" };
    if (streak >= 90) return { title: "Kingsman Warrior", description: "Battle-Tested", color: "#CD7F32" };
    if (streak >= 30) return { title: "Kingsman Knight", description: "Proven Dedication", color: "#B8860B" };
    if (streak >= 7) return { title: "Kingsman Squire", description: "Building Momentum", color: "#4ECDC4" };
    return { title: "Kingsman Recruit", description: "Beginning the Journey", color: "#8E8E93" };
  };

  const rank = getRank();

  const formatTime = (hours) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const pillarColors = {
    Body: '#FF453A',
    Mind: '#00D4AA', 
    Spirit: '#007AFF',
    Financial: '#B8860B',
    Nutrition: '#FFEAA7'
  };

  return (
    <div className="k-score-dashboard">
      {/* Header with Logo */}
      <div className="k-score-header">
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="logo-main"
        />
        <h1 className="k-score-main-title">Daily Dashboard</h1>
        <p className="k-score-subtitle">Track your self-mastery. Win your day. Level up your life.</p>
      </div>

      {/* K Score Widget */}
      <div className="k-score-container">
        <div className="k-score-display">
          <div className="k-score-number">{kScore}</div>
          <div className="k-score-max">/100</div>
          <div 
            className="k-score-tooltip-icon"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            ℹ️
          </div>
        </div>
        <div className="k-score-label">Your K Score for today</div>
        <div className="k-score-subtitle-text">Challenge + Habits = Mastery</div>
        
        {showTooltip && (
          <div className="k-score-tooltip">
            K Score is your daily performance score. Score 85+ = Mastery.
          </div>
        )}
      </div>

      {/* 5 Pillar Rings */}
      <div className="pillar-rings-section">
        <div className="pillar-rings-container">
          {Object.entries(pillarColors).map(([pillar, color]) => {
            const isCompleted = dashboardData.pillars[pillar];
            const points = isCompleted ? 14 : 0;
            
            return (
              <div key={pillar} className="pillar-ring-item">
                <div className={`pillar-ring-wrapper ${allPillarsComplete ? 'gold-glow' : ''}`}>
                  <svg width="80" height="80" viewBox="0 0 80 80">
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      stroke="#2C2C2E"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      stroke={isCompleted ? color : '#2C2C2E'}
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={`${isCompleted ? 201 : 0} 201`}
                      strokeLinecap="round"
                      transform="rotate(-90 40 40)"
                      style={{ transition: 'stroke-dasharray 0.5s ease, stroke 0.3s ease' }}
                    />
                  </svg>
                  <div className="pillar-ring-center">
                    <div className="pillar-points">{points}</div>
                    <div className="pillar-points-label">pts</div>
                  </div>
                </div>
                <div className="pillar-name">{pillar}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="metric-cards-grid">
        {/* Journal Card */}
        <div className="metric-card">
          <div className="metric-icon">📓</div>
          <div className="metric-content">
            <div className="metric-title">Journal</div>
            <div className="metric-status">
              <span className={dashboardData.journalData.morningComplete ? 'status-complete' : 'status-incomplete'}>
                Morning {dashboardData.journalData.morningComplete ? '✓' : '○'}
              </span>
              <span className="status-divider">|</span>
              <span className={dashboardData.journalData.eveningComplete ? 'status-complete' : 'status-incomplete'}>
                Evening {dashboardData.journalData.eveningComplete ? '✓' : '○'}
              </span>
            </div>
          </div>
        </div>

        {/* Sleep Card */}
        <div className="metric-card">
          <div className="metric-icon">💤</div>
          <div className="metric-content">
            <div className="metric-title">Sleep</div>
            <div className="metric-value">
              {dashboardData.todaySleep ? formatTime(dashboardData.todaySleep.totalSleep) : '0h 0m'}
            </div>
            <div className="metric-status">
              {dashboardData.todaySleep && dashboardData.todaySleep.totalSleep >= 7 ? '✅ Goal Met' : 'vs 7h goal'}
            </div>
          </div>
        </div>

        {/* Steps Card */}
        <div className="metric-card">
          <div className="metric-icon">🚶</div>
          <div className="metric-content">
            <div className="metric-title">Steps</div>
            <div className="metric-value">{dashboardData.todaySteps.toLocaleString()}</div>
            <div className="metric-status">of 10,000</div>
          </div>
        </div>

        {/* Water Card */}
        <div className="metric-card">
          <div className="metric-icon">💧</div>
          <div className="metric-content">
            <div className="metric-title">Water</div>
            <div className="metric-value">{dashboardData.waterIntake} oz</div>
            <div className="metric-status">of {dashboardData.waterGoal} oz</div>
          </div>
        </div>

        {/* Focus Sessions Card */}
        <div className="metric-card">
          <div className="metric-icon">⏱️</div>
          <div className="metric-content">
            <div className="metric-title">Focus Sessions</div>
            <div className="metric-value">{dashboardData.pomodoroBlocks}</div>
            <div className="metric-status">of 4</div>
          </div>
        </div>

        {/* Fasting Card */}
        <div className="metric-card">
          <div className="metric-icon">🍽️</div>
          <div className="metric-content">
            <div className="metric-title">Fasting</div>
            <div className="metric-value">
              {dashboardData.todayFastingCredit ? '✅ Complete' : 
               dashboardData.fastingProgress ? `${dashboardData.fastingProgress.elapsed}h` : '0h'}
            </div>
            <div className="metric-status">
              {dashboardData.todayFastingCredit ? '16+ hours today' : 
               `of ${dashboardData.fastingProgress ? `${dashboardData.fastingProgress.goal}h` : '16h'}`}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="dashboard-bottom-section">
        {/* View Journal Entry */}
        <div className="journal-entry-section">
          <button 
            className="view-journal-btn"
            onClick={() => setShowJournalEntry(!showJournalEntry)}
          >
            📜 View Full Journal Entry for Today
            <span className="journal-chevron">{showJournalEntry ? '▼' : '▶'}</span>
          </button>
          
          {showJournalEntry && dashboardData.journalData.morningComplete && (
            <div className="journal-entry-expanded">
              <div className="journal-section">
                <h4>🌅 Morning Reflection</h4>
                <div className="journal-field">
                  <strong>Gratitudes:</strong>
                  <ul>
                    {dashboardData.journalData.morning?.gratitude1 && <li>{dashboardData.journalData.morning.gratitude1}</li>}
                    {dashboardData.journalData.morning?.gratitude2 && <li>{dashboardData.journalData.morning.gratitude2}</li>}
                    {dashboardData.journalData.morning?.gratitude3 && <li>{dashboardData.journalData.morning.gratitude3}</li>}
                  </ul>
                </div>
                <div className="journal-field">
                  <strong>Big Wins Goal:</strong>
                  <ul>
                    {dashboardData.journalData.morning?.win1 && <li>{dashboardData.journalData.morning.win1}</li>}
                    {dashboardData.journalData.morning?.win2 && <li>{dashboardData.journalData.morning.win2}</li>}
                    {dashboardData.journalData.morning?.win3 && <li>{dashboardData.journalData.morning.win3}</li>}
                  </ul>
                </div>
              </div>
              
              {dashboardData.journalData.eveningComplete && (
                <div className="journal-section">
                  <h4>🌙 Evening Reflection</h4>
                  <div className="journal-field">
                    <strong>Actual Wins:</strong>
                    <ul>
                      {dashboardData.journalData.evening?.actualWin1 && <li>{dashboardData.journalData.evening.actualWin1}</li>}
                      {dashboardData.journalData.evening?.actualWin2 && <li>{dashboardData.journalData.evening.actualWin2}</li>}
                      {dashboardData.journalData.evening?.actualWin3 && <li>{dashboardData.journalData.evening.actualWin3}</li>}
                    </ul>
                  </div>
                  <div className="journal-field">
                    <strong>Day Rating:</strong>
                    <p>{dashboardData.journalData.evening?.dayRating}/10</p>
                  </div>
                  <div className="journal-field">
                    <strong>Tomorrow's Focus:</strong>
                    <p>{dashboardData.journalData.evening?.tomorrowFix}</p>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {showJournalEntry && !dashboardData.journalData.morningComplete && (
            <div className="no-journal-message">
              <p>Complete your morning journal to view entries here.</p>
            </div>
          )}
        </div>

        {/* Streak and Rank */}
        <div className="bottom-stats-row">
          <div className="streak-card">
            <div className="streak-icon">🔥</div>
            <div className="streak-content">
              <div className="streak-number">{dashboardData.streak}</div>
              <div className="streak-label">Day Streak</div>
            </div>
          </div>
          
          <div className="rank-card">
            <div className="rank-badge" style={{ backgroundColor: rank.color }}>
              <div className="rank-icon">🎖️</div>
              <div className="rank-content">
                <div className="rank-title">{rank.title}</div>
                <div className="rank-description">{rank.description}</div>
                <div className="rank-tooltip">🏅 Rank rises with consistency. Stay locked in.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom spacing for navigation */}
      <div style={{ height: '120px' }}></div>
      
      <button onClick={() => window.location.reload()} className="back-btn-modern">
        ← Back to Main
      </button>
    </div>
  );
}