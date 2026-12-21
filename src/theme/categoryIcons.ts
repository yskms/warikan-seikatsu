// 費目のアイコンの一覧（docs/screens.md 6章「アイコンと色」）。キーは、サーバーが形だけを見て保存する文字列で、**公開後は
// 変えられない**（変えると、保存済みの費目のアイコンが既定の見た目に変わる）。足すのは自由。`glyph` は、`@expo/vector-icons` の
// MaterialCommunityIcons の名前（画面（RN）に依存しないよう、ここでは文字列。`ui/home/CategoryIcon.tsx` が型を付ける）。
// 読み上げ用の名前は、辞書（`categoryIcon.<キー>`・`color.<キー>`）。絵文字は使わない（両OSで見た目をそろえるため）。初期の費目のキーは、Workerの
// `DEFAULT_CATEGORIES`（`worker/src/groups.ts`）。色は、メンバーの色と同じ10色（`palette.ts`）。

import { t } from '../i18n/index.ts';

export const CATEGORY_ICONS = {
  home: { glyph: 'home' },
  cart: { glyph: 'cart' },
  detergent: { glyph: 'spray-bottle' },
  bulb: { glyph: 'lightbulb-outline' },
  utensils: { glyph: 'silverware-fork-knife' },
  wifi: { glyph: 'wifi' },
  more: { glyph: 'dots-horizontal' },
  phone: { glyph: 'cellphone' },
  car: { glyph: 'car' },
  bus: { glyph: 'bus' },
  train: { glyph: 'train' },
  fuel: { glyph: 'gas-station' },
  water: { glyph: 'water' },
  fire: { glyph: 'fire' },
  tv: { glyph: 'television' },
  shirt: { glyph: 'tshirt-crew' },
  gift: { glyph: 'gift' },
  pet: { glyph: 'paw' },
  baby: { glyph: 'baby-face-outline' },
  book: { glyph: 'book-open-variant' },
  game: { glyph: 'gamepad-variant' },
  plane: { glyph: 'airplane' },
  tools: { glyph: 'wrench' },
  heart: { glyph: 'heart' },
  coffee: { glyph: 'coffee' },
  scissors: { glyph: 'content-cut' },
  bed: { glyph: 'bed' },
  sofa: { glyph: 'sofa' },
  pill: { glyph: 'pill' },
  medical: { glyph: 'medical-bag' },
} as const satisfies Record<string, { glyph: string }>;

export type CategoryIconKey = keyof typeof CATEGORY_ICONS;

/** 選べるアイコンのキー（表示の並び）。 */
export const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICONS) as CategoryIconKey[];

/** 知らないキー（サーバーが形だけを見るので来うる）の見た目 */
export const FALLBACK_ICON_NAME = 'shape-outline';

/** キーから、アイコンの名前へ。知らないキーは既定のアイコン。 */
export function categoryIconGlyph(key: string): string {
  // 自分のキーだけを引く（`toString` のような継承されたプロパティ名で、名前以外の値を返さない）
  return Object.hasOwn(CATEGORY_ICONS, key) ? (CATEGORY_ICONS as Record<string, { glyph: string }>)[key]!.glyph : FALLBACK_ICON_NAME;
}

/** キーから、読み上げ用の名前へ。知らないキーは「アイコン」。 */
export function categoryIconLabel(key: string): string {
  return Object.hasOwn(CATEGORY_ICONS, key) ? t(`categoryIcon.${key as CategoryIconKey}`) : t('categoryIcon.fallback');
}

const COLOR_KEYS = ['pink', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'brown', 'gray'] as const;

/** 色のキーの、読み上げ用の名前（`palette.ts` の10色）。知らないキーは「色」。 */
export function categoryColorLabel(key: string): string {
  return (COLOR_KEYS as readonly string[]).includes(key) ? t(`color.${key as (typeof COLOR_KEYS)[number]}`) : t('color.fallback');
}
