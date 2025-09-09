import React, { useState } from 'react';
import './index.css';

export default function FriendManager({ onBack }) {
  const [friends, setFriends] = useState([]);
  const [newFriend, setNewFriend] = useState({ name: '', phone: '', avatar: '👤' });

  const avatarOptions = ['👤', '👊', '🦁', '🔥', '🛡️', '⚡', '🎯', '💪', '🏆', '⭐'];

  const addFriend = () => {
    if (newFriend.name && newFriend.phone) {
      setFriends([...friends, { 
        ...newFriend, 
        id: Date.now(),
        progress: { Body: false, Mind: false, Spirit: false, Financial: false, Nutrition: false },
        streak: 0,
        completionRate: 0
      }]);
      setNewFriend({ name: '', phone: '', avatar: '👤' });
    }
  };

  const removeFriend = (id) => {
    setFriends(friends.filter(friend => friend.id !== id));
  };

  return (
    <div className="friend-manager">
      <h2 className="section-title">Manage Friends</h2>
      
      <div className="add-friend-form">
        <h3>Add New Friend</h3>
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            value={newFriend.name}
            onChange={(e) => setNewFriend({...newFriend, name: e.target.value})}
            placeholder="Enter friend's name"
          />
        </div>
        
        <div className="form-group">
          <label>Phone</label>
          <input
            type="tel"
            value={newFriend.phone}
            onChange={(e) => setNewFriend({...newFriend, phone: e.target.value})}
            placeholder="(555) 123-4567"
          />
        </div>
        
        <div className="form-group">
          <label>Avatar</label>
          <div className="avatar-selector">
            {avatarOptions.map(avatar => (
              <button
                key={avatar}
                className={`avatar-option ${newFriend.avatar === avatar ? 'selected' : ''}`}
                onClick={() => setNewFriend({...newFriend, avatar})}
              >
                {avatar}
              </button>
            ))}
          </div>
        </div>
        
        <button onClick={addFriend} className="add-friend-btn">
          Add Friend
        </button>
      </div>
      
      <div className="friends-list">
        <h3>Your Friends ({friends.length})</h3>
        {friends.map(friend => (
          <div key={friend.id} className="friend-item">
            <div className="friend-info">
              <span className="friend-avatar">{friend.avatar}</span>
              <div className="friend-details">
                <span className="friend-name">{friend.name}</span>
                <span className="friend-phone">{friend.phone}</span>
              </div>
            </div>
            <button 
              onClick={() => removeFriend(friend.id)}
              className="remove-friend-btn"
            >
              Remove
            </button>
          </div>
        ))}
        
        {friends.length === 0 && (
          <p className="no-friends">No friends added yet. Add some friends to start your platoon!</p>
        )}
      </div>
      
      <button onClick={onBack} className="back-btn">
        ← Back to Platoon
      </button>
    </div>
  );
}