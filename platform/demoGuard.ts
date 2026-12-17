// デモ（テスト）モードの案内のダイアログと、書き込みの入口で使う「止める」関数（設計は docs/screens.md 1章の「テストモード」）。
//
// **書き込みを始める操作（保存・削除・締める・精算・招待の発行など）は、始める前に `blockedInDemo()` を呼び、`true` なら何もせずに
// 戻る。** 通信の最中ではなく入口で止めるのは、止めたあとに「通信できませんでした」のような失敗の文言が画面に残らないようにするため
// （入力も消えない）。入口に置き忘れても、デモ中の `GET` 以外の通信は、`platform/apiFetch.ts` が同じ案内を出して断る（最後の防ぎ。
// 画面には、通信の失敗の文言が出る）。書き込みの画面を新しく作るときは、入口に `blockedInDemo()` を足す。
import { Alert } from 'react-native';

import { DEMO_BLOCKED_DIALOG, DEMO_BUTTONS, DEMO_ENTER_DIALOG } from '../src/demo/demoMessages.ts';
import { demoMode } from './demoMode.ts';

// 案内を出しているあいだは、重ねて出さない（ボタンの連打・素早い2回の操作で、同じダイアログが積み重ならないように）
let showing = false;

function done(): void {
  showing = false;
}

/** デモに入った直後の案内（OKだけ）。 */
export function showDemoEnterDialog(): void {
  if (showing) return;
  showing = true;
  Alert.alert(DEMO_ENTER_DIALOG.title, DEMO_ENTER_DIALOG.message, [{ text: DEMO_BUTTONS.ok, onPress: done }], {
    cancelable: true,
    onDismiss: done,
  });
}

/** 書き込みを断ったときの案内。「ログイン画面へ」で、デモを出る。 */
export function showDemoBlockedDialog(): void {
  if (showing) return;
  showing = true;
  Alert.alert(
    DEMO_BLOCKED_DIALOG.title,
    DEMO_BLOCKED_DIALOG.message,
    [
      { text: DEMO_BUTTONS.close, style: 'cancel', onPress: done },
      {
        text: DEMO_BUTTONS.login,
        onPress: () => {
          done();
          demoMode.exit();
        },
      },
    ],
    { cancelable: true, onDismiss: done },
  );
}

/**
 * 書き込みを始める操作の入口で呼ぶ。デモなら、案内を出して `true` を返す（呼び出し側は、何もせずに戻る）。デモでなければ
 * `false`（何もしない）。
 */
export function blockedInDemo(): boolean {
  if (!demoMode.isActive()) return false;
  showDemoBlockedDialog();
  return true;
}
