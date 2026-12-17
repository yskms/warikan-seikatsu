import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { applyDemoChange, type AuthState } from './authState.ts';

describe('applyDemoChange: デモに入る', () => {
  it('ログインしていないときは、デモの状態へ移る', () => {
    assert.deepEqual(applyDemoChange({ status: 'signed-out', unreadable: false }, true), {
      state: { status: 'demo', unreadable: false },
      abandon: false,
    });
  });

  it('端末のログイン情報が読めない状態の印を、持ち越す', () => {
    assert.deepEqual(applyDemoChange({ status: 'signed-out', unreadable: true }, true), {
      state: { status: 'demo', unreadable: true },
      abandon: false,
    });
  });

  it('すでにデモなら、何も変えない（印を戻さない）', () => {
    const current: AuthState = { status: 'demo', unreadable: true };
    assert.deepEqual(applyDemoChange(current, true), { state: current, abandon: false });
  });

  for (const current of [{ status: 'signed-in' }, { status: 'checking' }] as const) {
    it(`${current.status} のときに印だけが入ったら、状態は変えず、印を戻すよう伝える`, () => {
      assert.deepEqual(applyDemoChange(current, true), { state: current, abandon: true });
    });
  }
});

describe('applyDemoChange: デモを出る', () => {
  it('入る前の「ログインしていない」へ戻る', () => {
    assert.deepEqual(applyDemoChange({ status: 'demo', unreadable: false }, false), {
      state: { status: 'signed-out', unreadable: false },
      abandon: false,
    });
  });

  it('端末のログイン情報が読めない状態の印を、入る前のまま戻す', () => {
    assert.deepEqual(applyDemoChange({ status: 'demo', unreadable: true }, false), {
      state: { status: 'signed-out', unreadable: true },
      abandon: false,
    });
  });

  it('入った・出たを続けると、元の状態に戻る', () => {
    const before: AuthState = { status: 'signed-out', unreadable: true };
    const inDemo = applyDemoChange(before, true).state;
    assert.deepEqual(applyDemoChange(inDemo, false).state, before);
  });

  for (const current of [
    { status: 'signed-in' },
    { status: 'checking' },
    { status: 'signed-out', unreadable: true },
  ] as const) {
    it(`デモでない状態（${current.status}）は、出る印が来ても変えない`, () => {
      assert.deepEqual(applyDemoChange(current, false), { state: current, abandon: false });
    });
  }
});
