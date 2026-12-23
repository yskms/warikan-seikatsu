// グループの定数が、Worker（worker/src/）の表と食い違っていないかの確認。`npm test` で実行する。
// アプリとWorkerはコードを共有しないので、両側に書いた表が揃っていることを、ファイルを読んで確かめる。
/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  CURRENCIES,
  currencyName,
  defaultCurrencyCode,
  shownMemberName,
  STORED_DELETED_USER_NAME,
  MAX_DISPLAY_NAME_LENGTH,
  MAX_GROUP_NAME_LENGTH,
  MEMBER_COLORS,
} from './group.ts';
import { setLocale } from '../i18n/index.ts';
import { SUPPORTED_LOCALES } from '../i18n/locales.ts';

const workerFile = (name: string) => readFileSync(new URL(`../../worker/src/${name}`, import.meta.url), 'utf8');

describe('Workerとの表の一致', () => {
  it('選べる通貨と小数桁数が、worker/src/currencies.ts と同じ', () => {
    const source = workerFile('currencies.ts');
    const body = /CURRENCY_MINOR_UNITS[^=]*=\s*\{([^}]*)\}/.exec(source)?.[1];
    assert.ok(body, 'Workerの通貨の表が読めない（書き方が変わったら、このテストを直す）');
    const worker = [...body.matchAll(/([A-Z]{3}):\s*(\d+)/g)].map(([, code, unit]) => [code, Number(unit)]);
    assert.ok(worker.length > 0);
    assert.deepEqual(
      CURRENCIES.map((currency) => [currency.code, currency.minorUnit]),
      worker,
    );
    assert.match(source, /DEFAULT_CURRENCY_CODE\s*=\s*'JPY'/);
    assert.equal(CURRENCIES[0]?.code, 'JPY');
  });

  it('削除したアカウントの保存名が、worker/src/membership.ts と同じ', () => {
    assert.match(workerFile('membership.ts'), new RegExp(`DELETED_USER_NAME\\s*=\\s*'${STORED_DELETED_USER_NAME}'`));
  });

  it('メンバーの色が、worker/src/membership.ts と同じ並び', () => {
    const body = /MEMBER_COLORS\s*=\s*\[([^\]]*)\]/.exec(workerFile('membership.ts'))?.[1];
    assert.ok(body, 'Workerの色の一覧が読めない');
    const worker = [...body.matchAll(/'([a-z]+)'/g)].map(([, color]) => color);
    assert.deepEqual([...MEMBER_COLORS], worker);
  });

  it('グループ名・表示名の上限が、worker/src/limits.ts と同じ', () => {
    const source = workerFile('limits.ts');
    assert.match(source, new RegExp(`MAX_GROUP_NAME_LENGTH\\s*=\\s*${MAX_GROUP_NAME_LENGTH}\\b`));
    assert.match(source, new RegExp(`MAX_DISPLAY_NAME_LENGTH\\s*=\\s*${MAX_DISPLAY_NAME_LENGTH}\\b`));
  });
});

describe('削除したアカウントの名前（言語ごと）', () => {
  it('保存の名前だけ、いまの言語の名前にする。ほかの名前は、そのまま', () => {
    try {
      setLocale('ja');
      assert.equal(shownMemberName(STORED_DELETED_USER_NAME), '削除されたユーザー');
      setLocale('en');
      assert.equal(shownMemberName(STORED_DELETED_USER_NAME), 'Deleted user');
      assert.equal(shownMemberName('Alex'), 'Alex');
    } finally {
      setLocale('ja');
    }
  });
});

describe('通貨の名前と初期値（言語ごと）', () => {
  it('通貨の名前は、いまの言語で出る（選べない通貨は、コードのまま）', () => {
    try {
      setLocale('ja');
      assert.equal(currencyName('JPY'), '日本円');
      setLocale('en');
      assert.equal(currencyName('USD'), 'US dollar (USD)');
      assert.equal(currencyName('XYZ'), 'XYZ');
    } finally {
      setLocale('ja');
    }
  });

  it('選べる通貨の全件が、全言語で、空でない名前を持つ（辞書の足し忘れが、実行時に落ちない）', () => {
    try {
      for (const locale of SUPPORTED_LOCALES) {
        setLocale(locale);
        for (const currency of CURRENCIES) {
          const name = currencyName(currency.code);
          assert.ok(name.length > 0 && name !== currency.code, `${locale}: ${currency.code}`);
        }
      }
    } finally {
      setLocale('ja');
    }
  });

  it('通貨の初期値: 端末の地域の通貨が選べるならそれ、なければ言語から', () => {
    assert.equal(defaultCurrencyCode('EUR', 'en'), 'EUR');
    assert.equal(defaultCurrencyCode('EUR', 'ja'), 'EUR');
    assert.equal(defaultCurrencyCode('INR', 'en'), 'USD');
    assert.equal(defaultCurrencyCode(null, 'en'), 'USD');
    assert.equal(defaultCurrencyCode(null, 'ja'), 'JPY');
    assert.equal(defaultCurrencyCode('INR', 'ja'), 'JPY');
  });
});
