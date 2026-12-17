// デモ（テスト）モードの配線の回帰テスト。`npm test` で実行する。ソースを読んで、決まりが守られていることを確かめる
// （画面・`platform/` は、Nodeから実行できないため）。
//
// - `platform/*Service.ts` は、Repositoryに `fetch` ではなく `apiFetch`（`platform/apiFetch.ts`）を渡す。`fetch` を渡すと、デモ中の
//   通信が本物のWorkerへ向かう（見せかけのセッションで送られ、401になり、デモが「セッション切れ」で終わる）。
// - 認証（`platform/accountService.ts`）だけは、`fetch` のまま（デモはログインしていない状態から入り、ログイン情報に触れない）。
// - 書き込みを始める画面は、入口で `blockedInDemo()` を呼ぶ（呼び忘れても、通信の層が断る最後の防ぎはあるが、画面に通信の失敗の
//   文言が出る。入口で止めるのが本来の形）。
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');

describe('platform/*Service.ts は、Repositoryに apiFetch を渡す', () => {
  const services = readdirSync(new URL('platform/', root)).filter(
    (name) => name.endsWith('Service.ts') && name !== 'accountService.ts',
  );

  it('Serviceのファイルが見つかる（探し方が壊れていない）', () => {
    assert.ok(services.length >= 7, `見つかったのは ${services.join(', ')}`);
  });

  for (const name of services) {
    it(`${name}: create...Repository(fetch) と書かない。apiFetch を使う`, () => {
      const source = read(`platform/${name}`);
      assert.doesNotMatch(source, /Repository\(\s*fetch\b/, 'Repositoryに、グローバルの fetch を渡している');
      if (/Repository\(/.test(source)) assert.match(source, /Repository\(apiFetch\)/);
    });
  }

  it('認証（accountService.ts）は、fetch のまま（デモは、ログイン情報に触れない）', () => {
    assert.match(read('platform/accountService.ts'), /createAuthRepository\(fetch\)/);
  });
});

describe('書き込みの入口で、デモを止める（blockedInDemo）', () => {
  // [ファイル, 入口の関数のうち、少なくとも1つの数]
  const entries: Array<[string, number]> = [
    ['ui/expense/ExpenseSheet.tsx', 2], // 保存・削除の確認
    ['ui/close/CloseSheet.tsx', 2], // 締める（確認の前の `requestClose` と、`close`）
    ['ui/home/useTransferActions.ts', 2], // 精算完了・繰越
    ['ui/home/useSharesResetAck.ts', 2], // 「確認した」（`run`）、「全費目を均等にする」（確認の前の `equalize`）
    ['ui/settings/CategoryEditSheet.tsx', 2], // 保存・使わなくする
    ['ui/settings/CategoriesScreen.tsx', 1], // 並べ替えの保存
    ['ui/settings/RecurringEditSheet.tsx', 4], // 保存・再開・止める・削除
    ['ui/settings/MembersScreen.tsx', 4], // 招待の発行・取り消し・脱退・脱退の取り消し
    ['ui/settings/GroupSettingsScreen.tsx', 1], // 保存
  ];
  for (const [file, count] of entries) {
    it(`${file}: blockedInDemo() を ${count} か所以上で呼ぶ`, () => {
      const source = read(file);
      assert.match(source, /import \{ blockedInDemo \} from '..\/..\/platform\/demoGuard\.ts'/);
      const calls = source.match(/blockedInDemo\(\)/g) ?? [];
      assert.ok(calls.length >= count, `${file} の呼び出しは ${calls.length} か所`);
    });
  }
});

describe('デモの偽のサーバーは、出荷するアプリの側（src/demo）にあり、ストア用の撮影専用の偽のサーバーとは別', () => {
  it('src/demo は scripts/ を import しない', () => {
    for (const name of readdirSync(new URL('src/demo/', root)).filter((file) => !file.endsWith('.test.ts'))) {
      assert.doesNotMatch(read(`src/demo/${name}`), /from '[^']*scripts\//, `${name} が scripts/ を import している`);
    }
  });
});
