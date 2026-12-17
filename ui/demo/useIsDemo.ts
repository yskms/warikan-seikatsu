// いま、デモ（テスト）モードか（`src/demo/demoMode.ts`）。画面の見せ方（バッジ・設定の欄）を切り替えるのに使う。書き込みを止めるのは、
// これではなく `platform/demoGuard.ts` の `blockedInDemo()`（通信の最中でも、同期で読める）。
import { useAuth } from '../AuthStateProvider.tsx';

export function useIsDemo(): boolean {
  return useAuth().state.status === 'demo';
}
