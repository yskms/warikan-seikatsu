// デモ（テスト）モードの状態（アプリで1つ。`src/demo/demoMode.ts`）。入る・出るは、ここから行う（ログイン画面・設定・案内のダイアログ）。
// 画面のログイン状態（`ui/AuthStateProvider.tsx`）は、これを購読して追従する。
import { createDemoMode } from '../src/demo/demoMode.ts';

export const demoMode = createDemoMode();
