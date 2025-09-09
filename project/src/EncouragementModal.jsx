import React, { useState } from 'react';
import './index.css';

export default function EncouragementModal({ friend, onClose, onSend }) {
  const [message, setMessage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const messageTemplates = [
    "Keep pushing forward! You've got this! 💪",
    "Your dedication is inspiring! Don't give up! 🔥",
    "Every step counts. You're doing amazing! ⭐",
    "Believe in yourself - I believe in you! 🙌",
    "Progress over perfection. Keep going! 🎯"
  ];

  const handleTemplateSelect = (template) => {
    setMessage(template);
    setSelectedTemplate(template);
  };

  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
      onClose();
    }
  };

  return (
    <div className="encouragement-modal-overlay">
      <div className="encouragement-modal-container">
        <div className="encouragement-modal-header">
          <div className="modal-title-section">
            <h2>Send Encouragement</h2>
            <p>to {friend.name}</p>
          </div>
          <button onClick={onClose} className="modal-close-btn">×</button>
        </div>
        
        <div className="encouragement-modal-content">
          <div className="friend-preview-card">
            <div className="friend-avatar-large">{friend.avatar}</div>
            <div className="friend-stats-preview">
              <div className="stat-item-modal">
                <span className="stat-icon">🔥</span>
                <span>{friend.streak} Active Streak</span>
              </div>
              <div className="stat-item-modal">
                <span className="stat-icon">📊</span>
                <span>{friend.completionRate}% Completed</span>
              </div>
            </div>
          </div>
          
          <div className="message-templates-section">
            <h3>Quick Messages</h3>
            <div className="template-buttons">
              {messageTemplates.map((template, index) => (
                <button
                  key={index}
                  className={`template-btn ${selectedTemplate === template ? 'selected' : ''}`}
                  onClick={() => handleTemplateSelect(template)}
                >
                  {template}
                </button>
              ))}
            </div>
          </div>
          
          <div className="custom-message-section">
            <h3>Custom Message</h3>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your own encouraging message..."
              rows="4"
              className="custom-message-textarea"
            />
          </div>
        </div>
        
        <div className="encouragement-modal-actions">
          <button onClick={onClose} className="modal-cancel-btn">Cancel</button>
          <button onClick={handleSend} className="modal-send-btn" disabled={!message.trim()}>
            Send Message 📱
          </button>
        </div>
      </div>
    </div>
  );
}