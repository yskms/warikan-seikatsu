// 画面の言語の選択（設定の「言語」）のテスト。`npm test` で実行する。
/// <reference types="node" />
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { setLocale } from '../i18n/index.ts';
import type { DeviceLocale } from '../i18n/locales.ts';
import {
  createLanguagePreference,
  LANGUAGE_CHOICES,
  languageChoiceLabel,
  resolveLocale,
  type LanguageChoice,
} from './languagePreference.ts';

afterEach(() => setLocale('ja'));

function fakeStorage(initial: string | null) {
  const saved: LanguageChoice[] = [];
  return {
    saved,
    load: () => initial,
    save: (value: LanguageChoice) => void saved.push(value),
  };
}

const ENGLISH_DEVICE: readonly DeviceLocale[] = [{ languageCode: 'en', languageTag: 'en-US', regionCode: 'US' }];

describe('言語の選択', () => {
  it('何も覚えていなければ「自動」で、端末へは書かない', () => {
    const storage = fakeStorage(null);
    assert.equal(createLanguagePreference(storage).get(), 'auto');
    assert.deepEqual(storage.saved, []);
  });

  it('覚えていた言語を、作った時点で読み終えている（最初の描画に間に合う）', () => {
    assert.equal(createLanguagePreference(fakeStorage('vi\n')).get(), 'vi');
    assert.equal(createLanguagePreference(fakeStorage('auto')).get(), 'auto');
  });

  it('知らない値・読めない失敗は「自動」（投げない・書き換えない）', () => {
    for (const text of ['es', '', 'EN']) {
      const storage = fakeStorage(text);
      assert.equal(createLanguagePreference(storage).get(), 'auto', text);
      assert.deepEqual(storage.saved, []);
    }
    const broken = createLanguagePreference({
      load: () => {
        throw new Error('読めない');
      },
      save: () => {},
    });
    assert.equal(broken.get(), 'auto');
  });

  it('選ぶと、すぐ反映して知らせ、端末へ覚える', () => {
    const storage = fakeStorage(null);
    const preference = createLanguagePreference(storage);
    let notified = 0;
    preference.subscribe(() => (notified += 1));
    preference.choose('en');
    assert.equal(preference.get(), 'en');
    preference.choose('auto');
    assert.equal(preference.get(), 'auto');
    assert.equal(notified, 2);
    assert.deepEqual(storage.saved, ['en', 'auto']);
  });

  it('覚えるのに失敗しても、選んだ言語のまま', () => {
    const preference = createLanguagePreference({
      load: () => null,
      save: () => {
        throw new Error('書けない');
      },
    });
    preference.choose('zh');
    assert.equal(preference.get(), 'zh');
  });

  it('「自動」は端末の言語に従い、選んであれば端末より優先する', () => {
    assert.equal(resolveLocale('auto', ENGLISH_DEVICE), 'en');
    assert.equal(resolveLocale('ja', ENGLISH_DEVICE), 'ja');
    assert.equal(resolveLocale('vi', []), 'vi');
  });

  it('言語の名前は、画面の言語に関わらず、その言語の書き方。「自動」だけ訳す', () => {
    setLocale('en');
    assert.deepEqual(LANGUAGE_CHOICES.map(languageChoiceLabel), ['Automatic', '日本語', 'English', '简体中文', 'Tiếng Việt']);
    setLocale('ja');
    assert.equal(languageChoiceLabel('auto'), '自動');
    assert.equal(languageChoiceLabel('en'), 'English');
  });
});
