import React, { useState, useEffect, useRef } from 'react';
import './index.css';

export default function PomodoroTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState('focus'); // 'focus', 'shortBreak', 'longBreak'
  const [cycleCount, setCycleCount] = useState(0); // Track completed focus sessions
  const [completedBlocks, setCompletedBlocks] = useState(() => {
    const today = new Date().toDateString();
    const saved = localStorage.getItem('dailyPomodoroBlocks');
    const data = saved ? JSON.parse(saved) : {};
    return data[today] || 0;
  });
  const [sessionDuration, setSessionDuration] = useState(25);
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('pomodoroTasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [newTask, setNewTask] = useState({ name: '', dueDate: '', blocks: 1 });
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const audioRef = useRef(null);
  const dingRef = useRef(null);
  const tickingRef = useRef(null);
  const musicRef = useRef(null);
  const sliderRef = useRef(null);

  useEffect(() => {
    // Initialize tick sound
    tickingRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT'); // Simple tick sound
    
    // Initialize ding sound for session completion
    dingRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
    if (dingRef.current) {
      dingRef.current.volume = 0.6;
    }
    
    // Initialize music audio from public folder
    musicRef.current = new Audio('https://www.soundjay.com/misc/sounds/bell-ringing-05.wav'); // Placeholder - replace with focus music
    if (musicRef.current) {
      musicRef.current.loop = true;
      musicRef.current.volume = 0.3;
      musicRef.current.crossOrigin = 'anonymous';
    }

    return () => {
      if (tickingRef.current) {
        tickingRef.current.pause();
      }
      if (dingRef.current) {
        dingRef.current.pause();
      }
      if (musicRef.current) {
        musicRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('pomodoroTasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => timeLeft - 1);
        
        // Play ticking sound
        if (tickingRef.current) {
          tickingRef.current.currentTime = 0;
          tickingRef.current.play().catch(() => {}); // Ignore autoplay restrictions
        }
      }, 1000);
    } else if (timeLeft === 0) {
      // Stop ticking and music
      if (tickingRef.current) tickingRef.current.pause();
      if (musicRef.current && musicPlaying) {
        musicRef.current.pause();
      }
      setMusicPlaying(false);
      
      // Play ding sound
      if (dingRef.current) {
        dingRef.current.currentTime = 0;
        dingRef.current.play().catch(() => {});
      }
      
      if (sessionType === 'focus') {
        // Focus session completed - increment counters
        const newCompletedBlocks = completedBlocks + 1;
        const newCycleCount = cycleCount + 1;
        
        setCompletedBlocks(newCompletedBlocks);
        setCycleCount(newCycleCount);
        
        // Update task progress
        if (currentTask) {
          const updatedTasks = tasks.map(task => 
            task.id === currentTask.id 
              ? { ...task, completedBlocks: (task.completedBlocks || 0) + 1 }
              : task
          );
          setTasks(updatedTasks);
        }
        
        // Save to localStorage
        const today = new Date().toISOString().split('T')[0]; // Use YYYY-MM-DD format
        const saved = localStorage.getItem('dailyPomodoroBlocks');
        const data = saved ? JSON.parse(saved) : {};
        data[today] = newCompletedBlocks;
        localStorage.setItem('dailyPomodoroBlocks', JSON.stringify(data));
        
        // Trigger storage event for calendar
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new Event('storageUpdate'));
        
        // Determine next session type
        if (newCycleCount % 4 === 0) {
          // After 4 focus sessions, take a long break
          setTimeLeft(20 * 60); // 20 minute long break
          setSessionType('longBreak');
          setSessionDuration(20); // Set slider to 20 min for long break
        } else {
          // Short break after each focus session
          setTimeLeft(5 * 60); // 5 minute short break
          setSessionType('shortBreak');
          setSessionDuration(5); // Set slider to 5 min for short break
        }
      } else if (sessionType === 'shortBreak' || sessionType === 'longBreak') {
        // Break completed - start next focus session
        setTimeLeft(sessionDuration * 60);
        setSessionType('focus');
        // Reset to default focus duration when returning from break
        const defaultFocusDuration = 25;
        setSessionDuration(defaultFocusDuration);
        setTimeLeft(defaultFocusDuration * 60);
        setSessionDuration(sessionDuration); // Keep focus duration
      }
      
      // Auto-start next session
      setIsActive(true);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, sessionType, completedBlocks, cycleCount, sessionDuration, tasks, currentTask, musicPlaying]);

  const skipSession = () => {
    if (sessionType === 'shortBreak' || sessionType === 'longBreak') {
      // Skip break and go to focus
      setTimeLeft(sessionDuration * 60);
      setSessionType('focus');
      setIsActive(true);
    }
  };

  const getSessionLabel = () => {
    switch (sessionType) {
      case 'focus':
        return 'FOCUS';
      case 'shortBreak':
        return 'BREAK';
      case 'longBreak':
        return 'LONG BREAK';
      default:
        return 'FOCUS';
    }
  };

  const getSessionDots = () => {
    const dots = [];
    for (let i = 0; i < 4; i++) {
      dots.push(
        <div 
          key={i} 
          className={`status-dot-kingsmen ${i < (cycleCount % 4) ? 'completed' : ''}`}
        />
      );
    }
    return dots;
  };

  const resetTimer = () => {
    setIsActive(false);
    if (sessionType === 'focus') {
      setTimeLeft(sessionDuration * 60);
    } else if (sessionType === 'shortBreak') {
      setTimeLeft(5 * 60);
    } else if (sessionType === 'longBreak') {
      setTimeLeft(20 * 60);
    }
    if (tickingRef.current) tickingRef.current.pause();
    if (musicRef.current && musicPlaying) {
      musicRef.current.pause();
    }
    setMusicPlaying(false);
  };

  const resetCycle = () => {
    setIsActive(false);
    setTimeLeft(sessionDuration * 60);
    setSessionType('focus');
    setCycleCount(0);
    if (tickingRef.current) tickingRef.current.pause();
    if (musicRef.current && musicPlaying) {
      musicRef.current.pause();
    }
    setMusicPlaying(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      if (musicRef.current) {
        musicRef.current.pause();
      }
      setMusicPlaying(false);
    } else {
      if (musicRef.current) {
        musicRef.current.play().catch(error => {
          console.log('Could not play music:', error);
        });
      }
      setMusicPlaying(true);
    }
  };

  const addTask = () => {
    if (newTask.name.trim()) {
      const task = {
        id: Date.now(),
        name: newTask.name,
        dueDate: newTask.dueDate,
        blocks: parseInt(newTask.blocks),
        completedBlocks: 0,
        completed: false
      };
      setTasks([...tasks, task]);
      setNewTask({ name: '', dueDate: '', blocks: 1 });
      setShowTaskForm(false);
    }
  };

  const selectTask = (task) => {
    setCurrentTask(task);
  };

  const deleteTask = (taskId) => {
    setTasks(tasks.filter(task => task.id !== taskId));
    if (currentTask && currentTask.id === taskId) {
      setCurrentTask(null);
    }
  };

  const handleSliderChange = (e) => {
    const newDuration = parseInt(e.target.value);
    setSessionDuration(newDuration);
    setTimeLeft(newDuration * 60);
  };

  const handleSliderInput = (e) => {
    const newDuration = parseInt(e.target.value);
    setSessionDuration(newDuration);
    setTimeLeft(newDuration * 60);
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    handleTouchMove(e);
  };

  const handleTouchMove = (e) => {
    if (!sliderRef.current) return;
    
    const rect = sliderRef.current.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    const x = touch.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const newDuration = Math.round(percentage * 60); // 0-60 minutes
    const clampedDuration = Math.max(1, Math.min(60, newDuration)); // Ensure 1-60 range
    
    setSessionDuration(clampedDuration);
    setTimeLeft(clampedDuration * 60);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    handleTouchMove(e);
    
    const handleMouseMove = (e) => handleTouchMove(e);
    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <>
      <div className="pomodoro-timer-kingsmen">
      <div className="pomodoro-header-kingsmen">
        <div className="header-left"></div>
        <div className="header-center">
          <img 
            src="Kingsmen Gold Overlay.png"
            alt="Kingsmen Logo"
            className="pomodoro-logo-centered"
            style={{ width: '300px', height: 'auto', marginTop: '-20px' }}
          />
        </div>
        <div className="header-right"></div>
      </div>

      {showTaskForm && (
        <div className="task-form-overlay">
          <div className="task-form">
            <h3>Add New Task</h3>
            <label className="task-form-label">Task Name</label>
            <input
              type="text"
              placeholder="Task name"
              value={newTask.name}
              onChange={(e) => setNewTask({...newTask, name: e.target.value})}
            />
            <label className="task-form-label">Due Date</label>
            <input
              type="date"
              value={newTask.dueDate}
              onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
            />
            <label className="task-form-label">Number of Blocks</label>
            <input
              type="number"
              placeholder="Blocks needed"
              min="1"
              value={newTask.blocks}
              onChange={(e) => setNewTask({...newTask, blocks: e.target.value})}
            />
            <div className="task-form-buttons">
              <button onClick={() => setShowTaskForm(false)}>Cancel</button>
              <button onClick={addTask}>Add Task</button>
            </div>
          </div>
        </div>
      )}
      

      <div className="timer-main-kingsmen" style={{ marginTop: '40px' }}>
        <div className="timer-display-kingsmen">
          {formatTime(timeLeft)}
        </div>
        
        <div className="timer-status-kingsmen">
          <span className="status-text-kingsmen">{getSessionLabel()}</span>
          <div className="status-dots-kingsmen">
            {getSessionDots()}
          </div>
        </div>

        {currentTask && (
          <div className="current-task-display">
            <div className="task-name">{currentTask.name}</div>
            <div className="task-progress">
              {currentTask.completedBlocks || 0} / {currentTask.blocks} blocks
            </div>
          </div>
        )}

        <div className="timer-slider-container">
          <div className="curved-slider-container">
            <div className="slider-track-marks-curved">
              {[0, 25, 40, 60].map((minute) => {
                const isActive = minute === 25; // Only 25 is gold by default
                const position = (minute / 60) * 100;
                return (
                  <div 
                    key={minute}
                    className={`curved-tick major-tick ${isActive ? 'active-curved-tick' : ''}`}
                    style={{ left: `${position}%` }}
                  >
                    <div className="tick-line-curved"></div>
                    <span className={`tick-label-curved ${isActive ? 'active-label-curved' : ''}`}>
                      {minute}
                    </span>
                  </div>
                );
              })}
              {/* Minor tick marks without labels */}
              {Array.from({ length: 61 }, (_, i) => i).filter(minute => ![0, 25, 40, 60].includes(minute)).map((minute) => {
                const position = (minute / 60) * 100;
                return (
                  <div 
                    key={`minor-${minute}`}
                    className="curved-tick minor-tick"
                    style={{ left: `${position}%` }}
                  >
                    <div className="tick-line-curved"></div>
                  </div>
                );
              })}
            </div>
            <div 
              ref={sliderRef}
              className={`curved-slider-track ${isDragging ? 'dragging' : ''}`}
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="curved-slider-fill" style={{ width: `${(sessionDuration / 60) * 100}%` }}></div>
              <div 
                className={`curved-slider-thumb ${isDragging ? 'dragging-thumb' : ''}`}
                style={{ left: `${(sessionDuration / 60) * 100}%` }}
              >
                <div className="thumb-inner"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="timer-controls-kingsmen">
          <button 
            onClick={() => setShowTaskForm(!showTaskForm)} 
            className="new-task-btn-kingsmen"
          >
            New Task <span className="plus-icon-kingsmen">+</span>
          </button>
          
          <div className="timer-controls-row-new">
            <button onClick={toggleMusic} className={`music-btn-bottom ${musicPlaying ? 'active' : ''}`}>
              🎵
            </button>
            <button 
              onClick={toggleTimer} 
              className="play-pause-btn-kingsmen"
            >
              {isActive ? (
                <div className="pause-icon">
                  <div className="pause-bar"></div>
                  <div className="pause-bar"></div>
                </div>
              ) : '▶'}
            </button>
            <button 
              onClick={skipSession}
              className="skip-btn-kingsmen"
              title="Skip session"
            >
              <div className="skip-icon">
                <div className="skip-bar"></div>
                <div className="skip-triangle">▶</div>
              </div>
            </button>
          </div>
        </div>

        <div className="focus-sessions-tile">
          <div className="tile-content">
            <div className="tile-info">
              <div className="tile-number">{completedBlocks}</div>
              <div className="tile-label">Focus Sessions Today</div>
            </div>
          </div>
        </div>
      </div>

      {tasks.length > 0 && (
        <div className="tasks-list">
          {tasks.map((task) => (
            <div 
              key={task.id}
              className={`task-item ${currentTask?.id === task.id ? 'selected' : ''}`}
              onClick={() => selectTask(task)}
            >
              <div className="task-info">
                <div className="task-name">{task.name}</div>
                <div className="task-details">
                  {task.dueDate && <span className="due-date">Due: {task.dueDate}</span>}
                  <span className="task-progress">
                    {task.completedBlocks || 0}/{task.blocks} blocks
                  </span>
                </div>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(task.id);
                }}
                className="delete-task-btn"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>

    <button onClick={() => window.location.reload()} className="back-btn-modern">
      ← Back to Main
    </button>
    </>
  );
}