import React, { useState, useEffect } from "react";
import "./index.css";

// Activity Rings Component
const ActivityRings = ({ dayData, size = 40 }) => {
  const ringWidth = 3;
  const radius = (size - ringWidth * 2) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  
  // Ring configurations
  const rings = [
    {
      key: 'main',
      color: '#B8860B', // Gold for main challenges
      progress: dayData.isCompleted ? 100 : (dayData.completedPillars || 0) * 20,
      radius: radius - 18 // Innermost ring
    },
    {
      key: 'fasting',
      color: '#FF453A', // Red for fasting
      progress: dayData.isFastingCompleted ? 100 : 0,
      radius: radius - 14
    },
    {
      key: 'pomodoro',
      color: '#007AFF', // Blue for focus sessions
      progress: dayData.isPomodoroCompleted ? 100 : (dayData.pomodoroBlocks || 0) * 25,
      radius: radius - 10
    },
    {
      key: 'sleep',
      color: '#8A2BE2', // Purple for sleep
      progress: dayData.isSleepCompleted ? 100 : 0,
      radius: radius - 6
    },
    {
      key: 'calories',
      color: '#00D4AA', // Green for calories
      progress: dayData.isCaloriesCompleted ? 100 : 0,
      radius: radius - 2 // Outermost ring
    }
  ];

  return (
    <div className="activity-rings" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        {rings.map((ring) => {
          const strokeDasharray = circumference;
          const strokeDashoffset = circumference - (ring.progress / 100) * circumference;
          
          return (
            <g key={ring.key}>
              {/* Background ring */}
              <circle
                cx={center}
                cy={center}
                r={ring.radius}
                stroke="rgba(255,255,255,0.1)"
                strokeWidth={ringWidth}
                fill="transparent"
              />
              {/* Progress ring */}
              <circle
                cx={center}
                cy={center}
                r={ring.radius}
                stroke={ring.color}
                strokeWidth={ringWidth}
                fill="transparent"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${center} ${center})`}
                style={{
                  transition: 'stroke-dashoffset 0.5s ease-in-out'
                }}
              />
            </g>
          );
        })}
      </svg>
      
      {/* Day number */}
      <div className="day-number-overlay">
        {dayData.day}
      </div>
    </div>
  );
};

export default function Calendar() {
  const [completedDays, setCompletedDays] = useState([]);
  const [fastingCompletedDays, setFastingCompletedDays] = useState([]);
  const [pomodoroCompletedDays, setPomodoroCompletedDays] = useState([]);
  const [sleepCompletedDays, setSleepCompletedDays] = useState([]);
  const [calorieCompletedDays, setCalorieCompletedDays] = useState([]);
  const [fastingCoveredDays, setFastingCoveredDays] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [longestStreak, setLongestStreak] = useState(() => {
    const stored = localStorage.getItem("longestStreak");
    return stored ? parseInt(stored, 10) : 0;
  });

  useEffect(() => {
    const loadData = () => {
      console.log('Loading calendar data...');
      // Main challenges
      const stored = localStorage.getItem("completedDays");
      if (stored) {
        const days = JSON.parse(stored);
        console.log('Completed days:', days);
        setCompletedDays(days);
      }

      // Fasting data - calculate all days covered by fasts
      const fastingData = localStorage.getItem("fastingData");
      if (fastingData) {
        const fasting = JSON.parse(fastingData);
        const coveredDays = new Set();
        
        // Check completed fasts
        if (fasting.completedFasts) {
          fasting.completedFasts.forEach(fast => {
            const startDate = new Date(fast.startTime);
            const endDate = new Date(fast.endTime);
            
            // Add each day that the fast covered
            const currentDate = new Date(startDate);
            while (currentDate <= endDate) {
              const dateString = currentDate.toISOString().split('T')[0];
              
              // Calculate how many hours of this day were spent fasting
              const dayStart = new Date(currentDate);
              dayStart.setHours(0, 0, 0, 0);
              const dayEnd = new Date(currentDate);
              dayEnd.setHours(23, 59, 59, 999);
              
              const overlapStart = Math.max(startDate.getTime(), dayStart.getTime());
              const overlapEnd = Math.min(endDate.getTime(), dayEnd.getTime());
              const hoursThisDay = Math.max(0, (overlapEnd - overlapStart) / (1000 * 60 * 60));
              
              // If fasted 16+ hours this day, add it
              if (hoursThisDay >= 16) {
                coveredDays.add(dateString);
              }
              
              currentDate.setDate(currentDate.getDate() + 1);
            }
          });
        }
        
        // Check active fast
        if (fasting.isActive && fasting.startTime) {
          const startDate = new Date(fasting.startTime);
          const endDate = new Date(); // Current time
          
          const currentDate = new Date(startDate);
          while (currentDate <= endDate) {
            const dateString = currentDate.toISOString().split('T')[0];
            
            // Calculate how many hours of this day were spent fasting
            const dayStart = new Date(currentDate);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(currentDate);
            dayEnd.setHours(23, 59, 59, 999);
            
            const overlapStart = Math.max(startDate.getTime(), dayStart.getTime());
            const overlapEnd = Math.min(endDate.getTime(), dayEnd.getTime());
            const hoursThisDay = Math.max(0, (overlapEnd - overlapStart) / (1000 * 60 * 60));
            
            // If fasted 16+ hours this day, add it
            if (hoursThisDay >= 16) {
              coveredDays.add(dateString);
            }
            
            currentDate.setDate(currentDate.getDate() + 1);
          }
        }
        
        const fastingDaysArray = Array.from(coveredDays);
        console.log('Fasting covered days:', fastingDaysArray);
        setFastingCoveredDays(fastingDaysArray);
        
        // Keep the old format for backward compatibility
        const fastingStored = localStorage.getItem("fastingCompletedDays");
        if (fastingStored) {
          const fastingDays = JSON.parse(fastingStored);
          setFastingCompletedDays(fastingDays);
        }
      }

      // Pomodoro data
      const pomodoroStored = localStorage.getItem("dailyPomodoroBlocks");
      if (pomodoroStored) {
        const pomodoroData = JSON.parse(pomodoroStored);
        // Convert date format from toDateString to YYYY-MM-DD
        const completedPomoDays = Object.entries(pomodoroData)
          .filter(([dateString, blocks]) => {
            // Handle both date formats
            let normalizedDate = dateString;
            if (dateString.includes(' ')) {
              // Convert "Wed Jul 16 2025" to "2025-07-16"
              const date = new Date(dateString);
              normalizedDate = date.toISOString().split('T')[0];
            }
            return blocks >= 4;
          })
          .map(([dateString]) => {
            if (dateString.includes(' ')) {
              const date = new Date(dateString);
              return date.toISOString().split('T')[0];
            }
            return dateString;
          });
        console.log('Pomodoro completed days:', completedPomoDays);
        setPomodoroCompletedDays(completedPomoDays);
      }

      // Sleep data
      const sleepStored = localStorage.getItem("sleepTrackerData");
      if (sleepStored) {
        const sleepData = JSON.parse(sleepStored);
        const completedSleepDays = Object.keys(sleepData);
        console.log('Sleep completed days:', completedSleepDays);
        setSleepCompletedDays(completedSleepDays);
      }

      // Calorie data
      const calorieStored = localStorage.getItem("calorieCompletedDays");
      if (calorieStored) {
        const calorieDays = JSON.parse(calorieStored);
        console.log('Calorie completed days:', calorieDays);
        setCalorieCompletedDays(calorieDays);
      }
    };

    loadData();

    const handleStorageChange = () => {
      console.log('Storage changed, reloading data...');
      setTimeout(loadData, 50);
    };
    
    const handleFocus = () => {
      console.log('Window focused, reloading data...');
      loadData();
    };
    
    // Add custom event listener for manual storage updates
    const handleCustomStorageChange = () => {
      console.log('Custom storage event, reloading data...');
      setTimeout(loadData, 100);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('storageUpdate', handleCustomStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storageUpdate', handleCustomStorageChange);
    };
  }, []);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      // Get pomodoro blocks for this day
      const pomodoroData = JSON.parse(localStorage.getItem('dailyPomodoroBlocks') || '{}');
      const dayPomodoroBlocks = pomodoroData[dateString] || 0;
      
      days.push({
        day,
        dateString,
        isCompleted: completedDays.includes(dateString),
        isFastingCompleted: fastingCoveredDays.includes(dateString),
        isPomodoroCompleted: dayPomodoroBlocks >= 4,
        isSleepCompleted: sleepCompletedDays.includes(dateString),
        isCaloriesCompleted: calorieCompletedDays.includes(dateString),
        isToday: dateString === new Date().toISOString().split('T')[0],
        pomodoroBlocks: dayPomodoroBlocks,
        completedPillars: completedDays.includes(dateString) ? 5 : 0,
        // Debug info
        debug: {
          dateString,
          inCompletedDays: completedDays.includes(dateString),
          inFastingDays: fastingCoveredDays.includes(dateString),
          pomodoroBlocks: dayPomodoroBlocks
        }
      });
    }
    
    return days;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const weekDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const days = getDaysInMonth(currentDate);

  return (
    <div className="calendar-view">
      <img
        src="Kingsmen Gold Overlay.png"
        alt="Kingsmen Logo"
        className="calendar-logo"
      />
      
      <h1 className="calendar-title">Progress Calendar</h1>
      
      <div className="calendar-header">
        <h2 className="calendar-month-year">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
      </div>
      
      <div className="calendar-container">
        <div className="calendar-weekdays">
          {weekDays.map(day => (
            <div key={day} className="calendar-weekday">{day}</div>
          ))}
        </div>
        
        <div className="calendar-grid">
          {days.map((dayObj, index) => (
            <div key={index} className="calendar-day">
              {dayObj ? (
                <div className={`calendar-day-content ${dayObj.isToday ? 'today' : ''}`}>
                  <ActivityRings dayData={dayObj} size={50} />
                </div>
              ) : (
                <div className="calendar-day-content empty"></div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div className="calendar-stats">
        <div className="calendar-stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <div className="stat-number">{completedDays.length}</div>
            <div className="stat-label">Completed Days</div>
          </div>
        </div>
        
        <div className="calendar-stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <div className="stat-number">{localStorage.getItem("streak") || 0}</div>
            <div className="stat-label">Current Streak</div>
          </div>
        </div>
        
        <div className="calendar-stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <div className="stat-number">{longestStreak}</div>
            <div className="stat-label">Longest Streak</div>
          </div>
        </div>
      </div>
      
      <div className="calendar-legend-section">
        <h3 className="legend-title">Ring Colors</h3>
        <div className="legend-items-vertical">
          <div className="legend-item-vertical">
            <div className="legend-ring" style={{ borderColor: '#B8860B' }}></div>
            <span>All Challenges Complete (Gold Ring)</span>
          </div>
          <div className="legend-item-vertical">
            <div className="legend-ring" style={{ borderColor: '#FF453A' }}></div>
            <span>Fasting Complete (Red)</span>
          </div>
          <div className="legend-item-vertical">
            <div className="legend-ring" style={{ borderColor: '#007AFF' }}></div>
            <span>Focus Sessions 4+ (Blue)</span>
          </div>
          <div className="legend-item-vertical">
            <div className="legend-ring" style={{ borderColor: '#8A2BE2' }}></div>
            <span>Sleep Tracked (Purple)</span>
          </div>
          <div className="legend-item-vertical">
            <div className="legend-ring" style={{ borderColor: '#00D4AA' }}></div>
            <span>Calories Goal (Green)</span>
          </div>
          <div className="legend-item-vertical">
            <div className="legend-ring" style={{ borderColor: '#4ECDC4' }}></div>
            <span>Journal Complete (Teal)</span>
          </div>
        </div>
      </div>
      
      <button onClick={() => window.location.reload()} className="calendar-back-btn">
        ← Back to Main
      </button>
    </div>
  );
}