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
  // 中国語（簡体字）は、人民元（小数2桁）。金額の数字は、ドルと同じ（98000 は ¥980.00）。
  zh: {
    groupName: '我们的生活开销',
    currencyCode: 'CNY',
    currencyMinorUnit: 2,
    timezone: 'Asia/Shanghai',
    meName: '李明',
    partnerName: '王芳',
    categoryNames: ['房租', '伙食', '日用品', '水电燃气', '外出就餐', '话费网费', '其他'],
    items: {
      rent: '房租',
      supermarket: '超市',
      drugstore: '药店',
      utilities: '水电燃气',
      lunch: '午餐',
      internet: '宽带',
      dinner: '晚餐',
      homeStore: '家居建材店',
      water: '水费',
      video: '视频会员',
      music: '音乐会员',
      subscription: '日用品订购',
    },
  },
  // ベトナム語は、米ドル（小数2桁。英語の見本と同じ数字で、98000 は $980.00）。ストア用のスクリーンショット（`scripts/store-screenshots/fakeServer.js` の
  // `VI_DATASET`）・公式サイトの画像と同じ通貨にそろえる。ベトナムドンも選べるが、見本の数字（家賃 98,000）はドンにすると桁が合わず、不自然な金額になる
  // （ベトナム語の端末で新しく作るグループの既定はドン。見本は、見せるためのもの）。
  vi: {
    groupName: 'Chi tiêu chung của chúng mình',
    currencyCode: 'USD',
    currencyMinorUnit: 2,
    timezone: 'Asia/Ho_Chi_Minh',
    meName: 'Minh',
    partnerName: 'Lan',
    categoryNames: ['Tiền thuê nhà', 'Ăn uống', 'Đồ dùng gia đình', 'Điện nước, gas', 'Ăn ngoài', 'Điện thoại & mạng', 'Khác'],
    items: {
      rent: 'Tiền thuê nhà',
      supermarket: 'Siêu thị',
      drugstore: 'Hiệu thuốc',
      utilities: 'Điện và gas',
      lunch: 'Bữa trưa',
      internet: 'Internet',
      dinner: 'Bữa tối',
      homeStore: 'Cửa hàng vật liệu gia đình',
      water: 'Tiền nước',
      video: 'Xem video trực tuyến',
      music: 'Nghe nhạc trực tuyến',
      subscription: 'Đồ dùng gia đình đặt định kỳ',
    },
  },
};
