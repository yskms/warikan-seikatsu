// デモの状態（`demoMode.ts`）と、案内の文言（`demoMessages.ts`）のテスト。`npm test` で実行する。
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createDemoMode, DEMO_SESSION } from './demoMode.ts';
import { demoBlockedDialog, demoButtons, demoEnterDialog } from './demoMessages.ts';

describe('createDemoMode', () => {
  it('はじめは、デモではない', () => {
    assert.equal(createDemoMode().isActive(), false);
  });

  it('入る・出るで切り替わり、購読者へ、変わったときだけ知らせる', () => {
    const demo = createDemoMode();
    let calls = 0;
    demo.subscribe(() => {
      calls += 1;
    });
    demo.exit(); // 入っていないので、何も起きない
    assert.equal(calls, 0);
    demo.enter();
    assert.equal(demo.isActive(), true);
    demo.enter(); // 二重に入っても、知らせない
    assert.equal(calls, 1);
    demo.exit();
    assert.equal(demo.isActive(), false);
    assert.equal(calls, 2);
  });

  it('知らせを受けた側から、状態を読める（入った直後は、デモ）', () => {
    const demo = createDemoMode();
    const seen: boolean[] = [];
    demo.subscribe(() => seen.push(demo.isActive()));
    demo.enter();
    demo.exit();
    assert.deepEqual(seen, [true, false]);
  });

  it('購読を解除できる。受け取る側が投げても、ほかの購読者に届く', () => {
    const demo = createDemoMode();
    const calls: string[] = [];
    const unsubscribe = demo.subscribe(() => calls.push('a'));
    demo.subscribe(() => {
      throw new Error('受け取る側の失敗');
    });
    demo.subscribe(() => calls.push('c'));
    demo.enter();
    assert.deepEqual(calls, ['a', 'c']);
    unsubscribe();
    demo.exit();
    assert.deepEqual(calls, ['a', 'c', 'c']);
  });
});

describe('入ったときの案内', () => {
  it('デモに入るたびに、1回だけ出す（画面が作り直されても、出し直さない）', () => {
    const demo = createDemoMode();
    assert.equal(demo.takeEntryNotice(), false);
    demo.enter();
    assert.equal(demo.takeEntryNotice(), true);
    assert.equal(demo.takeEntryNotice(), false);
    demo.exit();
    assert.equal(demo.takeEntryNotice(), false);
    demo.enter();
    assert.equal(demo.takeEntryNotice(), true);
  });

  it('出さないまま出たら、残さない', () => {
    const demo = createDemoMode();
    demo.enter();
    demo.exit();
    assert.equal(demo.takeEntryNotice(), false);
  });
});

describe('見せかけのセッション', () => {
  it('Authorization に載せられる形（見える ASCII だけ。`isOpaqueValue`）で、本物のセッション（43字）と同じ長さ', () => {
    assert.equal(DEMO_SESSION.length, 43);
    assert.match(DEMO_SESSION, /^[\x21-\x7e]+$/);
  });
});

describe('案内の文言', () => {
  it('入ったときの案内に、「利用はできない」ことと「ログインすれば使える」ことが書いてある', () => {
    assert.match(demoEnterDialog().message, /テストモードでのアプリ利用はできません/);
    assert.match(demoEnterDialog().message, /ログインすると使えます/);
  });

  it('書き込みを止めたときの案内は、ログインへ誘う', () => {
    assert.match(demoBlockedDialog().message, /ログインすると使えます/);
    assert.equal(demoButtons().login, 'ログイン画面へ');
  });

  it('emダッシュ（長いダッシュ）を使わない', () => {
    for (const text of [
      demoEnterDialog().title,
      demoEnterDialog().message,
      demoBlockedDialog().title,
      demoBlockedDialog().message,
    ]) {
      assert.doesNotMatch(text, /[—―]|--/);
    }
  });
});
