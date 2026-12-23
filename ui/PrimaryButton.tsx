// 画面の主な操作のボタン（アクセントの塗り）。押せない・進行中のあいだは、押しても何も起きない。
// ログイン画面のボタン（各社の指定がある）とは別。
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { useColors } from './useColors.ts';

interface PrimaryButtonProps {
  label: string;
  onPress(): void;
  /** 進行中。ラベルの代わりにインジケーターを出し、押せなくする */
  busy?: boolean;
  disabled?: boolean;
  /** 塗らない、控えめな見た目（取り消せない操作の隣など）。`destructive` は、取り消せない削除（エラーの色の枠と文字） */
  variant?: 'primary' | 'secondary' | 'destructive';
  /** 小さい見た目（カードの中の操作など）。高さは、押しやすさのために44以上を保つ（文言が2行になると、余白をつけて伸びる） */
  compact?: boolean;
  /** 文字の幅に合わせた小さいボタン（見出しの行の端に置く）。見た目の高さは34以上（文字を大きくすると、高さが伸びる）で、押せる範囲は上下に5ずつ広げる */
  inline?: boolean;
}

export function PrimaryButton({ label, onPress, busy = false, disabled = false, variant = 'primary', compact = false, inline = false }: PrimaryButtonProps) {
  const colors = useColors();
  const inactive = disabled || busy;
  const primary = variant === 'primary';
  const textColor = primary ? colors.onAccent : variant === 'destructive' ? colors.error : colors.textPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      hitSlop={inline ? { top: 5, bottom: 5 } : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        !compact && !inline && styles.regular,
        compact && styles.compact,
        inline && styles.inline,
        primary
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : { backgroundColor: colors.surface, borderColor: variant === 'destructive' ? colors.error : colors.border },
        disabled && !busy && styles.dimmed,
        pressed && styles.pressed,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.label, (compact || inline) && styles.labelCompact, { color: textColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regular: { height: 50 },
  // `height` ではなく `minHeight`: 文字を大きくしたとき・言語によって文言が長く2行になるとき(ベトナム語の
  // 「精算完了」など)に、文字が上下の端に触れたり切れたりしないように。余白の分だけ、1行のときは44のまま。
  // `flexGrow`: 横に並べた隣のボタンが2行になって高くなったとき、同じ高さにそろえる(親の高さが決まらない縦の並びでは何も起きない)
  compact: { minHeight: 44, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, flexGrow: 1 },
  // `height` ではなく `minHeight`: 文字を大きくしたとき、文字の上下が切れないように
  inline: { minHeight: 34, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 14, flexShrink: 0 },
  label: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  labelCompact: { fontSize: 15 },
  dimmed: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
});
