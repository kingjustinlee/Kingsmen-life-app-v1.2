import React from 'react';
import './index.css';

export default function Tools({ onNavigate }) {
  const tools = [
    { id: 'pomodoro', name: 'Focus Timer', icon: '⏱️', description: 'Pomodoro technique for deep work' },
    { id: 'fasting', name: 'Fasting Tracker', icon: '🍽️', description: 'Track intermittent fasting' },
    { id: 'steps', name: 'Step Tracker', icon: '👟', description: 'Monitor daily steps' },
    { id: 'sleep', name: 'Sleep Tracker', icon: '😴', description: 'Track sleep quality' },
    { id: 'weight', name: 'Weight Tracker', icon: '⚖️', description: 'Monitor weight progress' },
    { id: 'calories', name: 'Calorie Tracker', icon: '🔥', description: 'Track nutrition and calories' },
    { id: 'budget', name: 'Budget Tracker', icon: '💰', description: 'Manage finances' },
    { id: 'journal', name: 'Daily Journal', icon: '📝', description: 'Morning & evening reflection' },
    { id: 'calendar', name: 'Progress Calendar', icon: '📅', description: 'View your progress history' },
    { id: 'platoon', name: 'Your Platoon', icon: '👥', description: 'Connect with friends' },
    { id: 'dashboard', name: 'Dashboard', icon: '📊', description: 'Overview of your progress' },
    { id: 'profile', name: 'Profile Settings', icon: '⚙️', description: 'Manage your account' }
  ];

  return (
    <>
      <div className="tools-page">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <img 
            src="Kingsmen Gold Overlay.png"
            alt="Kingsmen Logo"
            className="logo-main"
            style={{ width: '300px', height: 'auto' }}
          />
        </div>
        
        <h1 className="title">Tools</h1>
        <p className="subtitle">Choose a tool to enhance your daily practice</p>
        
        <div className="tools-grid">
          {tools.map((tool) => (
            <div
              key={tool.id}
              className="nav-card"
              onClick={() => onNavigate(tool.id)}
            >
              <div className="nav-icon">{tool.icon}</div>
              <div className="nav-title">{tool.name}</div>
              <div className="nav-subtitle">{tool.description}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Bottom spacing for toolbar clearance */}
      <div style={{ height: '300px' }}></div>
    </>
  );
}