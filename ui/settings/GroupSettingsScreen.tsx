// グループの設定（設定の中。docs/screens.md 6章の「グループの設定」）。グループ名・通貨と、自分の表示名・色・アイコンの文字。
//
// 内容は、**開くときに読み直した**もの（`groupService.getGroup`）で出す。入力の検査・保存の組み立ては、画面の外の
// `src/services/groupSettingsForm.ts`・`groupSettingsSave.ts`（`npm test` で守る）。この画面は、入力欄を並べて、押されたものを渡すだけ。
//
// - 変えられるかは、サーバーの値で決める（`leaveEffective`・`currencyLocked`）。アプリは、規則を書き写さない。脱退が確定した人は、
//   グループ名・通貨を変えられない（自分の表示名・色は変えられる）。
// - 保存は、変えたものだけを送る（グループ名・通貨と、自分の表示名・色・アイコンの文字の、2つの呼び出し）。途中で失敗したら、済んだほうは保存済みとして
//   残し、やり直しでは残りだけを送る。断られて、変えられるものが変わった（脱退が確定した・通貨が固定された）と分かったときは、読み直して、
//   入力を載せ直す（`rebase`）。競合・通信の失敗は、読み直さず、もう一度押してもらう（同じ内容の送り直しは、結果が変わらない）。
// - 通信の最中は、戻る矢印・戻る操作が効かない。変えた入力があるときの戻る操作は、破棄の確認を出す。止めているのは `beforeRemove` で、
//   セッション切れの画面の除去（`Stack.Protected` のガードの切り替え）は通らない（`ExpenseSheet.tsx` と同じ）。招待URLによる参加確認への
//   切り替えも同じ除去だが、通信の最中だけは遅らせる（`useHoldInviteSwap`）。
// - グループ名を変えたら、所属グループの一覧を読み直す（`reloadGroups`。ホームの上部・グループの切り替えに出る名前が、古いままにならない）。
//   名前を送った呼び出しが、済んだか分からない失敗（通信が切れた、など）で終わったときも読み直す（やり直さずに戻っても、古い名前が残らない）。
// - グループが無い（404）と分かったら、保存を押せなくし、戻る操作の破棄の確認も出さない（この画面から先へは進めない。`GroupGate` が、
//   別のグループか、グループの作成へ切り替える）。入力欄・通貨・色も操作できなくする（入力を変えると、保存できない理由の文言が消え、
//   理由が分からないまま、保存だけが押せない状態になる）。
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useNavigation, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '../../src/i18n/index.ts';
import { blockedInDemo } from '../../platform/demoGuard.ts';
import { groupService } from '../../platform/groupService.ts';
import { CURRENCIES, currencyName, MEMBER_COLORS } from '../../src/domain/group.ts';
import { avatarTextUnusable } from '../../src/services/avatarText.ts';
import {
  checkSettings,
  contextOf,
  isDirty,
  previewInitial,
  rebase,
  type GroupSettingsContext,
  type GroupSettingsDraft,
  type GroupSettingsErrors,
} from '../../src/services/groupSettingsForm.ts';
import {
  discardNote,
  saveErrorMessage,
  rejectedAvatarText,
  saveLostGroup,
  saveResultUnknown,
  shouldReloadAfterSave,
} from '../../src/services/groupSettingsMessage.ts';
import { saveSettings } from '../../src/services/groupSettingsSave.ts';
import { loadHomeErrorMessage } from '../../src/services/homeMessage.ts';
import { initialOf } from '../../src/services/homeView.ts';
import { categoryColorLabel } from '../../src/theme/categoryIcons.ts';
import { paletteColor } from '../../src/theme/palette.ts';
import { Chips } from '../expense/Chips.tsx';
import { reloadGroups } from '../groupList.ts';
import { Avatar } from '../home/Avatar.tsx';
import { useHoldInviteSwap } from '../inviteHold.ts';
import { PrimaryButton } from '../PrimaryButton.tsx';
import { TextField } from '../TextField.tsx';
import { useColors } from '../useColors.ts';
import { useMounted } from '../useMounted.ts';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; context: GroupSettingsContext; draft: GroupSettingsDraft };

const SWATCH_SIZE = 44;

export function GroupSettingsScreen({ groupId }: { groupId: string }) {
  const colors = useColors();
  const router = useRouter();
  const navigation = useNavigation();
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<GroupSettingsErrors>({});
  // 保存の最中は、招待URLによる参加確認への切り替えを遅らせる（`ui/inviteHold.ts`）
  useHoldInviteSwap(busy);
  // 外れたあと（セッション切れ・招待URLによる切り替え）に、完了した通信や、開いたままのダイアログのコールバックが、別の画面を戻さない
  // ようにする（`ui/useMounted.ts`）
  const mounted = useMounted();
  const running = useRef(false);
  const leaving = useRef(false);
  // グループ名・通貨の保存が済んだか（そのあとの破棄の確認の文言が、事実と合うように）
  const groupSaved = useRef(false);
  // グループが無くなった（404。グループが消えた・自分が脱退済みになった）。この画面から先へは進めない（保存を押せなくする。戻る操作の
  // 破棄の確認も出さない）。`GroupGate` が、別のグループか、グループの作成へ切り替える
  const [lost, setLost] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoad({ status: 'loading' });
    groupService.getGroup(groupId).then(
      (group) => {
        if (cancelled) return;
        const context = contextOf(group);
        if (context === null) {
          setLoad({ status: 'error', message: t('groupUi.loadError') });
          return;
        }
        setLoad({ status: 'ready', context, draft: context.baseline });
      },
      (e: unknown) => {
        if (!cancelled) setLoad({ status: 'error', message: loadHomeErrorMessage(e) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [groupId, attempt]);

  // 入力を受け付けない: 保存の最中と、グループが無くなったあと
  const frozen = busy || lost;
  const dirty = load.status === 'ready' && isDirty(load.draft, load.context);
  // 破棄の確認を出す・スワイプで戻らせないのは、保存できる入力があるあいだだけ（グループが無くなったあとの入力は、保存できない）
  const unsaved = dirty && !lost;
  const dirtyRef = useRef(false);
  dirtyRef.current = unsaved;

  // 通信の最中は閉じない。変えた入力があるときは、破棄の確認を出す
  useEffect(() => {
    return navigation.addListener('beforeRemove', (event) => {
      if (leaving.current) return;
      if (running.current) {
        event.preventDefault();
        return;
      }
      if (!dirtyRef.current) return;
      event.preventDefault();
      Alert.alert(t('groupUi.discardTitle'), discardNote(groupSaved.current), [
        { text: t('groupUi.keep'), style: 'cancel' },
        {
          text: t('common.discard'),
          style: 'destructive',
          onPress: () => {
            if (!mounted.current) return;
            leaving.current = true;
            navigation.dispatch(event.data.action);
          },
        },
      ]);
    });
  }, [navigation, mounted]);

  // iOSの端のスワイプで戻る操作は、ネイティブ側で先に実行され、`beforeRemove` で止めても戻ってしまうことがある。通信の最中と、
  // 変えた入力があるあいだは、スワイプを無効にする（戻る矢印・Androidの戻る操作は、上で止める・確認する）
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !busy && !unsaved });
  }, [navigation, busy, unsaved]);

  // 失敗を、読み上げにも伝える（Androidは、`accessibilityLiveRegion` が伝える。iOSは伝えないので、ここで読み上げる）
  useEffect(() => {
    if (Platform.OS !== 'ios' || error === null) return;
    AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  function leave() {
    // 外れたあとは、画面を戻さない（そのとき開いている別の画面を戻してしまう）
    if (!mounted.current) return;
    leaving.current = true;
    if (router.canGoBack()) router.back();
    else router.replace('/settings');
  }

  // 戻る矢印は、`beforeRemove` の止めと確認を通す（`leaving` を立てない）
  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/settings');
  }

  function update(next: GroupSettingsDraft) {
    setLoad((current) => (current.status === 'ready' ? { ...current, draft: next } : current));
    // 入力を直したら、前の失敗の文言は消す（直したあとの保存の結果ではないため）
    setError(null);
    setFieldErrors({});
  }

  async function save() {
    if (load.status !== 'ready' || running.current || !mounted.current) return;
    // デモ（テスト）モードでは、案内を出して止める（入力は消えない。`platform/demoGuard.ts`）
    if (blockedInDemo()) return;
    const { context, draft } = load;
    const check = checkSettings(draft, context);
    if (!check.ok) {
      setFieldErrors(check.errors);
      setError(null);
      return;
    }
    const { plan } = check;
    if (plan.group === null && plan.me === null) return;
    setFieldErrors({});
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await saveSettings(groupService, groupId, plan, context);
      if (result.ok) {
        // グループ名が変わったら、所属グループの一覧を読み直す（ホームの上部の名前など）
        if (plan.group?.name !== undefined) reloadGroups();
        leave();
        return;
      }
      groupSaved.current = groupSaved.current || result.saved;
      // グループ名の変更が済んでいる（済んだ段階がある）か、済んだか分からない（通信が切れた、など）ときは、所属グループの一覧を読み直す。
      // やり直さずに戻っても、ホームの上部に古い名前が残らない
      if (plan.group?.name !== undefined && (result.saved || saveResultUnknown(result.error))) reloadGroups();
      if (saveLostGroup(result.error)) {
        reloadGroups();
        setLost(true);
      }
      const message = saveErrorMessage(result.error, result.step, result.saved, result.meNotSent);
      if (shouldReloadAfterSave(result.error)) {
        await reloadAfterRejection(result.context, draft, message);
      } else {
        setLoad((current) => (current.status === 'ready' ? { ...current, context: result.context } : current));
        setError(message);
        // アプリの検査を通った文字を、サーバーが断った。直す場所（アイコンの文字の欄）を示す
        if (rejectedAvatarText(result.error)) setFieldErrors({ avatarText: avatarTextUnusable() });
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  /** 断られて、変えられるものが変わったと分かったとき。読み直して、いまの入力を載せ直す。読み直せなければ、入力はそのまま。 */
  async function reloadAfterRejection(context: GroupSettingsContext, draft: GroupSettingsDraft, message: string) {
    try {
      const group = await groupService.getGroup(groupId);
      const fresh = contextOf(group);
      if (fresh === null) {
        setLoad((current) => (current.status === 'ready' ? { ...current, context } : current));
      } else {
        setLoad({ status: 'ready', context: fresh, draft: rebase(draft, context, fresh) });
      }
    } catch {
      setLoad((current) => (current.status === 'ready' ? { ...current, context } : current));
    }
    setError(message);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={8} onPress={goBack} style={styles.back}>
          <MaterialCommunityIcons name="chevron-left" size={30} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
          {t('groupUi.title')}
        </Text>
      </View>

      {load.status === 'loading' ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.textSecondary} accessibilityLabel={t('common.loading')} />
        </View>
      ) : load.status === 'error' ? (
        <View style={styles.centered}>
          <Text style={[styles.message, { color: colors.error }]} accessibilityRole="alert">
            {load.message}
          </Text>
          <PrimaryButton label={t('common.retry')} onPress={() => setAttempt((n) => n + 1)} />
        </View>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.block}>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]} accessibilityRole="header">
                {t('groupUi.groupSection')}
              </Text>
              <TextField
                label={t('groupUi.name')}
                value={load.draft.name}
                onChangeText={(name) => update({ ...load.draft, name })}
                error={fieldErrors.name}
                editable={!frozen && load.context.access.canEditGroup}
                returnKeyType="done"
              />
              {!load.context.access.canEditGroup ? (
                <Text style={[styles.note, { color: colors.textSecondary }]}>
                  {t('groupUi.frozenNote')}
                </Text>
              ) : null}

              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>{t('groupUi.currency')}</Text>
                <Chips
                  wrap
                  options={CURRENCIES.map((currency) => ({ key: currency.code, label: currencyName(currency.code) }))}
                  selected={load.draft.currencyCode}
                  onSelect={(currencyCode) => update({ ...load.draft, currencyCode })}
                  disabled={frozen || !load.context.access.canEditCurrency}
                />
                {fieldErrors.currencyCode ? (
                  <Text style={[styles.note, { color: colors.error }]} accessibilityRole="alert">
                    {fieldErrors.currencyCode}
                  </Text>
                ) : load.context.access.canEditGroup ? (
                  <Text style={[styles.note, { color: colors.textSecondary }]}>
                    {load.context.access.currencyLocked
                      ? t('groupUi.currencyLocked')
                      : t('groupUi.currencyLockedGeneral')}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.block}>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]} accessibilityRole="header">
                {t('groupUi.meSection')}
              </Text>
              <TextField
                label={t('groupUi.displayName')}
                value={load.draft.displayName}
                onChangeText={(displayName) => update({ ...load.draft, displayName })}
                error={fieldErrors.displayName}
                editable={!frozen}
                returnKeyType="done"
              />

              <View style={styles.field}>
                <TextField
                  label={t('groupUi.avatarText')}
                  value={load.draft.avatarText}
                  onChangeText={(avatarText) => update({ ...load.draft, avatarText })}
                  placeholder={t('groupUi.avatarPlaceholder', { initial: initialOf(load.draft.displayName) })}
                  error={fieldErrors.avatarText}
                  editable={!frozen}
                  returnKeyType="done"
                />
                <Text style={[styles.note, { color: colors.textSecondary }]}>
                  {t('groupUi.avatarNote')}
                </Text>
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>{t('groupUi.color')}</Text>
                <View style={styles.colorRow}>
                  <Avatar initial={previewInitial(load.draft)} color={load.draft.color} size={SWATCH_SIZE} />
                  <View style={styles.swatches} accessibilityRole="radiogroup">
                    {MEMBER_COLORS.map((key) => {
                      const selected = key === load.draft.color;
                      return (
                        <Pressable
                          key={key}
                          accessibilityRole="radio"
                          accessibilityLabel={categoryColorLabel(key)}
                          accessibilityState={{ selected, disabled: frozen }}
                          disabled={frozen}
                          onPress={() => update({ ...load.draft, color: key })}
                          style={[
                            styles.swatch,
                            { backgroundColor: paletteColor(key), borderColor: selected ? colors.textPrimary : 'transparent' },
                            frozen && styles.dimmed,
                          ]}
                        >
                          {selected ? <MaterialCommunityIcons name="check" size={22} color="#17171A" /> : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
                <Text style={[styles.note, { color: colors.textSecondary }]}>
                  {t('groupUi.colorNote')}
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* ボタンは、画面の下に固定する（キーボードを出したままでも押せる）。失敗の文言は、その上に出す（ログイン・グループ作成と同じ理由） */}
          <View style={styles.footer}>
            {error !== null ? (
              <Text style={[styles.error, { color: colors.error }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}
            <PrimaryButton label={t('common.save')} busy={busy} disabled={!unsaved} onPress={() => void save()} />
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 8, gap: 4 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', flexShrink: 1 },
  centered: { flex: 1, alignItems: 'stretch', justifyContent: 'center', gap: 16, paddingHorizontal: 24 },
  message: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 28 },
  block: { gap: 14 },
  sectionLabel: { fontSize: 13, fontWeight: '600' },
  field: { gap: 8 },
  label: { fontSize: 14, fontWeight: '600' },
  note: { fontSize: 13, lineHeight: 19 },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  swatches: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatch: {
    width: SWATCH_SIZE,
    height: SWATCH_SIZE,
    borderRadius: SWATCH_SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: 20, paddingBottom: 16, paddingTop: 8, gap: 12 },
  error: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  dimmed: { opacity: 0.5 },
});
