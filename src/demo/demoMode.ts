// デモ（テスト）モードの状態。ログインせずに、仮名のデータで、画面の見た目・導線・使い勝手を見るだけのモード
// （設計は docs/screens.md 1章の「テストモード」）。
//
// **メモリだけに持つ。端末に保存しない**（アプリを起動し直すと、ログイン画面に戻る。ログイン情報・セッションには触れない）。
// 「いまデモか」の正は、ここ（`isActive`）。`fetch` の差し替え（`platform/apiFetch.ts`）や `withSession` の差し替え
// （`platform/accountService.ts`）は、通信の最中に同期で読むので、Reactの状態ではなく、ここを見る。画面のログイン状態
// （`ui/AuthStateProvider.tsx`）は、ここを購読して追従する（入る・出るの操作は、どこから呼んでもよい。画面から状態を直接
// 変えない）。
export interface DemoMode {
  isActive(): boolean;
  /** デモに入る。すでに入っていれば、何もしない。 */
  enter(): void;
  /** デモを出る（ログイン画面へ戻る）。入っていなければ、何もしない。 */
  exit(): void;
  /**
   * 入ったときの案内を、まだ出していなければ `true`（出したことにする）。デモに入るたびに、1回だけ `true` になる。画面が作り直されても
   * （言語を変えると、ルートが作り直す）、案内を出し直さないために、画面ではなくここで覚える。
   */
  takeEntryNotice(): boolean;
  /** 入る・出るを受ける。戻り値で解除する。 */
  subscribe(listener: () => void): () => void;
}

export function createDemoMode(): DemoMode {
  let active = false;
  let noticePending = false;
  const listeners = new Set<() => void>();
  function set(next: boolean): void {
    if (active === next) return;
    active = next;
    noticePending = next;
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // 受け取る側の失敗で、入る・出るの結果を変えない
      }
    }
  }
  return {
    isActive: () => active,
    enter: () => set(true),
    exit: () => set(false),
    takeEntryNotice() {
      const pending = noticePending;
      noticePending = false;
      return pending;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/**
 * デモ中のAPI呼び出しに渡す、見せかけのセッション（`withSession` が `task` に渡す）。偽のサーバーは見ない。本物のWorkerへは
 * 送らない（デモ中の `fetch` は、すべて偽のサーバーへ行く）ので、`Authorization` に載っても外へ出ない。
 */
export const DEMO_SESSION = 'D'.repeat(43);
