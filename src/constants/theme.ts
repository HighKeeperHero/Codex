// ═══════════════════════════════════════════════════════
//   CODEX — Design Token System
//   Visual Bible: Heroes' Veritas v1.0
// ═══════════════════════════════════════════════════════

export const Colors = {
  // ── Base Surfaces (Obsidian Glass) ──────────────────
  background:     '#0D0C0A',   // Primary background — polished volcanic black
  surface:        '#141210',   // Card / panel surface
  surfaceRaised:  '#1A1714',   // Elevated surface (modals, bottom sheets)
  surfaceInset:   '#0A0908',   // Inset / recessed areas

  // ── Structural (Ancient Bronze) ──────────────────────
  border:         '#2A2118',   // Default border
  borderHi:       '#3D3120',   // Highlighted border
  bronzeLight:    '#7C5C3A',   // Bronze accent
  bronzeDim:      '#4A3520',   // Subdued bronze

  // ── Prestige (Forged Gold) ────────────────────────────
  gold:           '#D4A853',   // Primary gold — achievements, titles
  goldBright:     '#E8C070',   // Bright gold — active/selected states
  goldDim:        '#7A5F2A',   // Subdued gold — inactive, hints
  goldGlow:       'rgba(212, 168, 83, 0.15)',  // Gold aura

  // ── Energy (Ember Orange) ────────────────────────────
  ember:          '#D4682A',   // XP bars, progression, forge moments
  emberBright:    '#E87B38',   // Active ember
  emberDim:       '#6B3415',   // Subdued ember
  emberGlow:      'rgba(212, 104, 42, 0.20)',

  // ── Arcane (Deep Sapphire) ────────────────────────────
  sapphire:       '#2D5F8A',   // Magic, discovery, lore
  sapphireBright: '#4080B0',
  sapphireDim:    '#1A3A55',
  sapphireGlow:   'rgba(45, 95, 138, 0.20)',

  // ── Text (Ivory) ─────────────────────────────────────
  textPrimary:    '#EDE8DE',   // Primary readable text
  textSecondary:  '#A89880',   // Secondary / metadata
  textDim:        '#6B5E4A',   // Placeholder / disabled
  textGold:       '#D4A853',   // Gold text — titles, prestige labels
  textEmber:      '#D4682A',   // Ember text — XP, progression

  // ── Semantic ─────────────────────────────────────────
  success:        '#4A8C5C',
  warning:        '#C47F2A',
  danger:         '#8C3030',

  // ── Rarity Tiers ─────────────────────────────────────
  rarity: {
    common:     '#7C5C3A',   // Bronze
    honored:    '#8A7A5A',   // Polished bronze
    rare:       '#2D5F8A',   // Sapphire
    epic:       '#D4A853',   // Gold
    legendary:  '#E8C070',   // Bright gold
    mythic:     '#C060A0',   // Celestial
  },

  // ── Alignment ────────────────────────────────────────
  alignment: {
    Order: '#D4A853',        // Gold — law, structure
    Veil:  '#7C5C8A',        // Deep violet — mystery, shadow
    Wild:  '#4A8C5C',        // Forest green — nature, chaos
  },

  // ── Overlays ─────────────────────────────────────────
  overlay:        'rgba(13, 12, 10, 0.85)',
  overlayLight:   'rgba(13, 12, 10, 0.60)',
} as const;

export const Typography = {
  // Cinzel — ceremonial serif for identity & titles
  // SF Pro (system) — clean sans for all UI text

  size: {
    xs:    11,
    sm:    13,
    base:  15,
    md:    17,
    lg:    20,
    xl:    24,
    '2xl': 28,
    '3xl': 34,
    '4xl': 42,
  },

  weight: {
    regular: '400' as const,
    medium:  '500' as const,
    semibold:'600' as const,
    bold:    '700' as const,
  },

  family: {
    serif:      'Cinzel_400Regular',
    serifBold:  'Cinzel_700Bold',
    sans:       undefined,   // System default (SF Pro on iOS)
  },

  // Letter spacing
  tracking: {
    tight:  -0.5,
    normal:  0,
    wide:    1.5,
    wider:   2.5,
    widest:  4,
  },

  // Line height multipliers
  leading: {
    tight:  1.2,
    snug:   1.35,
    normal: 1.5,
    relaxed:1.7,
  },
} as const;

export const Spacing = {
  px:  1,
  0.5: 2,
  1:   4,
  1.5: 6,
  2:   8,
  2.5: 10,
  3:   12,
  4:   16,
  5:   20,
  6:   24,
  7:   28,
  8:   32,
  10:  40,
  12:  48,
  16:  64,
} as const;

export const Radii = {
  sm:   4,
  base: 6,
  md:   8,
  lg:   12,
  xl:   16,
  full: 999,
} as const;

export const Shadows = {
  gold: {
    shadowColor:   Colors.gold,
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius:  12,
    elevation:     8,
  },
  ember: {
    shadowColor:   Colors.ember,
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0.20,
    shadowRadius:  8,
    elevation:     5,
  },
  surface: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.40,
    shadowRadius:  12,
    elevation:     8,
  },
} as const;

// Animation durations aligned with visual bible
export const Duration = {
  micro:      100,  // Micro-interactions (icon press)
  fast:       150,  // Button state changes
  normal:     250,  // Panel transitions
  slow:       350,  // Screen transitions
  ceremonial: 550,  // Progression moments (level up, reward)
} as const;

export const Easing = {
  // Use with react-native-reanimated Easing
  codex:      'easeInOut',
  reveal:     'easeOut',
  ceremonial: 'easeInOut',
} as const;
