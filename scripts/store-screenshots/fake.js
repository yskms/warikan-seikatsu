// ストア用のスクリーンショットを撮るときだけ、アプリの `fetch` とログイン状態を、偽のものに差し替える（`entry.js` が最初に読む）。
// 出荷するビルドには入れない（`fakeServer.js` の先頭）。
//
// 順序が大事: `platform/accountService.ts` は、読み込まれたときの `fetch` を認証の Repository に渡して持つ（API用の `platform/*Service.ts` は、
// 呼ぶたびに `fetch` を参照する `apiFetch` を渡すので、順序に左右されない）。だから、`fetch` の差し替えは、
// それを読み込むより前に済ませる（ここで `require` するのは、そのため。静的な `import` は、このファイルの本体が実行される
// より前に評価されるので、`globalThis.fetch` を差し替える前に読み込まれてしまう。`require` は、書いた位置で読み込む）。
/* eslint-disable @typescript-eslint/no-require-imports */
const { fakeFetch } = require('./fakeServer.js');

globalThis.fetch = fakeFetch;

// ログイン済みにする（端末の保存領域・サーバーの認証は通さない）。画面は `accountService` を、API を呼ぶ層は `sessionAccess` を使う。
const { accountService, sessionAccess } = require('../../platform/accountService.ts');
accountService.getSignedInProvider = async () => 'google';
sessionAccess.withSession = (task) => task('A'.repeat(43));
