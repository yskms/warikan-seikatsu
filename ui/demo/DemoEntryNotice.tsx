// デモ（テスト）モードに入った直後、メインの画面（ホーム）が出たところで、案内のダイアログを1回出す。何も描かない。
// `app/(main)/_layout.tsx` が、グループの読み込みが済んでから（`GroupGate` の子として）置く。デモに入るたびに、メインが作り直される
// ので、そのたびに1回出る。
import { useEffect } from 'react';

import { showDemoEnterDialog } from '../../platform/demoGuard.ts';
import { useIsDemo } from './useIsDemo.ts';

export function DemoEntryNotice() {
  const demo = useIsDemo();
  useEffect(() => {
    if (demo) showDemoEnterDialog();
  }, [demo]);
  return null;
}
