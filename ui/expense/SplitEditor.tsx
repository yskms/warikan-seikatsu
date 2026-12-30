// 「この支出だけ負担を変える」の入力（docs/screens.md 4章）。方法は、割合・均等・金額指定・1人が全額。
// **負担額の計算も、プレビューも出さない**（CLAUDE.md。負担・精算の計算はWorkerだけが持つ。割合・均等の端数の配り方を、
// アプリに書き写さない）。入力の形の検査の結果（合計が100%でない、など）は、保存ボタンの上に出す（`ExpenseSheet.tsx`。
// この欄は、キーボードで隠れることがあるので、理由を保存ボタンの近くに1か所だけ出す）。
// 金額指定のメンバーごとの欄は、金額の欄と同じキーパッドで入れる（`keypadTarget`）。割合は、OSの数字キーボード。
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { t } from '../../src/i18n/index.ts';
import type { GroupMember } from '../../src/domain/group.ts';
import type { CustomSplitMethod, SplitDraft } from '../../src/services/expenseForm.ts';
import { memberInitial } from '../../src/services/homeView.ts';
import { Avatar } from '../home/Avatar.tsx';
import { useColors } from '../useColors.ts';
import { AmountField } from './AmountField.tsx';
import { Chips, type ChipOption } from './Chips.tsx';

/** キーパッドが入力する先。`null` は、キーパッドを隠す（OSのキーボードで入力する欄を触っているとき）。 */
export type KeypadTarget = { kind: 'amount' } | { kind: 'member'; memberId: string } | null;

function methods(): { key: CustomSplitMethod; label: string }[] {
  return [
    { key: 'ratio', label: t('expenseUi.split.ratio') },
    { key: 'equal', label: t('expenseUi.split.equal') },
    { key: 'fixed', label: t('expenseUi.split.fixed') },
    { key: 'single', label: t('expenseUi.split.single') },
  ];
}

interface SplitEditorProps {
  split: SplitDraft;
  /** 負担の対象の選択肢（その月に選べるメンバーと、編集で開いた支出に入っているメンバー） */
  members: GroupMember[];
  currencyCode: string;
  minorUnit: number;
  keypadTarget: KeypadTarget;
  disabled: boolean;
  /** 金額指定の各行で、マイナスを打てる（支出だけ。`AmountField` の `allowNegative`） */
  allowNegative?: boolean;
  onChange(split: SplitDraft): void;
  onKeypadTarget(target: KeypadTarget): void;
}

export function SplitEditor({
  split,
  members,
  currencyCode,
  minorUnit,
  keypadTarget,
  disabled,
  allowNegative,
  onChange,
  onKeypadTarget,
}: SplitEditorProps) {
  const colors = useColors();
  const memberOption = (member: GroupMember): ChipOption => ({
    key: member.id,
    label: member.displayName,
    leading: (
      <View style={[styles.ring, { backgroundColor: colors.background }]}>
        <Avatar initial={memberInitial(member)} color={member.color} size={22} />
      </View>
    ),
  });

  return (
    <View style={styles.editor}>
      <Chips
        wrap
        options={methods()}
        selected={split.method}
        disabled={disabled}
        onSelect={(key) => {
          const method = key as CustomSplitMethod;
          onChange({ ...split, method });
          // 金額指定は、金額の欄と同じキーパッドで入れる。ほかの方法では、キーパッドは上の金額の欄のもの
          onKeypadTarget(method === 'fixed' ? { kind: 'member', memberId: members[0]?.id ?? '' } : { kind: 'amount' });
        }}
      />

      {split.method === 'equal' ? (
        <Chips
          wrap
          multiple
          options={members.map(memberOption)}
          selected={split.equalIds}
          disabled={disabled}
          onSelect={(id) =>
            onChange({
              ...split,
              equalIds: split.equalIds.includes(id) ? split.equalIds.filter((x) => x !== id) : [...split.equalIds, id],
            })
          }
        />
      ) : null}

      {split.method === 'single' ? (
        <Chips
          wrap
          options={members.map(memberOption)}
          selected={split.singleId}
          disabled={disabled}
          onSelect={(id) => onChange({ ...split, singleId: id })}
        />
      ) : null}

      {split.method === 'ratio'
        ? members.map((member) => (
            <View key={member.id} style={styles.row}>
              <Avatar initial={memberInitial(member)} color={member.color} size={32} />
              <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                {member.displayName}
              </Text>
              <TextInput
                accessibilityLabel={t('expenseUi.split.percentOf', { name: member.displayName })}
                value={split.percents[member.id] ?? ''}
                onChangeText={(text) =>
                  // 数字と小数点だけ（形の検査は、保存の前に `parsePercent`）。小数点が「,」のキーボードの `33,5` は、`33.5` にする
                  onChange({
                    ...split,
                    percents: { ...split.percents, [member.id]: text.replace(/,/g, '.').replace(/[^0-9.]/g, '') },
                  })
                }
                onFocus={() => onKeypadTarget(null)}
                editable={!disabled}
                keyboardType="decimal-pad"
                maxLength={6}
                selectTextOnFocus
                style={[styles.percent, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border }]}
              />
              <Text style={[styles.unit, { color: colors.textSecondary }]}>%</Text>
            </View>
          ))
        : null}

      {split.method === 'fixed'
        ? members.map((member) => (
            <View key={member.id} style={styles.row}>
              <Avatar initial={memberInitial(member)} color={member.color} size={32} />
              <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                {member.displayName}
              </Text>
              <AmountField
                compact
                label={t('expenseUi.split.amountOf', { name: member.displayName })}
                expression={split.amounts[member.id] ?? ''}
                currencyCode={currencyCode}
                minorUnit={minorUnit}
                allowNegative={allowNegative}
                active={keypadTarget?.kind === 'member' && keypadTarget.memberId === member.id}
                onPress={disabled ? undefined : () => onKeypadTarget({ kind: 'member', memberId: member.id })}
              />
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  editor: { gap: 12 },
  ring: { padding: 2, borderRadius: 999 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { flex: 1, fontSize: 16, fontWeight: '600' },
  percent: {
    width: 96,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 18,
    textAlign: 'right',
  },
  unit: { fontSize: 16, width: 20 },
});
