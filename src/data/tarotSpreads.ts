import type { AppLocale, SpreadLayout } from '../types/tarot';

export const SPREAD_LAYOUTS: SpreadLayout[] = [
  {
    id: 'past-present-future',
    name: 'Quá khứ · Hiện tại · Tương lai',
    subtitle: 'Dòng chảy thời gian',
    description: 'Nhìn rõ nguồn gốc đã qua, nút thắt hiện tại và xu hướng đang mở ra phía trước.',
    positions: [
      { index: 0, label: 'Quá khứ', prompt: 'Nền tảng hoặc sự kiện cũ vẫn đang ảnh hưởng tới vấn đề' },
      { index: 1, label: 'Hiện tại', prompt: 'Năng lượng cốt lõi và tình trạng thực tế ngay lúc này' },
      { index: 2, label: 'Tương lai', prompt: 'Xu hướng kết quả sắp mở ra nếu giữ nhịp hiện tại' },
    ],
  },
  {
    id: 'situation-obstacle-advice',
    name: 'Tình huống · Thử thách · Lời khuyên',
    subtitle: 'Tháo gỡ bế tắc',
    description: 'Soi chiếu trực diện hoàn cảnh, lực cản ẩn giấu và hướng hành động khôn ngoan nhất.',
    positions: [
      { index: 0, label: 'Tình huống', prompt: 'Bức tranh thực tế và cốt lõi câu chuyện của bạn' },
      { index: 1, label: 'Thử thách', prompt: 'Chướng ngại hoặc điểm mù cần nhận diện và hóa giải' },
      { index: 2, label: 'Lời khuyên', prompt: 'Thái độ hoặc hành động cụ thể giúp mở ra lối thoát' },
    ],
  },
  {
    id: 'mind-action-outcome',
    name: 'Tâm trí · Hành động · Kết quả',
    subtitle: 'Ra quyết định rõ ràng',
    description: 'Phù hợp khi phân vân giữa công việc, dự định mới hoặc một bước ngoặt quan trọng.',
    positions: [
      { index: 0, label: 'Tâm trí', prompt: 'Điều bạn đang thực sự nghĩ, mong muốn hoặc lo ngại' },
      { index: 1, label: 'Hành động', prompt: 'Bước đi thực tế bạn nên ưu tiên trong thời gian tới' },
      { index: 2, label: 'Kết quả', prompt: 'Trạng thái hoặc thành quả tiềm năng khi hành động' },
    ],
  },
  {
    id: 'you-partner-connection',
    name: 'Bạn · Đối phương · Kết nối',
    subtitle: 'Soi chiếu tình cảm',
    description: 'Lắng nghe năng lượng hai phía và sợi dây liên kết thật sự trong mối quan hệ.',
    positions: [
      { index: 0, label: 'Bạn', prompt: 'Tâm thế, mong cầu và năng lượng bạn đang mang vào' },
      { index: 1, label: 'Đối phương', prompt: 'Góc nhìn, cảm xúc và xu hướng từ phía đối phương' },
      { index: 2, label: 'Kết nối', prompt: 'Bản chất và hướng tiến của mối quan hệ giữa hai người' },
    ],
  },
];

export const SPREAD_LAYOUTS_EN: SpreadLayout[] = [
  {
    id: 'past-present-future',
    name: 'Past · Present · Future',
    subtitle: 'Arc of time',
    description: 'Trace the roots behind you, the core tension today, and the trajectory opening ahead.',
    positions: [
      { index: 0, label: 'Past', prompt: 'Foundations or earlier events still echoing in the situation' },
      { index: 1, label: 'Present', prompt: 'Core energy and lived reality shaping right now' },
      { index: 2, label: 'Future', prompt: 'Likely direction unfolding if current momentum continues' },
    ],
  },
  {
    id: 'situation-obstacle-advice',
    name: 'Situation · Challenge · Advice',
    subtitle: 'Untangling a knot',
    description: 'Illuminate the honest reality, hidden friction, and wisest course of action.',
    positions: [
      { index: 0, label: 'Situation', prompt: 'The factual heart of what is currently happening' },
      { index: 1, label: 'Challenge', prompt: 'The obstacle or blind spot asking to be addressed' },
      { index: 2, label: 'Advice', prompt: 'A practical attitude or step that opens a way forward' },
    ],
  },
  {
    id: 'mind-action-outcome',
    name: 'Mind · Action · Outcome',
    subtitle: 'Clear decision-making',
    description: 'Ideal when weighing a career shift, fresh initiative, or meaningful crossroads.',
    positions: [
      { index: 0, label: 'Mind', prompt: 'What you truly think, hope for, or worry about beneath the surface' },
      { index: 1, label: 'Action', prompt: 'The grounded next move worth prioritizing now' },
      { index: 2, label: 'Outcome', prompt: 'The state or result emerging from that course of action' },
    ],
  },
  {
    id: 'you-partner-connection',
    name: 'You · Partner · Connection',
    subtitle: 'Relationship mirror',
    description: 'Listen closely to both sides and the living thread tying the relationship together.',
    positions: [
      { index: 0, label: 'You', prompt: 'The mindset, longing, and energy you bring into the bond' },
      { index: 1, label: 'Partner', prompt: 'The perspective, feeling, and tendency from their side' },
      { index: 2, label: 'Connection', prompt: 'The true nature and evolving direction between you both' },
    ],
  },
];

export function getSpreadLayouts(locale: AppLocale = 'vi'): SpreadLayout[] {
  return locale === 'en' ? SPREAD_LAYOUTS_EN : SPREAD_LAYOUTS;
}

export function getSpreadById(id: string, locale: AppLocale = 'vi'): SpreadLayout {
  const list = getSpreadLayouts(locale);
  return list.find((s) => s.id === id) ?? list[0];
}

export function getZodiacSign(birthDate: string, locale: AppLocale = 'vi'): string {
  const unknown = locale === 'en' ? 'Unknown' : 'Chưa rõ';
  if (!birthDate) return unknown;
  const parts = birthDate.split('-');
  if (parts.length !== 3) return unknown;
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!month || !day) return unknown;

  const isEn = locale === 'en';
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return isEn ? 'Aries' : 'Bạch Dương';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return isEn ? 'Taurus' : 'Kim Ngưu';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return isEn ? 'Gemini' : 'Song Tử';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return isEn ? 'Cancer' : 'Cự Giải';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return isEn ? 'Leo' : 'Sư Tử';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return isEn ? 'Virgo' : 'Xử Nữ';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return isEn ? 'Libra' : 'Thiên Bình';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return isEn ? 'Scorpio' : 'Bọ Cạp';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return isEn ? 'Sagittarius' : 'Nhân Mã';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return isEn ? 'Capricorn' : 'Ma Kết';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return isEn ? 'Aquarius' : 'Bảo Bình';
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return isEn ? 'Pisces' : 'Song Ngư';
  return unknown;
}

export function getZodiacSignVi(birthDate: string): string {
  return getZodiacSign(birthDate, 'vi');
}

export function getLifePathNumber(birthDate: string): number {
  if (!birthDate) return 0;
  const digits = birthDate.replace(/\D/g, '');
  if (digits.length < 6) return 0;
  let sum = digits.split('').reduce((acc, ch) => acc + Number(ch), 0);
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = String(sum)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return sum;
}

export function formatBirthDate(birthDate: string, locale: AppLocale = 'vi'): string {
  if (!birthDate) return '';
  const parts = birthDate.split('-');
  if (parts.length !== 3) return birthDate;
  if (locale === 'en') {
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!Number.isNaN(dt.getTime())) {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(dt);
    }
  }
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatBirthDateVi(birthDate: string): string {
  return formatBirthDate(birthDate, 'vi');
}
