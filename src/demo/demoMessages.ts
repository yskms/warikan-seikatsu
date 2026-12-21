// デモ（テスト）モードの案内の文言（ダイアログ。設計は docs/screens.md 1章の「テストモード」）。画面の外に置いて、`npm test` で
// 見られるようにしている。「ダイアログを出す」処理そのものは、`platform/demoGuard.ts`。
import { t } from '../i18n/index.ts';

export interface DemoDialog {
  title: string;
  message: string;
}

/** デモに入った直後（ホームが出たあと）に出す。 */
export function demoEnterDialog(): DemoDialog {
  return { title: t('demo.enter.title'), message: t('demo.enter.message') };
}

/** 記録・変更など、書き込みを始める操作を押したときに出す。 */
export function demoBlockedDialog(): DemoDialog {
  return { title: t('demo.blocked.title'), message: t('demo.blocked.message') };
}

/** ダイアログのボタンの文言 */
export function demoButtons(): { close: string; login: string; ok: string } {
  return {
    close: t('demo.button.close'),
    /** テストモードを出て、ログイン画面へ戻る */
    login: t('demo.button.login'),
    ok: t('demo.button.ok'),
  };
}

/** ログイン画面の、テストモードの入口。 */
export function demoEntryLabel(): string {
  return t('demo.entry.label');
}
export function demoEntryHint(): string {
  return t('demo.entry.hint');
}

/** ホームの上の、テストモードの表示（押すと、案内のダイアログ）。 */
export function demoBadgeLabel(): string {
  return t('demo.badge');
}

/** 設定の「アカウント」の欄。ログアウトの代わりに出す。 */
export function demoExitLabel(): string {
  return t('demo.exit');
}
export function demoSettingsNote(): string {
  return t('demo.settingsNote');
}
