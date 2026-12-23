// 言語ごとの、文言の辞書（`ja/`・`en/`・`zh/`・`vi/`）に書きにくい書式。月名・曜日・日付・区切りなど、**値によって組み立てが変わるもの**を、
// 関数で持つ（言語を足すときは、`FORMATS` に1つ足す。型で、全部の関数を求める）。日付は `Intl` を使わない
// （Hermes で有無が分からない。`src/` は Node のテストから直接動かす）。
import type { Locale } from './locales.ts';

export interface Formats {
  /** `2026年11月` / `November 2026` / `Tháng 11/2026`（`month` は 1〜12） */
  yearMonth(year: number, month: number): string;
  /** 年が分かる文脈の月の名前。`11月` / `November` */
  monthName(month: number): string;
  /** 場所が狭いときの月の名前。`11月` / `Nov` */
  monthAbbr(month: number): string;
  /** 曜日（`weekday` は 0=日曜〜6=土曜）。`木` / `Thu` */
  weekdayShort(weekday: number): string;
  /** 支出の日付。`11/19(木)` / `Thu, Nov 19` / `11月19日 周四` / `T5, 19/11`。曜日が無いとき（実在しない日付）は、`weekday` が `null` */
  expenseDate(month: number, day: number, weekday: number | null): string;
  /** 名前などの並び。`あなた、彼女` / `You, Her`（英語は3つ以上でも、最後の `and` を使わない: 並びの意味が変わらないため） */
  list(items: readonly string[]): string;
  /** 「日付・支払った人」のような、短い項目のあいだの区切り。`・` / ` · ` */
  dot: string;
  /** 見出しと補足を、1行に続けるときの区切り（括弧の前の空白など）。`（` / ` (` */
  parenOpen: string;
  parenClose: string;
}

const JA_WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;
const ZH_WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;
// ベトナム語の曜日の短い形（`CN` は Chủ nhật＝日曜、`T2` は Thứ hai＝月曜）。
const VI_WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;
const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function at<T>(items: readonly T[], index: number): T {
  const value = items[index];
  if (value === undefined) throw new RangeError(`範囲外: ${index}`);
  return value;
}

export const FORMATS: Readonly<Record<Locale, Formats>> = {
  ja: {
    yearMonth: (year, month) => `${year}年${month}月`,
    monthName: (month) => `${month}月`,
    monthAbbr: (month) => `${month}月`,
    weekdayShort: (weekday) => at(JA_WEEKDAYS, weekday),
    expenseDate: (month, day, weekday) =>
      weekday === null ? `${month}/${day}` : `${month}/${day}(${at(JA_WEEKDAYS, weekday)})`,
    list: (items) => items.join('、'),
    dot: '・',
    parenOpen: '（',
    parenClose: '）',
  },
  en: {
    yearMonth: (year, month) => `${at(EN_MONTHS, month - 1)} ${year}`,
    monthName: (month) => at(EN_MONTHS, month - 1),
    monthAbbr: (month) => at(EN_MONTHS, month - 1).slice(0, 3),
    weekdayShort: (weekday) => at(EN_WEEKDAYS, weekday),
    expenseDate: (month, day, weekday) => {
      const date = `${at(EN_MONTHS, month - 1).slice(0, 3)} ${day}`;
      return weekday === null ? date : `${at(EN_WEEKDAYS, weekday)}, ${date}`;
    },
    list: (items) => items.join(', '),
    dot: ' · ',
    parenOpen: ' (',
    parenClose: ')',
  },
  zh: {
    yearMonth: (year, month) => `${year}年${month}月`,
    monthName: (month) => `${month}月`,
    monthAbbr: (month) => `${month}月`,
    weekdayShort: (weekday) => at(ZH_WEEKDAYS, weekday),
    expenseDate: (month, day, weekday) =>
      weekday === null ? `${month}月${day}日` : `${month}月${day}日 ${at(ZH_WEEKDAYS, weekday)}`,
    list: (items) => items.join('、'),
    dot: ' · ',
    parenOpen: '（',
    parenClose: '）',
  },
  vi: {
    yearMonth: (year, month) => `Tháng ${month}/${year}`,
    monthName: (month) => `Tháng ${month}`,
    monthAbbr: (month) => `T${month}`,
    weekdayShort: (weekday) => at(VI_WEEKDAYS, weekday),
    expenseDate: (month, day, weekday) =>
      weekday === null ? `${day}/${month}` : `${at(VI_WEEKDAYS, weekday)}, ${day}/${month}`,
    list: (items) => items.join(', '),
    dot: ' · ',
    parenOpen: ' (',
    parenClose: ')',
  },
};
