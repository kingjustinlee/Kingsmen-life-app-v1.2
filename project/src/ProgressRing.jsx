import React from 'react';

const ProgressRing = ({ 
  progress = 0, 
  completed = false, 
  pillar = '', 
  size = 80, 
  strokeWidth = 8, 
  color = '#B8860B',
  className = ''
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  
  // For completed state, show full circle
  const strokeDashoffset = completed 
    ? 0 
    : circumference - (progress / 100) * circumference;

  const ringColor = completed ? '#00D4AA' : color;

  return (
    <div className={`progress-ring ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)' }}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#2C2C2E"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.5s ease-in-out, stroke 0.3s ease'
          }}
        />
      </svg>
      {completed && (
        <div 
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#00D4AA',
            fontSize: size * 0.3,
            fontWeight: 'bold'
          }}
        >
          ✓
        </div>
      )}
    </div>
  );
};

export default ProgressRing;