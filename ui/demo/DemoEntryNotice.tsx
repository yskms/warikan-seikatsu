// デモ（テスト）モードに入った直後、メインの画面（ホーム）が出たところで、案内のダイアログを1回出す。何も描かない。
// `app/(main)/_layout.tsx` が、グループの読み込みが済んでから（`GroupGate` の子として）置く。デモに入るたびに1回だけ出す。
// 「もう出したか」は `demoMode` が覚える（メインは、デモのあいだに言語を変えても作り直されるので、画面のマウントでは数えられない）。
import { useEffect } from 'react';

import { showDemoEnterDialog } from '../../platform/demoGuard.ts';
import { demoMode } from '../../platform/demoMode.ts';
import { useIsDemo } from './useIsDemo.ts';

export function DemoEntryNotice() {
  const demo = useIsDemo();
  useEffect(() => {
    if (demo && demoMode.takeEntryNotice()) showDemoEnterDialog();
  }, [demo]);
  return null;
}
