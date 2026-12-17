// 画面全体で共有する、ログインの状態（`ui/AuthStateProvider.tsx`）の型と、デモ（テスト）モードの出入りでの遷移。
// Reactに触れない純粋な関数にして、`npm test` で確かめる（`authState.test.ts`）。デモの設計は docs/screens.md 1章の「テストモード」。

export type AuthState =
  /** 端末のログイン情報を調べている（画面は何も出さない） */
  | { status: 'checking' }
  /**
   * ログインしていない。`unreadable` は、端末の保存先を読めなかった（読み直しても直らなかった）ことを表す。
   * ログイン画面を出す。ログインすれば、読めない値は上書きされる。
   */
  | { status: 'signed-out'; unreadable: boolean }
  | { status: 'signed-in' }
  /**
   * デモ（テスト）モード。ログインはしていない。メインの画面を、見本のデータで見せる。
   * `unreadable` は、入る前の「ログインしていない」の `unreadable`（出るときに、そのまま戻すために持つ）。
   */
  | { status: 'demo'; unreadable: boolean };

export interface DemoChange {
  state: AuthState;
  /**
   * デモの印（`platform/demoMode.ts`）だけが入っていて、画面の状態が入れない（ログインしていない状態ではない）。
   * 印を戻す（`demoMode.exit()`）必要がある。印が残ると、ログイン済みになっても、通信が偽のサーバーへ回り続ける。
   */
  abandon: boolean;
}

/**
 * デモの印が、入った（`active` が真）・出た（偽）ときの、次の状態。
 * - 入るのは、ログインしていないとき（ログイン画面の入口）だけ。入る前の `unreadable` を持ち越す。
 * - それ以外の状態で入った印は、状態を変えず、`abandon` で戻すよう伝える。
 * - 出ると、入る前の「ログインしていない」へ戻る（`checking` を経ない。端末のログイン情報は、デモのあいだ読み直していない）。
 *   `unreadable` も、入る前のまま戻す（戻さないと、前面に戻ったときの読み直しが止まる）。
 */
export function applyDemoChange(current: AuthState, active: boolean): DemoChange {
  if (active) {
    if (current.status === 'signed-out') return { state: { status: 'demo', unreadable: current.unreadable }, abandon: false };
    return { state: current, abandon: current.status !== 'demo' };
  }
  if (current.status === 'demo') return { state: { status: 'signed-out', unreadable: current.unreadable }, abandon: false };
  return { state: current, abandon: false };
}
