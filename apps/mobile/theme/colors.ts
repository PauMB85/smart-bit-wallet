/**
 * SmartBitWallet Color System
 * Dark Theme with Bitcoin Orange as Primary Color
 *
 * Color Philosophy:
 * - Primary: Bitcoin Orange (#F7931A) - Trust, Energy, Bitcoin brand
 * - Background: Deep blacks/grays - Professional, focused
 * - Accent: Gold tones - Value, premium feel
 * - Semantic: Clear success/error/warning states
 */

export const colors = {
  // Primary - Bitcoin Orange
  primary: {
    50: '#FFF7ED', // Lightest tint
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#F7931A', // Bitcoin Orange (main)
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12', // Darkest shade
  },

  // Secondary - Gold/Yellow (complementary to Bitcoin)
  secondary: {
    50: '#FEFCE8',
    100: '#FEF9C3',
    200: '#FEF08A',
    300: '#FDE047',
    400: '#FACC15',
    500: '#EAB308', // Gold (main)
    600: '#CA8A04',
    700: '#A16207',
    800: '#854D0E',
    900: '#713F12',
  },

  // Background - Deep Blacks and Grays
  background: {
    primary: '#0A0E27', // Main background (deep navy-black)
    secondary: '#141A3A', // Cards, elevated surfaces
    tertiary: '#1E2952', // Borders, dividers
    overlay: 'rgba(10, 14, 39, 0.95)', // Modals, overlays
  },

  // Text - Optimized for dark backgrounds
  text: {
    primary: '#FFFFFF', // Main text
    secondary: '#8B92B3', // Secondary text, labels
    tertiary: '#6B7280', // Disabled, placeholders
    inverse: '#0A0E27', // Text on light backgrounds
  },

  // Semantic Colors
  success: {
    light: '#6EE7B7',
    main: '#10B981',
    dark: '#047857',
    bg: 'rgba(16, 185, 129, 0.1)', // Background tint
  },

  error: {
    light: '#FCA5A5',
    main: '#EF4444',
    dark: '#DC2626',
    bg: 'rgba(239, 68, 68, 0.1)',
  },

  warning: {
    light: '#FCD34D',
    main: '#F59E0B',
    dark: '#D97706',
    bg: 'rgba(245, 158, 11, 0.1)',
  },

  info: {
    light: '#93C5FD',
    main: '#3B82F6',
    dark: '#1D4ED8',
    bg: 'rgba(59, 130, 246, 0.1)',
  },

  // Crypto Assets (for token displays)
  crypto: {
    bitcoin: '#F7931A', // BTC/RBTC
    ethereum: '#627EEA', // ETH
    stablecoin: '#26A17B', // USDT/DoC (green for stability)
    bpro: '#EAB308', // BPRO (gold)
  },

  // Transaction States
  transaction: {
    pending: '#F59E0B', // Orange/yellow for pending
    confirmed: '#10B981', // Green for success
    failed: '#EF4444', // Red for failed
    cancelled: '#6B7280', // Gray for cancelled
  },

  // UI Elements
  border: {
    default: '#1E2952',
    focus: '#F7931A',
    error: '#EF4444',
  },

  input: {
    background: '#141A3A',
    border: '#1E2952',
    placeholder: '#6B7280',
    text: '#FFFFFF',
  },

  button: {
    primary: {
      background: '#F7931A',
      text: '#FFFFFF',
      hover: '#EA580C',
      disabled: '#6B7280',
    },
    secondary: {
      background: '#141A3A',
      text: '#F7931A',
      border: '#F7931A',
      hover: '#1E2952',
    },
    ghost: {
      background: 'transparent',
      text: '#8B92B3',
      hover: 'rgba(247, 147, 26, 0.1)',
    },
  },

  // Chart Colors (for balance graphs, analytics)
  chart: {
    line1: '#F7931A',
    line2: '#3B82F6',
    line3: '#10B981',
    line4: '#EAB308',
    grid: '#1E2952',
    axis: '#6B7280',
  },

  // Shadows and Overlays
  shadow: {
    sm: 'rgba(0, 0, 0, 0.25)',
    md: 'rgba(0, 0, 0, 0.35)',
    lg: 'rgba(0, 0, 0, 0.45)',
    primary: 'rgba(247, 147, 26, 0.3)', // Bitcoin orange glow
  },

  // Gradients
  gradients: {
    primary: ['#F7931A', '#EA580C'], // Orange gradient
    secondary: ['#EAB308', '#CA8A04'], // Gold gradient
    background: ['#0A0E27', '#141A3A'], // Background gradient
    overlay: ['rgba(10, 14, 39, 0)', 'rgba(10, 14, 39, 0.95)'], // Fade overlay
  },
} as const;

// Type-safe color keys
export type ColorScheme = typeof colors;
export type PrimaryColor = keyof typeof colors.primary;
export type BackgroundColor = keyof typeof colors.background;
