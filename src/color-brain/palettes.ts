/**
 * Seasonal Color Palettes
 * Personal color definitions based on 12-season color analysis system
 */

import { SeasonProfile, SeasonPalette, PaletteColor, Season, SeasonSubtype } from './types';
import { hexToRgb, rgbToLab } from './colorUtils';

function createColor(
  name: string,
  hex: string,
  category: PaletteColor['category']
): PaletteColor {
  const rgb = hexToRgb(hex);
  const lab = rgbToLab(rgb);
  return { name, koreanName: name, hex, rgb, lab, category };
}

// Season Profiles with ideal ranges and weights
export const seasonProfiles: Record<SeasonSubtype, SeasonProfile> = {
  // SPRING - Warm undertone, light to medium, clear/bright
  'light-spring': {
    season: 'spring',
    subtype: 'light-spring',
    koreanName: 'Light Spring',
    description: 'A bright, fresh spring type that looks best in warm, light colors.',
    characteristics: {
      undertone: 'warm',
      brightness: 'light',
      saturation: 'clear',
      contrast: 'low'
    },
    idealRanges: {
      warmCoolScore: [0.1, 0.6],
      brightness: [0.55, 0.75],
      saturation: [0.3, 0.6],
      contrast: [0.2, 0.45]
    },
    weights: { undertone: 0.35, brightness: 0.30, saturation: 0.20, contrast: 0.15 }
  },
  'warm-spring': {
    season: 'spring',
    subtype: 'warm-spring',
    koreanName: 'Warm Spring',
    description: 'A golden warm skin tone that suits vibrant warm colors.',
    characteristics: {
      undertone: 'warm',
      brightness: 'medium',
      saturation: 'medium',
      contrast: 'medium'
    },
    idealRanges: {
      warmCoolScore: [0.3, 0.8],
      brightness: [0.45, 0.65],
      saturation: [0.35, 0.65],
      contrast: [0.3, 0.55]
    },
    weights: { undertone: 0.40, brightness: 0.25, saturation: 0.20, contrast: 0.15 }
  },
  'bright-spring': {
    season: 'spring',
    subtype: 'bright-spring',
    koreanName: 'Bright Spring',
    description: 'A vibrant type that looks best in clear, saturated colors.',
    characteristics: {
      undertone: 'warm',
      brightness: 'medium',
      saturation: 'clear',
      contrast: 'high'
    },
    idealRanges: {
      warmCoolScore: [0.15, 0.55],
      brightness: [0.45, 0.65],
      saturation: [0.5, 0.85],
      contrast: [0.5, 0.8]
    },
    weights: { undertone: 0.30, brightness: 0.20, saturation: 0.30, contrast: 0.20 }
  },

  // SUMMER - Cool undertone, light to medium, muted/soft
  'light-summer': {
    season: 'summer',
    subtype: 'light-summer',
    koreanName: 'Light Summer',
    description: 'A soft, cool type that suits pastel and light muted colors.',
    characteristics: {
      undertone: 'cool',
      brightness: 'light',
      saturation: 'muted',
      contrast: 'low'
    },
    idealRanges: {
      warmCoolScore: [-0.5, 0.05],
      brightness: [0.55, 0.75],
      saturation: [0.2, 0.45],
      contrast: [0.15, 0.4]
    },
    weights: { undertone: 0.35, brightness: 0.30, saturation: 0.20, contrast: 0.15 }
  },
  'cool-summer': {
    season: 'summer',
    subtype: 'cool-summer',
    koreanName: 'Cool Summer',
    description: 'A cool blue-based skin tone that looks fresh in cool colors.',
    characteristics: {
      undertone: 'cool',
      brightness: 'medium',
      saturation: 'medium',
      contrast: 'medium'
    },
    idealRanges: {
      warmCoolScore: [-0.7, -0.15],
      brightness: [0.45, 0.65],
      saturation: [0.25, 0.55],
      contrast: [0.3, 0.55]
    },
    weights: { undertone: 0.40, brightness: 0.25, saturation: 0.20, contrast: 0.15 }
  },
  'soft-summer': {
    season: 'summer',
    subtype: 'soft-summer',
    koreanName: 'Soft Summer',
    description: 'A neutral-cool type that suits soft, muted colors.',
    characteristics: {
      undertone: 'cool',
      brightness: 'medium',
      saturation: 'muted',
      contrast: 'low'
    },
    idealRanges: {
      warmCoolScore: [-0.4, 0.1],
      brightness: [0.4, 0.6],
      saturation: [0.15, 0.4],
      contrast: [0.2, 0.45]
    },
    weights: { undertone: 0.30, brightness: 0.25, saturation: 0.30, contrast: 0.15 }
  },

  // AUTUMN - Warm undertone, medium to deep, muted
  'soft-autumn': {
    season: 'autumn',
    subtype: 'soft-autumn',
    koreanName: 'Soft Autumn',
    description: 'A soft warm type that suits muted earth tones.',
    characteristics: {
      undertone: 'warm',
      brightness: 'medium',
      saturation: 'muted',
      contrast: 'low'
    },
    idealRanges: {
      warmCoolScore: [0.05, 0.45],
      brightness: [0.4, 0.6],
      saturation: [0.15, 0.4],
      contrast: [0.2, 0.45]
    },
    weights: { undertone: 0.30, brightness: 0.25, saturation: 0.30, contrast: 0.15 }
  },
  'warm-autumn': {
    season: 'autumn',
    subtype: 'warm-autumn',
    koreanName: 'Warm Autumn',
    description: 'A rich warm skin tone that suits deep autumn colors.',
    characteristics: {
      undertone: 'warm',
      brightness: 'medium',
      saturation: 'medium',
      contrast: 'medium'
    },
    idealRanges: {
      warmCoolScore: [0.35, 0.85],
      brightness: [0.35, 0.55],
      saturation: [0.3, 0.6],
      contrast: [0.35, 0.6]
    },
    weights: { undertone: 0.40, brightness: 0.25, saturation: 0.20, contrast: 0.15 }
  },
  'deep-autumn': {
    season: 'autumn',
    subtype: 'deep-autumn',
    koreanName: 'Deep Autumn',
    description: 'A deep warm type that suits rich, intense colors.',
    characteristics: {
      undertone: 'warm',
      brightness: 'deep',
      saturation: 'medium',
      contrast: 'high'
    },
    idealRanges: {
      warmCoolScore: [0.2, 0.7],
      brightness: [0.25, 0.45],
      saturation: [0.35, 0.65],
      contrast: [0.5, 0.8]
    },
    weights: { undertone: 0.30, brightness: 0.30, saturation: 0.20, contrast: 0.20 }
  },

  // WINTER - Cool undertone, can be light or deep, clear/bright
  'deep-winter': {
    season: 'winter',
    subtype: 'deep-winter',
    koreanName: 'Deep Winter',
    description: 'A deep cool type that suits bold, dramatic colors.',
    characteristics: {
      undertone: 'cool',
      brightness: 'deep',
      saturation: 'clear',
      contrast: 'high'
    },
    idealRanges: {
      warmCoolScore: [-0.6, 0.05],
      brightness: [0.25, 0.45],
      saturation: [0.4, 0.75],
      contrast: [0.55, 0.9]
    },
    weights: { undertone: 0.30, brightness: 0.25, saturation: 0.20, contrast: 0.25 }
  },
  'cool-winter': {
    season: 'winter',
    subtype: 'cool-winter',
    koreanName: 'Cool Winter',
    description: 'A cool, clear blue-based type that suits pure colors.',
    characteristics: {
      undertone: 'cool',
      brightness: 'medium',
      saturation: 'clear',
      contrast: 'high'
    },
    idealRanges: {
      warmCoolScore: [-0.85, -0.25],
      brightness: [0.4, 0.6],
      saturation: [0.45, 0.8],
      contrast: [0.5, 0.85]
    },
    weights: { undertone: 0.40, brightness: 0.20, saturation: 0.20, contrast: 0.20 }
  },
  'bright-winter': {
    season: 'winter',
    subtype: 'bright-winter',
    koreanName: 'Bright Winter',
    description: 'A bright cool type that suits vivid, high-contrast colors.',
    characteristics: {
      undertone: 'cool',
      brightness: 'medium',
      saturation: 'clear',
      contrast: 'high'
    },
    idealRanges: {
      warmCoolScore: [-0.5, 0.1],
      brightness: [0.45, 0.65],
      saturation: [0.55, 0.9],
      contrast: [0.55, 0.9]
    },
    weights: { undertone: 0.30, brightness: 0.20, saturation: 0.25, contrast: 0.25 }
  }
};

// Seasonal Color Palettes
export const seasonPalettes: Record<SeasonSubtype, SeasonPalette> = {
  'light-spring': {
    season: 'spring',
    subtype: 'light-spring',
    colors: [
      createColor('Peach', '#FFCBA4', 'best'),
      createColor('Coral Pink', '#F88379', 'best'),
      createColor('Light Coral', '#F08080', 'best'),
      createColor('Warm Yellow', '#FFE066', 'best'),
      createColor('Mint Green', '#98FF98', 'good'),
      createColor('Champagne', '#F7E7CE', 'good'),
      createColor('Aqua', '#7FFFD4', 'good'),
      createColor('Blush', '#DE5D83', 'good'),
      createColor('Black', '#000000', 'avoid'),
      createColor('Burgundy', '#800020', 'avoid'),
      createColor('Dark Navy', '#000080', 'avoid'),
      createColor('Charcoal', '#36454F', 'avoid'),
    ],
    metals: ['gold', 'rose-gold'],
    makeupTones: ['Coral', 'Peach', 'Salmon Pink', 'Warm Beige']
  },
  'warm-spring': {
    season: 'spring',
    subtype: 'warm-spring',
    colors: [
      createColor('Tangerine', '#FF9966', 'best'),
      createColor('Golden Yellow', '#FFDF00', 'best'),
      createColor('Coral', '#FF7F50', 'best'),
      createColor('Warm Green', '#8FBC8F', 'best'),
      createColor('Salmon', '#FA8072', 'good'),
      createColor('Ivory', '#FFFFF0', 'good'),
      createColor('Teal', '#008080', 'good'),
      createColor('Camel', '#C19A6B', 'good'),
      createColor('Cool Pink', '#FF69B4', 'avoid'),
      createColor('Blue Black', '#0D0D0D', 'avoid'),
      createColor('Icy Blue', '#B0E0E6', 'avoid'),
      createColor('Magenta', '#FF00FF', 'avoid'),
    ],
    metals: ['gold', 'copper'],
    makeupTones: ['Orange', 'Coral', 'Copper', 'Gold']
  },
  'bright-spring': {
    season: 'spring',
    subtype: 'bright-spring',
    colors: [
      createColor('Bright Coral', '#FF6B6B', 'best'),
      createColor('Electric Blue', '#7DF9FF', 'best'),
      createColor('Vivid Yellow', '#FFE135', 'best'),
      createColor('Hot Pink', '#FF69B4', 'best'),
      createColor('Turquoise', '#40E0D0', 'good'),
      createColor('Lime', '#32CD32', 'good'),
      createColor('Orange', '#FFA500', 'good'),
      createColor('Periwinkle', '#CCCCFF', 'good'),
      createColor('Muted Brown', '#8B7355', 'avoid'),
      createColor('Olive', '#808000', 'avoid'),
      createColor('Dusty Rose', '#DCAE96', 'avoid'),
      createColor('Taupe', '#483C32', 'avoid'),
    ],
    metals: ['gold', 'rose-gold'],
    makeupTones: ['Vivid Coral', 'Bright Pink', 'Peach', 'Gold']
  },

  'light-summer': {
    season: 'summer',
    subtype: 'light-summer',
    colors: [
      createColor('Powder Blue', '#B0E0E6', 'best'),
      createColor('Soft Pink', '#FFB6C1', 'best'),
      createColor('Lavender', '#E6E6FA', 'best'),
      createColor('Rose', '#FF007F', 'best'),
      createColor('Periwinkle', '#CCCCFF', 'good'),
      createColor('Soft Aqua', '#7FFFD4', 'good'),
      createColor('Mauve', '#E0B0FF', 'good'),
      createColor('Soft White', '#FAF0E6', 'good'),
      createColor('Orange', '#FFA500', 'avoid'),
      createColor('Black', '#000000', 'avoid'),
      createColor('Rust', '#B7410E', 'avoid'),
      createColor('Mustard', '#FFDB58', 'avoid'),
    ],
    metals: ['silver', 'rose-gold'],
    makeupTones: ['Rose', 'Pink', 'Lavender', 'Soft Berry']
  },
  'cool-summer': {
    season: 'summer',
    subtype: 'cool-summer',
    colors: [
      createColor('Blue Grey', '#6699CC', 'best'),
      createColor('Rose Pink', '#FF66B2', 'best'),
      createColor('Soft Navy', '#5D8AA8', 'best'),
      createColor('Raspberry', '#E30B5C', 'best'),
      createColor('Cocoa', '#D2691E', 'good'),
      createColor('Wisteria', '#C9A0DC', 'good'),
      createColor('Teal Blue', '#367588', 'good'),
      createColor('Soft Fuchsia', '#FF77FF', 'good'),
      createColor('Orange Red', '#FF4500', 'avoid'),
      createColor('Gold', '#FFD700', 'avoid'),
      createColor('Warm Brown', '#964B00', 'avoid'),
      createColor('Bright Yellow', '#FFFF00', 'avoid'),
    ],
    metals: ['silver'],
    makeupTones: ['Rose', 'Berry', 'Plum', 'Cool Pink']
  },
  'soft-summer': {
    season: 'summer',
    subtype: 'soft-summer',
    colors: [
      createColor('Dusty Rose', '#DCAE96', 'best'),
      createColor('Soft Teal', '#669999', 'best'),
      createColor('Sage', '#9DC183', 'best'),
      createColor('Mauve Grey', '#915F6D', 'best'),
      createColor('Slate Blue', '#6A5ACD', 'good'),
      createColor('Rose Brown', '#BC8F8F', 'good'),
      createColor('Soft Jade', '#00A86B', 'good'),
      createColor('Mushroom', '#BAA38C', 'good'),
      createColor('Bright Orange', '#FF6600', 'avoid'),
      createColor('Pure White', '#FFFFFF', 'avoid'),
      createColor('Black', '#000000', 'avoid'),
      createColor('Electric Blue', '#7DF9FF', 'avoid'),
    ],
    metals: ['silver', 'rose-gold'],
    makeupTones: ['Dusty Rose', 'Mauve', 'Soft Berry', 'Nude Pink']
  },

  'soft-autumn': {
    season: 'autumn',
    subtype: 'soft-autumn',
    colors: [
      createColor('Soft Olive', '#6B8E23', 'best'),
      createColor('Caramel', '#FFD59A', 'best'),
      createColor('Warm Taupe', '#8B8589', 'best'),
      createColor('Terracotta', '#E2725B', 'best'),
      createColor('Sage Green', '#9DC183', 'good'),
      createColor('Dusty Coral', '#F08080', 'good'),
      createColor('Soft Gold', '#E6BE8A', 'good'),
      createColor('Mushroom', '#BAA38C', 'good'),
      createColor('Fuchsia', '#FF00FF', 'avoid'),
      createColor('Icy Blue', '#B0E0E6', 'avoid'),
      createColor('Pure White', '#FFFFFF', 'avoid'),
      createColor('Black', '#000000', 'avoid'),
    ],
    metals: ['gold', 'copper'],
    makeupTones: ['Nude', 'Soft Coral', 'Terracotta', 'Bronze']
  },
  'warm-autumn': {
    season: 'autumn',
    subtype: 'warm-autumn',
    colors: [
      createColor('Pumpkin', '#FF7518', 'best'),
      createColor('Mustard', '#FFDB58', 'best'),
      createColor('Rust', '#B7410E', 'best'),
      createColor('Olive', '#808000', 'best'),
      createColor('Teal', '#008080', 'good'),
      createColor('Warm Brown', '#964B00', 'good'),
      createColor('Golden Beige', '#DAA520', 'good'),
      createColor('Brick Red', '#CB4154', 'good'),
      createColor('Pink', '#FFC0CB', 'avoid'),
      createColor('Silver', '#C0C0C0', 'avoid'),
      createColor('Blue Black', '#0D0D0D', 'avoid'),
      createColor('Icy Purple', '#E6E6FA', 'avoid'),
    ],
    metals: ['gold', 'copper'],
    makeupTones: ['Brick', 'Copper', 'Orange', 'Warm Brown']
  },
  'deep-autumn': {
    season: 'autumn',
    subtype: 'deep-autumn',
    colors: [
      createColor('Burgundy', '#800020', 'best'),
      createColor('Forest Green', '#228B22', 'best'),
      createColor('Burnt Orange', '#CC5500', 'best'),
      createColor('Chocolate', '#7B3F00', 'best'),
      createColor('Teal', '#008080', 'good'),
      createColor('Olive', '#808000', 'good'),
      createColor('Bronze', '#CD7F32', 'good'),
      createColor('Tomato Red', '#FF6347', 'good'),
      createColor('Pastel Pink', '#FFD1DC', 'avoid'),
      createColor('Icy Blue', '#B0E0E6', 'avoid'),
      createColor('Lavender', '#E6E6FA', 'avoid'),
      createColor('Grey', '#808080', 'avoid'),
    ],
    metals: ['gold', 'copper'],
    makeupTones: ['Burgundy', 'Brick', 'Deep Brown', 'Gold']
  },

  'deep-winter': {
    season: 'winter',
    subtype: 'deep-winter',
    colors: [
      createColor('True Red', '#FF0000', 'best'),
      createColor('Emerald', '#50C878', 'best'),
      createColor('Black', '#000000', 'best'),
      createColor('Royal Purple', '#7851A9', 'best'),
      createColor('True Blue', '#0066CC', 'good'),
      createColor('Burgundy', '#800020', 'good'),
      createColor('Pine Green', '#01796F', 'good'),
      createColor('Magenta', '#FF00FF', 'good'),
      createColor('Orange', '#FFA500', 'avoid'),
      createColor('Beige', '#F5F5DC', 'avoid'),
      createColor('Camel', '#C19A6B', 'avoid'),
      createColor('Mustard', '#FFDB58', 'avoid'),
    ],
    metals: ['silver'],
    makeupTones: ['Deep Red', 'Berry', 'Plum', 'Burgundy']
  },
  'cool-winter': {
    season: 'winter',
    subtype: 'cool-winter',
    colors: [
      createColor('Fuchsia', '#FF00FF', 'best'),
      createColor('True Blue', '#0066CC', 'best'),
      createColor('Icy Pink', '#F8C8DC', 'best'),
      createColor('Navy', '#000080', 'best'),
      createColor('Royal Purple', '#7851A9', 'good'),
      createColor('Hot Pink', '#FF69B4', 'good'),
      createColor('Silver', '#C0C0C0', 'good'),
      createColor('Teal', '#008080', 'good'),
      createColor('Orange', '#FFA500', 'avoid'),
      createColor('Peach', '#FFCBA4', 'avoid'),
      createColor('Gold', '#FFD700', 'avoid'),
      createColor('Warm Brown', '#964B00', 'avoid'),
    ],
    metals: ['silver'],
    makeupTones: ['Hot Pink', 'Fuchsia', 'Berry', 'Cool Red']
  },
  'bright-winter': {
    season: 'winter',
    subtype: 'bright-winter',
    colors: [
      createColor('Electric Blue', '#7DF9FF', 'best'),
      createColor('Hot Pink', '#FF69B4', 'best'),
      createColor('Emerald', '#50C878', 'best'),
      createColor('Vivid Red', '#FF0000', 'best'),
      createColor('Violet', '#8B00FF', 'good'),
      createColor('Turquoise', '#40E0D0', 'good'),
      createColor('Lemon Yellow', '#FFF44F', 'good'),
      createColor('Icy White', '#F0FFFF', 'good'),
      createColor('Muted Olive', '#6B8E23', 'avoid'),
      createColor('Dusty Rose', '#DCAE96', 'avoid'),
      createColor('Beige', '#F5F5DC', 'avoid'),
      createColor('Warm Taupe', '#8B8589', 'avoid'),
    ],
    metals: ['silver'],
    makeupTones: ['Vivid Pink', 'Fuchsia', 'Cherry Red', 'Violet']
  }
};

export function getAllSubtypes(): SeasonSubtype[] {
  return Object.keys(seasonProfiles) as SeasonSubtype[];
}

export function getSeasonFromSubtype(subtype: SeasonSubtype): Season {
  return seasonProfiles[subtype].season;
}

export function getSubtypesForSeason(season: Season): SeasonSubtype[] {
  return getAllSubtypes().filter(st => seasonProfiles[st].season === season);
}
