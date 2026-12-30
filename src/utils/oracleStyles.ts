import { getTarotCardById } from '../data/tarotDeck';
import type { DrawnCardSelection, TarotSuit } from '../types/tarot';

export type OracleFrameStyle =
  | 'arch'
  | 'celestial'
  | 'diamond'
  | 'botanical'
  | 'monolith'
  | 'medallion'
  | 'sunburst';

export type OraclePaletteId =
  | 'alabaster'
  | 'champagne'
  | 'rosequartz'
  | 'skymist'
  | 'crimson'
  | 'terracotta'
  | 'sovereignGold'
  | 'emerald'
  | 'midnight'
  | 'teal'
  | 'amethyst'
  | 'obsidian';

export type OracleArtStyleId = 'engraving' | 'stainedGlass' | 'watercolor' | 'artNouveau' | 'oilFresco';

export interface OraclePaletteSpec {
  id: OraclePaletteId;
  isLight: boolean;
  bgBase: string;
  bgMid: string;
  bgDeep: string;
  gold: string; // Primary framing & headline metallic/ink color
  accent: string; // Secondary highlight color
  goldSoft: string; // Soft hairline divider/border color
  ivory: string; // Main body text color (dark ink on light palettes, ivory on dark)
  muted: string; // Secondary caption/metadata text color
  reversedText: string; // Legible reversed orientation text
  panelFill: string; // Trio card fill
  glowRgb: string;
  secondaryGlowRgb: string;
}

export interface OracleSignature {
  seed: number;
  code: string;
  dominantSuit: TarotSuit;
  frameStyle: OracleFrameStyle;
  paletteId: OraclePaletteId;
  artStyleId: OracleArtStyleId;
  constellationStars: Array<{ x: number; y: number; r: number }>;
  constellationEdges: Array<[number, number]>;
}

const LOCKS_STORAGE_KEY = 'huyen-an-oracle-locks-v1';
const MAX_LOCKED_ENTRIES = 80;

interface StoredStyleLock {
  seed: number;
  code: string;
  dominantSuit: TarotSuit;
  frameStyle: OracleFrameStyle;
  paletteId: OraclePaletteId;
  artStyleId: OracleArtStyleId;
  assignedAt: number;
}

interface StoredLocksFile {
  lastFrame?: OracleFrameStyle;
  lastPalette?: OraclePaletteId;
  lastArtStyle?: OracleArtStyleId;
  byReading: Record<string, StoredStyleLock>;
}

export const ORACLE_FRAME_ORDER: OracleFrameStyle[] = [
  'arch',
  'celestial',
  'diamond',
  'botanical',
  'monolith',
  'medallion',
  'sunburst',
];

export const ORACLE_PALETTE_ORDER: OraclePaletteId[] = [
  'alabaster',
  'champagne',
  'rosequartz',
  'skymist',
  'crimson',
  'terracotta',
  'sovereignGold',
  'emerald',
  'midnight',
  'teal',
  'amethyst',
  'obsidian',
];

export const ORACLE_ART_STYLE_ORDER: OracleArtStyleId[] = [
  'engraving',
  'stainedGlass',
  'watercolor',
  'artNouveau',
  'oilFresco',
];

export const ORACLE_PALETTES: Record<OraclePaletteId, OraclePaletteSpec> = {
  // ---- LIGHT ARCHIVAL PALETTES ----
  alabaster: {
    id: 'alabaster',
    isLight: true,
    bgBase: '#F7F3EB',
    bgMid: '#EFE9DD',
    bgDeep: '#EAE2D3',
    gold: '#8B6528',
    accent: '#6E4F1D',
    goldSoft: 'rgba(139, 101, 40, 0.34)',
    ivory: '#201B16',
    muted: '#5D5245',
    reversedText: '#9E3D2D',
    panelFill: 'rgba(255, 252, 246, 0.72)',
    glowRgb: '188, 152, 86',
    secondaryGlowRgb: '214, 198, 170',
  },
  champagne: {
    id: 'champagne',
    isLight: true,
    bgBase: '#F7EEDB',
    bgMid: '#F0E1C2',
    bgDeep: '#E7D4AE',
    gold: '#936219',
    accent: '#B0761E',
    goldSoft: 'rgba(147, 98, 25, 0.36)',
    ivory: '#291E10',
    muted: '#665031',
    reversedText: '#A23E2A',
    panelFill: 'rgba(255, 250, 238, 0.72)',
    glowRgb: '214, 162, 68',
    secondaryGlowRgb: '234, 206, 148',
  },
  rosequartz: {
    id: 'rosequartz',
    isLight: true,
    bgBase: '#F7E9E8',
    bgMid: '#EED6D4',
    bgDeep: '#E6C6C3',
    gold: '#8F3E49',
    accent: '#A9525E',
    goldSoft: 'rgba(143, 62, 73, 0.32)',
    ivory: '#2D1519',
    muted: '#6D4249',
    reversedText: '#8A2B24',
    panelFill: 'rgba(255, 248, 247, 0.72)',
    glowRgb: '204, 128, 136',
    secondaryGlowRgb: '226, 176, 164',
  },
  skymist: {
    id: 'skymist',
    isLight: true,
    bgBase: '#E9F0F6',
    bgMid: '#D8E5F0',
    bgDeep: '#C9D9E8',
    gold: '#294D73',
    accent: '#426B94',
    goldSoft: 'rgba(41, 77, 115, 0.32)',
    ivory: '#132234',
    muted: '#455B72',
    reversedText: '#9B4236',
    panelFill: 'rgba(247, 251, 255, 0.74)',
    glowRgb: '112, 158, 206',
    secondaryGlowRgb: '176, 204, 232',
  },

  // ---- RICH VIVID & DEEP PALETTES ----
  crimson: {
    id: 'crimson',
    isLight: false,
    bgBase: '#4A0F14',
    bgMid: '#64171D',
    bgDeep: '#2C070A',
    gold: '#F0CA82',
    accent: '#F4B6AA',
    goldSoft: 'rgba(240, 202, 130, 0.40)',
    ivory: '#FCF3EB',
    muted: '#DFC1BD',
    reversedText: '#F5A597',
    panelFill: 'rgba(54, 10, 14, 0.68)',
    glowRgb: '228, 104, 88',
    secondaryGlowRgb: '240, 198, 122',
  },
  terracotta: {
    id: 'terracotta',
    isLight: false,
    bgBase: '#5B2511',
    bgMid: '#78341A',
    bgDeep: '#361408',
    gold: '#F5D28E',
    accent: '#F4B98A',
    goldSoft: 'rgba(245, 210, 142, 0.40)',
    ivory: '#FDF4EA',
    muted: '#E3C4AE',
    reversedText: '#F8B098',
    panelFill: 'rgba(62, 24, 10, 0.68)',
    glowRgb: '238, 132, 74',
    secondaryGlowRgb: '245, 204, 132',
  },
  sovereignGold: {
    id: 'sovereignGold',
    isLight: false,
    bgBase: '#3A280A',
    bgMid: '#52390F',
    bgDeep: '#221604',
    gold: '#F5D88A',
    accent: '#F8E7B4',
    goldSoft: 'rgba(245, 216, 138, 0.42)',
    ivory: '#FCF6E9',
    muted: '#DECBA7',
    reversedText: '#F0A48A',
    panelFill: 'rgba(42, 28, 7, 0.70)',
    glowRgb: '240, 192, 82',
    secondaryGlowRgb: '204, 142, 48',
  },
  emerald: {
    id: 'emerald',
    isLight: false,
    bgBase: '#0B2820',
    bgMid: '#123A2E',
    bgDeep: '#061813',
    gold: '#E7C986',
    accent: '#A9DBC0',
    goldSoft: 'rgba(231, 201, 134, 0.38)',
    ivory: '#F2F8F4',
    muted: '#B8D0C2',
    reversedText: '#EE9E8D',
    panelFill: 'rgba(9, 32, 25, 0.70)',
    glowRgb: '98, 192, 148',
    secondaryGlowRgb: '231, 201, 134',
  },
  midnight: {
    id: 'midnight',
    isLight: false,
    bgBase: '#0B1A38',
    bgMid: '#142B58',
    bgDeep: '#060E22',
    gold: '#E3C88B',
    accent: '#BFD7F7',
    goldSoft: 'rgba(191, 215, 247, 0.38)',
    ivory: '#F2F6FC',
    muted: '#BACBE2',
    reversedText: '#F0A294',
    panelFill: 'rgba(10, 24, 52, 0.70)',
    glowRgb: '122, 168, 236',
    secondaryGlowRgb: '227, 200, 139',
  },
  teal: {
    id: 'teal',
    isLight: false,
    bgBase: '#0C2D33',
    bgMid: '#144149',
    bgDeep: '#061B1F',
    gold: '#E7CB8E',
    accent: '#A5D9DF',
    goldSoft: 'rgba(165, 217, 223, 0.36)',
    ivory: '#EFF8F9',
    muted: '#B6D1D4',
    reversedText: '#F0A393',
    panelFill: 'rgba(10, 36, 40, 0.70)',
    glowRgb: '96, 196, 204',
    secondaryGlowRgb: '231, 203, 142',
  },
  amethyst: {
    id: 'amethyst',
    isLight: false,
    bgBase: '#26123B',
    bgMid: '#371C54',
    bgDeep: '#160924',
    gold: '#EAD098',
    accent: '#D7BDF2',
    goldSoft: 'rgba(215, 189, 242, 0.36)',
    ivory: '#F7F0FC',
    muted: '#CBB9DC',
    reversedText: '#F2A39E',
    panelFill: 'rgba(31, 14, 48, 0.70)',
    glowRgb: '188, 142, 236',
    secondaryGlowRgb: '234, 208, 152',
  },
  obsidian: {
    id: 'obsidian',
    isLight: false,
    bgBase: '#0B0A0E',
    bgMid: '#16131C',
    bgDeep: '#070609',
    gold: '#D4AF6A',
    accent: '#E9CC8E',
    goldSoft: 'rgba(212, 175, 106, 0.38)',
    ivory: '#F7F1E5',
    muted: '#CEC2AF',
    reversedText: '#E29686',
    panelFill: 'rgba(18, 15, 24, 0.74)',
    glowRgb: '212, 175, 106',
    secondaryGlowRgb: '146, 128, 104',
  },
};

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getDominantSuit(cards: DrawnCardSelection[]): TarotSuit {
  const weights: Record<TarotSuit, number> = {
    major: 0,
    wands: 0,
    cups: 0,
    swords: 0,
    pentacles: 0,
  };
  cards.forEach((sel, idx) => {
    const card = getTarotCardById(sel.cardId);
    if (!card) return;
    const bonus = (card.suit === 'major' ? 1.2 : 1) + (idx === 1 ? 0.3 : 0);
    weights[card.suit] += bonus;
  });

  let best: TarotSuit = 'major';
  let bestVal = -1;
  for (const suit of ['major', 'wands', 'cups', 'swords', 'pentacles'] as TarotSuit[]) {
    if (weights[suit] > bestVal) {
      bestVal = weights[suit];
      best = suit;
    }
  }
  return best;
}

function buildConstellation(seed: number) {
  const rng = createRng(seed);
  const starCount = 6 + Math.floor(rng() * 4);
  const constellationStars: Array<{ x: number; y: number; r: number }> = [];
  for (let i = 0; i < starCount; i++) {
    const angle = (i / starCount) * Math.PI * 2 + (rng() - 0.5) * 0.55;
    const radius = 0.25 + rng() * 0.72;
    constellationStars.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.85,
      r: 2 + rng() * 3.6,
    });
  }

  const constellationEdges: Array<[number, number]> = [];
  for (let i = 0; i < starCount - 1; i++) {
    constellationEdges.push([i, i + 1]);
  }
  if (rng() > 0.35 && starCount >= 4) {
    constellationEdges.push([Math.floor(rng() * starCount), Math.floor(rng() * starCount)]);
  }
  if (rng() > 0.55 && starCount >= 5) {
    constellationEdges.push([0, starCount - 1]);
  }
  return { constellationStars, constellationEdges };
}

function readLocksFile(): StoredLocksFile {
  try {
    const raw = window.localStorage.getItem(LOCKS_STORAGE_KEY);
    if (!raw) return { byReading: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.byReading) {
      return { byReading: {} };
    }
    return parsed as StoredLocksFile;
  } catch {
    return { byReading: {} };
  }
}

function writeLocksFile(file: StoredLocksFile): void {
  try {
    const entries = Object.entries(file.byReading);
    if (entries.length > MAX_LOCKED_ENTRIES) {
      entries.sort((a, b) => (b[1]?.assignedAt ?? 0) - (a[1]?.assignedAt ?? 0));
      const trimmed: Record<string, StoredStyleLock> = {};
      for (const [k, v] of entries.slice(0, MAX_LOCKED_ENTRIES)) {
        trimmed[k] = v;
      }
      file = { ...file, byReading: trimmed };
    }
    window.localStorage.setItem(LOCKS_STORAGE_KEY, JSON.stringify(file));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function buildCode(frameStyle: OracleFrameStyle, seed: number): string {
  const prefixMap: Record<OracleFrameStyle, string> = {
    arch: 'ARC',
    celestial: 'AST',
    diamond: 'PRM',
    botanical: 'BOT',
    monolith: 'MON',
    medallion: 'MED',
    sunburst: 'SOL',
  };
  const hex = ((seed >>> 4) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
  return `${prefixMap[frameStyle]}-${hex}`;
}

/**
 * Returns the permanent, locked visual signature assigned to this reading.
 * If this reading has never been assigned before, randomly rolls 1 frame, 1 dominant color palette
 * (across light & vivid/deep tones), and 1 AI art medium while avoiding the previous card's choices.
 */
export function getOrAssignLockedOracleSignature(params: {
  readingId: string;
  seekerName: string;
  birthDate?: string;
  lifePath?: number;
  cards: DrawnCardSelection[];
}): OracleSignature {
  const file = readLocksFile();
  const existing = params.readingId ? file.byReading[params.readingId] : undefined;

  if (
    existing &&
    ORACLE_FRAME_ORDER.includes(existing.frameStyle) &&
    ORACLE_PALETTE_ORDER.includes(existing.paletteId) &&
    ORACLE_ART_STYLE_ORDER.includes(existing.artStyleId)
  ) {
    const { constellationStars, constellationEdges } = buildConstellation(existing.seed);
    return {
      seed: existing.seed,
      code: existing.code,
      dominantSuit: existing.dominantSuit,
      frameStyle: existing.frameStyle,
      paletteId: existing.paletteId,
      artStyleId: existing.artStyleId,
      constellationStars,
      constellationEdges,
    };
  }

  const cardsKey = params.cards.map((c) => `${c.cardId}:${c.orientation}`).join('|');
  const seed = hashString(
    `${params.readingId}|${params.seekerName.trim().toLowerCase()}|${params.birthDate || ''}|${params.lifePath || 0}|${cardsKey}`
  );
  const dominantSuit = getDominantSuit(params.cards);

  // Use true randomness mixed with avoiding the immediately previous card's frame/palette/medium
  const framePool = ORACLE_FRAME_ORDER.filter((f) => f !== file.lastFrame);
  const palettePool = ORACLE_PALETTE_ORDER.filter((p) => p !== file.lastPalette);
  const artPool = ORACLE_ART_STYLE_ORDER.filter((a) => a !== file.lastArtStyle);

  const frameStyle = framePool[Math.floor(Math.random() * framePool.length)] || ORACLE_FRAME_ORDER[seed % ORACLE_FRAME_ORDER.length];
  const paletteId = palettePool[Math.floor(Math.random() * palettePool.length)] || ORACLE_PALETTE_ORDER[seed % ORACLE_PALETTE_ORDER.length];
  const artStyleId = artPool[Math.floor(Math.random() * artPool.length)] || ORACLE_ART_STYLE_ORDER[seed % ORACLE_ART_STYLE_ORDER.length];
  const code = buildCode(frameStyle, seed);

  const lock: StoredStyleLock = {
    seed,
    code,
    dominantSuit,
    frameStyle,
    paletteId,
    artStyleId,
    assignedAt: Date.now(),
  };

  if (params.readingId) {
    file.byReading[params.readingId] = lock;
    file.lastFrame = frameStyle;
    file.lastPalette = paletteId;
    file.lastArtStyle = artStyleId;
    writeLocksFile(file);
  }

  const { constellationStars, constellationEdges } = buildConstellation(seed);
  return {
    seed,
    code,
    dominantSuit,
    frameStyle,
    paletteId,
    artStyleId,
    constellationStars,
    constellationEdges,
  };
}

export function removeLockedOracleSignature(readingId: string): void {
  if (!readingId) return;
  const file = readLocksFile();
  if (readingId in file.byReading) {
    delete file.byReading[readingId];
    writeLocksFile(file);
  }
}
