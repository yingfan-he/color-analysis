import React, { useState, useEffect, useCallback } from 'react';
import { FaceDetectionResult } from '../../hooks/useFaceMesh';
import { SeasonSubtype, seasonPalettes, seasonProfiles } from '../../color-brain';
import './ColorOverlay.css';

interface ColorOverlayProps {
  faceDetection: FaceDetectionResult | null;
  currentSeason?: SeasonSubtype;
  autoRotate?: boolean;
  rotateInterval?: number;
  onSeasonChange?: (season: SeasonSubtype) => void;
}

const ALL_SEASONS: SeasonSubtype[] = [
  'light-spring', 'warm-spring', 'bright-spring',
  'light-summer', 'cool-summer', 'soft-summer',
  'soft-autumn', 'warm-autumn', 'deep-autumn',
  'deep-winter', 'cool-winter', 'bright-winter'
];

export const ColorOverlay: React.FC<ColorOverlayProps> = ({
  faceDetection,
  currentSeason,
  autoRotate = false,
  rotateInterval = 3000,
  onSeasonChange
}) => {
  const [activeSeason, setActiveSeason] = useState<SeasonSubtype>(
    currentSeason || 'light-spring'
  );
  const [seasonIndex, setSeasonIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (!autoRotate) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setSeasonIndex(prev => (prev + 1) % ALL_SEASONS.length);
        setIsTransitioning(false);
      }, 300);
    }, rotateInterval);

    return () => clearInterval(interval);
  }, [autoRotate, rotateInterval]);

  useEffect(() => {
    if (autoRotate) {
      const newSeason = ALL_SEASONS[seasonIndex];
      setActiveSeason(newSeason);
      onSeasonChange?.(newSeason);
    }
  }, [seasonIndex, autoRotate, onSeasonChange]);

  useEffect(() => {
    if (currentSeason && !autoRotate) {
      setActiveSeason(currentSeason);
    }
  }, [currentSeason, autoRotate]);

  const handleSeasonClick = useCallback((season: SeasonSubtype) => {
    if (!autoRotate) {
      setActiveSeason(season);
      onSeasonChange?.(season);
    }
  }, [autoRotate, onSeasonChange]);

  const palette = seasonPalettes[activeSeason];
  const profile = seasonProfiles[activeSeason];
  const bestColors = palette.colors.filter(c => c.category === 'best').slice(0, 4);
  const goodColors = palette.colors.filter(c => c.category === 'good').slice(0, 4);

  if (!faceDetection) return null;

  const { boundingBox } = faceDetection;

  const faceLeft = boundingBox.x * 100;
  const faceTop = boundingBox.y * 100;
  const faceWidth = boundingBox.width * 100;
  const faceHeight = boundingBox.height * 100;
  const faceRight = faceLeft + faceWidth;
  const faceBottom = faceTop + faceHeight;

  return (
    <div className={`color-overlay ${isTransitioning ? 'transitioning' : ''}`}>
      {/* Season label */}
      <div className="season-label" style={{ top: `${faceTop - 8}%` }}>
        <span className="season-name">{profile.koreanName}</span>
      </div>

      {/* Left color strip */}
      <div
        className="color-strip left"
        style={{
          right: `${100 - faceLeft + 2}%`,
          top: `${faceTop}%`,
          height: `${faceHeight}%`
        }}
      >
        {bestColors.map((color, idx) => (
          <div
            key={color.hex}
            className="color-swatch"
            style={{
              backgroundColor: color.hex,
              animationDelay: `${idx * 0.1}s`
            }}
            title={color.name}
          />
        ))}
      </div>

      {/* Right color strip */}
      <div
        className="color-strip right"
        style={{
          left: `${faceRight + 2}%`,
          top: `${faceTop}%`,
          height: `${faceHeight}%`
        }}
      >
        {goodColors.map((color, idx) => (
          <div
            key={color.hex}
            className="color-swatch"
            style={{
              backgroundColor: color.hex,
              animationDelay: `${idx * 0.1}s`
            }}
            title={color.name}
          />
        ))}
      </div>

      {/* Neckline colors */}
      <div
        className="neckline-colors"
        style={{
          top: `${faceBottom + 5}%`,
          left: `${faceLeft}%`,
          width: `${faceWidth}%`
        }}
      >
        {[...bestColors, ...goodColors].slice(0, 6).map((color, idx) => (
          <div
            key={`neck-${color.hex}`}
            className="neck-color"
            style={{
              backgroundColor: color.hex,
              opacity: 0.85,
              animationDelay: `${idx * 0.05}s`
            }}
          />
        ))}
      </div>

      {/* Season selector */}
      {!autoRotate && (
        <div className="season-selector">
          {['spring', 'summer', 'autumn', 'winter'].map(season => (
            <div key={season} className="season-group">
              <span className="season-group-label">
                {season.charAt(0).toUpperCase() + season.slice(1)}
              </span>
              <div className="season-buttons">
                {ALL_SEASONS.filter(s => s.includes(season)).map(subtype => (
                  <button
                    key={subtype}
                    className={`season-btn ${activeSeason === subtype ? 'active' : ''}`}
                    onClick={() => handleSeasonClick(subtype)}
                    style={{
                      borderColor: activeSeason === subtype
                        ? seasonPalettes[subtype].colors[0]?.hex
                        : 'transparent'
                    }}
                  >
                    <div
                      className="season-preview"
                      style={{
                        background: `linear-gradient(135deg, ${
                          seasonPalettes[subtype].colors.slice(0, 3).map(c => c.hex).join(', ')
                        })`
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
