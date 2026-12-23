// グループ・メンバー・通貨の型と定数。形は docs/backend-design.md 9章の「グループAPI」が正で、Worker（worker/）とは
// コードを共有しない（`worker/src/groups.ts`・`worker/src/currencies.ts`・`worker/src/limits.ts` と揃える。通貨の表は
// `src/domain/group.test.ts` が、Workerの表と食い違っていないかを確かめる）。

import { t } from '../i18n/index.ts';
import type { Locale } from '../i18n/locales.ts';

export const MEMBER_STATUSES = ['active', 'leaving', 'left', 'deleted'] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

/** メンバーの色のキー（Workerの `MEMBER_COLORS` と同じ並び）。画面は、キーから実際の色に直す。 */
export const MEMBER_COLORS = [
  'pink',
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'blue',
  'purple',
  'brown',
  'gray',
] as const;

export interface Currency {
  code: string;
  /** 小数桁数（最小単位への換算に使う。Workerの表と同じ） */
  minorUnit: number;
}

/** 通貨の表（通貨のコード → 小数桁数）。並びが、選ぶ画面の並び（先頭は日本円）。 */
const MINOR_UNITS = { JPY: 0, USD: 2, EUR: 2, GBP: 2, AUD: 2, CAD: 2, CNY: 2, KRW: 0, VND: 0 } as const;

/**
 * 選べる通貨のコード。**表（`MINOR_UNITS`）から導く**。通貨を足して、辞書（`currency.<コード>`。`src/i18n/` の各言語の `misc.ts`）に
 * 名前を足し忘れると、`currencyName` の `t()` が型エラーになる（足し忘れたまま、実行時に落ちない）。
 */
export type CurrencyCode = keyof typeof MINOR_UNITS;

/** 選べる通貨（docs/backend-design.md 2章）。先頭は日本円。画面に出す名前は `currencyName`（言語ごと）。初期値は `defaultCurrencyCode`。 */
export const CURRENCIES: readonly Currency[] = (Object.keys(MINOR_UNITS) as CurrencyCode[]).map((code) => ({
  code,
  minorUnit: MINOR_UNITS[code],
}));

function isCurrencyCode(code: string): code is CurrencyCode {
  return Object.hasOwn(MINOR_UNITS, code);
}

/** 通貨の、画面に出す名前（いまの言語）。選べない通貨は、コードのまま。 */
export function currencyName(code: string): string {
  return isCurrencyCode(code) ? t(`currency.${code}`) : code;
}

/** グループ作成の通貨の初期値の、端末に応じた決め方。端末の地域の通貨が選べるならそれ、なければ、言語から（日本語は日本円、それ以外は米ドル）。 */
export function defaultCurrencyCode(deviceCurrencyCode: string | null, locale: Locale): string {
  if (deviceCurrencyCode !== null && CURRENCIES.some((currency) => currency.code === deviceCurrencyCode)) return deviceCurrencyCode;
  return locale === 'ja' ? 'JPY' : 'USD';
}

/**
 * Workerが、アカウントを削除したメンバーの表示名として**保存している値**（`worker/src/membership.ts` の `DELETED_USER_NAME`。
 * `src/domain/group.test.ts` が同じ値かを確かめる）。サーバーは言語を知らないので、保存の値は日本語のまま変えず、**画面に出す名前は
 * アプリが言語に合わせて置き換える**（`shownMemberName`。サーバーから読んだ名前は、必ずこれを通す: `groupRepository`・`monthRepository`）。
 */
export const STORED_DELETED_USER_NAME = '削除されたユーザー';

/** サーバーから読んだメンバーの名前を、画面に出す名前にする（削除したアカウントの名前だけ、いまの言語にする）。 */
export function shownMemberName(name: string): string {
  return name === STORED_DELETED_USER_NAME ? t('member.deletedUser') : name;
}

/** グループ名・表示名の長さの上限（前後の空白を落としたあと、コードポイントで数える。Workerの `limits.ts`）。 */
export const MAX_GROUP_NAME_LENGTH = 30;
export const MAX_DISPLAY_NAME_LENGTH = 20;
/** アイコンの文字の、コードポイント数の上限（Workerの `limits.ts`。見える文字は1つだが、絵文字は複数のコードポイントでできる）。 */
export const MAX_AVATAR_TEXT_LENGTH = 16;
/** グループ作成の、グループ名の初期値（docs/screens.md 2章。いまの言語） */
export function defaultGroupName(): string {
  return t('group.defaultName');
}

/** `GET /groups` の1件。所属グループの一覧に出る（`active`・`leaving` のグループだけ）。 */
export interface GroupListItem {
  id: string;
  name: string;
  currencyCode: string;
  currencyMinorUnit: number;
  timezone: string;
  createdAt: number;
  memberId: string;
  /** 知らない状態（サーバーが足した値）は `'unknown'`。いまは判断に使わない（`GroupMember.status` と同じ） */
  memberStatus: MemberStatus | 'unknown';
  historyFromMonth: string;
  leaveRequestedMonth: string | null;
  expenseEndMonth: string | null;
}

/** `GET /groups/:id` の `members` の1件。脱退済み・削除済みも含む（名前は残る。docs/backend-design.md 5章）。 */
export interface GroupMember {
  id: string;
  displayName: string;
  /** メンバーの色のキー（`MEMBER_COLORS`）。知らないキーでも読めるよう、文字列で持つ（画面が既定の色にする） */
  color: string;
  /**
   * アイコンの丸に入れる文字（本人が選んだ1文字。絵文字も可）。`null` は、選んでいない（名前の頭文字を出す。`memberInitial`）。
   * **頭文字を、ここへ書き写して保存しない**（名前を変えたときに、アイコンが追従しなくなる）。サーバーがこの項目を持たない古い
   * 応答（無い）も `null`（表示にしか使わないので、必須にしない）。
   */
  avatarText: string | null;
  /**
   * 知らない状態（サーバーが足した値）は `'unknown'`。**メンバー一覧の表示（「以前のメンバー」への振り分けと状態の文言）にだけ使い、
   * 操作の可否には使わない**（招待できるかは `GroupDetail.canInvite`、脱退が確定したものとして扱うかは `leaveEffective`）。
   * 知らない状態の人は、何も添えず、いる人として出す（`src/services/memberView.ts`）。一覧全体を失敗にしない（CLAUDE.md）。
   * **この値で操作の可否を決める画面（脱退を選ぶ操作など）を作るときは、`'unknown'` の扱い（厳密な検査に戻すか、安全側に
   * 倒すか）を、その画面で決める**（脱退の欄は、自分が `unknown` のときは出さない。`src/services/leaveView.ts`）。
   */
  status: MemberStatus | 'unknown';
  historyFromMonth: string;
  leaveRequestedMonth: string | null;
  expenseEndMonth: string | null;
  /**
   * 脱退が確定したものとして扱うか（サーバーの `isLeaveEffectiveFor`。招待の発行・参加と同じ判定）。`status` が `active` の
   * ままでも、脱退を選んだ月が終わっていれば true（翌月1日のCronが `status` を書くまでの間は、`status` だけでは分からない）。
   * アプリは、月の判定を書き写さず、この値で「脱退予定」の文言と招待の欄を出し分ける。
   */
  leaveEffective: boolean;
  /** 操作している本人か */
  isMe: boolean;
}

/** `GET /groups/:id` の `group`（docs/backend-design.md 9章の「グループAPI」）。 */
export interface GroupDetail {
  id: string;
  name: string;
  currencyCode: string;
  currencyMinorUnit: number;
  timezone: string;
  createdAt: number;
  /** 操作している本人のメンバーID */
  memberId: string;
  /** 通貨を変えられないか（金額に関わるものがある） */
  currencyLocked: boolean;
  /**
   * 自分が脱退を選んで確定したら、グループのデータがすべて消えるか（最後の1人。サーバーの `isLastMember`）。脱退を選ぶ操作の確認で、
   * 「グループを削除して脱退」と警告する。**最後の1人かの規則は、アプリに書き写さない**（人数 `seatedMembers` からは分からない:
   * 脱退が確定して精算を待つ人も、メンバーとして残っている）。
   */
  leaveDeletesGroup: boolean;
  /** 人数の上限で数える人数 */
  seatedMembers: number;
  maxMembers: number;
  /** いま招待を発行できるか */
  canInvite: boolean;
  members: GroupMember[];
}
