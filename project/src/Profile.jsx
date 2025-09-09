import React, { useState, useEffect } from 'react';
import './index.css';

export default function Profile() {
  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem('userProfile');
    const defaultProfile = {
      avatar: '👤',
      name: '',
      age: '',
      height: '',
      weight: '',
      phone: '',
      email: '',
      fitnessGoal: 'General Fitness',
      activityLevel: 'Moderate',
      targetWeight: '',
      joinDate: new Date().toISOString().split('T')[0],
      activeCalorieGoal: '',
      healthDataSharing: {
        shareWithPlatoon: false,
        shareSteps: false,
        shareSleep: false,
        shareWeight: false,
        shareCalories: false,
        shareFasting: false,
        sharePomodoro: false,
        anonymousData: false
      }
    };
    
    if (saved) {
      const parsedData = JSON.parse(saved);
      // Deep merge to ensure all properties exist
      return {
        ...defaultProfile,
        ...parsedData,
        healthDataSharing: {
          ...defaultProfile.healthDataSharing,
          ...(parsedData.healthDataSharing || {})
        }
      };
    }
    
    return defaultProfile;
  });

  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showHealthSharingModal, setShowHealthSharingModal] = useState(false);

  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(profileData));
  }, [profileData]);

  const avatarOptions = [
    '👤', '💪', '🦁', '🔥', '🛡️', '⚡', '🎯', '🏆', '⭐', '🚀',
    '👊', '🥊', '🏃', '🏋️', '🧠', '🙏', '💰', '🥗', '📚', '⚔️'
  ];

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleHealthSharingChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      healthDataSharing: {
        ...prev.healthDataSharing,
        [field]: value
      }
    }));
  };
  const handleAvatarFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target.result);
        setProfileData(prev => ({
          ...prev,
          avatar: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const selectEmojiAvatar = (emoji) => {
    setProfileData(prev => ({
      ...prev,
      avatar: emoji
    }));
    setShowAvatarModal(false); // Close modal after selection
  };

  const handleAvatarFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData(prev => ({
          ...prev,
          avatar: e.target.result
        }));
        setShowAvatarModal(false); // Close avatar setup after upload
      };
      reader.readAsDataURL(file);
    }
  };

  const skipAvatarSetup = () => {
    setShowAvatarSetup(false);
  };

  const calculateBMI = () => {
    if (profileData.height && profileData.weight) {
      const heightInMeters = parseFloat(profileData.height) * 0.0254; // inches to meters
      const weightInKg = parseFloat(profileData.weight) * 0.453592; // pounds to kg
      const bmi = weightInKg / (heightInMeters * heightInMeters);
      return bmi.toFixed(1);
    }
    return null;
  };

  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return { category: 'Underweight', color: '#007AFF' };
    if (bmi < 25) return { category: 'Normal', color: '#00D4AA' };
    if (bmi < 30) return { category: 'Overweight', color: '#FF9500' };
    return { category: 'Obese', color: '#FF453A' };
  };

  const bmi = calculateBMI();
  const bmiInfo = bmi ? getBMICategory(parseFloat(bmi)) : null;


  return (
    <div className="profile-page">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="logo"
        />
      </div>
      
      <h1 className="title">Profile Settings</h1>
      
      {/* Clean Avatar Section */}
      <div className="profile-section">
        <h2 className="section-title">Avatar</h2>
        <div className="clean-avatar-section" style={{ marginBottom: '30px' }}>
          <div className="current-avatar-display">
            {profileData.avatar && profileData.avatar.startsWith('data:') ? (
              <img src={profileData.avatar} alt="Avatar" className="avatar-image" />
            ) : profileData.avatar && profileData.avatar !== '👤' ? (
              <div className="avatar-emoji">{profileData.avatar}</div>
            ) : (
              <div className="avatar-placeholder">
              </div>
            )}
          </div>
        </div>
        <div className="avatar-button-container" style={{ marginTop: '40px' }}>
          <button 
            className="new-task-btn-kingsmen"
            onClick={() => setShowAvatarModal(true)}
          >
            Pick Your Avatar
          </button>
        </div>
      </div>

      {/* Personal Information */}
      <div className="profile-section">
        <h2 className="section-title">Personal Information</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={profileData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter your name"
            />
          </div>
          
          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              value={profileData.age}
              onChange={(e) => handleInputChange('age', e.target.value)}
              placeholder="25"
              min="13"
              max="120"
            />
          </div>
          
          <div className="form-group">
            <label>Height (inches)</label>
            <input
              type="number"
              value={profileData.height}
              onChange={(e) => handleInputChange('height', e.target.value)}
              placeholder="70"
              min="36"
              max="96"
            />
          </div>
          
          <div className="form-group">
            <label>Current Weight (lbs)</label>
            <input
              type="number"
              value={profileData.weight}
              onChange={(e) => handleInputChange('weight', e.target.value)}
              placeholder="180"
              min="50"
              max="500"
            />
          </div>
          
          <div className="form-group">
            <label>Target Weight (lbs)</label>
            <input
              type="number"
              value={profileData.targetWeight}
              onChange={(e) => handleInputChange('targetWeight', e.target.value)}
              placeholder="175"
              min="50"
              max="500"
            />
          </div>
          
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              value={profileData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="(555) 123-4567"
            />
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={profileData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="your@email.com"
            />
          </div>
          
          <div className="form-group">
            <label>Fitness Goal</label>
            <select
              value={profileData.fitnessGoal}
              onChange={(e) => handleInputChange('fitnessGoal', e.target.value)}
            >
              <option value="Weight Loss">Weight Loss</option>
              <option value="Muscle Gain">Muscle Gain</option>
              <option value="General Fitness">General Fitness</option>
              <option value="Endurance">Endurance</option>
              <option value="Strength">Strength</option>
              <option value="Flexibility">Flexibility</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Activity Level</label>
            <select
              value={profileData.activityLevel}
              onChange={(e) => handleInputChange('activityLevel', e.target.value)}
            >
              <option value="Sedentary">Sedentary (Little/no exercise)</option>
              <option value="Light">Light (1-3 days/week)</option>
              <option value="Moderate">Moderate (3-5 days/week)</option>
              <option value="Active">Active (6-7 days/week)</option>
              <option value="Very Active">Very Active (2x/day, intense)</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Daily Active Calorie Goal</label>
            <input
              type="number"
              value={profileData.activeCalorieGoal || ''}
              onChange={(e) => handleInputChange('activeCalorieGoal', e.target.value)}
              placeholder="400"
              min="100"
              max="1500"
            />
          </div>
        </div>
      </div>

      {/* Health Data Sharing */}
      <div className="profile-section">
        <h2 className="section-title">Health Data Sharing</h2>
        <p className="section-description">Share your health data with your platoon and help improve the app</p>
        
        <div className="health-sharing-button-container" style={{ marginBottom: '20px' }}>
          <button 
            className="new-task-btn-kingsmen"
            onClick={() => setShowHealthSharingModal(true)}
            style={{ marginTop: '35px' }}
          >
            📊 Share Health Data
          </button>
        </div>
        
        {/* Data Management Buttons */}
        <div className="data-management-section" style={{ marginBottom: '20px' }}>
          <button className="new-task-btn-kingsmen" style={{ marginTop: '25px' }}>
            🗑️ Delete All Data
          </button>
        </div>
      </div>
      
      <button onClick={() => window.location.reload()} className="back-btn-modern">
        ← Back to Main
      </button>

      {/* Avatar Selection Modal */}
      {showAvatarModal && (
        <div className="avatar-modal-overlay">
          <div className="avatar-modal">
            <div className="avatar-modal-header">
              <h3>Choose Your Avatar</h3>
              <button 
                className="modal-close-btn"
                onClick={() => setShowAvatarModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="avatar-modal-content">
              {/* Upload Photo Option */}
              <div className="upload-photo-section">
                <label className="upload-photo-btn">
                  📷 Upload Your Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileSelect}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
              
              <div className="modal-divider">
                <span>OR</span>
              </div>
              
              {/* Emoji Selection */}
              <div className="emoji-selection-section">
                <h4>Choose an Emoji</h4>
                <div className="emoji-grid-modal">
                  {avatarOptions.map(emoji => (
                    <button
                      key={emoji}
                      className={`emoji-btn ${profileData.avatar === emoji ? 'selected' : ''}`}
                      onClick={() => selectEmojiAvatar(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Health Data Sharing Modal */}
      {showHealthSharingModal && (
        <div className="avatar-modal-overlay">
          <div className="avatar-modal">
            <div className="avatar-modal-header">
              <h3>Health Data Sharing</h3>
              <button 
                className="modal-close-btn"
                onClick={() => setShowHealthSharingModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="avatar-modal-content">
              <p className="modal-description">
                Connect with health apps and choose what data to sync between different health tracking services.
              </p>
              
              <div className="sharing-cards-grid">
                {/* Share All Toggle */}
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={Object.values(profileData.healthDataSharing).every(Boolean)}
                    onChange={(e) => {
                      const shareAll = e.target.checked;
                      Object.keys(profileData.healthDataSharing).forEach(key => {
                        handleHealthSharingChange(key, shareAll);
                      });
                    }}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Connect all health apps</span>
                </label>
                
                {/* Share with Platoon */}
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.shareWithPlatoon}
                    onChange={(e) => handleHealthSharingChange('shareWithPlatoon', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Sync with Apple Health / Google Fit</span>
                </label>
                
                {/* Space */}
                <div style={{ height: '20px' }}></div>
                
                {/* Activity and Data Section */}
                <h4 style={{ color: '#B8860B', marginBottom: '15px' }}>Health App Integrations</h4>
                
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.shareSteps}
                    onChange={(e) => handleHealthSharingChange('shareSteps', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Steps & Walking Data</span>
                </label>
                
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.shareSleep}
                    onChange={(e) => handleHealthSharingChange('shareSleep', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Sleep Tracking Apps</span>
                </label>
                
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.shareWeight}
                    onChange={(e) => handleHealthSharingChange('shareWeight', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Weight & Body Composition</span>
                </label>
                
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.shareCalories}
                    onChange={(e) => handleHealthSharingChange('shareCalories', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Nutrition & Calorie Apps</span>
                </label>
                
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.shareFasting}
                    onChange={(e) => handleHealthSharingChange('shareFasting', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Intermittent Fasting Apps</span>
                </label>
                
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.sharePomodoro}
                    onChange={(e) => handleHealthSharingChange('sharePomodoro', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Focus & Productivity Apps</span>
                </label>
                
                <label className="sharing-toggle">
                  <input
                    type="checkbox"
                    checked={profileData.healthDataSharing.anonymousData}
                    onChange={(e) => handleHealthSharingChange('anonymousData', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="toggle-label">Anonymous Usage Analytics</span>
                </label>
              </div>
              
              <div className="modal-actions">
                <button 
                  className="new-task-btn-kingsmen"
                  onClick={() => setShowHealthSharingModal(false)}
                  style={{ margin: '20px auto 0 auto' }}
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}