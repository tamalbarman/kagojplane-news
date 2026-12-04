const BENGALI_MONTHS = [
  'বৈশাখ',
  'জ্যৈষ্ঠ',
  'আষাঢ়',
  'শ্রাবণ',
  'ভাদ্র',
  'আশ্বিন',
  'কার্তিক',
  'অগ্রহায়ণ',
  'পৌষ',
  'মাঘ',
  'ফাল্গুন',
  'চৈত্র',
];

const BENGALI_DAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

const GREGORIAN_MONTHS_BN = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

export function toBengaliDigits(value: number | string): string {
  return value.toString().replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
}

function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Formats a Date in Asia/Kolkata into both Gregorian (Bengali script) and বঙ্গাব্দ (Bangla Panjika).
 */
export function getBengaliCalendarInfo(date: Date = new Date()) {
  const istParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).formatToParts(date);

  const getPart = (type: string) =>
    parseInt(istParts.find((p) => p.type === type)?.value || '0', 10);

  const gYear = getPart('year');
  const gMonth = getPart('month'); // 1..12
  const gDay = getPart('day'); // 1..31

  const weekdayIndex = new Date(Date.UTC(gYear, gMonth - 1, gDay)).getUTCDay();
  const dayName = BENGALI_DAYS[weekdayIndex];

  const gregorianFormatted = `${dayName}, ${toBengaliDigits(gDay)} ${GREGORIAN_MONTHS_BN[gMonth - 1]}, ${toBengaliDigits(gYear)}`;

  // Poila Boishakh (1 Boishakh) aligned to April 14
  const isBeforePoilaBoishakh = gMonth < 4 || (gMonth === 4 && gDay < 14);
  const banglaYearStartGregYear = isBeforePoilaBoishakh ? gYear - 1 : gYear;
  const banglaYear = banglaYearStartGregYear - 593;

  const falgunDays = isGregorianLeapYear(banglaYearStartGregYear + 1) ? 31 : 30;
  const monthLengths = [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, falgunDays, 30];

  const currentUtc = Date.UTC(gYear, gMonth - 1, gDay);
  const poilaUtc = Date.UTC(banglaYearStartGregYear, 3, 14); // April 14
  let dayOffset = Math.floor((currentUtc - poilaUtc) / 86400000);

  let bMonthIdx = 0;
  while (bMonthIdx < monthLengths.length - 1 && dayOffset >= monthLengths[bMonthIdx]) {
    dayOffset -= monthLengths[bMonthIdx];
    bMonthIdx++;
  }

  const bDay = dayOffset + 1;
  const banglaFormatted = `${toBengaliDigits(bDay)} ${BENGALI_MONTHS[bMonthIdx]}, ${toBengaliDigits(banglaYear)} বঙ্গাব্দ`;

  return {
    dayName,
    gregorianFormatted,
    banglaFormatted,
  };
}

export interface BengalFestival {
  date: string; // YYYY-MM-DD
  name: string;
  tag: string;
}

const BENGAL_FESTIVALS: BengalFestival[] = [
  { date: '2026-12-25', name: 'বড়দিন (Christmas)', tag: 'সরকারি ছুটি' },
  { date: '2027-01-12', name: 'স্বামী বিবেকানন্দ জয়ন্তী', tag: 'রাজ্য ছুটি' },
  { date: '2027-01-15', name: 'মকর সংক্রান্তি / গঙ্গাসাগর', tag: 'উৎসব' },
  { date: '2027-01-23', name: 'নেতাজি সুভাষচন্দ্র বসু জয়ন্তী', tag: 'সরকারি ছুটি' },
  { date: '2027-01-26', name: 'প্রজাতন্ত্র দিবস', tag: 'জাতীয় ছুটি' },
  { date: '2027-02-11', name: 'সরস্বতী পুজো', tag: 'বাঙালির উৎসব' },
  { date: '2027-03-22', name: 'দোলযাত্রা (Holi)', tag: 'সরকারি ছুটি' },
  { date: '2027-04-15', name: 'পয়লা বৈশাখ (১৪৩৪)', tag: 'বাংলা নববর্ষ' },
  { date: '2027-05-09', name: 'রবীন্দ্র জয়ন্তী', tag: 'রাজ্য ছুটি' },
  { date: '2027-08-15', name: 'স্বাধীনতা দিবস', tag: 'জাতীয় ছুটি' },
  { date: '2027-10-06', name: 'মহালয়া', tag: 'দেবীপক্ষের সূচনা' },
  { date: '2027-10-12', name: 'মহাষষ্ঠী (দুর্গাপুজো)', tag: 'শারদ উৎসব' },
  { date: '2027-10-31', name: 'কালীপুজো ও দীপাবলি', tag: 'উৎসব' },
];

export function getNextBengalFestival(date: Date = new Date()) {
  const istStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

  const [y, m, d] = istStr.split('-').map(Number);
  const todayUtc = Date.UTC(y, m - 1, d);

  for (const fest of BENGAL_FESTIVALS) {
    const [fy, fm, fd] = fest.date.split('-').map(Number);
    const festUtc = Date.UTC(fy, fm - 1, fd);
    const diffDays = Math.round((festUtc - todayUtc) / 86400000);
    if (diffDays >= 0) {
      return {
        ...fest,
        daysLeft: diffDays,
        daysLeftText: diffDays === 0 ? 'আজই!' : `${toBengaliDigits(diffDays)} দিন বাকি`,
      };
    }
  }

  return null;
}
