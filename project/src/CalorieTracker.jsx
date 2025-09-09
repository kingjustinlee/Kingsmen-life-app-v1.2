import React, { useState, useEffect } from 'react';
import './index.css';

export default function CalorieTracker({ onNavigate }) {
  const [showSetup, setShowSetup] = useState(false);
  const [selectedDiet, setSelectedDiet] = useState('');
  const [calorieData, setCalorieData] = useState(() => {
    const saved = localStorage.getItem('calorieTrackerData');
    return saved ? JSON.parse(saved) : {};
  });

  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem('userProfile');
    return saved ? JSON.parse(saved) : {};
  });

  const [foodLog, setFoodLog] = useState(() => {
    const saved = localStorage.getItem('dailyFoodLog');
    return saved ? JSON.parse(saved) : [];
  });

  const [showAddFood, setShowAddFood] = useState(false);
  const [newFood, setNewFood] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [showAddWorkout, setShowAddWorkout] = useState(false);
  const [newWorkout, setNewWorkout] = useState({ name: '', calories: '' });
  const [workoutLog, setWorkoutLog] = useState(() => {
    const saved = localStorage.getItem('dailyWorkoutLog');
    return saved ? JSON.parse(saved) : [];
  });
  const [waterIntake, setWaterIntake] = useState(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('dailyWaterIntake');
    const data = saved ? JSON.parse(saved) : {};
    return data[today] || 0;
  });

  const [activeCaloriesBurned, setActiveCaloriesBurned] = useState(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('dailyActiveCalories');
    const data = saved ? JSON.parse(saved) : {};
    return data[today] || 0;
  });

  const today = new Date().toISOString().split('T')[0];

  // Diet options from the reference UI
  const dietOptions = [
    {
      id: 'paleo',
      name: 'Paleo',
      icon: '🥬',
      description: 'Whole-food based, no grains or dairy; includes fruit, vegetables, roots, and tubers',
      macros: { protein: 25, fat: 35, carbs: 40 }
    },
    {
      id: 'carnivore',
      name: 'Carnivore',
      icon: '🥩',
      description: 'Only animal products — meat, eggs, and organs; strict elimination and healing focus',
      macros: { protein: 30, fat: 70, carbs: 0 }
    },
    {
      id: 'mediterranean',
      name: 'Mediterranean',
      icon: '🫒',
      description: 'Fish, olive oil, plants, limited grains and dairy; longevity and heart-health focused',
      macros: { protein: 20, fat: 35, carbs: 45 }
    },
    {
      id: 'balanced',
      name: 'Balanced Macros',
      icon: '⚖️',
      description: 'Standard 40/30/30 macro split; includes all foods with portion balance',
      macros: { protein: 30, fat: 30, carbs: 40 }
    },
    {
      id: 'ketogenic',
      name: 'Ketogenic',
      icon: '🥑',
      description: 'Very low carb, high fat; promotes ketosis and energy via fats',
      macros: { protein: 20, fat: 75, carbs: 5 }
    },
    {
      id: 'lowcarb',
      name: 'Low-Carb',
      icon: '🥓',
      description: 'Moderate carbs (under 100g), higher protein and fat; easier to follow than keto',
      macros: { protein: 30, fat: 45, carbs: 25 }
    }
  ];

  const calculateGoals = () => {
    if (!profileData.weight) {
      return { calories: 2400, protein: 180, carbs: 240, fat: 80 };
    }
    
    // Convert weight to pounds immediately
    const weight = parseFloat(profileData.weight);
    const bodyweight_lbs = weight; // Assuming weight is already in lbs from profile
    
    // Calorie Target Equation (by goal)
    let calories;
    const goal = profileData.fitnessGoal || 'General Fitness';
    
    if (goal === 'Weight Loss') {
      calories = bodyweight_lbs * 12; // cutting
    } else if (goal === 'Muscle Gain') {
      calories = bodyweight_lbs * 18; // bulking
    } else {
      calories = bodyweight_lbs * 15; // maintenance
    }
    
    // Round calories to nearest 10
    calories = Math.round(calories / 10) * 10;
    
    // Macro Split (by diet type)
    const diet = dietOptions.find(d => d.id === selectedDiet) || dietOptions[3]; // Default to balanced
    
    let protein_pct, carbs_pct, fat_pct;
    
    switch (diet.id) {
      case 'paleo':
        protein_pct = 0.30; carbs_pct = 0.35; fat_pct = 0.35;
        break;
      case 'carnivore':
        protein_pct = 0.40; carbs_pct = 0.00; fat_pct = 0.60;
        break;
      case 'ketogenic':
        protein_pct = 0.25; carbs_pct = 0.05; fat_pct = 0.70;
        break;
      case 'balanced':
        protein_pct = 0.30; carbs_pct = 0.40; fat_pct = 0.30;
        break;
      case 'lowcarb': // high_protein equivalent
        protein_pct = 0.40; carbs_pct = 0.30; fat_pct = 0.30;
        break;
      case 'mediterranean':
        protein_pct = 0.20; carbs_pct = 0.45; fat_pct = 0.35;
        break;
      default:
        protein_pct = 0.30; carbs_pct = 0.40; fat_pct = 0.30;
    }
    
    // Convert to grams using 4 kcal/g for protein and carbs, 9 kcal/g for fat
    let protein_g = Math.round((calories * protein_pct) / 4);
    let carbs_g = Math.round((calories * carbs_pct) / 4);
    let fat_g = Math.round((calories * fat_pct) / 9);
    
    // For carnivore, set carbs to 0
    if (diet.id === 'carnivore') {
      carbs_g = 0;
    }
    
    // Hard floor safeguard: Ensure protein_g >= bodyweight_lbs * 1.0 (minimum 1 g/lb)
    const min_protein = Math.round(bodyweight_lbs * 1.0);
    if (protein_g < min_protein) {
      protein_g = min_protein;
      
      // Recalculate fat to keep total calories approximately target
      const remaining_kcal = calories - (protein_g * 4 + carbs_g * 4);
      fat_g = Math.round(Math.max(0, remaining_kcal / 9));
      
      // If remaining_kcal is negative, reduce carbs first, then fat
      if (remaining_kcal < 0) {
        const deficit = Math.abs(remaining_kcal);
        const carbs_kcal = carbs_g * 4;
        
        if (carbs_kcal >= deficit) {
          carbs_g = Math.max(0, Math.round((carbs_kcal - deficit) / 4));
          fat_g = Math.round(Math.max(0, (calories - (protein_g * 4 + carbs_g * 4)) / 9));
        } else {
          carbs_g = 0;
          fat_g = Math.round(Math.max(0, (calories - (protein_g * 4)) / 9));
        }
      }
    }
    
    return { 
      calories, 
      protein: protein_g, 
      carbs: carbs_g, 
      fat: fat_g 
    };
  };

  const calculateWaterGoal = () => {
    if (!profileData.weight) return 64; // Default 64 oz
    const weightInPounds = parseFloat(profileData.weight);
    const ozNeeded = weightInPounds * 0.5; // 0.5 oz per pound
    return Math.round(ozNeeded);
  };

  const calculateActiveCaloriesGoal = () => {
    // Use profile setting or calculate based on activity level and weight
    if (profileData.activeCalorieGoal) {
      return parseInt(profileData.activeCalorieGoal);
    }
    
    // Fallback calculation if no goal is set
    const weight = parseFloat(profileData.weight) || 180;
    const activityMultipliers = {
      'Sedentary': 200,
      'Light': 300,
      'Moderate': 400,
      'Active': 500,
      'Very Active': 600
    };
    const baseGoal = activityMultipliers[profileData.activityLevel] || 400;
    return Math.round(baseGoal + (weight - 180) * 2);
  };

  // Simulate active calories throughout the day (in a real app, this would come from HealthKit/Google Fit)
  useEffect(() => {
    const simulateActiveCalories = () => {
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();
      
      // Simulate calories burned based on time of day
      let simulatedCalories = 0;
      if (hour >= 6) { // Start burning calories at 6 AM
        const hoursActive = hour - 6 + (minute / 60);
        const goal = calculateActiveCaloriesGoal();
        // Simulate gradual calorie burn throughout the day with some randomness
        simulatedCalories = Math.round((hoursActive / 16) * goal * (0.8 + Math.random() * 0.4));
      }
      
      if (simulatedCalories !== activeCaloriesBurned) {
        setActiveCaloriesBurned(simulatedCalories);
        
        // Save to localStorage
        const today = new Date().toISOString().split('T')[0];
        const saved = localStorage.getItem('dailyActiveCalories');
        const data = saved ? JSON.parse(saved) : {};
        data[today] = simulatedCalories;
        localStorage.setItem('dailyActiveCalories', JSON.stringify(data));
      }
    };

    simulateActiveCalories();
    const interval = setInterval(simulateActiveCalories, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, [activeCaloriesBurned, profileData]);

  const goals = calculateGoals();
  const waterGoal = calculateWaterGoal();
  const activeCaloriesGoal = calculateActiveCaloriesGoal();
  
  const handleEndDayStartFast = () => {
    // Mark calorie goal as complete if at least 80% reached
    if (todayTotals.calories >= goals.calories * 0.8) {
      const today = new Date().toISOString().split('T')[0];
      const saved = localStorage.getItem('completedDays');
      const completedDays = saved ? JSON.parse(saved) : [];
      
      if (!completedDays.includes(today)) {
        completedDays.push(today);
        localStorage.setItem('completedDays', JSON.stringify(completedDays));
        window.dispatchEvent(new Event('storage'));
      }
    }
    
    // Navigate to fasting tracker
    if (onNavigate) {
      onNavigate('fasting');
    }
  };
  
  const todayTotals = foodLog.reduce((totals, food) => ({
    calories: totals.calories + (parseInt(food.calories) || 0),
    protein: totals.protein + (parseInt(food.protein) || 0),
    carbs: totals.carbs + (parseInt(food.carbs) || 0),
    fat: totals.fat + (parseInt(food.fat) || 0)
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const addFood = () => {
    if (newFood.name && newFood.calories) {
      const food = {
        id: Date.now(),
        name: newFood.name,
        calories: parseInt(newFood.calories) || 0,
        protein: parseInt(newFood.protein) || 0,
        carbs: parseInt(newFood.carbs) || 0,
        fat: parseInt(newFood.fat) || 0,
        date: today
      };
      
      const updatedLog = [...foodLog, food];
      setFoodLog(updatedLog);
      localStorage.setItem('dailyFoodLog', JSON.stringify(updatedLog));
      
      setNewFood({ name: '', calories: '', protein: '', carbs: '', fat: '' });
      setShowAddFood(false);
    }
  };

  const addWorkout = () => {
    if (newWorkout.name && newWorkout.calories) {
      const workout = {
        id: Date.now(),
        name: newWorkout.name,
        calories: parseInt(newWorkout.calories) || 0,
        date: today
      };
      
      const updatedWorkoutLog = [...workoutLog, workout];
      setWorkoutLog(updatedWorkoutLog);
      localStorage.setItem('dailyWorkoutLog', JSON.stringify(updatedWorkoutLog));
      
      // Add workout calories to active calories burned
      const newActiveCalories = activeCaloriesBurned + workout.calories;
      setActiveCaloriesBurned(newActiveCalories);
      
      // Save to localStorage
      const saved = localStorage.getItem('dailyActiveCalories');
      const data = saved ? JSON.parse(saved) : {};
      data[today] = newActiveCalories;
      localStorage.setItem('dailyActiveCalories', JSON.stringify(data));
      
      setNewWorkout({ name: '', calories: '' });
      setShowAddWorkout(false);
    }
  };

  const removeFood = (foodId) => {
    const updatedLog = foodLog.filter(food => food.id !== foodId);
    setFoodLog(updatedLog);
    localStorage.setItem('dailyFoodLog', JSON.stringify(updatedLog));
  };

  const removeWorkout = (workoutId) => {
    const workoutToRemove = workoutLog.find(workout => workout.id === workoutId);
    if (workoutToRemove) {
      // Subtract workout calories from active calories
      const newActiveCalories = Math.max(0, activeCaloriesBurned - workoutToRemove.calories);
      setActiveCaloriesBurned(newActiveCalories);
      
      // Save to localStorage
      const saved = localStorage.getItem('dailyActiveCalories');
      const data = saved ? JSON.parse(saved) : {};
      data[today] = newActiveCalories;
      localStorage.setItem('dailyActiveCalories', JSON.stringify(data));
    }
    
    const updatedWorkoutLog = workoutLog.filter(workout => workout.id !== workoutId);
    setWorkoutLog(updatedWorkoutLog);
    localStorage.setItem('dailyWorkoutLog', JSON.stringify(updatedWorkoutLog));
  };

  const addWater = (amount) => {
    const newWaterIntake = waterIntake + amount;
    setWaterIntake(newWaterIntake);
    
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('dailyWaterIntake');
    const data = saved ? JSON.parse(saved) : {};
    data[today] = newWaterIntake;
    localStorage.setItem('dailyWaterIntake', JSON.stringify(data));
  };

  const removeWater = (amount) => {
    const newWaterIntake = Math.max(0, waterIntake - amount);
    setWaterIntake(newWaterIntake);
    
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('dailyWaterIntake');
    const data = saved ? JSON.parse(saved) : {};
    data[today] = newWaterIntake;
    localStorage.setItem('dailyWaterIntake', JSON.stringify(data));
  };

  const selectDiet = (dietId) => {
    setSelectedDiet(dietId);
    localStorage.setItem('selectedDiet', dietId);
  };

  const startTracking = () => {
    if (selectedDiet) {
      setShowSetup(false);
      localStorage.setItem('calorieSetupComplete', 'true');
    }
  };

  // Check if setup is needed
  useEffect(() => {
    const setupComplete = localStorage.getItem('calorieSetupComplete');
    const savedDiet = localStorage.getItem('selectedDiet');
    if (!setupComplete || !savedDiet) {
      setShowSetup(true);
    } else {
      setSelectedDiet(savedDiet);
    }
  }, []);

  if (showSetup) {
    return (
      <div className="calorie-setup-screen">
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="calorie-setup-logo"
        />
        
        <div className="setup-header">
          <h1 className="setup-title">Choose Your Diet Style</h1>
        </div>

        <div className="diet-options-grid">
          {dietOptions.map((diet) => (
            <div 
              key={diet.id}
              className={`diet-option-card ${selectedDiet === diet.id ? 'selected' : ''}`}
              onClick={() => selectDiet(diet.id)}
            >
              <div className="diet-header">
                <span className="diet-icon">{diet.icon}</span>
                <span className="diet-name">{diet.name}</span>
                <div className="info-button">ⓘ</div>
              </div>
              <p className="diet-description">{diet.description}</p>
            </div>
          ))}
        </div>

        <div className="setup-actions">
          <button 
            className="start-tracking-btn"
            onClick={startTracking}
            disabled={!selectedDiet}
          >
            Start Tracking
          </button>
          <button 
            className="back-to-main-btn"
            onClick={() => window.location.reload()}
          >
            ← Back to Main
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="calorie-tracker-main">
      <img 
        src="Kingsmen Gold Overlay.png"
        alt="Kingsmen Logo"
        className="calorie-tracker-logo"
      />
      
      {/* Main Calorie Ring */}
      <div className="calorie-main-ring">
        <svg width="360" height="360" viewBox="0 0 360 360">
          {/* Outer ring - Active Calories */}
          <circle
            cx="180"
            cy="180"
            r="160"
            stroke="#2C2C2E"
            strokeWidth="16"
            fill="transparent"
          />
          <circle
            cx="180"
            cy="180"
            r="160"
            stroke="#FF453A"
            strokeWidth="16"
            fill="transparent"
            strokeDasharray={`${(activeCaloriesBurned / activeCaloriesGoal) * 1005} 1005`}
            strokeDashoffset="0"
            strokeLinecap="round"
            transform="rotate(-90 180 180)"
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
          
          {/* Inner ring - Calories Consumed */}
          <circle
            cx="180"
            cy="180"
            r="140"
            stroke="#2C2C2E"
            strokeWidth="20"
            fill="transparent"
          />
          <circle
            cx="180"
            cy="180"
            r="140"
            stroke="#B8860B"
            strokeWidth="20"
            fill="transparent"
            strokeDasharray={`${(todayTotals.calories / goals.calories) * 879} 879`}
            strokeDashoffset="0"
            strokeLinecap="round"
            transform="rotate(-90 180 180)"
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
        </svg>
        <div className="calorie-ring-center">
          {/* Mini macro rings inside main ring */}
          <div className="mini-macro-rings">
            <div className="mini-ring water-mini">
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="33" stroke="#2C2C2E" strokeWidth="9" fill="transparent" />
                <circle
                  cx="45" cy="45" r="33"
                  stroke="#007AFF"
                  strokeWidth="9"
                  fill="transparent"
                  strokeDasharray={`${(waterIntake / waterGoal) * 207} 207`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  transform="rotate(-90 45 45)"
                />
              </svg>
              <div className="mini-ring-label">💧</div>
              <div className="mini-ring-allowance">{waterIntake}/{waterGoal}</div>
            </div>
            
            <div className="mini-ring carbs-mini">
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="33" stroke="#2C2C2E" strokeWidth="9" fill="transparent" />
                <circle
                  cx="45" cy="45" r="33"
                  stroke="#00D4AA"
                  strokeWidth="9"
                  fill="transparent"
                  strokeDasharray={`${(todayTotals.carbs / goals.carbs) * 207} 207`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  transform="rotate(-90 45 45)"
                />
              </svg>
              <div className="mini-ring-label">🍞</div>
              <div className="mini-ring-allowance">{todayTotals.carbs}/{goals.carbs}g</div>
            </div>
            
            <div className="mini-ring protein-mini">
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="33" stroke="#2C2C2E" strokeWidth="9" fill="transparent" />
                <circle
                  cx="45" cy="45" r="33"
                  stroke="#FF6B6B"
                  strokeWidth="9"
                  fill="transparent"
                  strokeDasharray={`${(todayTotals.protein / goals.protein) * 207} 207`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  transform="rotate(-90 45 45)"
                />
              </svg>
              <div className="mini-ring-label">🥩</div>
              <div className="mini-ring-allowance">{todayTotals.protein}/{goals.protein}g</div>
            </div>
            
            <div className="mini-ring fat-mini">
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="33" stroke="#2C2C2E" strokeWidth="9" fill="transparent" />
                <circle
                  cx="45" cy="45" r="33"
                  stroke="#8E8E93"
                  strokeWidth="9"
                  fill="transparent"
                  strokeDasharray={`${(todayTotals.fat / goals.fat) * 207} 207`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  transform="rotate(-90 45 45)"
                />
              </svg>
              <div className="mini-ring-label">🥑</div>
              <div className="mini-ring-allowance">{todayTotals.fat}/{goals.fat}g</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Calorie Tiles */}
      <div className="calorie-tiles-container">
        <div className="calorie-tile active-tile">
          <div className="tile-icon-container active-icon">
            <span className="tile-icon">🔥</span>
          </div>
          <div className="tile-content">
            <div className="tile-value">{activeCaloriesBurned}</div>
            <div className="tile-goal">/{activeCaloriesGoal}</div>
            <div className="tile-label">Active Calories</div>
          </div>
        </div>
        
        <div className="calorie-tile consumed-tile">
          <div className="tile-icon-container consumed-icon">
            <span className="tile-icon">🍽️</span>
          </div>
          <div className="tile-content">
            <div className="tile-value">{todayTotals.calories}</div>
            <div className="tile-goal">/{goals.calories}</div>
            <div className="tile-label">Consumed</div>
          </div>
        </div>
      </div>

      {/* Add Food Button */}
      <button 
        className="new-task-btn-kingsmen"
        onClick={() => setShowAddFood(true)}
        style={{
          background: 'rgba(184, 134, 11, 0.2)',
          border: '2px solid #B8860B',
          color: '#B8860B',
          padding: '10px 16px',
          borderRadius: '25px',
          fontSize: '0.9rem',
          fontWeight: '600',
          margin: '20px auto 30px auto',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.3s ease',
          flexShrink: '0',
          cursor: 'pointer'
        }}
      >
        Add Food
        <span style={{
          background: '#B8860B',
          color: '#000000',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.8rem',
          fontWeight: 'bold'
        }}>+</span>
      </button>

      {/* Add Workout Button */}
      <button 
        className="new-task-btn-kingsmen"
        onClick={() => setShowAddWorkout(true)}
        style={{
          background: 'rgba(184, 134, 11, 0.2)',
          border: '2px solid #B8860B',
          color: '#B8860B',
          padding: '10px 16px',
          borderRadius: '25px',
          fontSize: '0.9rem',
          fontWeight: '600',
          margin: '10px auto 30px auto',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.3s ease',
          flexShrink: '0',
          cursor: 'pointer'
        }}
      >
        Add Workout
        <span style={{
          background: '#B8860B',
          color: '#000000',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.8rem',
          fontWeight: 'bold'
        }}>+</span>
      </button>

      {/* Quick Actions */}
      <div className="quick-actions-row">
        <button 
          className="quick-action-btn water"
          onClick={() => addWater(8)}
        >
          +8oz Water
        </button>
        <button 
          className="quick-action-btn remove"
          onClick={() => removeWater(8)}
        >
          -8oz Water
        </button>
      </div>

      {/* Food Log */}
      <div className="food-log-section">
        <h3 className="food-log-title">Food Log</h3>
        {foodLog.map((food) => (
          <div key={food.id} className="food-log-item">
            <div className="food-info">
              <span className="food-name">{food.name}</span>
              <span className="food-macros">
                {food.calories} cal • P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
              </span>
            </div>
            <button 
              className="remove-food-btn"
              onClick={() => removeFood(food.id)}
            >
              ×
            </button>
          </div>
        ))}
        
        {foodLog.length === 0 && (
          <p className="no-food-message">No food logged today. Add some food to start tracking!</p>
        )}
      </div>

      {/* Workout Log */}
      <div className="food-log-section">
        <h3 className="food-log-title">Workout Log</h3>
        {workoutLog.map((workout) => (
          <div key={workout.id} className="food-log-item">
            <div className="food-info">
              <span className="food-name">{workout.name}</span>
              <span className="food-macros">
                {workout.calories} calories burned
              </span>
            </div>
            <button 
              className="remove-food-btn"
              onClick={() => removeWorkout(workout.id)}
            >
              ×
            </button>
          </div>
        ))}
        
        {workoutLog.length === 0 && (
          <p className="no-food-message">No workouts logged today. Add a workout to start tracking!</p>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="bottom-actions">
        <button 
          className="edit-setup-btn"
          onClick={() => setShowSetup(true)}
        >
          ⚙️ Edit Setup
        </button>
        <button 
          className="end-day-btn"
          onClick={handleEndDayStartFast}
        >
          End Day & Start Fast
        </button>
        <button 
          className="back-to-main-btn"
          onClick={() => window.location.reload()}
        >
          ← Back to Main
        </button>
      </div>

      {/* Bottom spacing for scrolling */}
      <div style={{ height: '200px' }}></div>

      {/* Add Food Modal */}
      {showAddFood && (
        <div className="add-food-modal-overlay">
          <div className="add-food-modal">
            <div className="modal-header">
              <h3>Add Food Item</h3>
              <button onClick={() => setShowAddFood(false)} className="modal-close">×</button>
            </div>
            
            <div className="food-form">
              <input
                type="text"
                placeholder="Food name"
                value={newFood.name}
                onChange={(e) => setNewFood({...newFood, name: e.target.value})}
              />
              <input
                type="number"
                placeholder="Calories"
                value={newFood.calories}
                onChange={(e) => setNewFood({...newFood, calories: e.target.value})}
              />
              <input
                type="number"
                placeholder="Protein (g)"
                value={newFood.protein}
                onChange={(e) => setNewFood({...newFood, protein: e.target.value})}
              />
              <input
                type="number"
                placeholder="Carbs (g)"
                value={newFood.carbs}
                onChange={(e) => setNewFood({...newFood, carbs: e.target.value})}
              />
              <input
                type="number"
                placeholder="Fat (g)"
                value={newFood.fat}
                onChange={(e) => setNewFood({...newFood, fat: e.target.value})}
              />
              
              <button onClick={addFood} className="add-food-confirm">
                Add Food
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Workout Modal */}
      {showAddWorkout && (
        <div className="add-food-modal-overlay">
          <div className="add-food-modal">
            <div className="modal-header">
              <h3>Add Workout</h3>
              <button onClick={() => setShowAddWorkout(false)} className="modal-close">×</button>
            </div>
            
            <div className="food-form">
              <input
                type="text"
                placeholder="Workout name"
                value={newWorkout.name}
                onChange={(e) => setNewWorkout({...newWorkout, name: e.target.value})}
              />
              <input
                type="number"
                placeholder="Calories burned"
                value={newWorkout.calories}
                onChange={(e) => setNewWorkout({...newWorkout, calories: e.target.value})}
              />
              
              <button onClick={addWorkout} className="add-food-confirm">
                Add Workout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}