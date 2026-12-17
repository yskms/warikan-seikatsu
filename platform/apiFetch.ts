// アプリのAPI（Worker）への通信に使う `fetch`。**`platform/*Service.ts` は、グローバルの `fetch` ではなく、これを Repository に渡す**。
// 通常は `fetch` と同じ。デモ（テスト）モード（`platform/demoMode.ts`）のあいだだけ、Workerへは送らず、偽のサーバー
// （`src/demo/demoServer.ts`。読み取り専用）が答える。
//
// 判断は、通信のたびに行う（Repositoryは、組み立てた時点の関数を持ち続けるので、デモに入る・出るたびに作り直さない）。
// `fetch` も、呼ぶたびに参照する（ストア用のスクリーンショットの偽のサーバー〔`scripts/store-screenshots/fake.js`〕は、
// `globalThis.fetch` を差し替える。それが効くよう、ここで束縛しない）。
//
// 認証（ログイン・ログアウト・アカウントの削除）の通信は、これを通さない（`platform/accountService.ts` の `createAuthRepository(fetch)`）。
// デモは、ログインしていない状態から入り、ログイン情報には触れない。
import { createDemoFetch } from '../src/demo/demoServer.ts';
import type { ApiFetchLike } from '../src/repositories/apiClient.ts';
import { demoMode } from './demoMode.ts';
import { showDemoBlockedDialog } from './demoGuard.ts';

// デモの偽のサーバーは、デモに入るたびに作り直す（月は、入った日を基準に作る。`createDemoFetch`）
let demoFetch: ApiFetchLike | null = null;
demoMode.subscribe(() => {
  demoFetch = null;
});

export const apiFetch: ApiFetchLike = (url, init) => {
  if (!demoMode.isActive()) return fetch(url, init);
  demoFetch ??= createDemoFetch();
  // 書き込みは、偽のサーバーも断る。画面の入口（`blockedInDemo`）で止め損ねた道の、最後の防ぎ（案内も出す）
  if (init.method !== 'GET') showDemoBlockedDialog();
  return demoFetch(url, init);
};
