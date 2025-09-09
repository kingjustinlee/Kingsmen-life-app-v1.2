import React, { useState, useEffect } from 'react';
import './index.css';

export default function SleepTracker() {
  const [sleepData, setSleepData] = useState(() => {
    const saved = localStorage.getItem('sleepTrackerData');
    return saved ? JSON.parse(saved) : {};
  });

  const [bedtime, setBedtime] = useState('22:00');
  const [wakeTime, setWakeTime] = useState('06:00');
  const [targetSleep, setTargetSleep] = useState(8); // hours
  const [showLogModal, setShowLogModal] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    localStorage.setItem('sleepTrackerData', JSON.stringify(sleepData));
    window.dispatchEvent(new Event('storage'));
  }, [sleepData]);

  const calculateSleepHours = (bedtime, wakeTime) => {
    const bed = new Date(`2000-01-01 ${bedtime}`);
    let wake = new Date(`2000-01-01 ${wakeTime}`);
    
    if (wake < bed) {
      wake = new Date(`2000-01-02 ${wakeTime}`);
    }
    
    return (wake - bed) / (1000 * 60 * 60);
  };

  const generateSleepStages = (totalHours) => {
    const awake = Math.random() * 8 + 2; // 2-10%
    const rem = Math.random() * 10 + 15; // 15-25%
    const core = Math.random() * 20 + 50; // 50-70%
    const deep = 100 - awake - rem - core; // remainder
    
    return {
      awake: Math.max(awake, 0),
      rem: Math.max(rem, 0),
      core: Math.max(core, 0),
      deep: Math.max(deep, 0)
    };
  };

  const logSleep = () => {
    const sleepHours = calculateSleepHours(bedtime, wakeTime);
    const stages = generateSleepStages(sleepHours);
    const quality = sleepHours >= targetSleep * 0.9 ? 90 + Math.random() * 10 : 70 + Math.random() * 20;
    
    const newSleepData = {
      ...sleepData,
      [today]: {
        bedtime,
        wakeTime,
        totalSleep: sleepHours,
        quality: Math.round(quality),
        stages,
        restorativeSleep: stages.deep + stages.rem,
        fellAsleep: bedtime,
        wokeUp: wakeTime
      }
    };
    setSleepData(newSleepData);
    setShowLogModal(false);
  };

  const formatTime = (hours) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const formatTimeAMPM = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const todaySleep = sleepData[today];
  const sleepProgress = todaySleep ? (todaySleep.totalSleep / targetSleep) * 100 : 0;
  const qualityProgress = todaySleep ? todaySleep.quality : 0;

  return (
    <div className="sleep-tracker-mobile">
      {/* Header with Logo */}
      <div className="sleep-header-container">
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="sleep-logo-mobile"
          style={{ width: '300px', height: 'auto' }}
        />
        <h1 className="sleep-title-mobile">Sleep Tracker</h1>
      </div>

      {/* Main Sleep Ring Container */}
      <div className="sleep-ring-container">
        <div className="sleep-main-ring-mobile">
          <svg width="280" height="280" viewBox="0 0 280 280">
            {/* Outer ring - Sleep Duration */}
            <circle
              cx="140"
              cy="140"
              r="120"
              stroke="#2C2C2E"
              strokeWidth="16"
              fill="transparent"
            />
            <circle
              cx="140"
              cy="140"
              r="120"
              stroke="#B8860B"
              strokeWidth="16"
              fill="transparent"
              strokeDasharray={`${(sleepProgress / 100) * 754} 754`}
              strokeDashoffset="0"
              strokeLinecap="round"
              transform="rotate(-90 140 140)"
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
            
            {/* Inner ring - Sleep Quality */}
            <circle
              cx="140"
              cy="140"
              r="95"
              stroke="#2C2C2E"
              strokeWidth="12"
              fill="transparent"
            />
            <circle
              cx="140"
              cy="140"
              r="95"
              stroke="#DAA520"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={`${(qualityProgress / 100) * 597} 597`}
              strokeDashoffset="0"
              strokeLinecap="round"
              transform="rotate(-90 140 140)"
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          </svg>
          
          <div className="sleep-ring-center-mobile">
            <div className="sleep-hours-display">
              {todaySleep ? formatTime(todaySleep.totalSleep) : '0h 0m'}
            </div>
            <div className="sleep-target-display">
              of {formatTime(targetSleep)} goal
            </div>
            <div className="sleep-quality-display">
              {todaySleep ? `${todaySleep.quality}% Quality` : 'No data'}
            </div>
          </div>
        </div>
      </div>

      {/* Sleep Stats Cards Container */}
      <div className="sleep-stats-container">
        <div className="sleep-stat-card-mobile">
          <div className="stat-icon-mobile">🛏️</div>
          <div className="stat-content-mobile">
            <div className="stat-value-mobile">
              {todaySleep ? formatTimeAMPM(todaySleep.fellAsleep) : '--:--'}
            </div>
            <div className="stat-label-mobile">Bedtime</div>
          </div>
        </div>
        
        <div className="sleep-stat-card-mobile">
          <div className="stat-icon-mobile">☀️</div>
          <div className="stat-content-mobile">
            <div className="stat-value-mobile">
              {todaySleep ? formatTimeAMPM(todaySleep.wokeUp) : '--:--'}
            </div>
            <div className="stat-label-mobile">Wake Time</div>
          </div>
        </div>
        
        <div className="sleep-stat-card-mobile">
          <div className="stat-icon-mobile">💤</div>
          <div className="stat-content-mobile">
            <div className="stat-value-mobile">
              {todaySleep ? `${Math.round(todaySleep.restorativeSleep)}%` : '0%'}
            </div>
            <div className="stat-label-mobile">Deep + REM</div>
          </div>
        </div>
      </div>

      {/* Sleep Stages Container */}
      {todaySleep && (
        <div className="sleep-stages-container">
          <h3 className="section-title-mobile">Sleep Stages</h3>
          <div className="stages-list-mobile">
            <div className="stage-row-mobile">
              <span className="stage-name-mobile">Awake</span>
              <div className="stage-bar-container-mobile">
                <div className="stage-bar-bg-mobile">
                  <div 
                    className="stage-bar-fill-mobile awake-fill" 
                    style={{ width: `${todaySleep.stages.awake}%` }}
                  ></div>
                </div>
              </div>
              <span className="stage-percentage-mobile">{Math.round(todaySleep.stages.awake)}%</span>
            </div>
            
            <div className="stage-row-mobile">
              <span className="stage-name-mobile">REM</span>
              <div className="stage-bar-container-mobile">
                <div className="stage-bar-bg-mobile">
                  <div 
                    className="stage-bar-fill-mobile rem-fill" 
                    style={{ width: `${todaySleep.stages.rem}%` }}
                  ></div>
                </div>
              </div>
              <span className="stage-percentage-mobile">{Math.round(todaySleep.stages.rem)}%</span>
            </div>
            
            <div className="stage-row-mobile">
              <span className="stage-name-mobile">Core</span>
              <div className="stage-bar-container-mobile">
                <div className="stage-bar-bg-mobile">
                  <div 
                    className="stage-bar-fill-mobile core-fill" 
                    style={{ width: `${todaySleep.stages.core}%` }}
                  ></div>
                </div>
              </div>
              <span className="stage-percentage-mobile">{Math.round(todaySleep.stages.core)}%</span>
            </div>
            
            <div className="stage-row-mobile">
              <span className="stage-name-mobile">Deep</span>
              <div className="stage-bar-container-mobile">
                <div className="stage-bar-bg-mobile">
                  <div 
                    className="stage-bar-fill-mobile deep-fill" 
                    style={{ width: `${todaySleep.stages.deep}%` }}
                  ></div>
                </div>
              </div>
              <span className="stage-percentage-mobile">{Math.round(todaySleep.stages.deep)}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons Container */}
      <div className="sleep-actions-container">
        <button 
          onClick={() => setShowLogModal(true)} 
          className="log-sleep-btn-mobile"
        >
          Log Sleep
        </button>

        <button 
          onClick={() => window.location.reload()} 
          className="back-btn-mobile"
        >
          ← Back to Main
        </button>
      </div>

      {/* Bottom spacing for scrolling */}
      <div style={{ height: '200px' }}></div>

      {/* Log Sleep Modal */}
      {showLogModal && (
        <div className="sleep-modal-overlay-mobile">
          <div className="sleep-modal-mobile">
            <div className="modal-header-mobile">
              <h3>Log Your Sleep</h3>
              <button 
                onClick={() => setShowLogModal(false)} 
                className="modal-close-mobile"
              >
                ×
              </button>
            </div>
            
            <div className="modal-content-mobile">
              <div className="time-input-group-mobile">
                <label className="time-label-mobile">Bedtime</label>
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="time-input-mobile"
                />
              </div>
              
              <div className="time-input-group-mobile">
                <label className="time-label-mobile">Wake Time</label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="time-input-mobile"
                />
              </div>
              
              <div className="sleep-preview-mobile">
                <div className="preview-item-mobile">
                  <span className="preview-label-mobile">Sleep Duration:</span>
                  <span className="preview-value-mobile">
                    {formatTime(calculateSleepHours(bedtime, wakeTime))}
                  </span>
                </div>
                <div className="preview-item-mobile">
                  <span className="preview-label-mobile">Target:</span>
                  <span className="preview-value-mobile">{formatTime(targetSleep)}</span>
                </div>
              </div>
            </div>
            
            <div className="modal-actions-mobile">
              <button 
                onClick={() => setShowLogModal(false)} 
                className="modal-cancel-btn-mobile"
              >
                Cancel
              </button>
              <button 
                onClick={logSleep} 
                className="modal-confirm-btn-mobile"
              >
                Log Sleep
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}