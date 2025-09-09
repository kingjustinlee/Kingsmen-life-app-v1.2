import React, { useState, useEffect } from 'react';
import './index.css';

export default function DailyJournal() {
  const [journalData, setJournalData] = useState(() => {
    const saved = localStorage.getItem('dailyJournalData');
    return saved ? JSON.parse(saved) : {};
  });

  const [showMorningPrompt, setShowMorningPrompt] = useState(false);
  const [showEveningPrompt, setShowEveningPrompt] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [expandedEntry, setExpandedEntry] = useState(null);

  const [morningEntry, setMorningEntry] = useState({
    gratitude1: '',
    gratitude2: '',
    gratitude3: '',
    win1: '',
    win2: '',
    win3: ''
  });

  const [eveningEntry, setEveningEntry] = useState({
    actualWin1: '',
    actualWin2: '',
    actualWin3: '',
    dayRating: 5,
    tomorrowFix: '',
    nightGratitude1: '',
    nightGratitude2: '',
    nightGratitude3: ''
  });

  const today = new Date().toISOString().split('T')[0];
  const currentHour = new Date().getHours();

  useEffect(() => {
    localStorage.setItem('dailyJournalData', JSON.stringify(journalData));
    
    // Update calendar with teal ring when both morning and evening are complete
    const todayEntry = journalData[today];
    if (todayEntry && todayEntry.morningComplete && todayEntry.eveningComplete) {
      const completedJournalDays = Object.keys(journalData).filter(date => {
        const entry = journalData[date];
        return entry.morningComplete && entry.eveningComplete;
      });
      localStorage.setItem('journalCompletedDays', JSON.stringify(completedJournalDays));
      window.dispatchEvent(new Event('storage'));
    }
  }, [journalData, today]);

  const getTodayEntry = () => {
    return journalData[today] || {};
  };

  const hasMorningEntry = () => {
    const entry = getTodayEntry();
    return entry.morningComplete;
  };

  const hasEveningEntry = () => {
    const entry = getTodayEntry();
    return entry.eveningComplete;
  };

  const canShowMorning = () => {
    return currentHour < 12 && !hasMorningEntry();
  };

  const canShowEvening = () => {
    return currentHour >= 17 && hasMorningEntry() && !hasEveningEntry();
  };

  const getAvailabilityText = (type) => {
    if (type === 'morning') {
      if (hasMorningEntry()) return null;
      if (currentHour >= 12) return "Available tomorrow at 6:00 AM";
      return null; // Available now
    } else { // evening
      if (hasEveningEntry()) return null;
      if (!hasMorningEntry()) return "Complete morning journal first";
      if (currentHour < 17) return "Available today at 5:00 PM";
      return null; // Available now
    }
  };
  // Request notification permission on component mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Set up notification reminders
  useEffect(() => {
    const scheduleNotifications = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      // Morning reminder at 8 AM
      if (currentHour === 8 && currentMinute === 0 && !hasMorningEntry()) {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('🌅 Morning Reflection Time', {
            body: 'Start your day with gratitude and intention. Complete your morning journal entry.',
            icon: '/Kingsmen Gold Overlay.png'
          });
        }
      }
      
      // Evening reminder at 8 PM
      if (currentHour === 20 && currentMinute === 0 && hasMorningEntry() && !hasEveningEntry()) {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('🌙 Evening Reflection Time', {
            body: 'Reflect on your day and set intentions for tomorrow. Complete your evening journal entry.',
            icon: '/Kingsmen Gold Overlay.png'
          });
        }
      }
    };

    // Check every minute for notification times
    const notificationInterval = setInterval(scheduleNotifications, 60000);
    
    return () => clearInterval(notificationInterval);
  }, [hasMorningEntry(), hasEveningEntry()]);

  const submitMorningEntry = () => {
    if (morningEntry.gratitude1 && morningEntry.win1) {
      const newJournalData = {
        ...journalData,
        [today]: {
          ...journalData[today],
          morning: morningEntry,
          morningComplete: true,
          morningTimestamp: new Date().toISOString()
        }
      };
      setJournalData(newJournalData);
      setShowMorningPrompt(false);
      setMorningEntry({
        gratitude1: '', gratitude2: '', gratitude3: '',
        win1: '', win2: '', win3: ''
      });
    }
  };

  const submitEveningEntry = () => {
    if (eveningEntry.actualWin1 && eveningEntry.tomorrowFix) {
      const newJournalData = {
        ...journalData,
        [today]: {
          ...journalData[today],
          evening: eveningEntry,
          eveningComplete: true,
          eveningTimestamp: new Date().toISOString()
        }
      };
      setJournalData(newJournalData);
      setShowEveningPrompt(false);
      setEveningEntry({
        actualWin1: '', actualWin2: '', actualWin3: '',
        dayRating: 5, tomorrowFix: '',
        nightGratitude1: '', nightGratitude2: '', nightGratitude3: ''
      });
    }
  };

  const getJournalEntries = () => {
    return Object.entries(journalData)
      .filter(([date, entry]) => entry.morningComplete && entry.eveningComplete)
      .sort(([a], [b]) => new Date(b) - new Date(a))
      .slice(0, 10); // Show last 10 entries
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="daily-journal-app">
      {/* Header */}
      <div className="journal-header">
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="journal-logo"
          style={{ width: '300px', height: 'auto' }}
        />
        <h1 className="journal-title">Daily Journal</h1>
        <p className="journal-subtitle">Reflect with intention and gratitude</p>
      </div>

      {/* Today's Status */}
      <div className="journal-status-card">
        <div className="status-header">
          <h2>Today's Reflection</h2>
          <div className="status-date">{formatDate(today)}</div>
        </div>
        
        <div className="status-indicators">
          <div className={`status-item ${hasMorningEntry() ? 'completed' : canShowMorning() ? 'available' : 'locked'}`} style={hasMorningEntry() ? { backgroundColor: 'rgba(0, 212, 170, 0.1)', border: '2px solid #00D4AA' } : {}}>
            <div className="status-icon">🌅</div>
            <div className="status-content">
              <div className="status-label">Morning</div>
              <div className="status-text">
                {hasMorningEntry() ? (
                  <span style={{ color: '#00D4AA', fontWeight: 'bold' }}>✓ Completed</span>
                ) : canShowMorning() ? 'Available' : 'Missed'}
              </div>
              {getAvailabilityText('morning') && (
                <div className="availability-text" style={{ color: '#B8860B', fontSize: '0.8rem', marginTop: '4px' }}>
                  {getAvailabilityText('morning')}
                </div>
              )}
            </div>
            {canShowMorning() && (
              <button 
                className="status-action-btn"
                onClick={() => setShowMorningPrompt(true)}
              >
                Start
              </button>
            )}
          </div>
          
          <div className={`status-item ${hasEveningEntry() ? 'completed' : canShowEvening() ? 'available' : 'locked'}`} style={hasEveningEntry() ? { backgroundColor: 'rgba(0, 212, 170, 0.1)', border: '2px solid #00D4AA' } : {}}>
            <div className="status-icon">🌙</div>
            <div className="status-content">
              <div className="status-label">Evening</div>
              <div className="status-text">
                {hasEveningEntry() ? (
                  <span style={{ color: '#00D4AA', fontWeight: 'bold' }}>✓ Completed</span>
                ) : canShowEvening() ? 'Available' : 'Waiting'}
              </div>
              {getAvailabilityText('evening') && (
                <div className="availability-text" style={{ color: '#B8860B', fontSize: '0.8rem', marginTop: '4px' }}>
                  {getAvailabilityText('evening')}
                </div>
              )}
            </div>
            {canShowEvening() && (
              <button 
                className="status-action-btn"
                onClick={() => setShowEveningPrompt(true)}
              >
                Start
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Archive Section */}
      <div className="journal-archive-section">
        <div className="archive-header">
          <h2>Journal Archive</h2>
          <div className="archive-count">{getJournalEntries().length} entries</div>
        </div>
        
        <div className="archive-list">
          {getJournalEntries().length > 0 ? (
            getJournalEntries().map(([date, entry]) => (
              <div 
                key={date}
                className={`archive-item ${expandedEntry === date ? 'expanded' : ''}`}
                onClick={() => setExpandedEntry(expandedEntry === date ? null : date)}
              >
                <div className="archive-summary">
                  <div className="archive-date">Journal Entry: {formatDate(date)}</div>
                  <div className="archive-rating">Day Rating: {entry.evening?.dayRating || 'N/A'}</div>
                  <div className="archive-chevron">{expandedEntry === date ? '▼' : '▶'}</div>
                </div>
                
                {expandedEntry === date && (
                  <div className="archive-details">
                    <div className="archive-section">
                      <h4>🌅 Morning</h4>
                      <div className="archive-field">
                        <strong>Gratitudes:</strong>
                        <ul>
                          {entry.morning?.gratitude1 && <li>{entry.morning.gratitude1}</li>}
                          {entry.morning?.gratitude2 && <li>{entry.morning.gratitude2}</li>}
                          {entry.morning?.gratitude3 && <li>{entry.morning.gratitude3}</li>}
                        </ul>
                      </div>
                      <div className="archive-field">
                        <strong>Big Wins Goal:</strong>
                        <ul>
                          {entry.morning?.win1 && <li>{entry.morning.win1}</li>}
                          {entry.morning?.win2 && <li>{entry.morning.win2}</li>}
                          {entry.morning?.win3 && <li>{entry.morning.win3}</li>}
                        </ul>
                      </div>
                    </div>
                    
                    <div className="archive-section">
                      <h4>🌙 Evening</h4>
                      <div className="archive-field">
                        <strong>Actual Wins:</strong>
                        <ul>
                          {entry.evening?.actualWin1 && <li>{entry.evening.actualWin1}</li>}
                          {entry.evening?.actualWin2 && <li>{entry.evening.actualWin2}</li>}
                          {entry.evening?.actualWin3 && <li>{entry.evening.actualWin3}</li>}
                        </ul>
                      </div>
                      <div className="archive-field">
                        <strong>Tomorrow's Focus:</strong>
                        <p>{entry.evening?.tomorrowFix}</p>
                      </div>
                      <div className="archive-field">
                        <strong>Night Gratitudes:</strong>
                        <ul>
                          {entry.evening?.nightGratitude1 && <li>{entry.evening.nightGratitude1}</li>}
                          {entry.evening?.nightGratitude2 && <li>{entry.evening.nightGratitude2}</li>}
                          {entry.evening?.nightGratitude3 && <li>{entry.evening.nightGratitude3}</li>}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="no-entries-message">
              <div className="no-entries-icon">📝</div>
              <p>No journal entries yet. Complete your first morning reflection to get started!</p>
            </div>
          )}
        </div>
      </div>

      {/* Back Button */}
      <button onClick={() => window.location.reload()} className="back-btn-modern">
        ← Back to Main
      </button>

      {/* Morning Prompt Modal */}
      {showMorningPrompt && (
        <div className="journal-modal-overlay">
          <div className="journal-modal">
            <div className="modal-header">
              <h3>🌅 Morning Reflection</h3>
              <button onClick={() => setShowMorningPrompt(false)} className="modal-close">×</button>
            </div>
            
            <div className="journal-form">
              <div className="form-section">
                <h4>What are 3 things you're thankful for this morning?</h4>
                <input
                  type="text"
                  placeholder="Health, family, opportunities..."
                  value={morningEntry.gratitude1}
                  onChange={(e) => setMorningEntry({...morningEntry, gratitude1: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="A new day, strength, purpose..."
                  value={morningEntry.gratitude2}
                  onChange={(e) => setMorningEntry({...morningEntry, gratitude2: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="Peace, growth, challenges..."
                  value={morningEntry.gratitude3}
                  onChange={(e) => setMorningEntry({...morningEntry, gratitude3: e.target.value})}
                  className="journal-input"
                />
              </div>
              
              <div className="form-section">
                <h4>What are 3 big wins that would make today a success?</h4>
                <input
                  type="text"
                  placeholder="Complete workout, finish project..."
                  value={morningEntry.win1}
                  onChange={(e) => setMorningEntry({...morningEntry, win1: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="Connect with family, eat healthy..."
                  value={morningEntry.win2}
                  onChange={(e) => setMorningEntry({...morningEntry, win2: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="Practice gratitude, learn something new..."
                  value={morningEntry.win3}
                  onChange={(e) => setMorningEntry({...morningEntry, win3: e.target.value})}
                  className="journal-input"
                />
              </div>
              
              <button 
                onClick={submitMorningEntry}
                className="journal-submit-btn"
                disabled={!morningEntry.gratitude1 || !morningEntry.win1}
              >
                Complete Morning Reflection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evening Prompt Modal */}
      {showEveningPrompt && (
        <div className="journal-modal-overlay">
          <div className="journal-modal">
            <div className="modal-header">
              <h3>🌙 Evening Reflection</h3>
              <button onClick={() => setShowEveningPrompt(false)} className="modal-close">×</button>
            </div>
            
            <div className="journal-form">
              <div className="form-section">
                <h4>What were your 3 biggest wins today?</h4>
                <input
                  type="text"
                  placeholder="Completed workout, helped someone..."
                  value={eveningEntry.actualWin1}
                  onChange={(e) => setEveningEntry({...eveningEntry, actualWin1: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="Stayed disciplined, learned something..."
                  value={eveningEntry.actualWin2}
                  onChange={(e) => setEveningEntry({...eveningEntry, actualWin2: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="Made progress, showed kindness..."
                  value={eveningEntry.actualWin3}
                  onChange={(e) => setEveningEntry({...eveningEntry, actualWin3: e.target.value})}
                  className="journal-input"
                />
              </div>
              
              <div className="form-section">
                <h4>Rate your day from 1-10</h4>
                <div className="rating-slider-container">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={eveningEntry.dayRating}
                    onChange={(e) => setEveningEntry({...eveningEntry, dayRating: parseInt(e.target.value)})}
                    className="rating-slider"
                  />
                  <div className="rating-display">{eveningEntry.dayRating}/10</div>
                </div>
              </div>
              
              <div className="form-section">
                <h4>What is one thing you'll do differently tomorrow?</h4>
                <input
                  type="text"
                  placeholder="Wake up earlier, be more patient..."
                  value={eveningEntry.tomorrowFix}
                  onChange={(e) => setEveningEntry({...eveningEntry, tomorrowFix: e.target.value})}
                  className="journal-input"
                />
              </div>
              
              <div className="form-section">
                <h4>What are 3 things you're thankful for tonight?</h4>
                <input
                  type="text"
                  placeholder="Today's lessons, rest, tomorrow's potential..."
                  value={eveningEntry.nightGratitude1}
                  onChange={(e) => setEveningEntry({...eveningEntry, nightGratitude1: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="Challenges overcome, people met..."
                  value={eveningEntry.nightGratitude2}
                  onChange={(e) => setEveningEntry({...eveningEntry, nightGratitude2: e.target.value})}
                  className="journal-input"
                />
                <input
                  type="text"
                  placeholder="Growth, peace, purpose..."
                  value={eveningEntry.nightGratitude3}
                  onChange={(e) => setEveningEntry({...eveningEntry, nightGratitude3: e.target.value})}
                  className="journal-input"
                />
              </div>
              
              <button 
                onClick={submitEveningEntry}
                className="journal-submit-btn"
                disabled={!eveningEntry.actualWin1 || !eveningEntry.tomorrowFix}
              >
                Complete Evening Reflection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}