import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import Calendar from './Calendar';
import Platoon from './Platoon';
import PomodoroTimer from './PomodoroTimer';
import FastingTracker from './FastingTracker';
import StepTracker from './StepTracker';
import SleepTracker from './SleepTracker';
import WeightTracker from './WeightTracker';
import CalorieTracker from './CalorieTracker';
import Profile from './Profile';
import BudgetTracker from './BudgetTracker';
import DailyJournal from './DailyJournal';
import Tools from './Tools';
import './index.css';

function App() {
  const [currentView, setCurrentView] = useState('main');
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [completed, setCompleted] = useState(() => {
    const saved = localStorage.getItem('completed');
    return saved ? JSON.parse(saved) : {
      Body: false,
      Mind: false,
      Spirit: false,
      Financial: false,
      Nutrition: false
    };
  });

  const [selectedChallenges, setSelectedChallenges] = useState(() => {
    const saved = localStorage.getItem('selectedChallenges');
    return saved ? JSON.parse(saved) : {
      Body: 'Walk 1 mile outside daily',
      Mind: 'Read 10 pages of a growth book',
      Spirit: 'Read 10+ minutes of Scripture (AMP)',
      Financial: 'Track every dollar spent - Learn where it\'s spent',
      Nutrition: 'Drink a gallon of water per day'
    };
  });

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('streak');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [longestStreak, setLongestStreak] = useState(() => {
    const saved = localStorage.getItem('longestStreak');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [completedDays, setCompletedDays] = useState(() => {
    const saved = localStorage.getItem('completedDays');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('completed', JSON.stringify(completed));
  }, [completed]);

  useEffect(() => {
    localStorage.setItem('selectedChallenges', JSON.stringify(selectedChallenges));
  }, [selectedChallenges]);

  useEffect(() => {
    localStorage.setItem('streak', streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem('longestStreak', longestStreak.toString());
  }, [longestStreak]);

  useEffect(() => {
    localStorage.setItem('completedDays', JSON.stringify(completedDays));
    // Trigger multiple events for calendar updates
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('storageUpdate'));
    // Force calendar refresh
    setTimeout(() => {
      window.dispatchEvent(new Event('storage'));
    }, 100);
  }, [completedDays]);

  const getRank = () => {
    const currentStreak = streak;
    if (currentStreak >= 60) return { title: "🟩 Captain", description: "Challenge complete. You are Kingsmen-commissioned.", color: "#4CAF50", nextRank: null, daysToNext: 0 };
    if (currentStreak >= 45) return { title: "🟨 Lieutenant", description: "Men are watching you now. Your lead matters.", color: "#FFC107", nextRank: "🟩 Captain", daysToNext: 60 - currentStreak };
    if (currentStreak >= 30) return { title: "🟥 Sergeant", description: "You're halfway through. Your fire is contagious.", color: "#F44336", nextRank: "🟨 Lieutenant", daysToNext: 45 - currentStreak };
    if (currentStreak >= 20) return { title: "🟦 Corporal", description: "You're no longer new—you're dependable.", color: "#2196F3", nextRank: "🟥 Sergeant", daysToNext: 30 - currentStreak };
    if (currentStreak >= 10) return { title: "🟪 Private", description: "You've survived initiation. Time to build consistency.", color: "#9C27B0", nextRank: "🟦 Corporal", daysToNext: 20 - currentStreak };
    if (currentStreak >= 5) return { title: "🟫 Recruit", description: "Welcome to the ranks. You've reported for duty.", color: "#795548", nextRank: "🟪 Private", daysToNext: 10 - currentStreak };
    return { title: "🟫 Recruit", description: "Welcome to the ranks. You've reported for duty.", color: "#795548", nextRank: "🟪 Private", daysToNext: 5 - currentStreak };
  };

  const toggleChallenge = (pillar) => {
    const newCompleted = { ...completed, [pillar]: !completed[pillar] };
    setCompleted(newCompleted);
    
    // Check if all pillars are completed
    const allCompleted = Object.values(newCompleted).every(Boolean);
    const wasAllCompleted = Object.values(completed).every(Boolean);
    
    if (allCompleted && !wasAllCompleted) {
      // Day just completed
      const today = new Date().toISOString().split('T')[0];
      if (!completedDays.includes(today)) {
        const newCompletedDays = [...completedDays, today];
        setCompletedDays(newCompletedDays);
        
        const newStreak = streak + 1;
        setStreak(newStreak);
        
        if (newStreak > longestStreak) {
          setLongestStreak(newStreak);
        }
        
        // Trigger storage event for calendar
        window.dispatchEvent(new Event('storage'));
        
        // Show congratulations popup
        setShowCongratulations(true);
      }
    }
  };

  const updateSelectedChallenge = (pillar, challenge) => {
    setSelectedChallenges({
      ...selectedChallenges,
      [pillar]: challenge
    });
  };

  const completedCount = Object.values(completed).filter(Boolean).length;
  const allChallengesComplete = Object.values(completed).every(Boolean);
  const rank = getRank();

  const resetProgress = () => {
    if (window.confirm('Are you sure you want to reset all progress? This will clear your streak and all completed days.')) {
      setCompleted({
        Body: false,
        Mind: false,
        Spirit: false,
        Financial: false,
        Nutrition: false
      });
      setStreak(0);
      setLongestStreak(0);
      setCompletedDays([]);
      
      // Clear localStorage
            className="nav-item-minimal"
      localStorage.removeItem('streak');
      localStorage.removeItem('longestStreak');
      localStorage.removeItem('completedDays');
    }
  };

  // Handle view navigation
  if (currentView === 'dashboard') {
    return (
      <>
        <Dashboard />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'calendar') {
    return (
      <>
        <Calendar />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'platoon') {
    return (
      <>
        <Platoon />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'tools') {
    return (
      <>
        <Tools onNavigate={setCurrentView} />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className="nav-item-minimal"
            onClick={() => setCurrentView('tools')}
            style={{ color: '#B8860B' }}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'pomodoro') {
    return (
      <>
        <PomodoroTimer />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'fasting') {
    return (
      <>
        <FastingTracker onBack={() => setCurrentView('main')} />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'steps') {
    return (
      <>
        <StepTracker />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'sleep') {
    return (
      <>
        <SleepTracker />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'weight') {
    return (
      <>
        <WeightTracker />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'calories') {
    return (
      <>
        <CalorieTracker onNavigate={setCurrentView} />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'profile') {
    return (
      <>
        <Profile />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'budget') {
    return (
      <>
        <BudgetTracker />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }
  
  if (currentView === 'budget') {
    return <BudgetTracker />;
  }
  
  if (currentView === 'journal') {
    return (
      <>
        <DailyJournal />
        {/* Fixed Bottom Navigation Bar */}
        <div className="bottom-nav-bar-fixed">
          <button 
            className={`nav-item-minimal ${currentView === 'main' ? 'active' : ''}`}
            onClick={() => setCurrentView('main')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  <rect x="2" y="16" width="3" height="6" />
                  <rect x="6" y="13" width="3" height="9" />
                  <rect x="10" y="10" width="3" height="12" />
                  <rect x="14" y="7" width="3" height="15" />
                  <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'platoon' ? 'active' : ''}`}
            onClick={() => setCurrentView('platoon')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Left person */}
                  <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Center person */}
                  <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  
                  {/* Right person */}
                  <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                  <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                </g>
              </svg>
            </div>
          </button>
          
          <button 
            className={`nav-item-minimal ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('tools')}
          >
            <div className="nav-icon-minimal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <g>
                  {/* Toolbox base */}
                  <rect x="4" y="14" width="16" height="6" rx="1" />
                  {/* Toolbox handle */}
                  <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  {/* Hammer */}
                  <path d="M7 14L6 8L8 7L9 13" />
                  {/* Screwdriver */}
                  <rect x="11.5" y="6" width="1" height="8" />
                  <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                  {/* Wrench */}
                  <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
                </g>
              </svg>
            </div>
          </button>
        </div>
      </>
    );
  }

  const pillars = [
    {
      name: 'Body',
      icon: '💪',
      color: '#FF6B35',
      challenges: [
        'Walk 1 mile outside daily',
        'Get your 10K steps no matter what',
        'Daily cold plunge or shower',
        'Jump rope 15 minutes per day',
        'Do 100 pushups per day',
        'Sleep 7.5 hours a day',
        'Strength train 30 min daily',
        'Cold shower every morning',
        'Wake up at 5 AM'
      ]
    },
    {
      name: 'Mind',
      icon: '🧠',
      color: '#4ECDC4',
      challenges: [
        'Read 10 pages of a growth book',
        'Write out 3 gratitudes daily',
        'Watch a leadership video/podcast (15+ min)',
        'Complete 4 focus blocks on meaningful work daily',
        'Plan Your Next Day the Night Before – Live proactively, not reactively.',
        'Spend 15 min building a new skill'
      ]
    },
    {
      name: 'Spirit',
      icon: '🙏',
      color: '#45B7D1',
      challenges: [
        'Read 10+ minutes of Scripture (AMP)',
        'Pray 10+ min uninterrupted',
        'Listen to a sermon message daily',
        'Declare 3 scriptures over your life and family every day',
        'Memorize one verse per week. Practice daily.',
        'Write a prayer in your journal daily',
        'Pray over your spouse and/or kids each night',
        'Lead your family in a devotional'
      ]
    },
    {
      name: 'Financial',
      icon: '💰',
      color: '#96CEB4',
      challenges: [
        'Track every dollar spent - Learn where it\'s spent',
        'Stick to a written daily budget',
        'No unnecessary spending for 60 days',
        'Save a fixed amount daily',
        'Read 10 minutes of a Christian finance book',
        'No online spending for 60 days',
        'Pay in cash for 60 days'
      ]
    },
    {
      name: 'Nutrition',
      icon: '🥗',
      color: '#FFEAA7',
      challenges: [
        'Drink a gallon of water per day',
        'Count your calories and stay under goal',
        'No fast food, soda, or processed sugar',
        'Eat only whole foods',
        'Practice 16/8 intermittent fasting'
      ]
    }
  ];

  return (
    <>
    <div className="app">
      <img 
        src="Kingsmen Gold Overlay.png"
        alt="Kingsmen Logo"
        className="logo-main"
      />

      <h1 className="main-title">Daily Kingsmen Challenge</h1>

      <div className="header-stats">
        <div className="rank-badge" style={{ backgroundColor: rank.color }}>
          <div className="rank-title">{rank.title}</div>
          <div className="rank-description">{rank.description}</div>
        </div>
        
        <div className="stats-row-horizontal" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', gap: '15px', alignItems: 'center' }}>
          {rank.nextRank && (
            <div className="stat-item">
              <div className="stat-icon">📈</div>
              <div className="stat-content">
                <div className="stat-number-centered">{rank.daysToNext}</div>
                <div className="stat-label">days to {rank.nextRank.split(' ')[1]}</div>
              </div>
            </div>
          )}
          
          <div className="stat-item">
            <div className="stat-icon">🔥</div>
            <div className="stat-content">
              <div className="stat-number-centered">{streak}</div>
              <div className="stat-label">day streak</div>
            </div>
          </div>
          
          <div className="stat-item">
            <div className="stat-icon">🏆</div>
            <div className="stat-content">
              <div className="stat-number-centered">{longestStreak}</div>
              <div className="stat-label">longest</div>
            </div>
          </div>
        </div>
      </div>

      <div className="progress-overview">
        <div className="main-progress-ring">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="50"
              stroke="#2C2C2E"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              stroke="#B8860B"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={`${(completedCount / 5) * 314} 314`}
              strokeDashoffset="0"
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          </svg>
          <div className="progress-center">
            <div className="progress-number">{completedCount}/5</div>
            <div className="progress-label">COMPLETE</div>
          </div>
        </div>
      </div>

      <div className="pillars-grid">
        {pillars.map((pillar) => (
          <div key={pillar.name} className="pillar-card-new">
            <div className="pillar-header-new">
              <div 
                className="pillar-icon-new" 
                style={{ backgroundColor: pillar.color }}
              >
                {pillar.icon}
              </div>
              <h3 className="pillar-title-new">{pillar.name}</h3>
              <div className="pillar-progress-ring">
                {completed[pillar.name] ? (
                  <svg width="40" height="40" viewBox="0 0 40 40">
                    <circle
                      cx="20"
                      cy="20"
                      r="16"
                      stroke={pillar.color}
                      strokeWidth="3"
                      fill="transparent"
                    />
                    <text
                      x="20"
                      y="25"
                      textAnchor="middle"
                      fontSize="16"
                      fill={pillar.color}
                      fontWeight="bold"
                    >
                      ✓
                    </text>
                  </svg>
                ) : (
                  <svg width="40" height="40" viewBox="0 0 40 40">
                    <circle
                      cx="20"
                      cy="20"
                      r="16"
                      stroke="#2C2C2E"
                      strokeWidth="3"
                      fill="transparent"
                    />
                  </svg>
                )}
              </div>
            </div>
            
            <div className="challenge-selector">
              <select 
                value={selectedChallenges[pillar.name]}
                onChange={(e) => updateSelectedChallenge(pillar.name, e.target.value)}
                className="challenge-dropdown"
              >
                {pillar.challenges.map((challenge, index) => (
                  <option key={index} value={challenge}>
                    {challenge}
                  </option>
                ))}
              </select>
            </div>
            
            <label className="complete-checkbox">
              <input
                type="checkbox"
                checked={completed[pillar.name]}
                onChange={() => toggleChallenge(pillar.name)}
              />
              <span className="checkbox-custom"></span>
              <span className="checkbox-label">Mark as complete</span>
            </label>
          </div>
        ))}
      </div>

      {showCongratulations && (
        <div className="congratulations-popup">
          <div className="popup-content">
            <div className="popup-icon">🎉</div>
            <div className="popup-text">
              <h3>Congratulations!</h3>
              <p>All 5 pillars complete! Day {streak + 1} • {rank.title}</p>
            </div>
            <button 
              className="popup-close-btn"
              onClick={() => setShowCongratulations(false)}
            >
              ×
            </button>
            
            <button onClick={() => setCurrentView('tools')} className="tool-btn">
              <span className="tool-icon">🧰</span>
              <span className="tool-name">All Tools</span>
            </button>
          </div>
        </div>
      )}

      <div className="reset-section">
        <div className="stat-item reset-item" onClick={resetProgress}>
          <div className="stat-icon">🔄</div>
          <div className="stat-content">
            <div className="stat-number">Reset</div>
            <div className="stat-label">start fresh</div>
          </div>
        </div>
      </div>


    </div>

      {/* Bottom spacing for toolbar clearance */}
      <div style={{ height: '150px' }}></div>

      {/* Fixed Bottom Navigation Bar */}
      <div className="bottom-nav-bar-fixed">
        <button 
            className="nav-item-minimal"
          onClick={() => setCurrentView('main')}
            style={{ color: '#B8860B' }}
          style={{ color: '#B8860B' }}
        >
          <div className="nav-icon-minimal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
          </div>
        </button>
        
        <button 
            className="nav-item-minimal"
          onClick={() => setCurrentView('dashboard')}
            style={{ color: '#B8860B' }}
          style={{ color: '#B8860B' }}
        >
          <div className="nav-icon-minimal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <g>
                <rect x="2" y="16" width="3" height="6" />
                <rect x="6" y="13" width="3" height="9" />
                <rect x="10" y="10" width="3" height="12" />
                <rect x="14" y="7" width="3" height="15" />
                <path d="M18 6l-1.5 1.5L19 10l1-1 3 3 1.5-1.5L20 6.5 18 6z" />
              </g>
            </svg>
          </div>
        </button>
        
        <button 
          className="nav-item-minimal"
          onClick={() => setCurrentView('calendar')}
          style={{ color: '#B8860B' }}
        >
          <div className="nav-icon-minimal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
            </svg>
          </div>
        </button>
        
        <button 
          className="nav-item-minimal"
          onClick={() => setCurrentView('platoon')}
          style={{ color: '#B8860B' }}
        >
          <div className="nav-icon-minimal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <g>
                {/* Left person */}
                <circle cx="7" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                <path d="M3 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                
                {/* Center person */}
                <circle cx="12" cy="5" r="3" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                <path d="M7 20v-2c0-2.8 2.2-5 5-5s5 2.2 5 5v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                
                {/* Right person */}
                <circle cx="17" cy="6" r="2.5" strokeWidth="1.5" stroke="currentColor" fill="none"/>
                <path d="M13 20v-2c0-2.2 1.8-4 4-4s4 1.8 4 4v2" strokeWidth="1.5" stroke="currentColor" fill="none"/>
              </g>
            </svg>
          </div>
        </button>
        
        <button 
          className="nav-item-minimal"
          onClick={() => setCurrentView('tools')}
          style={{ color: '#B8860B' }}
        >
          <div className="nav-icon-minimal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <g>
                {/* Toolbox base */}
                <rect x="4" y="14" width="16" height="6" rx="1" />
                {/* Toolbox handle */}
                <path d="M8 14v-2c0-1 1-2 2-2h4c1 0 2 1 2 2v2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                {/* Hammer */}
                <path d="M7 14L6 8L8 7L9 13" />
                {/* Screwdriver */}
                <rect x="11.5" y="6" width="1" height="8" />
                <rect x="10.5" y="6" width="3" height="1.5" rx="0.5" />
                {/* Wrench */}
                <path d="M16 14L17 8C17.5 7.5 18 7.5 18.5 8L17.5 9L18 9.5L17 10.5C16.5 11 16 11 15.5 10.5L16 14" />
              </g>
            </svg>
          </div>
        </button>
      </div>
    </>
  );

}

export default App;