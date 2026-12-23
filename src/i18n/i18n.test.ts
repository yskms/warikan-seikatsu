import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { en, ja, vi, zh } from './catalog.ts';
import { formatMessage, placeholderNames } from './format.ts';
import { getLocale, setLocale, t, translate } from './index.ts';
import { pickLocale } from './locales.ts';

const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff\uff00-\uffef]/;
// 仮名（日本語だけの文字）。中国語は漢字・全角の記号を使うので、漢字は見ない。
const KANA = /[\u3040-\u30ff]/;
// 漢字・仮名・全角の記号（ベトナム語に混ざらないこと）。
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/;

// 英語の文言に、日本語の文字を入れてよいキー（アプリ名の併記など）。足すときは、理由を書く。
const ENGLISH_MAY_CONTAIN_JAPANESE: readonly string[] = [];

/** 日本語（正本）以外の言語の辞書。 */
const TRANSLATIONS = { en, zh, vi } as const;

afterEach(() => setLocale('ja'));

describe('辞書の整合', () => {
  const keys = Object.keys(ja);

  it('全言語が、日本語と同じキーを持つ', () => {
    for (const [locale, dictionary] of Object.entries(TRANSLATIONS)) {
      assert.deepEqual(Object.keys(dictionary).sort(), [...keys].sort(), locale);
    }
  });

  it('値の名前（{name}）が、日本語と全言語で同じ', () => {
    for (const [locale, dictionary] of Object.entries(TRANSLATIONS)) {
      for (const key of keys) {
        const jaNames = placeholderNames(ja[key as keyof typeof ja]);
        const names = placeholderNames(dictionary[key as keyof typeof dictionary]);
        assert.deepEqual(names, jaNames, `${locale} ${key}: 値の名前が日本語と違う`);
      }
    }
  });

  it('空の文言が無い', () => {
    for (const key of keys) {
      assert.notEqual(ja[key as keyof typeof ja].trim(), '', `ja ${key}`);
      for (const [locale, dictionary] of Object.entries(TRANSLATIONS)) {
        assert.notEqual(dictionary[key as keyof typeof dictionary].trim(), '', `${locale} ${key}`);
      }
    }
  });

  it('英語に日本語の文字が混ざっていない（許可したキーを除く）', () => {
    for (const key of keys) {
      if (ENGLISH_MAY_CONTAIN_JAPANESE.includes(key)) continue;
      assert.ok(!JAPANESE.test(en[key as keyof typeof en]), `en ${key}: ${en[key as keyof typeof en]}`);
    }
  });

  it('中国語（簡体字）に、仮名が混ざっていない', () => {
    for (const key of keys) assert.ok(!KANA.test(zh[key as keyof typeof zh]), `zh ${key}: ${zh[key as keyof typeof zh]}`);
  });

  it('ベトナム語に、漢字・仮名・全角の記号が混ざっていない', () => {
    for (const key of keys) assert.ok(!CJK.test(vi[key as keyof typeof vi]), `vi ${key}: ${vi[key as keyof typeof vi]}`);
  });

  it('全角の記号・em dash を、文言に使わない', () => {
    for (const key of keys) {
      assert.ok(!/[\u2014\u2015\u2E3A\u2E3B]/.test(ja[key as keyof typeof ja]), `ja ${key}`);
      for (const [locale, dictionary] of Object.entries(TRANSLATIONS)) {
        assert.ok(!/[\u2014\u2015\u2E3A\u2E3B]/.test(dictionary[key as keyof typeof dictionary]), `${locale} ${key}`);
      }
    }
  });

  it('波括弧が閉じている', () => {
    for (const key of keys) {
      for (const text of [ja[key as keyof typeof ja], ...Object.values(TRANSLATIONS).map((dictionary) => dictionary[key as keyof typeof dictionary])]) {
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
    assert.equal(pickLocale([{ languageCode: 'ko', languageTag: 'ko-JP', regionCode: 'jp' }]), 'ja');
    assert.equal(pickLocale([{ languageCode: 'ko', languageTag: 'ko-KR', regionCode: 'KR' }]), 'en');
    assert.equal(pickLocale([{ languageCode: 'es', languageTag: 'es-ES', regionCode: null }]), 'en');
    // 対応する言語（英語）が優先順にあれば、地域が日本でも、その言語。
    assert.equal(pickLocale([{ languageCode: 'ko', languageTag: 'ko-JP', regionCode: 'JP' }, { languageCode: 'en', languageTag: 'en-JP', regionCode: 'JP' }]), 'en');
  });

  it('中国語は簡体字だけ対応する。日本に住む簡体字の端末も、簡体字（日本語に落とさない）', () => {
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans-CN', regionCode: 'CN', languageScriptCode: 'Hans' }]), 'zh');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans-JP', regionCode: 'JP', languageScriptCode: 'Hans' }]), 'zh');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans-SG', regionCode: 'SG' }]), 'zh');
    // Androidは、文字体系を返さないことがある（`zh-CN`）。地域が、台湾・香港・マカオ以外なら簡体字
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-CN', regionCode: 'CN', languageScriptCode: null }]), 'zh');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans' }]), 'zh');
    assert.equal(pickLocale([{ languageCode: null, languageTag: 'zh_CN' }]), 'zh');
  });

  it('繁体字の端末は、簡体字の画面にしない（次の言語、無ければ予備の言語。地域が日本なら日本語）', () => {
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hant-TW', regionCode: 'TW', languageScriptCode: 'Hant' }]), 'en');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-TW', regionCode: 'TW', languageScriptCode: null }]), 'en');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-HK', regionCode: 'HK' }]), 'en');
    // `regionCode` は、端末の地域設定（MIUI などは独自の地域）で、言語の地域ではない。言語の地域（`languageRegionCode`・タグ）を先に見る。
    // 言語が `zh-TW`（文字体系なし）で、地域設定が中国 → 繁体字（簡体字にしない）
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-TW', languageRegionCode: 'TW', regionCode: 'CN', languageScriptCode: null }]), 'en');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-TW', regionCode: 'CN' }]), 'en', 'languageRegionCode が無くても、タグの地域');
    // 言語が `zh-CN`、地域設定が台湾・香港 → 簡体字（英語にしない）
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-CN', languageRegionCode: 'CN', regionCode: 'TW', languageScriptCode: null }]), 'zh');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-CN', regionCode: 'HK' }]), 'zh', 'languageRegionCode が無くても、タグの地域');
    // 言語の地域もタグの地域も無い（`zh` だけ）ときだけ、端末の地域設定を最後の手段にする
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh', regionCode: 'TW' }]), 'en');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh', regionCode: 'CN' }]), 'zh');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh', regionCode: null }]), 'zh');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh', languageRegionCode: '', regionCode: 'HK' }]), 'en', '空の languageRegionCode は無いものとして扱う');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hant-JP', regionCode: 'JP', languageScriptCode: 'Hant' }]), 'ja');
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hant-TW', languageScriptCode: 'Hant' }, { languageCode: 'ja', languageTag: 'ja-JP' }]), 'ja');
    // 文字体系が、地域より優先される（台湾の地域でも、簡体字を選んでいれば簡体字）
    assert.equal(pickLocale([{ languageCode: 'zh', languageTag: 'zh-Hans-TW', regionCode: 'TW', languageScriptCode: 'Hans' }]), 'zh');
  });

  it('ベトナム語に対応する。優先順の先頭が、対応する言語なら、その言語', () => {
    assert.equal(pickLocale([{ languageCode: 'vi', languageTag: 'vi-VN', regionCode: 'VN' }]), 'vi');
    assert.equal(pickLocale([{ languageCode: 'vi', languageTag: 'vi-JP', regionCode: 'JP' }]), 'vi');
    assert.equal(pickLocale([{ languageCode: 'fr', languageTag: 'fr-FR' }, { languageCode: 'vi', languageTag: 'vi-VN' }, { languageCode: 'en', languageTag: 'en-US' }]), 'vi');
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
