import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { parseNumber } from '../math/polynomial';
import { useTheme } from '../theme';

type Props = {
  label: ReactNode;
  accessibilityLabel: string;
  value: number;
  emptyValue?: number;
  onChange: (value: number) => void;
};

/** 편집 중에는 입력한 글자(“-”, “1.”, “1/2”)를 그대로 두고, 숫자로 읽힐 때만 값을 전달한다. */
export function NumberField({ label, accessibilityLabel, value, emptyValue, onChange }: Props) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState<string | null>(null);
  const parsed = draft === null ? value : draft.trim() ? parseNumber(draft) : emptyValue ?? null;
  const invalid = parsed === null;

  return (
    <View style={styles.field}>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.input,
          { color: colors.ink, borderColor: invalid ? colors.error : colors.controlBorder, backgroundColor: colors.surface },
        ]}
        value={draft ?? String(value)}
        keyboardType="numbers-and-punctuation"
        autoCorrect={false}
        autoCapitalize="none"
        selectTextOnFocus
        onChangeText={(text) => {
          setDraft(text);
          const next = text.trim() ? parseNumber(text) : emptyValue ?? null;
          if (next !== null) onChange(next);
        }}
        onBlur={() => setDraft(null)}
      />
      <Text style={[styles.label, { color: colors.ink2 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { alignItems: 'center', gap: 2, minWidth: 64, flexGrow: 1, flexBasis: 0 },
  input: {
    alignSelf: 'stretch',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 15,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  label: { fontSize: 13 },
});
