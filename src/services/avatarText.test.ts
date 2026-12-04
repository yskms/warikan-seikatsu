import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { AVATAR_TEXT_UNUSABLE, splitGraphemes, validateAvatarText } from './avatarText.ts';

describe('splitGraphemes', () => {
  it('ふつうの文字は、1文字ずつ', () => {
    assert.deepEqual(splitGraphemes('ab'), ['a', 'b']);
    assert.deepEqual(splitGraphemes('あい山'), ['あ', 'い', '山']);
    assert.deepEqual(splitGraphemes(''), []);
  });

  it('絵文字は、複数のコードポイントでも1つ（異体字セレクタ・肌の色・ZWJ・国旗・キーキャップ・結合文字）', () => {
    const singles = [
      '🐱',
      '❤️', // ハート + 異体字セレクタ
      '👍🏽', // 肌の色
      '👨‍👩‍👧‍👦', // 家族（ZWJ）
      '👩🏽‍❤️‍💋‍👨🏼', // 肌の色つきの、ZWJの長い並び
      '🇯🇵', // 国旗（地域表示記号の2つ）
      '1️⃣', // キーキャップ
      '🏴󠁧󠁢󠁥󠁮󠁧󠁿', // タグつきの旗
      'é', // e + 結合アクセント
      'が', // かな + 結合の濁点
      'ｶﾞ', // 半角カナ + 半角の濁点
      'ﾊﾟ', // 半角カナ + 半角の半濁点
    ];
    for (const text of singles) assert.equal(splitGraphemes(text).length, 1, text);
  });

  it('絵文字が並べば、その数だけ。国旗は2つずつ区切る', () => {
    assert.equal(splitGraphemes('🐱🐶').length, 2);
    assert.equal(splitGraphemes('🇯🇵🇺🇸').length, 2);
    assert.equal(splitGraphemes('👨‍👩‍👧‍👦👨‍👩‍👧‍👦').length, 2);
    assert.equal(splitGraphemes('🇯🇵🇺').length, 2);
    // ZWJ のあとが絵文字でなければ、つながない
    assert.equal(splitGraphemes('あ‍い').length, 2);
  });
});

describe('validateAvatarText', () => {
  it('空（空白だけを含む）は、選ばない（null）', () => {
    assert.deepEqual(validateAvatarText(''), { ok: true, value: null });
    assert.deepEqual(validateAvatarText(' 　 '), { ok: true, value: null });
  });

  it('1文字は通る。前後の空白を落とす。絵文字も通る', () => {
    assert.deepEqual(validateAvatarText('山'), { ok: true, value: '山' });
    assert.deepEqual(validateAvatarText('  a '), { ok: true, value: 'a' });
    assert.deepEqual(validateAvatarText('👨‍👩‍👧‍👦'), { ok: true, value: '👨‍👩‍👧‍👦' });
    assert.deepEqual(validateAvatarText('🇯🇵'), { ok: true, value: '🇯🇵' });
  });

  it('2文字以上は断る', () => {
    for (const text of ['ab', 'あい', '🐱🐶', '山 田']) {
      assert.deepEqual(validateAvatarText(text), { ok: false, error: 'アイコンの文字は、1文字にしてください。' }, text);
    }
  });

  it('1文字でも、コードポイントが16を超える並びは断る（サーバーの上限と同じ）', () => {
    assert.equal(validateAvatarText(`a${'́'.repeat(15)}`).ok, true);
    assert.equal(validateAvatarText(`a${'́'.repeat(16)}`).ok, false);
  });

  it('見えない文字だけは断る（空の丸になる。頭文字に戻すのは、空にしたとき）', () => {
    for (const text of ['\u200b', '\u200d', '\ufe0f', '\u0301', '\u3164', '\u200b\u200d', '\u2800', '\u00ad']) {
      assert.deepEqual(validateAvatarText(text), { ok: false, error: AVATAR_TEXT_UNUSABLE }, JSON.stringify(text));
    }
    // BOM（U+FEFF）は、`trim()` が空白として落とすので、空と同じ（名前の頭文字に戻す）。サーバーは、空は400だが、アプリは `null` を送る
    assert.deepEqual(validateAvatarText('\ufeff'), { ok: true, value: null });
  });

  it('単独でも見えるもの（肌の色の修飾子だけ・半角の濁点だけ）は、サーバーが通すので、アプリも通す', () => {
    for (const text of ['\u{1f3fb}', '\u{1f3ff}', '\uff9e', '\uff9f']) {
      assert.equal(validateAvatarText(text).ok, true, JSON.stringify(text));
    }
  });

  it('見える文字を含む、絵文字・結合する並びは、見えない文字を含んでいても通る', () => {
    for (const text of ['🏴󠁧󠁢󠁥󠁮󠁧󠁿', '1️⃣', '❤️', 'e\u0301', 'ｶﾞ', '👩🏽‍❤️‍💋‍👨🏼']) {
      assert.equal(validateAvatarText(text).ok, true, text);
    }
  });

  it('制御文字は断る', () => {
    assert.deepEqual(validateAvatarText('a\u0000'), { ok: false, error: '使えない文字が含まれています。' });
    assert.deepEqual(validateAvatarText('\u0007'), { ok: false, error: '使えない文字が含まれています。' });
  });
});
