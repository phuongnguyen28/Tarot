import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface IncomingCardPayload {
  positionLabel: string;
  positionPrompt?: string;
  nameVi?: string;
  nameEn: string;
  roman?: string;
  suitLabel?: string;
  element?: string;
  orientation: 'upright' | 'reversed';
  keywords?: string[];
  symbolism?: string;
}

interface TarotReadRequest {
  locale?: 'vi' | 'en';
  spreadName: string;
  question: string;
  seekerName: string;
  birthDate?: string;
  zodiac?: string;
  lifePath?: number;
  job?: string;
  maritalStatus?: string;
  cards: IncomingCardPayload[];
}

function resolveLocale(raw: unknown): 'vi' | 'en' {
  return raw === 'en' ? 'en' : 'vi';
}

function mapGeminiError(err: unknown, locale: 'vi' | 'en' = 'vi'): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  const isEn = locale === 'en';

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('api key')) {
    return {
      status: 403,
      message: isEn
        ? 'API Key is invalid or lacks access to this model. Please check Settings > Secrets.'
        : 'API Key chưa hợp lệ hoặc chưa đủ quyền truy cập mô hình. Vui lòng kiểm tra mục Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: isEn
        ? 'AI usage quota has been reached temporarily. Please try again later or check billing in Settings > Secrets.'
        : 'Hạn mức gọi AI đã tạm chạm ngưỡng. Vui lòng thử lại sau hoặc kiểm tra gói thanh toán trong Settings > Secrets.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: isEn
        ? 'The requested AI model could not be found. Please try again later.'
        : 'Không tìm thấy mô hình AI được yêu cầu. Vui lòng thử lại sau.',
    };
  }
  return {
    status: 500,
    message: isEn
      ? `Unable to reach the AI reading service: ${raw.slice(0, 220)}`
      : `Không thể kết nối dịch vụ luận giải AI: ${raw.slice(0, 220)}`,
  };
}

async function retryOnce<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    const isTransient = msg.includes('503') || msg.includes('500') || msg.includes('timeout') || msg.includes('econnreset');
    if (!isTransient) throw err;
    await new Promise((r) => setTimeout(r, 900));
    return await fn();
  }
}

const app = express();
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// AI Tarot Reading Endpoint (gemini-helium via Interactions API)
app.post('/api/tarot/read', async (req: Request, res: Response) => {
  const locale = resolveLocale((req.body as { locale?: unknown } | undefined)?.locale);
  const isEn = locale === 'en';
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(403).json({
        error: isEn
          ? 'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.'
          : 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets.',
      });
      return;
    }

    const body = req.body as Partial<TarotReadRequest>;
    if (
      !body ||
      typeof body.question !== 'string' ||
      !body.question.trim() ||
      typeof body.seekerName !== 'string' ||
      !body.seekerName.trim() ||
      !Array.isArray(body.cards) ||
      body.cards.length !== 3
    ) {
      res.status(400).json({
        error: isEn
          ? 'Missing question, seeker name, or all 3 drawn cards.'
          : 'Thiếu thông tin câu hỏi, tên người hỏi hoặc chưa đủ đúng 3 lá bài.',
      });
      return;
    }

    const cardsSummary = body.cards
      .map((card, i) => {
        const dir = isEn
          ? card.orientation === 'reversed'
            ? 'REVERSED'
            : 'UPRIGHT'
          : card.orientation === 'reversed'
            ? 'NGƯỢC (Reversed)'
            : 'XUÔI (Upright)';
        return [
          isEn
            ? `Card ${i + 1} — Position: ${String(card.positionLabel ?? '').slice(0, 80)}${card.positionPrompt ? ` (${String(card.positionPrompt).slice(0, 140)})` : ''}`
            : `Lá ${i + 1} — Vị trí: ${String(card.positionLabel ?? '').slice(0, 80)}${card.positionPrompt ? ` (${String(card.positionPrompt).slice(0, 140)})` : ''}`,
          isEn
            ? `Card name: ${String(card.nameEn || card.nameVi || '').slice(0, 80)} — Orientation: ${dir}`
            : `Tên lá bài: ${String(card.nameEn || card.nameVi || '').slice(0, 80)} — Chiều: ${dir}`,
          card.element ? `${isEn ? 'Element' : 'Nguyên tố'}: ${String(card.element).slice(0, 40)}` : '',
          Array.isArray(card.keywords) && card.keywords.length > 0
            ? `${isEn ? 'Keywords' : 'Từ khóa'}: ${card.keywords.slice(0, 6).join(', ')}`
            : '',
          card.symbolism ? `${isEn ? 'RWS Symbolism' : 'Biểu tượng RWS'}: ${String(card.symbolism).slice(0, 260)}` : '',
        ]
          .filter(Boolean)
          .join('\n');
      })
      .join('\n\n');

    const systemInstruction = isEn
      ? `You are a master Rider-Waite-Smith (RWS) Tarot reader deeply versed in symbolism, astrology, numerology, and applied psychology.
Respond entirely in warm, lucid, museum-editorial English—mystical yet grounded and respectful (no fear-mongering, no fatalistic absolutes).
CARD NAME RULE: Always keep every card name in its exact English Rider-Waite-Smith form (e.g., "The Fool", "Three of Swords", "Queen of Pentacles") in both cardName and inline references.
Weave all 3 cards (honoring their exact order and Upright/Reversed orientation) closely into the seeker's question, occupation, relationship status, zodiac sign, and life path number.
Suggested lengths:
- opening: 2–3 refined sentences addressing the seeker by name and reading the overall current.
- cardReadings: exactly 3 items in order (Card 1 -> 2 -> 3). Each has cardName (exact English RWS name), interpretation (4–6 insightful sentences exploring RWS symbolism in that position), and connectionToSeeker (2–3 sentences linking directly to their work/relationships/question).
- synthesis: 1 cohesive paragraph of 5–7 sentences braiding the energy arc from Card 1 through Card 3 (noting any repeated elements or numbers).
- directAnswer: 2–4 clear, candid, compassionate sentences directly answering the core question.
- advice: exactly 3 concrete action steps, 1–2 concise sentences each.
- oracleTitle: A poetic, concise Oracle Card title (3–6 words in English, Title Case).
- oracleMessage: Core answer message for the 9:16 printable card (2–3 distilled sentences, max 220 characters, resonant and memorable).
- oracleMantra: 1 short affirmation/mantra (8–14 words in English).
- artPrompt: An ENGLISH art direction prompt for a vertical 9:16 vintage antique-gold woodcut engraving on deep matte obsidian velvet inspired directly by the 3 drawn cards. Strongly emphasize: NO text, NO letters, NO words, NO borders, upper half rich symbolic imagery, lower half fades cleanly into deep matte obsidian black negative space for typography.`
      : `Bạn là một bậc thầy đọc Tarot bộ Rider-Waite-Smith (RWS) am hiểu sâu sắc biểu tượng học, chiêm tinh, thần số học và tâm lý học ứng dụng.
Hãy trả lời hoàn toàn bằng tiếng Việt tự nhiên, giàu chiều sâu, ấm áp, huyền bí nhưng thực tế và tôn trọng người hỏi (không hù dọa mê tín, không phán tuyệt đối cực đoan).
QUY TẮC TÊN LÁ BÀI: Giữ nguyên tên lá bài bằng tiếng Anh chuẩn bộ Rider-Waite-Smith (ví dụ: "The Fool", "Three of Swords", "Queen of Pentacles") trong cả trường cardName lẫn khi nhắc tên lá bài trong lời luận giải; không dịch tên lá bài sang tiếng Việt. Toàn bộ nội dung giải nghĩa, kết nối, lời khuyên và thông điệp vẫn viết bằng tiếng Việt.
BẮT BUỘC liên kết chặt chẽ ý nghĩa của cả 3 lá bài (đúng chiều Xuôi/Ngược và đúng thứ tự vị trí) với câu hỏi, công việc, tình trạng hôn nhân, cung hoàng đạo và con số chủ đạo của người hỏi.
Độ dài gợi ý:
- opening: 2-3 câu mở đầu tinh tế gọi tên người hỏi và cảm nhận mạch năng lượng tổng quan.
- cardReadings: đúng 3 phần tử theo thứ tự lá 1 -> 2 -> 3. Mỗi phần tử gồm: cardName (giữ nguyên tên tiếng Anh chuẩn RWS), interpretation (4-6 câu sâu sắc về biểu tượng RWS và ý nghĩa trong vị trí đó) và connectionToSeeker (2-3 câu liên hệ trực tiếp với công việc/hôn nhân/câu hỏi của họ).
- synthesis: 1 đoạn 5-7 câu đan kết dòng chảy năng lượng giữa 3 lá (sự chuyển hóa từ lá 1 qua lá 2 đến lá 3, lặp lại nguyên tố nào nếu có).
- directAnswer: 2-4 câu trả lời thẳng thắn, rõ ràng nhưng nhân văn cho câu hỏi trọng tâm.
- advice: đúng 3 gợi ý hành động cụ thể, mỗi gợi ý 1-2 câu ngắn gọn.
- oracleTitle: Tên tấm thẻ Oracle thật cô đọng, thơ mộng (3-6 từ tiếng Việt, viết hoa chữ cái đầu từng từ).
- oracleMessage: Thông điệp trả lời cốt lõi để in lên tấm thẻ 9:16 (2-3 câu cô đọng, tối đa 220 ký tự, giàu sức nặng và cảm xúc).
- oracleMantra: 1 câu khẳng định/thần chú ngắn (8-14 từ tiếng Việt).
- artPrompt: Mô tả bằng TIẾNG ANH cho họa sĩ vẽ nền minh họa dọc 9:16 mang phong cách bản khắc vàng kim cổ điển trên nền nhung đen obsidian, lấy cảm hứng trực tiếp từ biểu tượng của 3 lá bài đã rút. TUYỆT ĐỐI nhấn mạnh: NO text, NO letters, NO words, NO borders, upper half rich symbolic imagery, lower half fades cleanly into deep matte obsidian black negative space for typography.`;

    const userPrompt = isEn
      ? `Spread layout: ${String(body.spreadName ?? 'Three-Card Spread').slice(0, 120)}
Seeker name: ${body.seekerName.trim().slice(0, 120)}
Date of birth: ${String(body.birthDate ?? 'Not provided').slice(0, 20)}
Zodiac sign: ${String(body.zodiac ?? 'Unknown').slice(0, 60)}
Life Path number: ${typeof body.lifePath === 'number' && body.lifePath > 0 ? body.lifePath : 'Unknown'}
Current occupation: ${String(body.job ?? 'Not provided').slice(0, 160)}
Relationship status: ${String(body.maritalStatus ?? 'Not provided').slice(0, 80)}

CORE QUESTION:
"${body.question.trim().slice(0, 600)}"

THREE DRAWN CARDS (in exact flipped order):
${cardsSummary}

Return valid JSON matching the specified schema.`
      : `Kiểu trải bài: ${String(body.spreadName ?? 'Trải bài 3 lá').slice(0, 120)}
Họ tên người hỏi: ${body.seekerName.trim().slice(0, 120)}
Ngày sinh: ${String(body.birthDate ?? 'Không cung cấp').slice(0, 20)}
Cung hoàng đạo: ${String(body.zodiac ?? 'Chưa rõ').slice(0, 60)}
Con số chủ đạo (Thần số học): ${typeof body.lifePath === 'number' && body.lifePath > 0 ? body.lifePath : 'Chưa rõ'}
Công việc hiện tại: ${String(body.job ?? 'Không cung cấp').slice(0, 160)}
Tình trạng hôn nhân: ${String(body.maritalStatus ?? 'Không cung cấp').slice(0, 80)}

CÂU HỎI TRỌNG TÂM:
"${body.question.trim().slice(0, 600)}"

BA LÁ BÀI ĐÃ BỐC (theo đúng thứ tự người dùng lật):
${cardsSummary}

Hãy xuất JSON đúng schema đã định nghĩa.`;

    const interaction = await retryOnce(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userPrompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              opening: { type: 'string' },
              cardReadings: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    positionLabel: { type: 'string' },
                    cardName: { type: 'string' },
                    orientation: { type: 'string', enum: ['upright', 'reversed'] },
                    interpretation: { type: 'string' },
                    connectionToSeeker: { type: 'string' },
                  },
                  required: ['positionLabel', 'cardName', 'orientation', 'interpretation', 'connectionToSeeker'],
                },
              },
              synthesis: { type: 'string' },
              directAnswer: { type: 'string' },
              advice: {
                type: 'array',
                items: { type: 'string' },
              },
              oracleTitle: { type: 'string' },
              oracleMessage: { type: 'string' },
              oracleMantra: { type: 'string' },
              artPrompt: { type: 'string' },
            },
            required: [
              'opening',
              'cardReadings',
              'synthesis',
              'directAnswer',
              'advice',
              'oracleTitle',
              'oracleMessage',
              'oracleMantra',
              'artPrompt',
            ],
          },
        },
      })
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: isEn
          ? 'The AI model returned an empty reading. Please try again.'
          : 'Mô hình AI không trả về nội dung luận giải. Vui lòng thử lại.',
      });
      return;
    }

    const parsed = JSON.parse(rawText);

    // Ensure cardReadings length = 3 and orientation matches input
    const normalizedCardReadings = body.cards.map((c, idx) => {
      const item = Array.isArray(parsed.cardReadings) ? parsed.cardReadings[idx] : null;
      return {
        positionLabel: String(item?.positionLabel || c.positionLabel).slice(0, 80),
        cardName: String(c.nameEn || item?.cardName || c.nameVi || '').slice(0, 100),
        orientation: c.orientation,
        interpretation: String(item?.interpretation || '').slice(0, 2000),
        connectionToSeeker: String(item?.connectionToSeeker || '').slice(0, 1200),
      };
    });

    const normalizedAdvice = Array.isArray(parsed.advice)
      ? parsed.advice.slice(0, 5).map((a: unknown) => String(a).slice(0, 500)).filter(Boolean)
      : [];

    res.json({
      opening: String(parsed.opening || '').slice(0, 1400),
      cardReadings: normalizedCardReadings,
      synthesis: String(parsed.synthesis || '').slice(0, 2800),
      directAnswer: String(parsed.directAnswer || '').slice(0, 1400),
      advice:
        normalizedAdvice.length > 0
          ? normalizedAdvice
          : [
              isEn
                ? 'Listen quietly to your intuition and observe closely before deciding.'
                : 'Lắng nghe trực giác và quan sát kỹ trước khi quyết định.',
            ],
      oracleTitle: String(parsed.oracleTitle || (isEn ? 'Lantern of Clarity' : 'Ánh Sáng Dẫn Đường')).slice(0, 150),
      oracleMessage: String(parsed.oracleMessage || '').slice(0, 750),
      oracleMantra: String(
        parsed.oracleMantra ||
          (isEn ? 'I meet each unfolding step with calm clarity.' : 'Tôi bình tâm đón nhận mọi chuyển hóa.')
      ).slice(0, 280),
      artPrompt: String(
        parsed.artPrompt ||
          'Celestial antique gold crescent moon with stars and esoteric tarot symbols etched on deep obsidian black velvet'
      ).slice(0, 1100),
    });
  } catch (err) {
    console.error('Error in /api/tarot/read:', err);
    const mapped = mapGeminiError(err, locale);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// AI Mystical 9:16 Oracle Artwork Endpoint (gemini-3.1-flash-lite-image via Interactions API)
app.post('/api/tarot/oracle-art', async (req: Request, res: Response) => {
  const locale = resolveLocale((req.body as { locale?: unknown } | undefined)?.locale);
  const isEn = locale === 'en';
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(403).json({
        error: isEn
          ? 'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.'
          : 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      artPrompt?: string;
      cardNames?: string[];
      tone?: 'dark' | 'warm';
      artStyle?: 'engraving' | 'stainedGlass' | 'watercolor' | 'artNouveau' | 'oilFresco';
      palette?:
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
      frameStyle?: 'arch' | 'celestial' | 'diamond' | 'botanical' | 'monolith' | 'medallion' | 'sunburst';
      zodiac?: string;
      lifePath?: number;
      locale?: 'vi' | 'en';
    };

    const basePrompt = typeof body?.artPrompt === 'string' ? body.artPrompt.trim().slice(0, 900) : '';
    const cardContext = Array.isArray(body?.cardNames) ? body.cardNames.slice(0, 3).join(', ') : '';
    const zodiacEcho = typeof body?.zodiac === 'string' ? body.zodiac.trim().slice(0, 50) : '';
    const lifePathEcho =
      typeof body?.lifePath === 'number' && body.lifePath > 0 ? `numerological motif echoing sacred number ${body.lifePath}` : '';

    const lightPalettes = new Set(['alabaster', 'champagne', 'rosequartz', 'skymist']);
    const isLightPalette = Boolean(body?.palette && lightPalettes.has(body.palette));

    const paletteMap: Record<string, string> = {
      // Light archival museum palettes
      alabaster: 'warm ivory alabaster archival cotton paper background with fine antique bronze, soft ochre gold-leaf, and muted sepia ink linework',
      champagne: 'soft champagne cream parchment background with warm honey-gold metallic foil, sunlit sienna washes, and refined antique bronze detail',
      rosequartz: 'delicate blush rose-quartz and pearl paper background with muted burgundy ink, dusty copper-rose gold accents, and soft floral radiance',
      skymist: 'airy celestial mist pale blue-white paper background with refined slate-navy etching, pale silver stars, and soft steel-blue watercolor clouds',
      // Rich vivid & deep palettes
      crimson: 'vivid imperial crimson red and rich garnet velvet background with luminous burnished gold foil, warm candlelight glow, and dramatic ruby depth',
      terracotta: 'rich burnt orange terracotta and warm vermilion-amber ground with radiant honey-gold highlights, copper leaf, and sunlit dusk warmth',
      sovereignGold: 'deep antique gold-ochre and burnished bronze background glowing with warm sovereign saffron-gold light and crisp celestial highlights',
      emerald: 'rich deep forest emerald and dark malachite green velvet with brushed champagne gold filigree and soft luminous jade mist',
      midnight: 'deep midnight lapis blue and royal indigo velvet night sky with luminous moon silver, pale celestial gold, and misty cobalt haze',
      teal: 'deep oceanic teal-jade and dark peacock turquoise ground with antique gold leaf accents and shimmering sea-glass radiance',
      amethyst: 'rich royal amethyst purple and twilight plum velvet with soft lavender aura, starlit pale gold leaf, and cosmic violet haze',
      obsidian: 'deep matte obsidian black velvet with crisp antique gold foil and subtle champagne starlight',
    };

    const mediumMap: Record<string, string> = {
      engraving: 'museum-grade classical woodcut and intaglio gold-leaf engraving with crisp hatched shading and astronomical linework',
      stainedGlass: 'luminous gothic cathedral stained-glass rose window art with delicate lead lines and jewel-toned backlit radiance',
      watercolor: 'ethereal fine-art mineral pigment watercolor and ink wash with blooming translucent clouds and delicate floating metallic gold splashes',
      artNouveau: 'ornate Alphonse Mucha inspired Art Nouveau illuminated illustration with sinuous botanical curves, flowing lines, and gilded circular halo',
      oilFresco: 'timeless Renaissance chiaroscuro oil fresco painting with subtle aged canvas craquelure, dramatic directional illumination, and weathered gold-leaf accents',
    };

    const compositionMap: Record<string, string> = {
      arch: 'symmetrical soaring gothic-arch focal arrangement in the upper half with radiant rays fanning upward',
      celestial: 'concentric astronomical astrolabe halo centerpiece in the upper 45% surrounded by orbital arcs and subtle moon phases',
      diamond: 'sharp faceted prismatic diamond composition in the upper center with balanced geometric symmetry',
      botanical: 'graceful oval medallion encircled by organic laurel vines, blossoms, and crescent leaves in the upper half',
      monolith: 'serene sculptural architectural focal emblem floating cleanly in the upper third with minimalist poised negative space',
      medallion: 'regal circular cameo medallion framed by delicate beaded rays centered cleanly in the upper 45%',
      sunburst: 'radiant thirty-six-ray solar crown bursting symmetrically behind the central symbolic emblem in the upper half',
    };

    const resolvedPalette =
      (body?.palette && paletteMap[body.palette]) ||
      (body?.tone === 'warm' ? paletteMap.terracotta : paletteMap.obsidian);
    const resolvedMedium = (body?.artStyle && mediumMap[body.artStyle]) || mediumMap.engraving;
    const resolvedComposition = (body?.frameStyle && compositionMap[body.frameStyle]) || compositionMap.celestial;
    const negativeSpaceNote = isLightPalette
      ? 'fading smoothly into calm, clean, light archival paper negative space across the lower 52% so dark overlaid typography stays ultra-legible.'
      : 'fading smoothly into quiet deep rich negative space across the lower 52% so light overlaid typography stays ultra-legible.';

    const finalPrompt = [
      `Vertical 9:16 bespoke mystical tarot oracle artwork inspired by: ${basePrompt || cardContext || 'celestial sun, moon, and stars'}.`,
      cardContext ? `Subtle symbolic motifs drawn from the Rider-Waite-Smith tarot cards: ${cardContext}.` : '',
      zodiacEcho ? `Subtle cosmic whisper of the zodiac sign ${zodiacEcho}.` : '',
      lifePathEcho ? `Visual harmony with ${lifePathEcho}.` : '',
      `Artistic medium: ${resolvedMedium}.`,
      `Color palette: ${resolvedPalette}.`,
      `Composition: ${resolvedComposition}, ${negativeSpaceNote}`,
      `Strictly NO text, NO letters, NO words, NO numerals, NO watermarks, NO rectangular border frame.`,
    ]
      .filter(Boolean)
      .join(' ');

    const interaction = await retryOnce(() =>
      ai.interactions.create({
        model: 'gemini-3.1-flash-lite-image',
        input: finalPrompt,
        response_format: {
          type: 'image',
          aspect_ratio: '9:16',
        },
        store: false,
      })
    );

    let imgData = interaction.output_image?.data;
    let imgMime = interaction.output_image?.mime_type || 'image/png';

    if (!imgData && Array.isArray(interaction.steps)) {
      for (const step of interaction.steps) {
        if (step.type === 'model_output' && Array.isArray(step.content)) {
          const found = step.content.find((b) => b.type === 'image' && b.data);
          if (found && found.type === 'image' && found.data) {
            imgData = found.data;
            imgMime = found.mime_type || 'image/png';
            break;
          }
        }
      }
    }

    if (!imgData) {
      res.status(502).json({
        error: isEn
          ? 'The image model did not return artwork. Please try again.'
          : 'Mô hình tạo ảnh không trả về hình ảnh. Vui lòng thử lại.',
      });
      return;
    }

    res.json({
      imageDataUrl: `data:${imgMime};base64,${imgData}`,
    });
  } catch (err) {
    console.error('Error in /api/tarot/oracle-art:', err);
    const mapped = mapGeminiError(err, locale);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

interface TranslateReadingRequest {
  targetLocale?: 'vi' | 'en';
  spreadName?: string;
  zodiac?: string;
  question?: string;
  reading?: {
    opening?: string;
    directAnswer?: string;
    synthesis?: string;
    advice?: string[];
    oracleTitle?: string;
    oracleMessage?: string;
    oracleMantra?: string;
    cardReadings?: Array<{
      positionLabel?: string;
      cardName?: string;
      orientation?: 'upright' | 'reversed';
      interpretation?: string;
      connectionToSeeker?: string;
    }>;
  };
}

// AI Tarot Reading Translation Endpoint (gemini-helium via Interactions API)
app.post('/api/tarot/translate', async (req: Request, res: Response) => {
  const body = (req.body || {}) as TranslateReadingRequest;
  const targetLocale = resolveLocale(body.targetLocale);
  const isEn = targetLocale === 'en';

  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(403).json({
        error: isEn
          ? 'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.'
          : 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets.',
      });
      return;
    }

    const r = body.reading;
    if (!r || !Array.isArray(r.cardReadings) || r.cardReadings.length !== 3) {
      res.status(400).json({
        error: isEn
          ? 'Missing reading content or all 3 card interpretations to translate.'
          : 'Thiếu nội dung bài luận hoặc chưa đủ đúng 3 phần giải nghĩa lá bài để dịch.',
      });
      return;
    }

    const systemInstruction = isEn
      ? `You are a literary translator specializing in classical Rider-Waite-Smith (RWS) Tarot readings.
Translate every field of the provided Tarot reading JSON faithfully into natural, warm, museum-editorial English.
Preserve the original nuance, structure, tone, and emotional weight without summarizing or inventing new claims.
HARD RULES:
- Keep every Rider-Waite-Smith card name in its exact English form (e.g., "The Fool", "Ten of Cups", "Queen of Pentacles").
- Translate spreadName, zodiac, positionLabel, opening, directAnswer, synthesis, every item in advice, oracleTitle (Title Case, 3–6 words), oracleMessage (concise, max ~220 characters suitable for a 9:16 card), oracleMantra (8–14 words), and each cardReading's interpretation and connectionToSeeker.
- Keep cardReadings in the exact same order (3 items) and preserve the exact same number of advice items.
- Do not translate proper personal names.`
      : `Bạn là dịch giả văn học chuyên sâu về các bài luận Tarot Rider-Waite-Smith (RWS).
Hãy dịch trung thực toàn bộ các trường của dữ liệu JSON bài luận Tarot sang tiếng Việt tự nhiên, ấm áp, tinh tế và giàu chiều sâu.
Giữ nguyên sắc thái, cấu trúc, mạch cảm xúc và ý nghĩa gốc; không tóm tắt và không bịa thêm ý mới.
QUY TẮC BẮT BUỘC:
- GIỮ NGUYÊN tên tiếng Anh chuẩn bộ Rider-Waite-Smith của mọi lá bài (ví dụ: "The Fool", "Ten of Cups", "Queen of Pentacles"); tuyệt đối không dịch tên lá bài sang tiếng Việt.
- Dịch đầy đủ: spreadName, zodiac, positionLabel, opening, directAnswer, synthesis, từng phần tử trong advice, oracleTitle (3–6 từ tiếng Việt, viết hoa chữ cái đầu từng từ), oracleMessage (cô đọng tối đa khoảng 220 ký tự để in vừa thẻ 9:16), oracleMantra (8–14 từ tiếng Việt), và interpretation + connectionToSeeker của từng lá.
- Giữ đúng thứ tự 3 lá trong cardReadings và đúng số lượng lời khuyên trong advice.
- Giữ nguyên tên riêng của người hỏi.`;

    const sourcePayload = {
      spreadName: String(body.spreadName ?? '').slice(0, 120),
      zodiac: String(body.zodiac ?? '').slice(0, 60),
      questionContext: String(body.question ?? '').slice(0, 600),
      opening: String(r.opening ?? '').slice(0, 1600),
      directAnswer: String(r.directAnswer ?? '').slice(0, 1600),
      synthesis: String(r.synthesis ?? '').slice(0, 3000),
      advice: Array.isArray(r.advice) ? r.advice.slice(0, 5).map((a) => String(a).slice(0, 600)) : [],
      oracleTitle: String(r.oracleTitle ?? '').slice(0, 180),
      oracleMessage: String(r.oracleMessage ?? '').slice(0, 800),
      oracleMantra: String(r.oracleMantra ?? '').slice(0, 300),
      cardReadings: r.cardReadings.map((c, idx) => ({
        positionLabel: String(c?.positionLabel ?? `Card ${idx + 1}`).slice(0, 100),
        cardName: String(c?.cardName ?? '').slice(0, 100),
        orientation: c?.orientation === 'reversed' ? 'reversed' : 'upright',
        interpretation: String(c?.interpretation ?? '').slice(0, 2200),
        connectionToSeeker: String(c?.connectionToSeeker ?? '').slice(0, 1400),
      })),
    };

    const userPrompt = isEn
      ? `Translate the following Tarot reading into English (keep questionContext only as reference, do not return it; keep all RWS card names strictly in English):\n\n${JSON.stringify(sourcePayload)}`
      : `Dịch bài luận Tarot sau sang tiếng Việt (chỉ dùng questionContext để hiểu ngữ cảnh, không cần trả lại; giữ nguyên tên lá bài bằng tiếng Anh):\n\n${JSON.stringify(sourcePayload)}`;

    const interaction = await retryOnce(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userPrompt,
        store: false,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              spreadName: { type: 'string' },
              zodiac: { type: 'string' },
              opening: { type: 'string' },
              directAnswer: { type: 'string' },
              synthesis: { type: 'string' },
              advice: {
                type: 'array',
                items: { type: 'string' },
              },
              oracleTitle: { type: 'string' },
              oracleMessage: { type: 'string' },
              oracleMantra: { type: 'string' },
              cardReadings: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    positionLabel: { type: 'string' },
                    interpretation: { type: 'string' },
                    connectionToSeeker: { type: 'string' },
                  },
                  required: ['positionLabel', 'interpretation', 'connectionToSeeker'],
                },
              },
            },
            required: [
              'spreadName',
              'zodiac',
              'opening',
              'directAnswer',
              'synthesis',
              'advice',
              'oracleTitle',
              'oracleMessage',
              'oracleMantra',
              'cardReadings',
            ],
          },
        },
      })
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: isEn
          ? 'The translation service returned an empty result. Please try again.'
          : 'Dịch vụ dịch không trả về nội dung. Vui lòng thử lại.',
      });
      return;
    }

    const parsed = JSON.parse(rawText);
    const normalizedCardReadings = r.cardReadings.map((orig, idx) => {
      const tItem = Array.isArray(parsed.cardReadings) ? parsed.cardReadings[idx] : null;
      return {
        positionLabel: String(tItem?.positionLabel || orig?.positionLabel || (isEn ? `Card ${idx + 1}` : `Lá ${idx + 1}`)).slice(0, 100),
        interpretation: String(tItem?.interpretation || orig?.interpretation || '').slice(0, 2400),
        connectionToSeeker: String(tItem?.connectionToSeeker || orig?.connectionToSeeker || '').slice(0, 1600),
      };
    });

    const normalizedAdvice = Array.isArray(parsed.advice)
      ? parsed.advice.slice(0, 5).map((a: unknown) => String(a).slice(0, 600)).filter(Boolean)
      : sourcePayload.advice;

    res.json({
      spreadName: String(parsed.spreadName || sourcePayload.spreadName).slice(0, 140),
      zodiac: String(parsed.zodiac || sourcePayload.zodiac).slice(0, 80),
      opening: String(parsed.opening || sourcePayload.opening).slice(0, 1800),
      directAnswer: String(parsed.directAnswer || sourcePayload.directAnswer).slice(0, 1800),
      synthesis: String(parsed.synthesis || sourcePayload.synthesis).slice(0, 3200),
      advice: normalizedAdvice.length > 0 ? normalizedAdvice : sourcePayload.advice,
      oracleTitle: String(parsed.oracleTitle || sourcePayload.oracleTitle).slice(0, 180),
      oracleMessage: String(parsed.oracleMessage || sourcePayload.oracleMessage).slice(0, 850),
      oracleMantra: String(parsed.oracleMantra || sourcePayload.oracleMantra).slice(0, 320),
      cardReadings: normalizedCardReadings,
    });
  } catch (err) {
    console.error('Error in /api/tarot/translate:', err);
    const mapped = mapGeminiError(err, targetLocale);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Huyền Ấn Tarot server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
