/**
 * Color Utility Functions
 * Pure mathematical color space conversions
 * No DOM dependencies
 */

import { RGBColor, LABColor, HSLColor } from './types';

/**
 * Convert RGB to LAB color space
 * Uses D65 illuminant (standard daylight)
 */
export function rgbToLab(rgb: RGBColor): LABColor {
  // First convert RGB to XYZ
  let r = rgb.r / 255;
  let g = rgb.g / 255;
  let b = rgb.b / 255;

  // Apply gamma correction
  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

  r *= 100;
  g *= 100;
  b *= 100;

  // RGB to XYZ (sRGB, D65)
  const x = r * 0.4124564 + g * 0.3575761 + b * 0.1804375;
  const y = r * 0.2126729 + g * 0.7151522 + b * 0.0721750;
  const z = r * 0.0193339 + g * 0.1191920 + b * 0.9503041;

  // D65 reference white
  const refX = 95.047;
  const refY = 100.000;
  const refZ = 108.883;

  let xr = x / refX;
  let yr = y / refY;
  let zr = z / refZ;

  // XYZ to LAB
  const epsilon = 0.008856;
  const kappa = 903.3;

  xr = xr > epsilon ? Math.pow(xr, 1/3) : (kappa * xr + 16) / 116;
  yr = yr > epsilon ? Math.pow(yr, 1/3) : (kappa * yr + 16) / 116;
  zr = zr > epsilon ? Math.pow(zr, 1/3) : (kappa * zr + 16) / 116;

  const L = Math.max(0, 116 * yr - 16);
  const a = 500 * (xr - yr);
  const bVal = 200 * (yr - zr);

  return { L, a, b: bVal };
}

/**
 * Convert LAB to RGB color space
 */
export function labToRgb(lab: LABColor): RGBColor {
  // LAB to XYZ
  let y = (lab.L + 16) / 116;
  let x = lab.a / 500 + y;
  let z = y - lab.b / 200;

  const epsilon = 0.008856;
  const kappa = 903.3;

  const x3 = x * x * x;
  const y3 = y * y * y;
  const z3 = z * z * z;

  x = x3 > epsilon ? x3 : (116 * x - 16) / kappa;
  y = y3 > epsilon ? y3 : (116 * y - 16) / kappa;
  z = z3 > epsilon ? z3 : (116 * z - 16) / kappa;

  // D65 reference white
  x *= 95.047;
  y *= 100.000;
  z *= 108.883;

  // XYZ to RGB
  x /= 100;
  y /= 100;
  z /= 100;

  let r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
  let g = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
  let b = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;

  // Apply gamma correction
  r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
  g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
  b = b > 0.0031308 ? 1.055 * Math.pow(b, 1/2.4) - 0.055 : 12.92 * b;

  return {
    r: Math.round(Math.max(0, Math.min(255, r * 255))),
    g: Math.round(Math.max(0, Math.min(255, g * 255))),
    b: Math.round(Math.max(0, Math.min(255, b * 255)))
  };
}

/**
 * Convert RGB to HSL
 */
export function rgbToHsl(rgb: RGBColor): HSLColor {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * Convert hex color to RGB
 */
export function hexToRgb(hex: string): RGBColor {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  };
}

/**
 * Convert RGB to hex color
 */
export function rgbToHex(rgb: RGBColor): string {
  return '#' + [rgb.r, rgb.g, rgb.b]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Calculate warm-cool score from LAB values
 * Positive = warm, Negative = cool
 * Range: -1 to 1
 */
export function calculateWarmCoolScore(lab: LABColor): number {
  // In LAB space:
  // Positive 'b' = yellow (warm)
  // Negative 'b' = blue (cool)
  // Positive 'a' = red (can be warm or cool depending on context)

  // Korean color analysis emphasizes yellow vs blue undertones
  const bInfluence = lab.b / 40; // Normalize b channel
  const aInfluence = lab.a / 80; // a has less influence

  // Combine with more weight on b (yellow-blue axis)
  const score = bInfluence * 0.7 + aInfluence * 0.3;

  return Math.max(-1, Math.min(1, score));
}

/**
 * Calculate color saturation from LAB
 * Range: 0 to 1
 */
export function calculateSaturation(lab: LABColor): number {
  // Chroma in LAB space
  const chroma = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
  // Normalize (typical chroma range is 0-100)
  return Math.min(1, chroma / 60);
}

/**
 * Calculate brightness from LAB L channel
 * Range: 0 to 1
 */
export function calculateBrightness(lab: LABColor): number {
  return lab.L / 100;
}

/**
 * Calculate Delta E (color difference) between two LAB colors
 * Uses CIE76 formula for simplicity
 */
export function deltaE(lab1: LABColor, lab2: LABColor): number {
  return Math.sqrt(
    Math.pow(lab1.L - lab2.L, 2) +
    Math.pow(lab1.a - lab2.a, 2) +
    Math.pow(lab1.b - lab2.b, 2)
  );
}

/**
 * Average multiple LAB colors
 */
export function averageLAB(colors: LABColor[]): LABColor {
  if (colors.length === 0) {
    return { L: 50, a: 0, b: 0 };
  }

  const sum = colors.reduce(
    (acc, c) => ({
      L: acc.L + c.L,
      a: acc.a + c.a,
      b: acc.b + c.b
    }),
    { L: 0, a: 0, b: 0 }
  );

  return {
    L: sum.L / colors.length,
    a: sum.a / colors.length,
    b: sum.b / colors.length
  };
}

/**
 * Calculate variance of LAB colors
 */
export function labVariance(colors: LABColor[]): number {
  if (colors.length < 2) return 0;

  const avg = averageLAB(colors);
  const sumSquaredDiff = colors.reduce(
    (sum, c) => sum + deltaE(c, avg) ** 2,
    0
  );

  return Math.sqrt(sumSquaredDiff / colors.length);
}
