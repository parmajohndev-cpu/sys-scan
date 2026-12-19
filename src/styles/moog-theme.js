/**
 * Moog Theme System
 * Dark industrial aesthetic inspired by Moog synthesizers
 * Analog warmth meets digital precision
 */

// Named exports for easy consumption
export const COLORS = {
  // Core palette - Moog dark industrial
  bg: '#0a0a0a',
  bgSecondary: '#111111',
  bgTertiary: '#1a1a1a',
  bgPanel: 'rgba(10, 10, 10, 0.95)',

  // Accent - Moog orange / analog warmth
  accent: '#e85d04',
  accentDim: '#e85d0488',
  accentGlow: '#e85d0444',

  // Signal colors
  green: '#00ff41',
  greenDim: '#00ff4188',
  red: '#ff3333',
  redDim: '#ff333388',
  yellow: '#ffcc00',

  // Text
  textPrimary: '#e0e0e0',
  textSecondary: '#888888',
  textMuted: '#555555',

  // Circuit traces
  trace: '#2a2a2a',
  traceGlow: '#00ff4122',

  // Brackets
  bracket: '#e85d04',
  bracketGlow: '#e85d0466',

  // Borders
  border: '#333333',
  borderLight: '#444444',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.7)',
};

export const FONTS = {
  monospace: 'monospace',
  stack: "'SF Mono', 'Menlo', 'Monaco', 'Courier New', monospace",
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FONT_SIZES = {
  micro: 10,
  tiny: 12,
  small: 14,
  medium: 16,
  large: 20,
  xlarge: 24,
  title: 32,
};

export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 16,
  full: 9999,
};

export const ANIMATIONS = {
  fast: 150,
  normal: 300,
  slow: 500,
  pulse: 1200,
};

export const SHADOWS = {
  glow: {
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  panel: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 12,
  },
};

export const BREAKPOINTS = {
  xs: 320,
  sm: 375,
  md: 414,
  lg: 768,
  xl: 1024,
};

// Screen width helper (computed at runtime)
let currentWidth = 375;

export const setScreenMetrics = (width, height) => {
  currentWidth = width;
};

export const getScreenMetrics = () => ({
  width: currentWidth,
  height: SPACING.xxl + SPACING.xxl, // approximate header + status
  ratio: currentWidth / (SPACING.xxl + SPACING.xxl),
});

export const isNarrow = () => currentWidth <= BREAKPOINTS.sm;
export const isWide = () => currentWidth >= BREAKPOINTS.lg;

export default {
  COLORS,
  FONTS,
  SPACING,
  FONT_SIZES,
  BORDER_RADIUS,
  ANIMATIONS,
  SHADOWS,
  BREAKPOINTS,
  getScreenMetrics,
  isNarrow,
  isWide,
};
