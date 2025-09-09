import React, { useState, useEffect } from 'react';
import './index.css';

export default function WeightTracker() {
  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem('userProfile');
    return saved ? JSON.parse(saved) : {};
  });

  const [weightData, setWeightData] = useState(() => {
    const saved = localStorage.getItem('weightTrackerData');
    return saved ? JSON.parse(saved) : {};
  });

  const [showLogWeight, setShowLogWeight] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoal, setNewGoal] = useState('');

  const today = new Date().toISOString().split('T')[0];

  // Get current weight from profile or latest weight entry
  const getCurrentWeight = () => {
    const weightEntries = Object.entries(weightData).sort();
    if (weightEntries.length > 0) {
      return parseFloat(weightEntries[weightEntries.length - 1][1]);
    }
    return profileData.weight ? parseFloat(profileData.weight) : 200;
  };

  // Get starting weight (first entry or profile weight)
  const getStartWeight = () => {
    const weightEntries = Object.entries(weightData).sort();
    if (weightEntries.length > 0) {
      return parseFloat(weightEntries[0][1]);
    }
    return profileData.weight ? parseFloat(profileData.weight) : 200;
  };

  // Get goal weight from profile
  const getGoalWeight = () => {
    return profileData.targetWeight ? parseFloat(profileData.targetWeight) : 190;
  };

  const currentWeight = getCurrentWeight();
  const startWeight = getStartWeight();
  const goalWeight = getGoalWeight();

  // Calculate progress percentage
  const totalToLose = Math.abs(startWeight - goalWeight);
  const currentProgress = Math.abs(startWeight - currentWeight);
  const progressPercentage = totalToLose > 0 ? Math.min((currentProgress / totalToLose) * 100, 100) : 0;

  // Calculate metrics
  const leftToGo = Math.abs(currentWeight - goalWeight);
  
  // Get weekly data for average calculation
  const getWeeklyData = () => {
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      const weight = weightData[dateString];
      if (weight) {
        weekData.push(parseFloat(weight));
      }
    }
    return weekData;
  };

  const weeklyWeights = getWeeklyData();
  const movingAvg = weeklyWeights.length > 0 
    ? weeklyWeights.reduce((sum, weight) => sum + weight, 0) / weeklyWeights.length 
    : currentWeight;

  const avgWeeklyLoss = weeklyWeights.length > 1 
    ? (weeklyWeights[0] - weeklyWeights[weeklyWeights.length - 1]) / (weeklyWeights.length - 1) * 7
    : 0;

  // Get start date (first weight entry or profile join date)
  const getStartDate = () => {
    const weightEntries = Object.entries(weightData).sort();
    if (weightEntries.length > 0) {
      return new Date(weightEntries[0][0]).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: '2-digit'
      }).toUpperCase();
    }
    // Fallback to profile join date or today
    const joinDate = profileData.joinDate ? new Date(profileData.joinDate) : new Date();
    return joinDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: '2-digit'
    }).toUpperCase();
  };

  // Calculate estimated goal date based on current progress
  const getEstimatedGoalDate = () => {
    if (avgWeeklyLoss > 0 && leftToGo > 0) {
      const weeksToGoal = leftToGo / avgWeeklyLoss;
      const goalDate = new Date();
      goalDate.setDate(goalDate.getDate() + (weeksToGoal * 7));
      return goalDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: '2-digit'
      }).toUpperCase();
    }
    // Default to 3 months from now if no progress data
    const defaultGoalDate = new Date();
    defaultGoalDate.setMonth(defaultGoalDate.getMonth() + 3);
    return defaultGoalDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: '2-digit'
    }).toUpperCase();
  };

  const logWeight = () => {
    if (newWeight) {
      const weight = parseFloat(newWeight);
      
      // Update weight data
      const newWeightData = {
        ...weightData,
        [today]: weight
      };
      setWeightData(newWeightData);
      localStorage.setItem('weightTrackerData', JSON.stringify(newWeightData));
      
      // Update profile weight
      const updatedProfile = {
        ...profileData,
        weight: newWeight
      };
      setProfileData(updatedProfile);
      localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
      
      setNewWeight('');
      setShowLogWeight(false);
    }
  };

  const updateGoal = () => {
    if (newGoal) {
      const updatedProfile = {
        ...profileData,
        targetWeight: newGoal
      };
      setProfileData(updatedProfile);
      localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
      setNewGoal('');
      setShowGoalModal(false);
    }
  };

  useEffect(() => {
    if (showGoalModal && !newGoal) {
      setNewGoal(goalWeight.toString());
    }
  }, [showGoalModal, goalWeight]);

  return (
    <div className="weight-tracker-clean" style={{ backgroundColor: '#000000', minHeight: '100vh' }}>
      {/* Kingsmen Logo */}
      <img 
        src="Kingsmen Gold Overlay.png"
        alt="Kingsmen Logo"
        className="weight-tracker-logo"
        style={{ width: '300px', height: 'auto' }}
      />
      
      {/* Header */}
      <div className="weight-header-clean">
        <h1 className="weight-title-clean">Weight Tracker</h1>
      </div>

      {/* Main Progress Circle */}
      <div className="weight-progress-container">
        <div className="weight-progress-circle">
          <svg width="280" height="280" viewBox="0 0 280 280">
            {/* Background circle */}
            <circle
              cx="140"
              cy="140"
              r="120"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="20"
              fill="transparent"
            />
            {/* Progress circle */}
            <circle
              cx="140"
              cy="140"
              r="120"
              stroke="#B8860B"
              strokeWidth="20"
              fill="transparent"
              strokeDasharray={`${(progressPercentage / 100) * 754} 754`}
              strokeDashoffset="0"
              strokeLinecap="round"
              transform="rotate(-90 140 140)"
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          </svg>
          <div className="weight-progress-center">
            <div className="weight-percentage">{Math.round(progressPercentage)}%</div>
            <div className="weight-current">{currentWeight.toFixed(1)}</div>
            <div className="weight-unit">LBS</div>
          </div>
        </div>
      </div>

      {/* Start and Goal Cards */}
      <div className="weight-cards-row">
        <div className="weight-card start-card">
          <div className="card-label">START</div>
          <div className="card-value">{startWeight.toFixed(0)}</div>
          <div className="card-date">{getStartDate()}</div>
        </div>
        <div className="weight-card goal-card">
          <div className="card-label">GOAL</div>
          <div className="card-value goal-value">{goalWeight.toFixed(0)}</div>
          <div className="card-date">{getEstimatedGoalDate()}</div>
        </div>
      </div>

      {/* Bottom Stats */}
      <div className="weight-stats-bottom">
        <div className="stat-item">
          <div className="stat-value">{movingAvg.toFixed(1)}</div>
          <div className="stat-label">MOVING AVG</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{Math.abs(avgWeeklyLoss).toFixed(1)}</div>
          <div className="stat-label">AVG WEEKLY LOSS</div>
        </div>
        <div className="stat-item goal-stat">
          <div className="stat-value goal-stat-value">{leftToGo.toFixed(1)}</div>
          <div className="stat-label">LEFT TO GO</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="weight-actions-clean">
        <button 
          className="weight-btn primary-btn"
          onClick={() => setShowLogWeight(true)}
        >
          Log Weight
        </button>
        <button 
          className="weight-btn secondary-btn"
          onClick={() => setShowGoalModal(true)}
        >
          Change Goal or Objective
        </button>
      </div>

      {/* Back Button */}
      <button 
        onClick={() => window.location.reload()} 
        className="back-btn-modern"
      >
        ← Back to Main
      </button>

      {/* Log Weight Modal */}
      {showLogWeight && (
        <div className="weight-modal-overlay">
          <div className="weight-modal-clean">
            <div className="modal-header-clean">
              <h3>Log Weight</h3>
              <button onClick={() => setShowLogWeight(false)} className="modal-close-clean">×</button>
            </div>
            <div className="modal-content-clean">
              <input
                type="number"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="Enter weight (lbs)"
                step="0.1"
                className="weight-input-clean"
                autoFocus
              />
              <button onClick={logWeight} className="modal-confirm-clean">
                Log Weight
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Goal Modal */}
      {showGoalModal && (
        <div className="weight-modal-overlay">
          <div className="weight-modal-clean">
            <div className="modal-header-clean">
              <h3>Change Goal</h3>
              <button onClick={() => setShowGoalModal(false)} className="modal-close-clean">×</button>
            </div>
            <div className="modal-content-clean">
              <input
                type="number"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="Goal weight (lbs)"
                step="1"
                className="weight-input-clean"
                autoFocus
              />
              <button onClick={updateGoal} className="modal-confirm-clean">
                Update Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}