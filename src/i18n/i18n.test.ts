import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { en, ja } from './catalog.ts';
import { formatMessage, placeholderNames } from './format.ts';
import { getLocale, setLocale, t, translate } from './index.ts';
import { pickLocale } from './locales.ts';

const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff\uff00-\uffef]/;

// 英語の文言に、日本語の文字を入れてよいキー（アプリ名の併記など）。足すときは、理由を書く。
const ENGLISH_MAY_CONTAIN_JAPANESE: readonly string[] = [];

afterEach(() => setLocale('ja'));

describe('辞書の整合', () => {
  const keys = Object.keys(ja);

  it('全言語が、日本語と同じキーを持つ', () => {
    assert.deepEqual(Object.keys(en).sort(), [...keys].sort());
  });

  it('値の名前（{name}）が、日本語と全言語で同じ', () => {
    for (const key of keys) {
      const jaNames = placeholderNames(ja[key as keyof typeof ja]);
      const enNames = placeholderNames(en[key as keyof typeof en]);
      assert.deepEqual(enNames, jaNames, `${key}: 値の名前が日本語と違う`);
    }
  });

  it('空の文言が無い', () => {
    for (const key of keys) {
      assert.notEqual(ja[key as keyof typeof ja].trim(), '', `ja ${key}`);
      assert.notEqual(en[key as keyof typeof en].trim(), '', `en ${key}`);
    }
  });

  it('英語に日本語の文字が混ざっていない（許可したキーを除く）', () => {
    for (const key of keys) {
      if (ENGLISH_MAY_CONTAIN_JAPANESE.includes(key)) continue;
      assert.ok(!JAPANESE.test(en[key as keyof typeof en]), `en ${key}: ${en[key as keyof typeof en]}`);
    }
  });

  it('全角の記号・em dash を、英語の文言に使わない', () => {
    for (const key of keys) {
      assert.ok(!/[\u2014\u2015\u2E3A\u2E3B]/.test(en[key as keyof typeof en]), `en ${key}`);
      assert.ok(!/[\u2014\u2015\u2E3A\u2E3B]/.test(ja[key as keyof typeof ja]), `ja ${key}`);
    }
  });

  it('波括弧が閉じている', () => {
    for (const key of keys) {
      for (const text of [ja[key as keyof typeof ja], en[key as keyof typeof en]]) {
        let depth = 0;
        for (const ch of text) {
          if (ch === '{') depth += 1;
          if (ch === '}') depth -= 1;
          assert.ok(depth >= 0, `${key}: } が多い`);
        }
        assert.equal(depth, 0, `${key}: { が閉じていない`);
      }
    }
  });
});

describe('formatMessage', () => {
  it('値を入れる', () => {
    assert.equal(formatMessage('{a}と{b}', { a: 'X', b: 2 }, 'ja'), 'Xと2');
  });

  it('値が無いときは、書いたまま残す（落とさない）', () => {
    assert.equal(formatMessage('{a}と{b}', { a: 'X' }, 'ja'), 'Xと{b}');
  });

  it('複数形（英語）', () => {
    const template = '{count, plural, one {# member} other {# members}}';
    assert.equal(formatMessage(template, { count: 1 }, 'en'), '1 member');
    assert.equal(formatMessage(template, { count: 0 }, 'en'), '0 members');
    assert.equal(formatMessage(template, { count: 5 }, 'en'), '5 members');
  });

  it('複数形の枠の中に、別の値を書ける', () => {
    const template = '{count, plural, one {{name} has # item} other {{name} has # items}}';
    assert.equal(formatMessage(template, { count: 1, name: 'A' }, 'en'), 'A has 1 item');
    assert.equal(formatMessage(template, { count: 2, name: 'A' }, 'en'), 'A has 2 items');
  });

  it('日本語は複数形を区別しない（other を使う）', () => {
    assert.equal(formatMessage('{count, plural, one {#人} other {#人}}', { count: 1 }, 'ja'), '1人');
  });

  it('値の名前を数える', () => {
    assert.deepEqual(placeholderNames('{b}と{a}と{b}'), ['a', 'b']);
    assert.deepEqual(placeholderNames('{n, plural, one {{x} #} other {{y} #}}'), ['n', 'x', 'y']);
    assert.deepEqual(placeholderNames('値なし'), []);
  });
});

describe('言語の選択', () => {
  it('先頭から見て、最初に対応している言語を使う', () => {
    assert.equal(pickLocale([{ languageCode: 'fr', languageTag: 'fr-FR' }, { languageCode: 'ja', languageTag: 'ja-JP' }]), 'ja');
    assert.equal(pickLocale([{ languageCode: 'en', languageTag: 'en-US' }, { languageCode: 'ja', languageTag: 'ja-JP' }]), 'en');
  });

  it('1つも対応していなければ、英語', () => {
    assert.equal(pickLocale([{ languageCode: 'fr', languageTag: 'fr-FR' }]), 'en');
    assert.equal(pickLocale([]), 'en');
  });

  it('1つも対応していなくても、端末の地域が日本なら日本語（これまで日本語だった人の画面を、更新で英語にしない）。対応する言語があれば、地域より、そちら', () => {
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans-JP', regionCode: 'JP' }]), 'ja');
    assert.equal(pickLocale([{ languageCode: 'ko', languageTag: 'ko-JP', regionCode: 'jp' }]), 'ja');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans-CN', regionCode: 'CN' }]), 'en');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans', regionCode: null }]), 'en');
    // 対応する言語（英語）が優先順にあれば、地域が日本でも、その言語。
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans-JP', regionCode: 'JP' }, { languageCode: 'en', languageTag: 'en-JP', regionCode: 'JP' }]), 'en');
  });

  it('languageCode が無くても、タグから読む', () => {
    assert.equal(pickLocale([{ languageCode: null, languageTag: 'ja_JP' }]), 'ja');
    assert.equal(pickLocale([{ languageCode: null, languageTag: 'EN-us' }]), 'en');
  });
});

describe('t', () => {
  it('既定は日本語', () => {
    assert.equal(getLocale(), 'ja');
    assert.equal(t('common.cancel'), 'キャンセル');
  });

  it('言語を変えると、引く言語が変わる', () => {
    setLocale('en');
    assert.equal(t('common.cancel'), 'Cancel');
    assert.equal(translate('ja', 'common.cancel'), 'キャンセル');
  });
});
