// デモ（テスト）モードの、見本のデータのうち、言語で変わる部分（人名・グループ名・費目名・品名・通貨）。金額・割合・日付は、
// 言語によらず同じ（`demoServer.ts`）。**金額の数字は、日本語は円（小数なし）、英語はドル（小数2桁）として、同じ数字を使う**
// （98000 は、¥98,000 と $980.00）。このため、金額の数字を、通貨ごとに作り直さずに済む（上限額・負担額の計算も同じ）。
// 人名・品名は、すべて架空。言語を足すときは、ここに1つ足す（`SAMPLES` は、全言語を持つ型）。
import type { Locale } from '../i18n/locales.ts';

/** 見本の品名。`demoServer.ts` の行は、この名前で品名を指す（言語ごとの文言は、`DemoSample.items`）。 */
export type DemoItem =
  | 'rent'
  | 'supermarket'
  | 'drugstore'
  | 'utilities'
  | 'lunch'
  | 'internet'
  | 'dinner'
  | 'homeStore'
  | 'water'
  | 'video'
  | 'music'
  | 'subscription';

export interface DemoSample {
  groupName: string;
  currencyCode: string;
  currencyMinorUnit: number;
  timezone: string;
  /** 自分の名前。「あなた」「You」にしない（自分には、画面が「（あなた）」を足すので、並んでしまう） */
  meName: string;
  partnerName: string;
  /** 費目 c1〜c7 の名前（家賃・食費・日用品・光熱費・外食・通信費・その他の順） */
  categoryNames: readonly [string, string, string, string, string, string, string];
  items: Record<DemoItem, string>;
}

export const SAMPLES: Record<Locale, DemoSample> = {
  ja: {
    groupName: 'ふたりの生活費',
    currencyCode: 'JPY',
    currencyMinorUnit: 0,
    timezone: 'Asia/Tokyo',
    meName: 'たくみ',
    partnerName: 'ゆうな',
    categoryNames: ['家賃', '食費', '日用品', '光熱費', '外食', '通信費', 'その他'],
    items: {
      rent: '家賃',
      supermarket: 'スーパー',
      drugstore: 'ドラッグストア',
      utilities: '電気・ガス',
      lunch: 'ランチ',
      internet: 'ネット回線',
      dinner: 'ディナー',
      homeStore: 'ホームセンター',
      water: '水道代',
      video: '動画配信',
      music: '音楽配信',
      subscription: '日用品の定期便',
    },
  },
  en: {
    groupName: 'Our household',
    currencyCode: 'USD',
    currencyMinorUnit: 2,
    timezone: 'America/New_York',
    meName: 'Alex',
    partnerName: 'Jamie',
    categoryNames: ['Rent', 'Groceries', 'Household items', 'Utilities', 'Dining out', 'Phone & internet', 'Other'],
    items: {
      rent: 'Rent',
      supermarket: 'Supermarket',
      drugstore: 'Drugstore',
      utilities: 'Electric & gas',
      lunch: 'Lunch',
      internet: 'Internet',
      dinner: 'Dinner',
      homeStore: 'Home improvement store',
      water: 'Water bill',
      video: 'Video streaming',
      music: 'Music streaming',
      subscription: 'Household supplies subscription',
    },
  },
};
