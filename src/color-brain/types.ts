/**
 * Color Brain Types
 * Pure TypeScript types for the color analysis engine
 * No DOM, camera, or rendering dependencies
 */

export interface LABColor {
  L: number; // Lightness: 0-100
  a: number; // Green-Red: -128 to 127
  b: number; // Blue-Yellow: -128 to 127
}

export interface RGBColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

export interface HSLColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface SkinFeatures {
  meanLAB: LABColor;
  brightness: number; // Normalized 0-1
  saturation: number; // Normalized 0-1
  warmCoolScore: number; // -1 (cool) to 1 (warm)
  contrast: number; // Estimated skin-hair contrast 0-1
  variance: number; // Frame-to-frame variance (lighting stability)
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonSubtype =
  | 'light-spring' | 'warm-spring' | 'bright-spring'
  | 'light-summer' | 'cool-summer' | 'soft-summer'
  | 'soft-autumn' | 'warm-autumn' | 'deep-autumn'
  | 'deep-winter' | 'cool-winter' | 'bright-winter';

export interface SeasonProfile {
  season: Season;
  subtype: SeasonSubtype;
  koreanName: string;
  description: string;
  characteristics: {
    undertone: 'warm' | 'cool' | 'neutral';
    brightness: 'light' | 'medium' | 'deep';
    saturation: 'muted' | 'medium' | 'clear';
    contrast: 'low' | 'medium' | 'high';
  };
  idealRanges: {
    warmCoolScore: [number, number]; // min, max
    brightness: [number, number];
    saturation: [number, number];
    contrast: [number, number];
  };
  weights: {
    undertone: number;
    brightness: number;
    saturation: number;
    contrast: number;
  };
}

export interface PaletteColor {
  name: string;
  koreanName: string;
  hex: string;
  rgb: RGBColor;
  lab: LABColor;
  category: 'best' | 'good' | 'neutral' | 'avoid';
}

export interface SeasonPalette {
  season: Season;
  subtype: SeasonSubtype;
  colors: PaletteColor[];
  metals: ('gold' | 'rose-gold' | 'silver' | 'copper')[];
  makeupTones: string[];
}

export interface SeasonScore {
  season: Season;
  subtype: SeasonSubtype;
  totalScore: number;
  breakdown: {
    undertone: number;
    brightness: number;
    saturation: number;
    contrast: number;
  };
  confidence: number; // 0-1
}

export interface AnalysisResult {
  primary: SeasonScore;
  secondary: SeasonScore | null;
  allScores: SeasonScore[];
  confidenceGap: number; // Gap between primary and secondary
  isAmbiguous: boolean;
  ambiguityReason: string | null;
  features: SkinFeatures;
  explanation: AnalysisExplanation;
  recommendedColors: PaletteColor[];
  colorsToAvoid: PaletteColor[];
}

export interface AnalysisExplanation {
  summary: string;
  undertoneReason: string;
  brightnessReason: string;
  saturationReason: string;
  contrastReason: string;
  tips: string[];
}

export interface AnalysisInput {
  skinFeatures: SkinFeatures;
  hairContrast?: number; // Optional: contrast with hair color
  eyeContrast?: number; // Optional: contrast with eye color
}
