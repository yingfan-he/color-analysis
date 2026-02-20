import React from 'react';
import './UI.css';

interface ProgressIndicatorProps {
  progress: number; // 0-100
  message?: string;
  variant?: 'linear' | 'circular';
  size?: 'small' | 'medium' | 'large';
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  progress,
  message,
  variant = 'linear',
  size = 'medium'
}) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  if (variant === 'circular') {
    const circumference = 2 * Math.PI * 40;
    const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

    return (
      <div className={`progress-circular progress-${size}`}>
        <svg viewBox="0 0 100 100">
          <circle
            className="progress-track"
            cx="50"
            cy="50"
            r="40"
            fill="none"
            strokeWidth="8"
          />
          <circle
            className="progress-fill"
            cx="50"
            cy="50"
            r="40"
            fill="none"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 50 50)"
          />
        </svg>
        <span className="progress-value">{Math.round(clampedProgress)}%</span>
        {message && <span className="progress-message">{message}</span>}
      </div>
    );
  }

  return (
    <div className={`progress-linear progress-${size}`}>
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
      <div className="progress-info">
        {message && <span className="progress-message">{message}</span>}
        <span className="progress-value">{Math.round(clampedProgress)}%</span>
      </div>
    </div>
  );
};
