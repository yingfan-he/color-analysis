/**
 * Color Brain Module
 *
 * Pure TypeScript color analysis engine for Korean-style personal color diagnosis.
 * No DOM, camera, or rendering dependencies - designed for reuse in mobile apps.
 *
 * Usage:
 * ```typescript
 * import { analyzePersonalColor, quickAnalyze } from './color-brain';
 *
 * // Full analysis with skin features
 * const result = analyzePersonalColor({
 *   skinFeatures: {
 *     meanLAB: { L: 65, a: 12, b: 18 },
 *     brightness: 0.65,
 *     saturation: 0.45,
 *     warmCoolScore: 0.35,
 *     contrast: 0.5,
 *     variance: 0.02
 *   }
 * });
 *
 * // Quick analysis with just LAB values
 * const quickResult = quickAnalyze(65, 12, 18);
 * ```
 */

// Types
export type {
  LABColor,
  RGBColor,
  HSLColor,
  SkinFeatures,
  Season,
  SeasonSubtype,
  SeasonProfile,
  PaletteColor,
  SeasonPalette,
  SeasonScore,
  AnalysisResult,
  AnalysisExplanation,
  AnalysisInput
} from './types';

// Main analyzer functions
export {
  analyzePersonalColor,
  quickAnalyze,
  getPalette,
  getProfile
} from './analyzer';

// Palette data
export {
  seasonProfiles,
  seasonPalettes,
  getAllSubtypes,
  getSeasonFromSubtype,
  getSubtypesForSeason
} from './palettes';

// Color utilities
export {
  rgbToLab,
  labToRgb,
  rgbToHsl,
  hexToRgb,
  rgbToHex,
  calculateWarmCoolScore,
  calculateSaturation,
  calculateBrightness,
  deltaE,
  averageLAB,
  labVariance
} from './colorUtils';
