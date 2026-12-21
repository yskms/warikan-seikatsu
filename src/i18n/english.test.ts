// 英語の出力の確認。日本語（既定の言語）の出力は、各機能のテストが見ている。ここは、**英語にしたとき**の、日付・数・文の並びなど
// （辞書の整合は `i18n.test.ts`）。言語は、テストの最後に日本語へ戻す（他のテストが、日本語を前提にしている）。
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { CURRENCIES, currencyName } from '../domain/group.ts';
import { buildAboutLinks, versionLabel } from '../services/aboutView.ts';
import { categoryIconLabel } from '../theme/categoryIcons.ts';
import { formatExpenseDate, formatMonth, formatMonthShort } from '../services/dateFormat.ts';
import { expenseCountText, expenseSortLabel } from '../services/expenseListView.ts';
import { formatInviteExpiry } from '../services/memberView.ts';
import { keypadLayoutLabel } from '../services/keypadLayout.ts';
import { signInErrorMessage } from '../services/signInMessage.ts';
import { LEGAL_URLS } from '../legal/legalUrls.ts';
import { formats, sentences, setLocale, t } from './index.ts';

beforeEach(() => setLocale('en'));
afterEach(() => setLocale('ja'));

const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;

describe('英語: 日付', () => {
  it('月は、英語の月名（年があるときは「November 2026」）', () => {
    assert.equal(formatMonth('2026-11'), 'November 2026');
    assert.equal(formatMonthShort('2026-11'), 'November');
    assert.equal(formats().monthAbbr(11), 'Nov');
  });

  it('支出の日付は、曜日つき（「Thu, Nov 19」）。実在しない日付は、曜日を付けない', () => {
    assert.equal(formatExpenseDate('2026-11-19'), 'Thu, Nov 19');
    assert.equal(formatExpenseDate('2026-02-30'), 'Feb 30');
    assert.equal(formatExpenseDate('not-a-date'), 'not-a-date');
  });

  it('曜日の短い名前', () => {
    assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((day) => formats().weekdayShort(day)), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  });
});

describe('英語: 並び・複数形', () => {
  it('名前などの並びは、カンマと空白（読み上げの区切り）', () => {
    assert.equal(formats().list(['Alex', 'Jamie', 'Sam']), 'Alex, Jamie, Sam');
    assert.equal(formats().dot, ' · ');
  });

  it('文を並べるときは、空白を挟む（日本語は挟まない）', () => {
    assert.equal(sentences('First.', 'Second.'), 'First. Second.');
    setLocale('ja');
    assert.equal(sentences('一つ目。', '二つ目。'), '一つ目。二つ目。');
  });

  it('件数は、1件と2件以上で言い方が変わる', () => {
    assert.equal(expenseCountText(1, 1, false), '1 expense');
    assert.equal(expenseCountText(12, 12, false), '12 expenses');
    assert.equal(expenseCountText(12, 3, true), 'Showing 3 of 12 expenses');
  });

  it('招待の残り時間は、単位ごとに複数形を使う', () => {
    const now = 1_000_000;
    const minute = 60_000;
    assert.equal(formatInviteExpiry(now + 1 * 24 * 60 * minute, now), '1 day left');
    assert.equal(formatInviteExpiry(now + 2 * 24 * 60 * minute, now), '2 days left');
    assert.equal(formatInviteExpiry(now + 60 * minute, now), '1 hour left');
    assert.equal(formatInviteExpiry(now + 5 * minute, now), '5 minutes left');
    assert.equal(formatInviteExpiry(now - 1, now), 'Expired');
  });
});

describe('英語: 画面に出す名前', () => {
  it('並べ替え・キーパッド・アイコン・通貨の名前が英語', () => {
    assert.equal(expenseSortLabel('date-desc'), 'Newest first');
    assert.equal(keypadLayoutLabel('phone'), 'Phone');
    assert.equal(categoryIconLabel('cart'), 'Cart');
    assert.equal(currencyName('JPY'), 'Japanese yen (JPY)');
  });

  it('通貨の名前に、日本語が混ざらない', () => {
    for (const currency of CURRENCIES) assert.doesNotMatch(currencyName(currency.code), JAPANESE, currency.code);
  });

  it('このアプリについて: 英語のページへのリンクで、バージョンが読めないときは Unknown', () => {
    const links = buildAboutLinks(LEGAL_URLS.en);
    assert.deepEqual(
      links.map((link) => [link.key, link.label]),
      [
        ['privacyPolicy', 'Privacy Policy'],
        ['termsOfService', 'Terms of Service'],
        ['contact', 'Contact us'],
      ],
    );
    for (const link of links) assert.match(link.url, /^https:\/\/warikan-seikatsu\.app\/en\//);
    assert.equal(versionLabel(null), 'Unknown');
  });
});

describe('英語: 失敗の文言', () => {
  it('ログインの失敗が英語で、日本語が混ざらない', () => {
    const message = signInErrorMessage(new Error('x'), 'google');
    assert.ok(message === null || !JAPANESE.test(message));
  });

  it('t は、値を入れて英語の文を返す', () => {
    assert.equal(t('common.cancel'), 'Cancel');
    assert.equal(t('close.title', { month: 'November' }), 'Close November');
  });
});
