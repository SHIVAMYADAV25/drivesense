// DriveSense Design System
// Aesthetic: Industrial precision meets night-drive dashboard
// Dark, high-contrast, mechanical feel with electric accents

export const Colors = {
  // Background layers
  bg: {
    base: '#070709',
    surface: '#0E0E14',
    elevated: '#14141C',
    card: '#1A1A24',
    overlay: 'rgba(7,7,9,0.92)',
  },

  // Electric accent palette
  accent: {
    primary: '#00E5FF',   // Electric cyan — main CTA
    green: '#00FF87',     // Safe / good score
    yellow: '#FFD600',    // Warning / medium
    orange: '#FF6B35',    // Bad event
    red: '#FF2D55',       // Critical event / phone
    purple: '#BF5FFF',    // Analytics / insights
  },

  // Text
  text: {
    primary: '#F0F0F8',
    secondary: '#8888AA',
    muted: '#44445A',
    inverse: '#070709',
  },

  // Borders / strokes
  border: {
    subtle: '#1E1E2E',
    default: '#2A2A3E',
    strong: '#3A3A55',
  },

  // Score colors
  score: (value: number): string => {
    if (value >= 85) return '#00FF87';
    if (value >= 70) return '#FFD600';
    if (value >= 50) return '#FF6B35';
    return '#FF2D55';
  },

  // Rating label
  rating: (value: number): string => {
    if (value >= 85) return 'Excellent';
    if (value >= 70) return 'Good';
    if (value >= 50) return 'Fair';
    return 'Poor';
  },
};

export const Typography = {
  // Display — big score numbers, headlines
  display: {
    fontFamily: 'SpaceMono',
    sizes: { xl: 72, lg: 48, md: 36, sm: 28 },
  },
  // UI — labels, body
  body: {
    fontFamily: 'Inter',
    sizes: { lg: 18, md: 15, sm: 13, xs: 11 },
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  full: 999,
};

export const EventConfig = {
  HARSH_BRAKE: {
    label: 'Harsh Brake',
    icon: 'car-brake-alert',
    iconLib: 'MaterialCommunityIcons',
    color: '#FF2D55',
    penalty: -5,
    threshold: -3,
    cooldown: 3000,
  },
  HARSH_ACCEL: {
    label: 'Hard Acceleration',
    icon: 'speedometer',
    iconLib: 'MaterialCommunityIcons',
    color: '#FF6B35',
    penalty: -5,
    threshold: 3,
    cooldown: 3000,
  },
  SHARP_TURN: {
    label: 'Sharp Turn',
    icon: 'arrow-u-left-top',
    iconLib: 'MaterialCommunityIcons',
    color: '#FFD600',
    penalty: -3,
    threshold: 2.5,
    cooldown: 2000,
  },
  AGGRESSIVE_STEER: {
    label: 'Aggressive Steering',
    icon: 'steering',
    iconLib: 'MaterialCommunityIcons',
    color: '#FF6B35',
    penalty: -4,
    threshold: 1.5,
    cooldown: 2000,
  },
  PHONE_HANDLING: {
    label: 'Phone Handling',
    icon: 'cellphone-off',
    iconLib: 'MaterialCommunityIcons',
    color: '#FF2D55',
    penalty: -10,
    threshold: 0,
    cooldown: 5000,
  },
  EXCESSIVE_MOVEMENT: {
    label: 'Device Movement',
    icon: 'vibrate',
    iconLib: 'MaterialCommunityIcons',
    color: '#FFD600',
    penalty: -2,
    threshold: 3.5,
    cooldown: 1500,
  },
} as const;

export type EventType = keyof typeof EventConfig;
