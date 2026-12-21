// 法務のURLのテスト。`npm test` で実行する。
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SUPPORTED_LOCALES } from '../i18n/locales.ts';
import { isPlaceholderUrl, LEGAL_URLS } from './legalUrls.ts';

describe('legalUrls', () => {
  it('すべてHTTPSのURL', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const url of Object.values(LEGAL_URLS[locale])) {
        assert.equal(new URL(url).protocol, 'https:');
      }
    }
  });

  it('対応する言語のすべてに、同じ3つのページがある（英語のページは /en/ の下）', () => {
    for (const locale of SUPPORTED_LOCALES) {
      assert.deepEqual(Object.keys(LEGAL_URLS[locale]).sort(), ['contact', 'privacyPolicy', 'termsOfService']);
    }
    for (const key of ['privacyPolicy', 'termsOfService', 'contact'] as const) {
      assert.equal(new URL(LEGAL_URLS.en[key]).pathname, `/en${new URL(LEGAL_URLS.ja[key]).pathname}`);
    }
  });

  it('仮の値かを、ホスト名で見分ける', () => {
    assert.equal(isPlaceholderUrl('https://not-created-yet.invalid/privacy-policy'), true);
    assert.equal(isPlaceholderUrl('https://example.com/privacy-policy'), false);
    assert.equal(isPlaceholderUrl('https://invalid.example.com/'), false);
  });
});
