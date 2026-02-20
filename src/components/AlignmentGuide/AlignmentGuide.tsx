import React from 'react';
import { FaceDetectionResult } from '../../hooks/useFaceMesh';
import './AlignmentGuide.css';

interface AlignmentGuideProps {
  isAligned: boolean;
  faceDetection: FaceDetectionResult | null;
  showLandmarks?: boolean;
}

export const AlignmentGuide: React.FC<AlignmentGuideProps> = ({
  isAligned,
  faceDetection,
  showLandmarks = false
}) => {
  return (
    <div className="alignment-guide">
      {/* Face outline guide */}
      <svg
        className="guide-svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Semi-transparent overlay */}
        <defs>
          <mask id="face-mask">
            <rect width="100" height="100" fill="white" />
            <ellipse
              cx="50"
              cy="42"
              rx="22"
              ry="28"
              fill="black"
            />
            {/* Shoulder area */}
            <path
              d="M 20 75 Q 50 65 80 75 L 80 100 L 20 100 Z"
              fill="black"
            />
          </mask>
        </defs>

        {/* Darkened overlay */}
        <rect
          width="100"
          height="100"
          fill="rgba(0,0,0,0.4)"
          mask="url(#face-mask)"
        />

        {/* Face outline */}
        <ellipse
          cx="50"
          cy="42"
          rx="22"
          ry="28"
          fill="none"
          stroke={isAligned ? '#4ADE80' : 'rgba(255,255,255,0.8)'}
          strokeWidth="0.5"
          strokeDasharray={isAligned ? 'none' : '2 1'}
          className={isAligned ? 'aligned' : ''}
        />

        {/* Shoulder guide */}
        <path
          d="M 20 75 Q 50 65 80 75"
          fill="none"
          stroke={isAligned ? '#4ADE80' : 'rgba(255,255,255,0.6)'}
          strokeWidth="0.3"
          strokeDasharray={isAligned ? 'none' : '2 1'}
        />

        {/* Center crosshair (subtle) */}
        <line
          x1="48"
          y1="42"
          x2="52"
          y2="42"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="0.2"
        />
        <line
          x1="50"
          y1="40"
          x2="50"
          y2="44"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="0.2"
        />
      </svg>

      {/* Face detection visualization */}
      {showLandmarks && faceDetection && (
        <svg
          className="landmarks-svg"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
        >
          {/* Bounding box */}
          <rect
            x={faceDetection.boundingBox.x}
            y={faceDetection.boundingBox.y}
            width={faceDetection.boundingBox.width}
            height={faceDetection.boundingBox.height}
            fill="none"
            stroke={isAligned ? '#4ADE80' : '#FBBF24'}
            strokeWidth="0.002"
          />
        </svg>
      )}

      {/* Alignment indicator */}
      <div className={`alignment-indicator ${isAligned ? 'aligned' : ''}`}>
        {isAligned ? (
          <span className="check-icon">✓</span>
        ) : (
          <span className="arrow-icon">↕</span>
        )}
      </div>
    </div>
  );
};
