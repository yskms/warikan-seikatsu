// アイコンの文字（メンバーのアイコンの丸に入れる、本人が選んだ1文字。絵文字も可）の入力の検査（docs/screens.md 6章の「グループの設定」）。
//
// **「1文字」の判定は、サーバーが正**（Workerの `parseSingleGrapheme`。`Intl.Segmenter` で、見える文字〔字素〕を数える）。アプリは、
// 保存を押す前に、「2文字以上」を見分けて直す場所を示すだけ。
// アプリの実行環境（Hermes）の `Intl.Segmenter` は当てにしない（端末・版によって有無が分からない）ので、字素の切れ目を、よく使う
// 並び（結合文字・異体字セレクタ・肌の色の修飾子・ZWJでつなぐ絵文字〔家族など〕・国旗〔地域表示記号の2つ〕・キーキャップ・半角カナの
// 濁点）に絞って数える。**食い違いは、両方の向きにある**: アプリが緩い向き（サーバーが断る）は、400の `field: 'avatarText'` を、
// 画面が入力欄の下に出す（`groupSettingsMessage.ts` の `rejectedAvatarText`）。**アプリが厳しい向き**（サーバーなら1文字なのに、
// アプリが2文字以上と数える。タイ語・デーヴァナーガリーなどの結合する記号、分解形のハングル）は、サーバーまで届かず、保存できない。
// 日本語の利用者が打ちうる文字（半角カナの濁点）だけを足してあり、それ以外は、この割り切りのまま（作り込まない）。
import { MAX_AVATAR_TEXT_LENGTH } from '../domain/group.ts';
import { t } from '../i18n/index.ts';

// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f]/;

const ZWJ = 0x200d;

/** 直前の文字にくっつく（前の文字と同じ字素に入る）コードポイントか。結合文字・異体字セレクタ・肌の色の修飾子・タグ・ZWNJ・ZWJ。 */
function isExtend(cp: number): boolean {
  return (
    (cp >= 0x0300 && cp <= 0x036f) || // 結合用ダイアクリティカルマーク
    (cp >= 0x1ab0 && cp <= 0x1aff) ||
    (cp >= 0x1dc0 && cp <= 0x1dff) ||
    (cp >= 0x20d0 && cp <= 0x20ff) || // 記号用の結合マーク（キーキャップの 20E3 を含む）
    (cp >= 0x3099 && cp <= 0x309a) || // かなの濁点・半濁点（結合）
    (cp === 0xff9e || cp === 0xff9f) || // 半角カナの濁点・半濁点（`ｶﾞ`）
    (cp >= 0xfe00 && cp <= 0xfe0f) || // 異体字セレクタ（絵文字の表示指定を含む）
    (cp >= 0xfe20 && cp <= 0xfe2f) ||
    cp === 0x200c ||
    cp === ZWJ ||
    (cp >= 0x1f3fb && cp <= 0x1f3ff) || // 肌の色の修飾子
    (cp >= 0xe0020 && cp <= 0xe007f) || // タグ（地域の旗など）
    (cp >= 0xe0100 && cp <= 0xe01ef)
  );
}

function isRegionalIndicator(cp: number): boolean {
  return cp >= 0x1f1e6 && cp <= 0x1f1ff;
}

/** ZWJ のあとにつながる絵文字・記号か（粗い判定。かな・漢字・英字は含めない）。 */
function isPictographic(cp: number): boolean {
  return (
    (cp >= 0x2190 && cp <= 0x2bff) ||
    (cp >= 0x1f000 && cp <= 0x1ffff) ||
    cp === 0xa9 ||
    cp === 0xae ||
    cp === 0x203c ||
    cp === 0x2049 ||
    cp === 0x2122 ||
    cp === 0x2139 ||
    cp === 0x3030 ||
    cp === 0x303d ||
    cp === 0x3297 ||
    cp === 0x3299
  );
}

/** 文字列を、見える文字（字素）ごとに分ける。上に書いた、よく使う並びだけを、1つにまとめる（`Intl.Segmenter` の代わりではない）。 */
export function splitGraphemes(text: string): string[] {
  const clusters: string[] = [];
  let previous: number | null = null;
  let riCount = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    let join = false;
    if (previous !== null) {
      if (isExtend(cp)) join = true;
      else if (previous === ZWJ && isPictographic(cp)) join = true;
      else if (isRegionalIndicator(cp) && isRegionalIndicator(previous) && riCount % 2 === 1) join = true;
    }
    if (join) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
      riCount = 0;
    }
    if (isRegionalIndicator(cp)) riCount += 1;
    else if (!join) riCount = 0;
    previous = cp;
  }
  return clusters;
}

/** 見えない文字だけで、アイコンに出せない（空の丸になる）。サーバーが400で断った（`field: 'avatarText'`）ときも、この文言を出す。 */
export function avatarTextUnusable(): string {
  return t('avatar.error.unusable');
}

/** 見えない文字（書式・フィラー・空白）。`isExtend`（結合文字など）と合わせて、「見える文字」を決める。 */
function isInvisible(cp: number): boolean {
  return (
    cp === 0x00ad ||
    cp === 0x061c ||
    cp === 0x115f ||
    cp === 0x1160 ||
    cp === 0x180e ||
    (cp >= 0x200b && cp <= 0x200f) ||
    (cp >= 0x2028 && cp <= 0x202e) ||
    (cp >= 0x2060 && cp <= 0x206f) ||
    cp === 0x2800 || // 点字の空白
    cp === 0x3164 || // ハングルの埋め字
    cp === 0xfeff ||
    cp === 0xffa0 ||
    (cp >= 0xfff9 && cp <= 0xfffb) ||
    cp === 0xe0001
  );
}

/**
 * `isExtend`（前の文字にくっつく）に入るが、単独でも見えるもの。肌の色の修飾子（色の四角として見える。サーバーでは `Sk`）と、半角カナの
 * 濁点・半濁点（`Lm`）。サーバーは単独でも通すので、アプリも通す（アプリだけが断ると、サーバーまで届かず、保存できない）。
 */
function isVisibleExtend(cp: number): boolean {
  return (cp >= 0x1f3fb && cp <= 0x1f3ff) || cp === 0xff9e || cp === 0xff9f;
}

/** 見える文字（空白・書式・結合文字・フィラー以外）を、1つでも含むか。含まなければ、保存しても空の丸になる。 */
function hasVisibleCharacter(text: string): boolean {
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (isVisibleExtend(cp) || (!isExtend(cp) && !isInvisible(cp) && !/\s/.test(ch))) return true;
  }
  return false;
}

export type AvatarTextResult = { ok: true; value: string | null } | { ok: false; error: string };

/**
 * アイコンの文字の検査。空（空白だけを含む）は、「選ばない（名前の頭文字）」で、`value` は `null`（保存では、頭文字に戻す）。
 * 通ったときの文字は、前後の空白を落としたもの。
 */
export function validateAvatarText(text: string): AvatarTextResult {
  const trimmed = text.trim();
  if (trimmed === '') return { ok: true, value: null };
  if (CONTROL_CHARACTERS.test(trimmed)) return { ok: false, error: t('form.invalidChars') };
  if ([...trimmed].length > MAX_AVATAR_TEXT_LENGTH || splitGraphemes(trimmed).length !== 1) {
    return { ok: false, error: t('avatar.error.oneCharacter') };
  }
  // 見えない文字だけ（ゼロ幅スペース・ZWJ・異体字セレクタ・結合文字だけ・ハングルの埋め字など）は、空の丸になる。「空にすると頭文字に戻る」
  // と思って入れた人に、戻らない理由が分からないので、断る（頭文字に戻すのは、空にしたとき）
  if (!hasVisibleCharacter(trimmed)) return { ok: false, error: avatarTextUnusable() };
  return { ok: true, value: trimmed };
}
