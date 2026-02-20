/**
 * Color Brain Analyzer
 * Pure rule-based color analysis engine
 * No ML, no DOM, no external APIs
 */

import {
  SkinFeatures,
  SeasonScore,
  AnalysisResult,
  AnalysisInput,
  AnalysisExplanation,
  SeasonSubtype,
} from './types';
import { seasonProfiles, seasonPalettes, getAllSubtypes } from './palettes';

/**
 * Score how well a value fits within an ideal range
 * Returns 0-1, where 1 is perfect fit
 */
function scoreRangeFit(value: number, range: [number, number]): number {
  const [min, max] = range;
  const center = (min + max) / 2;
  const halfWidth = (max - min) / 2;

  if (value >= min && value <= max) {
    const distFromCenter = Math.abs(value - center);
    return 1 - (distFromCenter / halfWidth) * 0.3;
  } else {
    const distOutside = value < min ? min - value : value - max;
    return Math.max(0, 1 - distOutside * 2);
  }
}

/**
 * Calculate score for a single season subtype
 */
function scoreSeasonSubtype(
  features: SkinFeatures,
  subtype: SeasonSubtype
): SeasonScore {
  const profile = seasonProfiles[subtype];
  const { idealRanges, weights } = profile;

  const undertoneScore = scoreRangeFit(features.warmCoolScore, idealRanges.warmCoolScore);
  const brightnessScore = scoreRangeFit(features.brightness, idealRanges.brightness);
  const saturationScore = scoreRangeFit(features.saturation, idealRanges.saturation);
  const contrastScore = scoreRangeFit(features.contrast, idealRanges.contrast);

  const totalScore =
    undertoneScore * weights.undertone +
    brightnessScore * weights.brightness +
    saturationScore * weights.saturation +
    contrastScore * weights.contrast;

  const scores = [undertoneScore, brightnessScore, saturationScore, contrastScore];
  const minScore = Math.min(...scores);
  const avgScore = scores.reduce((a, b) => a + b) / scores.length;
  const confidence = (totalScore * 0.5 + minScore * 0.3 + avgScore * 0.2);

  return {
    season: profile.season,
    subtype,
    totalScore,
    breakdown: {
      undertone: undertoneScore,
      brightness: brightnessScore,
      saturation: saturationScore,
      contrast: contrastScore
    },
    confidence
  };
}

/**
 * Generate human-readable explanation for the analysis
 */
function generateExplanation(
  features: SkinFeatures,
  primary: SeasonScore,
  secondary: SeasonScore | null
): AnalysisExplanation {
  const profile = seasonProfiles[primary.subtype];
  const palette = seasonPalettes[primary.subtype];

  // Undertone explanation
  let undertoneReason: string;
  if (features.warmCoolScore > 0.3) {
    undertoneReason = 'Your skin has a warm, golden undertone. Warm colors with yellow bases will make your skin look radiant.';
  } else if (features.warmCoolScore < -0.3) {
    undertoneReason = 'Your skin has a cool, pink undertone. Cool colors with blue bases will make your skin look fresh and clear.';
  } else {
    undertoneReason = 'Your undertone is neutral, meaning you can wear both warm and cool colors. Saturation and brightness were key factors in determining your season.';
  }

  // Brightness explanation
  let brightnessReason: string;
  if (features.brightness > 0.6) {
    brightnessReason = 'You have a light complexion that looks best in lighter, pastel shades rather than very dark colors.';
  } else if (features.brightness < 0.4) {
    brightnessReason = 'You have a deeper complexion that harmonizes beautifully with rich, saturated colors.';
  } else {
    brightnessReason = 'Your medium-depth complexion works best with mid-tone colors rather than very light or very dark shades.';
  }

  // Saturation explanation
  let saturationReason: string;
  if (features.saturation > 0.5) {
    saturationReason = 'Your skin has high saturation, so clear, vibrant colors will complement you well.';
  } else if (features.saturation < 0.3) {
    saturationReason = 'Your skin has low saturation, so soft, muted tones will look most harmonious on you.';
  } else {
    saturationReason = 'Your moderate saturation means medium-intensity colors work best, avoiding extremes of muted or vivid.';
  }

  // Contrast explanation
  let contrastReason: string;
  if (features.contrast > 0.6) {
    contrastReason = 'You have high contrast between your features, allowing you to pull off bold color combinations.';
  } else if (features.contrast < 0.35) {
    contrastReason = 'You have soft, low-contrast features that look best in harmonious, blended color combinations.';
  } else {
    contrastReason = 'Your medium contrast means moderate color combinations with some variety work well for you.';
  }

  // Tips
  const tips: string[] = [
    `${profile.koreanName} types look great in ${palette.metals.map(m =>
      m === 'gold' ? 'gold' : m === 'silver' ? 'silver' : m === 'rose-gold' ? 'rose gold' : 'copper'
    ).join(' and ')} jewelry and accessories.`,
    `For makeup, try ${palette.makeupTones.slice(0, 3).join(', ')} tones.`,
  ];

  if (secondary && secondary.confidence > 0.6) {
    tips.push(`You can also borrow colors from ${seasonProfiles[secondary.subtype].koreanName} palette.`);
  }

  const summary = `You are a ${profile.koreanName}. ${profile.description}`;

  return {
    summary,
    undertoneReason,
    brightnessReason,
    saturationReason,
    contrastReason,
    tips
  };
}

/**
 * Main analysis function
 * Takes numeric features only, returns structured result
 */
export function analyzePersonalColor(input: AnalysisInput): AnalysisResult {
  const { skinFeatures } = input;

  const allScores = getAllSubtypes()
    .map(subtype => scoreSeasonSubtype(skinFeatures, subtype))
    .sort((a, b) => b.totalScore - a.totalScore);

  const primary = allScores[0];
  const secondary = allScores.length > 1 ? allScores[1] : null;

  const confidenceGap = secondary
    ? primary.totalScore - secondary.totalScore
    : 1;

  let isAmbiguous = false;
  let ambiguityReason: string | null = null;

  if (confidenceGap < 0.08) {
    isAmbiguous = true;
    const primaryProfile = seasonProfiles[primary.subtype];
    const secondaryProfile = secondary ? seasonProfiles[secondary.subtype] : null;

    if (secondaryProfile) {
      if (primaryProfile.season === secondaryProfile.season) {
        ambiguityReason = `You're between ${primaryProfile.koreanName} and ${secondaryProfile.koreanName}. Both are ${primaryProfile.season} types with subtle differences.`;
      } else {
        ambiguityReason = `You're on the boundary between ${primaryProfile.koreanName} and ${secondaryProfile.koreanName}. Try colors from both seasons to see what works best.`;
      }
    }
  }

  if (skinFeatures.variance > 0.15) {
    if (ambiguityReason) {
      ambiguityReason += ' (Lighting was unstable, results may vary.)';
    } else {
      isAmbiguous = true;
      ambiguityReason = 'Lighting was unstable. Try again in more even lighting for more accurate results.';
    }
  }

  const primaryPalette = seasonPalettes[primary.subtype];
  const recommendedColors = primaryPalette.colors.filter(c => c.category === 'best' || c.category === 'good');
  const colorsToAvoid = primaryPalette.colors.filter(c => c.category === 'avoid');

  const explanation = generateExplanation(skinFeatures, primary, secondary);

  return {
    primary,
    secondary,
    allScores,
    confidenceGap,
    isAmbiguous,
    ambiguityReason,
    features: skinFeatures,
    explanation,
    recommendedColors,
    colorsToAvoid
  };
}

/**
 * Quick analysis with just LAB values
 */
export function quickAnalyze(
  L: number,
  a: number,
  b: number,
  contrast: number = 0.5
): AnalysisResult {
  const features: SkinFeatures = {
    meanLAB: { L, a, b },
    brightness: L / 100,
    saturation: Math.min(1, Math.sqrt(a * a + b * b) / 60),
    warmCoolScore: Math.max(-1, Math.min(1, (b / 40) * 0.7 + (a / 80) * 0.3)),
    contrast,
    variance: 0
  };

  return analyzePersonalColor({ skinFeatures: features });
}

export function getPalette(subtype: SeasonSubtype) {
  return seasonPalettes[subtype];
}

export function getProfile(subtype: SeasonSubtype) {
  return seasonProfiles[subtype];
}
