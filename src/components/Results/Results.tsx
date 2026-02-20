import React, { useState } from 'react';
import { AnalysisResult, seasonProfiles, seasonPalettes } from '../../color-brain';
import './Results.css';

interface ResultsProps {
  result: AnalysisResult;
  onRetry: () => void;
  onPreview: () => void;
}

export const Results: React.FC<ResultsProps> = ({ result, onRetry, onPreview }) => {
  const [activeTab, setActiveTab] = useState<'colors' | 'details'>('colors');

  const primaryProfile = seasonProfiles[result.primary.subtype];
  const secondaryProfile = result.secondary
    ? seasonProfiles[result.secondary.subtype]
    : null;
  const palette = seasonPalettes[result.primary.subtype];

  const confidenceLevel = result.primary.confidence > 0.7 ? 'high' :
    result.primary.confidence > 0.5 ? 'medium' : 'low';

  const confidenceText = confidenceLevel === 'high' ? 'High' :
    confidenceLevel === 'medium' ? 'Medium' : 'Low';

  return (
    <div className="results-container">
      {/* Header with primary result */}
      <div className="results-header">
        <div className="season-badge" data-season={result.primary.season}>
          <span className="season-emoji">
            {result.primary.season === 'spring' ? '🌸' :
             result.primary.season === 'summer' ? '🌊' :
             result.primary.season === 'autumn' ? '🍂' : '❄️'}
          </span>
        </div>
        <h1 className="primary-season">{primaryProfile.koreanName}</h1>
        <p className="season-description">{primaryProfile.description}</p>

        <div className="confidence-indicator">
          <span className="confidence-label">Confidence</span>
          <div className="confidence-bar">
            <div
              className={`confidence-fill ${confidenceLevel}`}
              style={{ width: `${result.primary.confidence * 100}%` }}
            />
          </div>
          <span className="confidence-text">{confidenceText}</span>
        </div>

        {result.isAmbiguous && result.ambiguityReason && (
          <div className="ambiguity-notice">
            <span className="notice-icon">ℹ️</span>
            <span>{result.ambiguityReason}</span>
          </div>
        )}
      </div>

      {/* Secondary result */}
      {secondaryProfile && (
        <div className="secondary-result">
          <span className="secondary-label">Runner-up</span>
          <span className="secondary-season">{secondaryProfile.koreanName}</span>
          <span className="secondary-confidence">
            ({Math.round(result.secondary!.confidence * 100)}%)
          </span>
        </div>
      )}

      {/* Tab navigation */}
      <div className="results-tabs">
        <button
          className={`tab-btn ${activeTab === 'colors' ? 'active' : ''}`}
          onClick={() => setActiveTab('colors')}
        >
          Colors
        </button>
        <button
          className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          Details
        </button>
      </div>

      {/* Tab content */}
      <div className="tab-content">
        {activeTab === 'colors' ? (
          <div className="colors-tab">
            {/* Best colors */}
            <section className="color-section">
              <h3 className="section-title">
                <span className="icon">✨</span>
                Best Colors
              </h3>
              <div className="color-grid">
                {result.recommendedColors
                  .filter(c => c.category === 'best')
                  .map(color => (
                    <div key={color.hex} className="color-card best">
                      <div
                        className="color-preview"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="color-name">{color.name}</span>
                    </div>
                  ))}
              </div>
            </section>

            {/* Good colors */}
            <section className="color-section">
              <h3 className="section-title">
                <span className="icon">👍</span>
                Good Colors
              </h3>
              <div className="color-grid">
                {result.recommendedColors
                  .filter(c => c.category === 'good')
                  .map(color => (
                    <div key={color.hex} className="color-card good">
                      <div
                        className="color-preview"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="color-name">{color.name}</span>
                    </div>
                  ))}
              </div>
            </section>

            {/* Colors to avoid */}
            <section className="color-section avoid">
              <h3 className="section-title">
                <span className="icon">🚫</span>
                Colors to Avoid
              </h3>
              <div className="color-grid">
                {result.colorsToAvoid.map(color => (
                  <div key={color.hex} className="color-card avoid">
                    <div
                      className="color-preview"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="color-name">{color.name}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Metals and makeup */}
            <section className="accessories-section">
              <div className="accessory-group">
                <h4>Best Jewelry Metals</h4>
                <div className="metal-tags">
                  {palette.metals.map(metal => (
                    <span key={metal} className={`metal-tag ${metal}`}>
                      {metal === 'gold' ? 'Gold' :
                       metal === 'silver' ? 'Silver' :
                       metal === 'rose-gold' ? 'Rose Gold' : 'Copper'}
                    </span>
                  ))}
                </div>
              </div>
              <div className="accessory-group">
                <h4>Makeup Tones</h4>
                <div className="makeup-tags">
                  {palette.makeupTones.map(tone => (
                    <span key={tone} className="makeup-tag">{tone}</span>
                  ))}
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div className="details-tab">
            {/* Analysis breakdown */}
            <section className="breakdown-section">
              <h3 className="section-title">Analysis Breakdown</h3>

              <div className="breakdown-item">
                <div className="breakdown-header">
                  <span className="breakdown-label">Undertone</span>
                  <span className="breakdown-score">
                    {Math.round(result.primary.breakdown.undertone * 100)}%
                  </span>
                </div>
                <p className="breakdown-description">
                  {result.explanation.undertoneReason}
                </p>
              </div>

              <div className="breakdown-item">
                <div className="breakdown-header">
                  <span className="breakdown-label">Brightness</span>
                  <span className="breakdown-score">
                    {Math.round(result.primary.breakdown.brightness * 100)}%
                  </span>
                </div>
                <p className="breakdown-description">
                  {result.explanation.brightnessReason}
                </p>
              </div>

              <div className="breakdown-item">
                <div className="breakdown-header">
                  <span className="breakdown-label">Saturation</span>
                  <span className="breakdown-score">
                    {Math.round(result.primary.breakdown.saturation * 100)}%
                  </span>
                </div>
                <p className="breakdown-description">
                  {result.explanation.saturationReason}
                </p>
              </div>

              <div className="breakdown-item">
                <div className="breakdown-header">
                  <span className="breakdown-label">Contrast</span>
                  <span className="breakdown-score">
                    {Math.round(result.primary.breakdown.contrast * 100)}%
                  </span>
                </div>
                <p className="breakdown-description">
                  {result.explanation.contrastReason}
                </p>
              </div>
            </section>

            {/* Tips */}
            <section className="tips-section">
              <h3 className="section-title">
                <span className="icon">💡</span>
                Styling Tips
              </h3>
              <ul className="tips-list">
                {result.explanation.tips.map((tip, idx) => (
                  <li key={idx} className="tip-item">{tip}</li>
                ))}
              </ul>
            </section>

            {/* Raw values */}
            <section className="raw-values">
              <h4>Measured Values</h4>
              <div className="values-grid">
                <div className="value-item">
                  <span className="value-label">Brightness</span>
                  <span className="value">{(result.features.brightness * 100).toFixed(1)}%</span>
                </div>
                <div className="value-item">
                  <span className="value-label">Saturation</span>
                  <span className="value">{(result.features.saturation * 100).toFixed(1)}%</span>
                </div>
                <div className="value-item">
                  <span className="value-label">Warm/Cool</span>
                  <span className="value">
                    {result.features.warmCoolScore > 0 ? 'Warm ' : 'Cool '}
                    {Math.abs(result.features.warmCoolScore * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="value-item">
                  <span className="value-label">Stability</span>
                  <span className="value">
                    {((1 - result.features.variance) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="results-actions">
        <button className="action-btn secondary" onClick={onRetry}>
          Analyze Again
        </button>
        <button className="action-btn primary" onClick={onPreview}>
          Preview Colors
        </button>
      </div>
    </div>
  );
};
