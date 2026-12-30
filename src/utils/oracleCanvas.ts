import { getTarotCardById } from '../data/tarotDeck';
import type { AppLocale, DrawnCardSelection, TarotReadingResult } from '../types/tarot';
import {
  ORACLE_PALETTES,
  type OracleFrameStyle,
  type OraclePaletteId,
  type OraclePaletteSpec,
  type OracleSignature,
} from './oracleStyles';

export interface OracleCanvasInput {
  bgImageUrl?: string | null;
  useProceduralBg?: boolean;
  frameStyle: OracleFrameStyle;
  paletteId: OraclePaletteId;
  signature: OracleSignature;
  locale?: AppLocale;
  seekerName: string;
  birthDateDisplay?: string;
  zodiac?: string;
  spreadName: string;
  question: string;
  cards: DrawnCardSelection[];
  reading: TarotReadingResult;
  createdAtMs: number;
}

const WIDTH = 1080;
const HEIGHT = 1920;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 8
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) {
          lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,;:!?]?$/, '…');
          return lines;
        }
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size, cy);
  ctx.lineTo(cx, cy + size);
  ctx.lineTo(cx - size, cy);
  ctx.closePath();
  ctx.fill();
}

function drawSparkStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.24;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawChamferRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cut: number
) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHairlineDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfWidth: number,
  frameStyle: OracleFrameStyle,
  palette: OraclePaletteSpec
) {
  ctx.save();
  ctx.strokeStyle = palette.goldSoft;
  ctx.fillStyle = palette.gold;
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx - 24, y);
  ctx.moveTo(cx + 24, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  if (frameStyle === 'celestial') {
    drawSparkStar(ctx, cx, y, 10, palette.gold);
  } else if (frameStyle === 'botanical') {
    ctx.beginPath();
    ctx.ellipse(cx - 10, y, 7, 3.2, -0.35, 0, Math.PI * 2);
    ctx.ellipse(cx + 10, y, 7, 3.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (frameStyle === 'monolith') {
    ctx.fillRect(cx - 14, y - 1.5, 28, 3);
  } else {
    drawDiamond(ctx, cx, y, 6);
  }

  ctx.restore();
}

function drawSuitGlyph(
  ctx: CanvasRenderingContext2D,
  suit: string,
  cx: number,
  cy: number,
  r: number,
  color: string,
  lineWidth = 2
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.translate(cx, cy);

  if (suit === 'major') {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.36;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (suit === 'wands') {
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.lineTo(0, -r);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -r * 0.5, r * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.1);
    ctx.lineTo(0, r * 0.1);
    ctx.lineTo(r * 0.35, -r * 0.15);
    ctx.stroke();
  } else if (suit === 'cups') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, -r * 0.7);
    ctx.quadraticCurveTo(-r * 0.65, r * 0.25, 0, r * 0.25);
    ctx.quadraticCurveTo(r * 0.65, r * 0.25, r * 0.65, -r * 0.7);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, r * 0.25);
    ctx.lineTo(0, r * 0.85);
    ctx.moveTo(-r * 0.45, r * 0.85);
    ctx.lineTo(r * 0.45, r * 0.85);
    ctx.stroke();
  } else if (suit === 'swords') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.moveTo(-r * 0.55, r * 0.35);
    ctx.lineTo(r * 0.55, r * 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, r * 0.9, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const idx = (i * 2) % 5;
      const ang = (idx * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(ang) * r * 0.72;
      const y = Math.sin(ang) * r * 0.72;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.restore();
}

function drawProceduralArtStyleLayer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  focalY: number,
  palette: OraclePaletteSpec,
  signature: OracleSignature,
  nextRand: () => number
) {
  ctx.save();
  const style = signature.artStyleId;

  if (style === 'stainedGlass') {
    // Luminous cathedral stained-glass rose window facets
    const petals = 12;
    ctx.translate(cx, focalY);
    for (let i = 0; i < petals; i++) {
      const a1 = (i * Math.PI * 2) / petals;
      const a2 = ((i + 1) * Math.PI * 2) / petals;
      const grad = ctx.createRadialGradient(0, 0, 80, 0, 0, 340);
      if (i % 2 === 0) {
        grad.addColorStop(0, `rgba(${palette.glowRgb}, ${palette.isLight ? 0.24 : 0.30})`);
        grad.addColorStop(1, `rgba(${palette.secondaryGlowRgb}, 0.04)`);
      } else {
        grad.addColorStop(0, `rgba(${palette.secondaryGlowRgb}, ${palette.isLight ? 0.16 : 0.22})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 340, a1, a2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = palette.goldSoft;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.strokeStyle = palette.goldSoft;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 260, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 340, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === 'watercolor') {
    // Soft translucent mineral pigment cloud blooms
    for (let i = 0; i < 8; i++) {
      const bx = cx + (nextRand() - 0.5) * 620;
      const by = focalY + (nextRand() - 0.5) * 460;
      const br = 130 + nextRand() * 210;
      const wash = ctx.createRadialGradient(bx, by, 10, bx, by, br);
      const rgb = i % 2 === 0 ? palette.glowRgb : palette.secondaryGlowRgb;
      const alpha = palette.isLight ? 0.22 : 0.26;
      wash.addColorStop(0, `rgba(${rgb}, ${alpha})`);
      wash.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.42})`);
      wash.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wash;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate metallic pigment splatter flecks
    for (let i = 0; i < 36; i++) {
      const fx = cx + (nextRand() - 0.5) * 660;
      const fy = focalY + (nextRand() - 0.5) * 520;
      const fr = 1.8 + nextRand() * 5.2;
      ctx.fillStyle = `rgba(${palette.glowRgb}, ${0.14 + nextRand() * 0.25})`;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'artNouveau') {
    // Symmetrical sinuous Alphonse Mucha inspired gilded halo & organic vine curves
    ctx.translate(cx, focalY);
    ctx.strokeStyle = palette.goldSoft;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 290, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 24; i++) {
      const ang = (i * Math.PI * 2) / 24;
      ctx.fillStyle = palette.goldSoft;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 290, Math.sin(ang) * 290, i % 2 === 0 ? 7 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Symmetrical curved vine sweeps
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.strokeStyle = palette.goldSoft;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(150, 260);
      ctx.bezierCurveTo(330, 170, 360, -80, 190, -250);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(115, 210);
      ctx.bezierCurveTo(280, 120, 295, -90, 130, -210);
      ctx.stroke();
      for (let t = 0; t < 4; t++) {
        ctx.fillStyle = `rgba(${palette.glowRgb}, 0.26)`;
        ctx.beginPath();
        ctx.ellipse(270 - t * 22, 130 - t * 88, 18, 7, -0.6 + t * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (style === 'oilFresco') {
    // Dramatic diagonal chiaroscuro sunbeam + faint museum craquelure lines
    const beam = ctx.createLinearGradient(0, 0, WIDTH * 0.85, HEIGHT * 0.62);
    beam.addColorStop(0, `rgba(${palette.glowRgb}, ${palette.isLight ? 0.22 : 0.24})`);
    beam.addColorStop(0.5, `rgba(${palette.secondaryGlowRgb}, 0.08)`);
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(120, 0);
    ctx.lineTo(580, 0);
    ctx.lineTo(WIDTH, 880);
    ctx.lineTo(360, 960);
    ctx.closePath();
    ctx.fill();

    // Subtle hairline fresco patina cracks
    ctx.strokeStyle = palette.isLight ? 'rgba(90, 68, 44, 0.09)' : 'rgba(255, 240, 210, 0.07)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      let px = 80 + nextRand() * (WIDTH - 160);
      let py = 80 + nextRand() * 780;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let step = 0; step < 4; step++) {
        px += (nextRand() - 0.5) * 90;
        py += (nextRand() - 0.5) * 70;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else {
    // Classical woodcut engraving radial hatching
    ctx.translate(cx, focalY);
    for (let i = 0; i < 72; i++) {
      const ang = (i * Math.PI * 2) / 72;
      const r1 = 105;
      const r2 = i % 6 === 0 ? 355 : i % 2 === 0 ? 295 : 230;
      ctx.strokeStyle = `rgba(${palette.glowRgb}, ${i % 6 === 0 ? 0.28 : 0.12})`;
      ctx.lineWidth = i % 6 === 0 ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.strokeStyle = palette.goldSoft;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, 310, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawProceduralCelestialBackdrop(
  ctx: CanvasRenderingContext2D,
  palette: OraclePaletteSpec,
  frameStyle: OracleFrameStyle,
  signature: OracleSignature
) {
  const cx = WIDTH / 2;
  const focalY = 515;

  // Base vertical atmospheric wash
  const baseGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  baseGrad.addColorStop(0, palette.bgMid);
  baseGrad.addColorStop(0.36, palette.bgBase);
  baseGrad.addColorStop(1, palette.bgDeep);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Primary luminous aura behind upper sigil
  const aura1 = ctx.createRadialGradient(cx, focalY, 20, cx, focalY, 520);
  aura1.addColorStop(0, `rgba(${palette.glowRgb}, 0.34)`);
  aura1.addColorStop(0.45, `rgba(${palette.secondaryGlowRgb}, 0.14)`);
  aura1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura1;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.62);

  // Asymmetric secondary nebula wash seeded by user hash
  const sideOffset = signature.seed % 2 === 0 ? -180 : 180;
  const aura2 = ctx.createRadialGradient(cx + sideOffset, focalY - 120, 10, cx + sideOffset, focalY - 120, 360);
  aura2.addColorStop(0, `rgba(${palette.secondaryGlowRgb}, 0.18)`);
  aura2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura2;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.52);

  // Fine seeded PRNG shared by art texture & starfield
  let s = signature.seed || 1337;
  const nextRand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };

  // Distinct procedural fine-art style layer (zero external API required)
  drawProceduralArtStyleLayer(ctx, cx, focalY, palette, signature, nextRand);
  for (let i = 0; i < 85; i++) {
    const sx = 65 + nextRand() * (WIDTH - 130);
    const sy = 65 + nextRand() * 900;
    const sr = 0.8 + nextRand() * 2.1;
    const alpha = 0.14 + nextRand() * 0.45;
    if (palette.isLight) {
      ctx.fillStyle =
        i % 3 === 0 ? `rgba(${palette.glowRgb}, ${alpha * 1.1})` : `rgba(80, 62, 42, ${alpha * 0.45})`;
    } else {
      ctx.fillStyle =
        i % 3 === 0 ? `rgba(${palette.glowRgb}, ${alpha})` : `rgba(255, 248, 234, ${alpha * 0.85})`;
    }
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Unique seeded constellation connected around upper focal zone
  const spreadX = 320;
  const spreadY = 235;
  const pts = signature.constellationStars.map((st) => ({
    x: cx + st.x * spreadX,
    y: focalY + st.y * spreadY,
    r: st.r,
  }));

  ctx.save();
  ctx.strokeStyle = palette.goldSoft;
  ctx.lineWidth = 1.25;
  for (const [a, b] of signature.constellationEdges) {
    if (!pts[a] || !pts[b]) continue;
    ctx.beginPath();
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
    ctx.stroke();
  }
  for (const p of pts) {
    drawSparkStar(ctx, p.x, p.y, p.r * 2.4, palette.accent);
  }
  ctx.restore();

  // Bespoke centerpiece silhouette matching the chosen frame form
  ctx.save();
  ctx.translate(cx, focalY);
  ctx.strokeStyle = palette.gold;
  ctx.fillStyle = palette.goldSoft;

  if (frameStyle === 'arch') {
    // Sunburst cathedral rays
    for (let i = 0; i < 24; i++) {
      const ang = (i * Math.PI * 2) / 24;
      const inner = 128;
      const outer = i % 2 === 0 ? 275 : 210;
      ctx.strokeStyle = i % 2 === 0 ? palette.goldSoft : `rgba(${palette.glowRgb}, 0.2)`;
      ctx.lineWidth = i % 2 === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
      ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
      ctx.stroke();
    }
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = palette.goldSoft;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 152, 0, Math.PI * 2);
    ctx.stroke();
  } else if (frameStyle === 'celestial') {
    // Astrolabe orbital rings + degree ticks
    const radii = [122, 178, 232];
    radii.forEach((rad, i) => {
      ctx.strokeStyle = i === 1 ? palette.gold : palette.goldSoft;
      ctx.lineWidth = i === 1 ? 2 : 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
    for (let i = 0; i < 36; i++) {
      const ang = (i * Math.PI * 2) / 36;
      const r1 = i % 3 === 0 ? 166 : 172;
      const r2 = i % 3 === 0 ? 190 : 184;
      ctx.strokeStyle = palette.goldSoft;
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
      ctx.stroke();
    }
    // Orbiting moon dots flanking left/right
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(-232, 0, 10, 0, Math.PI * 2);
    ctx.arc(232, 0, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (frameStyle === 'diamond') {
    // Rotating faceted prisms
    const sizes = [165, 222, 265];
    sizes.forEach((sz, idx) => {
      ctx.save();
      if (idx === 1) ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = idx === 0 ? palette.gold : palette.goldSoft;
      ctx.lineWidth = idx === 0 ? 2.4 : 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -sz);
      ctx.lineTo(sz * 0.72, 0);
      ctx.lineTo(0, sz);
      ctx.lineTo(-sz * 0.72, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    });
  } else if (frameStyle === 'botanical') {
    // Oval botanical wreath medallion
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 148, 210, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = palette.goldSoft;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 170, 232, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Delicate leaves around wreath perimeter
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI * 2) / 16;
      const lx = Math.cos(ang) * 160;
      const ly = Math.sin(ang) * 222;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang + Math.PI / 2);
      ctx.fillStyle = palette.goldSoft;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (frameStyle === 'medallion') {
    // Sovereign concentric oval cameo halo
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 178, 236, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = palette.goldSoft;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 200, 258, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI * 2) / 12;
      drawDiamond(ctx, Math.cos(ang) * 189, Math.sin(ang) * 247, 5);
    }
  } else if (frameStyle === 'sunburst') {
    // Dramatic 36-ray solar crown medallion
    for (let i = 0; i < 36; i++) {
      const ang = (i * Math.PI * 2) / 36;
      const inner = 116;
      const outer = i % 3 === 0 ? 290 : i % 2 === 0 ? 245 : 196;
      ctx.strokeStyle = i % 3 === 0 ? palette.gold : palette.goldSoft;
      ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
      ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
      ctx.stroke();
    }
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 116, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Monolith architectural emblem
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-145, -205, 290, 410);
    ctx.strokeStyle = palette.goldSoft;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-124, -184, 248, 368);
    ctx.beginPath();
    ctx.moveTo(-250, 0);
    ctx.lineTo(-145, 0);
    ctx.moveTo(145, 0);
    ctx.lineTo(250, 0);
    ctx.stroke();
  }

  // Soft translucent core circle behind dominant suit glyph
  const coreGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 108);
  coreGrad.addColorStop(0, `rgba(${palette.glowRgb}, 0.22)`);
  coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();

  drawSuitGlyph(ctx, signature.dominantSuit, 0, 0, 74, palette.gold, 2.8);
  ctx.restore();
}

function drawFrameArchetype(
  ctx: CanvasRenderingContext2D,
  frameStyle: OracleFrameStyle,
  palette: OraclePaletteSpec
) {
  ctx.save();
  const gold = palette.gold;
  const soft = palette.goldSoft;

  if (frameStyle === 'arch') {
    // Outer rectilinear hairline + inner cathedral gothic arch
    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(42, 42, WIDTH - 84, HEIGHT - 84);

    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(68, HEIGHT - 68);
    ctx.lineTo(68, 450);
    ctx.bezierCurveTo(68, 175, WIDTH / 2 - 220, 70, WIDTH / 2, 62);
    ctx.bezierCurveTo(WIDTH / 2 + 220, 70, WIDTH - 68, 175, WIDTH - 68, 450);
    ctx.lineTo(WIDTH - 68, HEIGHT - 68);
    ctx.closePath();
    ctx.stroke();

    // Apex star crest
    drawSparkStar(ctx, WIDTH / 2, 62, 16, gold);
    ctx.fillStyle = gold;
    drawDiamond(ctx, 42, 42, 6);
    drawDiamond(ctx, WIDTH - 42, 42, 6);
    drawDiamond(ctx, 42, HEIGHT - 42, 6);
    drawDiamond(ctx, WIDTH - 42, HEIGHT - 42, 6);
  } else if (frameStyle === 'celestial') {
    // Double border with circular corner cutouts and upper dome arc
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(48, 48, WIDTH - 96, HEIGHT - 96);

    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(66, 66, WIDTH - 132, HEIGHT - 132);

    // Subtle upper celestial horizon arc behind header
    ctx.beginPath();
    ctx.arc(WIDTH / 2, 520, 446, Math.PI * 1.13, Math.PI * 1.87);
    ctx.stroke();

    // Corner compass stars
    drawSparkStar(ctx, 66, 66, 13, gold);
    drawSparkStar(ctx, WIDTH - 66, 66, 13, gold);
    drawSparkStar(ctx, 66, HEIGHT - 66, 13, gold);
    drawSparkStar(ctx, WIDTH - 66, HEIGHT - 66, 13, gold);
  } else if (frameStyle === 'diamond') {
    // Art-Deco beveled octagonal double frame
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.6;
    drawChamferRect(ctx, 44, 44, WIDTH - 88, HEIGHT - 88, 64);
    ctx.stroke();

    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.4;
    drawChamferRect(ctx, 66, 66, WIDTH - 132, HEIGHT - 132, 52);
    ctx.stroke();

    // Stepped diagonal corner ticks
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.8;
    const pts = [
      [56, 108, 108, 56],
      [WIDTH - 56, 108, WIDTH - 108, 56],
      [56, HEIGHT - 108, 108, HEIGHT - 56],
      [WIDTH - 56, HEIGHT - 108, WIDTH - 108, HEIGHT - 56],
    ];
    for (const [x1, y1, x2, y2] of pts) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    drawDiamond(ctx, WIDTH / 2, 44, 9);
    drawDiamond(ctx, WIDTH / 2, HEIGHT - 44, 9);
  } else if (frameStyle === 'botanical') {
    // Graceful rounded gilded double frame with organic corner vine curves
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    drawRoundedRectPath(ctx, 48, 48, WIDTH - 96, HEIGHT - 96, 44);
    ctx.stroke();

    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.25;
    drawRoundedRectPath(ctx, 66, 66, WIDTH - 132, HEIGHT - 132, 34);
    ctx.stroke();

    // Corner botanical curl arcs
    const corners: Array<[number, number, number, number]> = [
      [96, 96, 1, 1],
      [WIDTH - 96, 96, -1, 1],
      [96, HEIGHT - 96, 1, -1],
      [WIDTH - 96, HEIGHT - 96, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-22, 46);
      ctx.quadraticCurveTo(-22, -22, 46, -22);
      ctx.stroke();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.ellipse(22, -16, 10, 4, -0.5, 0, Math.PI * 2);
      ctx.ellipse(-16, 22, 4, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (frameStyle === 'medallion') {
    // Sovereign oval framing nested inside double rectilinear border
    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.5;
    drawRoundedRectPath(ctx, 44, 44, WIDTH - 88, HEIGHT - 88, 28);
    ctx.stroke();

    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.6;
    drawRoundedRectPath(ctx, 62, 62, WIDTH - 124, HEIGHT - 124, 180);
    ctx.stroke();

    ctx.fillStyle = gold;
    drawDiamond(ctx, WIDTH / 2, 62, 8);
    drawDiamond(ctx, WIDTH / 2, HEIGHT - 62, 8);
    drawSparkStar(ctx, 62, HEIGHT / 2, 12, gold);
    drawSparkStar(ctx, WIDTH - 62, HEIGHT / 2, 12, gold);
  } else if (frameStyle === 'sunburst') {
    // Bold solar double frame with corner starburst flares
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.8;
    ctx.strokeRect(48, 48, WIDTH - 96, HEIGHT - 96);

    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(70, 70, WIDTH - 140, HEIGHT - 140);

    // Top fan crown rays
    ctx.save();
    ctx.translate(WIDTH / 2, 70);
    for (let i = -8; i <= 8; i++) {
      const ang = (i * Math.PI) / 20;
      const len = i % 2 === 0 ? 46 : 30;
      ctx.strokeStyle = i % 2 === 0 ? gold : soft;
      ctx.lineWidth = i % 2 === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(ang) * len, Math.cos(ang) * len);
      ctx.stroke();
    }
    ctx.restore();

    drawSparkStar(ctx, 48, 48, 16, gold);
    drawSparkStar(ctx, WIDTH - 48, 48, 16, gold);
    drawSparkStar(ctx, 48, HEIGHT - 48, 16, gold);
    drawSparkStar(ctx, WIDTH - 48, HEIGHT - 48, 16, gold);
  } else {
    // Monolith: minimalist editorial corner brackets & clean vertical tick bars
    const m = 48;
    const arm = 128;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(m, m + arm);
    ctx.lineTo(m, m);
    ctx.lineTo(m + arm, m);

    ctx.moveTo(WIDTH - m - arm, m);
    ctx.lineTo(WIDTH - m, m);
    ctx.lineTo(WIDTH - m, m + arm);

    ctx.moveTo(m, HEIGHT - m - arm);
    ctx.lineTo(m, HEIGHT - m);
    ctx.lineTo(m + arm, HEIGHT - m);

    ctx.moveTo(WIDTH - m - arm, HEIGHT - m);
    ctx.lineTo(WIDTH - m, HEIGHT - m);
    ctx.lineTo(WIDTH - m, HEIGHT - m - arm);
    ctx.stroke();

    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(m, m + arm + 38);
    ctx.lineTo(m, HEIGHT - m - arm - 38);
    ctx.moveTo(WIDTH - m, m + arm + 38);
    ctx.lineTo(WIDTH - m, HEIGHT - m - arm - 38);
    ctx.stroke();

    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2 - 48, m);
    ctx.lineTo(WIDTH / 2 + 48, m);
    ctx.moveTo(WIDTH / 2 - 48, HEIGHT - m);
    ctx.lineTo(WIDTH / 2 + 48, HEIGHT - m);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTrioCardShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  frameStyle: OracleFrameStyle,
  palette: OraclePaletteSpec
) {
  ctx.save();
  ctx.fillStyle = palette.panelFill;
  ctx.strokeStyle = palette.goldSoft;
  ctx.lineWidth = 1.35;

  if (frameStyle === 'arch') {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 48);
    ctx.quadraticCurveTo(x, y, x + w / 2, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + 48);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (frameStyle === 'diamond') {
    drawChamferRect(ctx, x, y, w, h, 20);
    ctx.fill();
    ctx.stroke();
  } else if (frameStyle === 'botanical') {
    drawRoundedRectPath(ctx, x, y, w, h, 22);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.16)`;
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, x + 7, y + 7, w - 14, h - 14, 16);
    ctx.stroke();
  } else if (frameStyle === 'medallion') {
    drawRoundedRectPath(ctx, x, y, w, h, 46);
    ctx.fill();
    ctx.stroke();
  } else if (frameStyle === 'sunburst') {
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x, y, w, h);
    drawSparkStar(ctx, x + w / 2, y, 8, palette.gold);
  } else if (frameStyle === 'monolith') {
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();
  } else {
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    drawSparkStar(ctx, x + w / 2, y, 6, palette.gold);
  }

  ctx.restore();
}

export async function renderOracleCardToCanvas(
  canvas: HTMLCanvasElement,
  input: OracleCanvasInput
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font ready check fails
    }
  }

  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = ORACLE_PALETTES[input.paletteId] || ORACLE_PALETTES.obsidian;
  const frameStyle = input.frameStyle;

  // 1. Base background & either AI artwork OR unique procedural celestial sigil art
  ctx.fillStyle = palette.bgBase;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  if (input.bgImageUrl && !input.useProceduralBg) {
    try {
      const img = await loadImage(input.bgImageUrl);
      const imgRatio = img.width / img.height;
      const canvasRatio = WIDTH / HEIGHT;
      let dw = WIDTH;
      let dh = HEIGHT;
      let dx = 0;
      let dy = 0;
      if (imgRatio > canvasRatio) {
        dh = HEIGHT;
        dw = dh * imgRatio;
        dx = (WIDTH - dw) / 2;
      } else {
        dw = WIDTH;
        dh = dw / imgRatio;
        dy = (HEIGHT - dh) / 2;
      }
      ctx.drawImage(img, dx, dy, dw, dh);

      // Subtle color-harmonizing glaze so artwork blends seamlessly into the palette
      ctx.fillStyle = palette.isLight
        ? `rgba(${palette.glowRgb}, 0.05)`
        : `rgba(${palette.glowRgb}, 0.08)`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    } catch {
      drawProceduralCelestialBackdrop(ctx, palette, frameStyle, input.signature);
    }
  } else {
    drawProceduralCelestialBackdrop(ctx, palette, frameStyle, input.signature);
  }

  // 2. Measured legibility scrims (automatically bright paper fade for light palettes, deep tinted velvet for dark)
  const scrimTop = ctx.createLinearGradient(0, 0, 0, 290);
  scrimTop.addColorStop(0, `${palette.bgDeep}${palette.isLight ? 'E6' : 'D6'}`);
  scrimTop.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = scrimTop;
  ctx.fillRect(0, 0, WIDTH, 290);

  const scrimBottom = ctx.createLinearGradient(0, HEIGHT * 0.34, 0, HEIGHT);
  scrimBottom.addColorStop(0, 'rgba(0, 0, 0, 0)');
  scrimBottom.addColorStop(0.28, `${palette.bgBase}${palette.isLight ? 'D6' : 'CC'}`);
  scrimBottom.addColorStop(0.55, `${palette.bgBase}${palette.isLight ? 'F5' : 'F2'}`);
  scrimBottom.addColorStop(1, `${palette.bgDeep}${palette.isLight ? 'FD' : 'FC'}`);
  ctx.fillStyle = scrimBottom;
  ctx.fillRect(0, HEIGHT * 0.34, WIDTH, HEIGHT * 0.66);

  // 3. Unique Card Form / Frame Archetype
  drawFrameArchetype(ctx, frameStyle, palette);

  // 4. Header label
  const isEn = input.locale === 'en';
  const dateStr = new Intl.DateTimeFormat(isEn ? 'en-US' : 'vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(input.createdAtMs));

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.gold;
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`HUYỀN ẤN TAROT  ·  ${dateStr}`, WIDTH / 2, 134);

  ctx.fillStyle = palette.muted;
  ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(input.spreadName, WIDTH / 2, 172);

  // 5. Central Oracle Card Title
  const titleY = 930;
  drawHairlineDivider(ctx, WIDTH / 2, titleY - 76, 290, frameStyle, palette);

  ctx.fillStyle = palette.gold;
  ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapText(ctx, input.reading.oracleTitle, WIDTH - 200, 2);
  let curY = titleY;
  for (const line of titleLines) {
    ctx.fillText(line, WIDTH / 2, curY);
    curY += 80;
  }

  // 6. Seeker metadata & Question
  const metaParts = [input.seekerName, input.zodiac, input.birthDateDisplay].filter(Boolean);
  ctx.fillStyle = palette.muted;
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(metaParts.join('  ·  '), WIDTH / 2, curY + 12);

  curY += 66;
  ctx.fillStyle = palette.ivory;
  ctx.font = 'italic 500 30px "Cormorant Garamond", Georgia, serif';
  const qLines = wrapText(ctx, `“${input.question}”`, WIDTH - 220, 3);
  for (const line of qLines) {
    ctx.fillText(line, WIDTH / 2, curY);
    curY += 40;
  }

  // 7. Three Drawn Cards Trio Strip with archetype-matched silhouettes
  const trioY = Math.max(curY + 38, 1180);
  const slotW = 286;
  const gap = 22;
  const startX = (WIDTH - (slotW * 3 + gap * 2)) / 2;

  input.cards.slice(0, 3).forEach((sel, idx) => {
    const card = getTarotCardById(sel.cardId);
    const x = startX + idx * (slotW + gap);
    const boxH = 190;

    drawTrioCardShape(ctx, x, trioY, slotW, boxH, frameStyle, palette);

    ctx.fillStyle = palette.muted;
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      sel.positionLabel || (isEn ? `Card ${idx + 1}` : `Lá ${idx + 1}`),
      x + slotW / 2,
      trioY + 40
    );

    ctx.save();
    if (sel.orientation === 'reversed') {
      ctx.translate(x + slotW / 2, trioY + 84);
      ctx.rotate(Math.PI);
      drawSuitGlyph(ctx, card?.suit || 'major', 0, 0, 20, palette.gold);
    } else {
      drawSuitGlyph(ctx, card?.suit || 'major', x + slotW / 2, trioY + 84, 20, palette.gold);
    }
    ctx.restore();

    ctx.fillStyle = palette.ivory;
    ctx.font = '600 23px "Cormorant Garamond", Georgia, serif';
    const cardNameLines = wrapText(ctx, card?.nameEn || '', slotW - 24, 1);
    ctx.fillText(cardNameLines[0] || '', x + slotW / 2, trioY + 136);

    ctx.fillStyle = sel.orientation === 'reversed' ? palette.reversedText : palette.accent;
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      sel.orientation === 'reversed' ? (isEn ? 'Reversed' : 'Ngược') : isEn ? 'Upright' : 'Xuôi',
      x + slotW / 2,
      trioY + 166
    );
  });

  // 8. Oracle Core Answer Message
  let msgY = trioY + 256;
  drawHairlineDivider(ctx, WIDTH / 2, msgY - 30, 220, frameStyle, palette);

  ctx.fillStyle = palette.ivory;
  ctx.font = '400 29px "Plus Jakarta Sans", sans-serif';
  const msgLines = wrapText(ctx, input.reading.oracleMessage, WIDTH - 200, 6);
  for (const line of msgLines) {
    ctx.fillText(line, WIDTH / 2, msgY + 20);
    msgY += 44;
  }

  // 9. Mantra Quote
  const mantraY = Math.min(Math.max(msgY + 56, 1690), 1748);
  ctx.fillStyle = palette.gold;
  ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
  const mantraLines = wrapText(ctx, `“${input.reading.oracleMantra}”`, WIDTH - 210, 2);
  let my = mantraY;
  for (const line of mantraLines) {
    ctx.fillText(line, WIDTH / 2, my);
    my += 42;
  }

  // 10. Subtle bottom footer with unique personal archival code
  drawHairlineDivider(ctx, WIDTH / 2, 1814, 150, frameStyle, palette);
  ctx.fillStyle = palette.muted;
  ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Rider-Waite-Smith  ·  Huyền Ấn Tarot  ·  № ${input.signature.code}`,
    WIDTH / 2,
    1848
  );
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png', 1.0);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
