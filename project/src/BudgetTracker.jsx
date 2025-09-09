import { useState, useEffect } from 'react';

export default function BudgetTracker() {
  const [currentStep, setCurrentStep] = useState(() => {
    // Always start with setup on first use, then tracker
    const setupComplete = localStorage.getItem('budgetSetupComplete');
    const hasSetupData = localStorage.getItem('budgetSetupData');
    return (setupComplete && hasSetupData) ? 'tracker' : 'setup';
  }); // 'setup', 'recommendations', 'tracker'
  const [setupData, setSetupData] = useState(() => {
    const saved = localStorage.getItem('budgetSetupData');
    return saved ? JSON.parse(saved) : {
      name: '',
      monthlyIncome: '',
      savingsGoal: '',
      dependents: '',
      debtAmount: '',
      emergencyFund: ''
    };
  });

  const [budgetData, setBudgetData] = useState(() => {
    const saved = localStorage.getItem('budgetRecommendations');
    return saved ? JSON.parse(saved) : {};
  });
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('budgetExpenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [showAddExpense, setShowAddExpense] = useState(false);
  const [newExpense, setNewExpense] = useState({
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Dave Ramsey Budget Categories with recommended percentages
  const budgetCategories = [
    { name: 'Giving', percentage: 10, icon: '🤲', color: '#4CAF50', description: 'Charitable donations and tithing' },
    { name: 'Saving', percentage: 10, icon: '💰', color: '#2196F3', description: 'Emergency fund and retirement' },
    { name: 'Housing', percentage: 25, icon: '🏠', color: '#FF9800', description: 'Rent/mortgage, utilities, maintenance' },
    { name: 'Food', percentage: 12, icon: '🍽️', color: '#E91E63', description: 'Groceries and dining out' },
    { name: 'Transportation', percentage: 15, icon: '🚗', color: '#9C27B0', description: 'Car payment, gas, insurance' },
    { name: 'Personal Care', percentage: 5, icon: '💅', color: '#00BCD4', description: 'Clothing, haircuts, personal items' },
    { name: 'Recreation', percentage: 8, icon: '🎮', color: '#8BC34A', description: 'Entertainment and hobbies' },
    { name: 'Miscellaneous', percentage: 15, icon: '📦', color: '#607D8B', description: 'Everything else and buffer' }
  ];

  useEffect(() => {
    localStorage.setItem('budgetExpenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('budgetSetupData', JSON.stringify(setupData));
  }, [setupData]);

  useEffect(() => {
    localStorage.setItem('budgetRecommendations', JSON.stringify(budgetData));
  }, [budgetData]);

  const handleSetupChange = (field, value) => {
    setSetupData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateRecommendations = () => {
    const income = parseFloat(setupData.monthlyIncome) || 0;
    const recommendations = {};
    
    budgetCategories.forEach(category => {
      recommendations[category.name] = Math.round((income * category.percentage) / 100);
    });
    
    setBudgetData(recommendations);
    localStorage.setItem('budgetSetupComplete', 'true');
    setCurrentStep('recommendations');
  };

  const updateBudgetAmount = (category, amount) => {
    setBudgetData(prev => ({
      ...prev,
      [category]: parseFloat(amount) || 0
    }));
  };

  const addExpense = () => {
    if (newExpense.amount && newExpense.category && newExpense.description) {
      const expense = {
        ...newExpense,
        id: Date.now(),
        amount: parseFloat(newExpense.amount)
      };
      setExpenses(prev => [...prev, expense]);
      setNewExpense({
        amount: '',
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });
      setShowAddExpense(false);
    }
  };

  const getSpentByCategory = (categoryName) => {
    return expenses
      .filter(expense => expense.category === categoryName)
      .reduce((total, expense) => total + expense.amount, 0);
  };

  const getTotalSpent = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  const getTotalBudget = () => {
    return Object.values(budgetData).reduce((total, amount) => total + amount, 0);
  };

  const getCategoryProgress = (categoryName) => {
    const spent = getSpentByCategory(categoryName);
    const budget = budgetData[categoryName] || 0;
    return budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  };

  const getCategoryStatus = (categoryName) => {
    const spent = getSpentByCategory(categoryName);
    const budget = budgetData[categoryName] || 0;
    const percentage = budget > 0 ? (spent / budget) * 100 : 0;
    
    if (percentage > 100) return 'over';
    if (percentage > 80) return 'warning';
    return 'good';
  };

  // Setup Page
  if (currentStep === 'setup') {
    return (
      <div className="budget-setup-page">
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="budget-logo"
        />
        
        <h1 className="budget-title">Budget Setup</h1>
        <p className="budget-subtitle">Let's build your financial battle plan</p>
        
        <div className="budget-setup-grid">
          <div className="budget-input-section">
            <h2 className="section-title">Personal Information</h2>
            <div className="budget-form-grid">
              <div className="budget-form-group">
                <label>👤 Full Name</label>
                <input
                  type="text"
                  value={setupData.name}
                  onChange={(e) => handleSetupChange('name', e.target.value)}
                  placeholder="Enter your name"
                  className="budget-input"
                />
              </div>
              
              <div className="budget-form-group">
                <label>💰 Monthly Income</label>
                <input
                  type="number"
                  value={setupData.monthlyIncome}
                  onChange={(e) => handleSetupChange('monthlyIncome', e.target.value)}
                  placeholder="5000"
                  className="budget-input"
                />
              </div>
              
              <div className="budget-form-group">
                <label>🎯 Savings Goal</label>
                <input
                  type="number"
                  value={setupData.savingsGoal}
                  onChange={(e) => handleSetupChange('savingsGoal', e.target.value)}
                  placeholder="500"
                  className="budget-input"
                />
              </div>
              
              <div className="budget-form-group">
                <label>👨‍👩‍👧‍👦 Dependents</label>
                <input
                  type="number"
                  value={setupData.dependents}
                  onChange={(e) => handleSetupChange('dependents', e.target.value)}
                  placeholder="0"
                  className="budget-input"
                />
              </div>
              
              <div className="budget-form-group">
                <label>💳 Total Debt</label>
                <input
                  type="number"
                  value={setupData.debtAmount}
                  onChange={(e) => handleSetupChange('debtAmount', e.target.value)}
                  placeholder="0"
                  className="budget-input"
                />
              </div>
              
              <div className="budget-form-group">
                <label>🛡️ Emergency Fund</label>
                <input
                  type="number"
                  value={setupData.emergencyFund}
                  onChange={(e) => handleSetupChange('emergencyFund', e.target.value)}
                  placeholder="1000"
                  className="budget-input"
                />
              </div>
            </div>
          </div>
        </div>
        
        <button 
          onClick={generateRecommendations}
          className="budget-continue-btn"
          disabled={!setupData.monthlyIncome}
        >
          Generate Budget Plan
        </button>
        
        <button onClick={() => window.location.reload()} className="budget-back-btn">
          ← Back to Main
        </button>
      </div>
    );
  }

  // Recommendations Page
  if (currentStep === 'recommendations') {
    const totalBudget = Object.values(budgetData).reduce((sum, amount) => sum + amount, 0);
    const income = parseFloat(setupData.monthlyIncome) || 0;
    const difference = income - totalBudget;

    return (
      <div className="budget-recommendations-page">
        <img 
          src="Kingsmen Gold Overlay.png"
          alt="Kingsmen Logo"
          className="budget-logo"
        />
        
        <h1 className="budget-title">Dave Ramsey Budget Plan</h1>
        <p className="budget-subtitle">Adjust these recommendations to fit your needs</p>
        
        <div className="budget-balance-card">
          <div className="balance-info">
            <div className="balance-item">
              <span className="balance-label">Monthly Income:</span>
              <span className="balance-amount income">${income.toLocaleString()}</span>
            </div>
            <div className="balance-item">
              <span className="balance-label">Total Budget:</span>
              <span className="balance-amount budget">${totalBudget.toLocaleString()}</span>
            </div>
            <div className="balance-item">
              <span className="balance-label">Difference:</span>
              <span className={`balance-amount ${difference >= 0 ? 'positive' : 'negative'}`}>
                ${Math.abs(difference).toLocaleString()}
              </span>
            </div>
          </div>
          {difference !== 0 && (
            <div className="balance-warning">
              {difference > 0 ? '💰 You have extra money to allocate' : '⚠️ Your budget exceeds your income'}
            </div>
          )}
        </div>
        
        <div className="budget-categories-grid">
          {budgetCategories.map((category) => (
            <div key={category.name} className="budget-category-card">
              <div className="category-header">
                <div 
                  className="category-icon"
                  style={{ backgroundColor: category.color }}
                >
                  {category.icon}
                </div>
                <div className="category-info">
                  <h3 className="category-name">{category.name}</h3>
                  <p className="category-description">{category.description}</p>
                  <small className="category-percentage">{category.percentage}% recommended</small>
                </div>
              </div>
              
              <div className="category-amount-input">
                <input
                  type="number"
                  value={budgetData[category.name] || ''}
                  onChange={(e) => updateBudgetAmount(category.name, e.target.value)}
                  className="amount-input"
                  placeholder="0"
                />
              </div>
            </div>
          ))}
        </div>
        
        <div className="recommendations-actions">
          <button 
            onClick={() => setCurrentStep('tracker')}
            className="budget-continue-btn"
            disabled={difference !== 0}
          >
            Start Tracking
          </button>
          <button 
            onClick={() => setCurrentStep('setup')}
            className="budget-back-btn"
          >
            ← Back to Setup
          </button>
        </div>
      </div>
    );
  }

  // Tracker Page
  return (
    <div className="budget-tracker-page">
      {/* Add Expense Button - Top Right */}
      <button 
        className="add-expense-top-right-screen"
        onClick={() => setShowAddExpense(true)}
      >
        + Add Expense
      </button>
      
      <img 
        src="Kingsmen Gold Overlay.png"
        alt="Kingsmen Logo"
        className="budget-logo"
      />
      
      <h1 className="budget-title">Budget Tracker</h1>
      <p className="budget-subtitle">Track your spending and stay on target</p>
      
      {/* Overview Cards */}
      <div className="budget-overview-cards">
        <div className="overview-card income-card">
          <div className="card-icon">💰</div>
          <div className="card-content">
            <div className="card-value">${parseFloat(setupData.monthlyIncome).toLocaleString()}</div>
            <div className="card-label">Monthly Income</div>
          </div>
        </div>
        
        <div className="overview-card spent-card">
          <div className="card-icon">💸</div>
          <div className="card-content">
            <div className="card-value">${getTotalSpent().toLocaleString()}</div>
            <div className="card-label">Total Spent</div>
          </div>
          <div className="card-progress">
            <div 
              className="progress-fill"
              style={{ width: `${Math.min((getTotalSpent() / getTotalBudget()) * 100, 100)}%` }}
            ></div>
          </div>
        </div>
        
        <div className="overview-card remaining-card">
          <div className="card-icon">🎯</div>
          <div className="card-content">
            <div className="card-value">${(getTotalBudget() - getTotalSpent()).toLocaleString()}</div>
            <div className="card-label">Remaining</div>
          </div>
        </div>
      </div>
      
      {/* Category Tiles with Progress Rings */}
      <div className="budget-tracker-grid">
        {budgetCategories.map((category) => {
          const spent = getSpentByCategory(category.name);
          const budget = budgetData[category.name] || 0;
          const progress = getCategoryProgress(category.name);
          const status = getCategoryStatus(category.name);
          const remaining = budget - spent;
          
          return (
            <div key={category.name} className={`budget-tracker-tile ${status}`}>
              <div className="tile-header">
                <div 
                  className="tile-icon"
                  style={{ backgroundColor: category.color }}
                >
                  {category.icon}
                </div>
                <h3 className="tile-title">{category.name}</h3>
              </div>
              
              <div className="progress-ring-container">
                <svg width="100" height="100" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#2C2C2E"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke={category.color}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={`${(progress / 100) * 251} 251`}
                    strokeDashoffset="0"
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dasharray 0.5s ease' }}
                  />
                </svg>
                <div className="ring-center">
                  <div className="ring-percentage">{Math.round(progress)}%</div>
                </div>
              </div>
              
              <div className="tile-amounts">
                <div className="amount-row">
                  <span className="amount-label">Spent:</span>
                  <span className="amount-value spent">${spent.toLocaleString()}</span>
                </div>
                <div className="amount-row">
                  <span className="amount-label">Budget:</span>
                  <span className="amount-value budget">${budget.toLocaleString()}</span>
                </div>
                <div className="amount-row">
                  <span className="amount-label">Remaining:</span>
                  <span className={`amount-value ${remaining >= 0 ? 'positive' : 'negative'}`}>
                    ${Math.abs(remaining).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Recent Expenses */}
      {expenses.length > 0 && (
        <div className="recent-expenses-section">
          <h2>Recent Expenses</h2>
          <div className="expenses-list">
            {expenses.slice(-5).reverse().map((expense) => (
              <div key={expense.id} className="expense-item">
                <div className="expense-icon">
                  {budgetCategories.find(cat => cat.name === expense.category)?.icon || '💰'}
                </div>
                <div className="expense-details">
                  <div className="expense-description">{expense.description}</div>
                  <div className="expense-meta">{expense.category} • {expense.date}</div>
                </div>
                <div className="expense-amount">${expense.amount.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Edit Plan Tile Button */}
      <div className="edit-plan-tile-section">
        <button 
          onClick={() => setCurrentStep('recommendations')}
          className="calendar-back-btn"
        >
          ⚙️ Edit Your Plan
        </button>
      </div>
      
      <button onClick={() => window.location.reload()} className="calendar-back-btn">
        ← Back to Main
      </button>
      
      {/* Add Expense Modal */}
      {showAddExpense && (
        <div className="expense-modal-overlay">
          <div className="expense-modal">
            <div className="modal-header">
              <h3>Add Expense</h3>
              <button onClick={() => setShowAddExpense(false)} className="modal-close">×</button>
            </div>
            
            <div className="expense-form">
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                  placeholder="0.00"
                  className="expense-input"
                />
              </div>
              
              <div className="form-group">
                <label>Category</label>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                  className="expense-select"
                >
                  <option value="">Select Category</option>
                  {budgetCategories.map(category => (
                    <option key={category.name} value={category.name}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                  placeholder="What did you buy?"
                  className="expense-input"
                />
              </div>
              
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                  className="expense-input"
                />
              </div>
              
              <button onClick={addExpense} className="add-expense-btn">
                Add Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}