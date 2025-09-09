import React, { createContext, useContext, useState, useEffect } from 'react';

const PomodoroContext = createContext();

export const usePomodoroContext = () => {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoroContext must be used within a PomodoroProvider');
  }
  return context;
};

export const PomodoroProvider = ({ children }) => {
  const [pomodoroData, setPomodoroData] = useState(() => {
    const saved = localStorage.getItem('dailyPomodoroBlocks');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('dailyPomodoroBlocks', JSON.stringify(pomodoroData));
  }, [pomodoroData]);

  const addPomodoroBlock = () => {
    const today = new Date().toDateString();
    setPomodoroData(prev => ({
      ...prev,
      [today]: (prev[today] || 0) + 1
    }));
  };

  const getTodayBlocks = () => {
    const today = new Date().toDateString();
    return pomodoroData[today] || 0;
  };

  return (
    <PomodoroContext.Provider value={{
      pomodoroData,
      addPomodoroBlock,
      getTodayBlocks
    }}>
      {children}
    </PomodoroContext.Provider>
  );
};