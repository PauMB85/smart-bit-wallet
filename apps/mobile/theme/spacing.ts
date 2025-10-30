/**
 * Spacing System - 8px base unit
 * Follows iOS Human Interface Guidelines and Material Design principles
 */

export const spacing = {
  xs: 4, // 0.25rem - Tight spacing, badges
  sm: 8, // 0.5rem  - Compact spacing
  md: 16, // 1rem    - Default spacing
  lg: 24, // 1.5rem  - Section spacing
  xl: 32, // 2rem    - Large sections
  '2xl': 40, // 2.5rem  - Screen padding
  '3xl': 48, // 3rem    - Major sections
  '4xl': 64, // 4rem    - Large separations
} as const;

/**
 * Border Radius
 */
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999, // Pills, circular buttons
} as const;

/**
 * Typography System
 * Scales: iOS Dynamic Type compatible
 */
export const typography = {
  // Font Families
  fontFamily: {
    regular: 'System', // SF Pro (iOS) / Roboto (Android)
    medium: 'System',
    semibold: 'System',
    bold: 'System',
    mono: 'Courier New', // Monospace for addresses, keys
  },

  // Font Sizes
  fontSize: {
    xs: 11, // Tiny text, captions
    sm: 13, // Small text, secondary info
    base: 15, // Body text (iOS default)
    lg: 17, // Large body, emphasized text
    xl: 20, // Section headings
    '2xl': 24, // Screen titles
    '3xl': 28, // Large titles
    '4xl': 34, // Hero text
    '5xl': 40, // Display
  },

  // Font Weights
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },

  // Line Heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
    loose: 2,
  },

  // Letter Spacing
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
  },
} as const;

/**
 * Icon Sizes
 */
export const iconSize = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  '2xl': 40,
  '3xl': 48,
} as const;

/**
 * Elevation/Shadow System
 * Maps to Material Design elevation levels
 */
export const elevation = {
  none: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
} as const;

// Type exports
export type Spacing = keyof typeof spacing;
export type BorderRadius = keyof typeof borderRadius;
export type FontSize = keyof typeof typography.fontSize;
export type FontWeight = keyof typeof typography.fontWeight;
