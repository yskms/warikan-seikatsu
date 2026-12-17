// デモ（テスト）モードの案内の文言（ダイアログ。設計は docs/screens.md 1章の「テストモード」）。画面の外に置いて、`npm test` で
// 見られるようにしている。「ダイアログを出す」処理そのものは、`platform/demoGuard.ts`。

export interface DemoDialog {
  title: string;
  message: string;
}

/** デモに入った直後（ホームが出たあと）に出す。 */
export const DEMO_ENTER_DIALOG: DemoDialog = {
  title: 'テストモードです',
  message:
    'テストモードでのアプリ利用はできません。画面の雰囲気や使い勝手を見ていただくためのモードで、データは見本です。\n記録などは、ログインすると使えます。',
};

/** 記録・変更など、書き込みを始める操作を押したときに出す。 */
export const DEMO_BLOCKED_DIALOG: DemoDialog = {
  title: 'テストモードでは使えません',
  message: '記録や変更などは、ログインすると使えます。',
};

/** ダイアログのボタンの文言 */
export const DEMO_BUTTONS = {
  close: '閉じる',
  /** テストモードを出て、ログイン画面へ戻る */
  login: 'ログイン画面へ',
  ok: 'OK',
} as const;

/** ログイン画面の、テストモードの入口。 */
export const DEMO_ENTRY_LABEL = 'ログインせずに画面を見てみる';
export const DEMO_ENTRY_HINT = 'テストモードで、見本のデータの画面を見ます。記録などはできません';

/** ホームの上の、テストモードの表示（押すと、案内のダイアログ）。 */
export const DEMO_BADGE_LABEL = 'テストモード（見るだけ）';

/** 設定の「アカウント」の欄。ログアウトの代わりに出す。 */
export const DEMO_EXIT_LABEL = 'テストモードを終了';
export const DEMO_SETTINGS_NOTE = 'いまはテストモードです。ログインしていないので、アカウントの操作はありません。';
