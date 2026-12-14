import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ARTICLES } from '../i18n/articles';
import { useI18n } from '../i18n';
import { parseEquation, prettify } from '../math/polynomial';
import { MATH_FONT, useTheme } from '../theme';
import { Chip, Paragraph, polynomialText, styles as ui } from './ui';

export const EXAMPLES = [
  'x^4 - 5x^2 + 4 = 0',
  '(x - 1)^2(x + 2) = 0',
  'x^3 = 2x + 1',
  'x^4 - 3x^3 + x = 1/2',
].map(prettify);

const KEYS = [
  { label: 'x', name: 'x', insert: 'x' },
  { label: 'x²', name: 'x²', insert: 'x²' },
  { label: 'x³', name: 'x³', insert: 'x³' },
  { label: 'x⁴', name: 'x⁴', insert: 'x⁴' },
  { label: '( )', name: null, insert: '()' },
];

type Selection = { start: number; end: number };

/** 비교용: 공백을 빼고 소문자로 */
const normalize = (s: string) => s.replace(/\s+/g, '').toLowerCase();

/** 그래프 위에 놓이는 줄: 지금 식과 "방정식 입력" 버튼 */
export function EquationBar({
  text,
  onOpen,
  compact = false,
}: {
  text: string;
  onOpen: () => void;
  /** 작은 화면에서 높이를 줄인다. */
  compact?: boolean;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('enterEquation')}: ${text}`}
      onPress={onOpen}
      style={({ pressed }) => [
        styles.bar,
        {
          borderColor: colors.controlBorder,
          backgroundColor: pressed ? colors.wash : colors.surface,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.barText,
          compact && styles.barTextCompact,
          { color: colors.ink },
        ]}
      >
        {text}
      </Text>
      <View
        style={[
          styles.barButton,
          compact && styles.barButtonCompact,
          { backgroundColor: colors.accent },
        ]}
      >
        <Text style={styles.barButtonText}>{t('enterEquation')}</Text>
      </View>
    </Pressable>
  );
}

type DialogProps = {
  visible: boolean;
  /** 지금 풀고 있는 식. 창을 열면 입력란에 들어간다. */
  initial: string;
  /** 저장된 방정식(최근에 푼 것이 앞) */
  saved: string[];
  onClose: () => void;
  /**
   * 올바른 식을 골랐거나 입력해서 풀기를 눌렀을 때.
   * 저장된 식을 고치던 중이면 original 에 고치기 전 식이 온다.
   */
  onSubmit: (text: string, original?: string) => void;
  onDelete: (text: string) => void;
};

/**
 * 방정식 입력 창. 입력란은 콤보 상자라서 직접 쓰거나, 아래의 저장된 방정식 목록에서 고를 수 있다.
 * 쓰는 동안에는 목록이 입력한 글자로 걸러진다. 목록에서 고르면 바로 풀고, 직접 쓴 식은 풀기로 확정한다.
 * 목록의 식은 ✎ 로 입력란에 불러와 고치거나 ✕ 로 지운다.
 */
export function EquationDialog({
  visible,
  initial,
  saved,
  onClose,
  onSubmit,
  onDelete,
}: DialogProps) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInputInstance>(null);
  const [draft, setDraft] = useState(initial);
  // 사용자가 글자를 고친 뒤에만 목록을 거른다. 처음 열었을 때는 전부 보인다.
  const [typed, setTyped] = useState(false);
  const [listOpen, setListOpen] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  // 고치고 있는 저장된 식. 풀기를 누르면 이 식이 새 식으로 바뀐다.
  const [editing, setEditing] = useState<string | null>(null);
  const selection = useRef<Selection>({
    start: initial.length,
    end: initial.length,
  });
  const [forcedSelection, setForcedSelection] = useState<Selection | undefined>(
    undefined,
  );

  useEffect(() => {
    if (!visible) return;
    setDraft(initial);
    setTyped(false);
    setListOpen(true);
    setEditing(null);
    selection.current = { start: initial.length, end: initial.length };
  }, [visible, initial]);

  const result = parseEquation(draft);
  const hasError = !result.ok && result.error !== 'empty';

  const change = (next: string) => {
    setDraft(next);
    setTyped(true);
    setListOpen(true);
  };

  const insert = (snippet: string) => {
    const start = Math.min(selection.current.start, draft.length);
    const end = Math.min(selection.current.end, draft.length);
    const wrapped = snippet === '()' ? `(${draft.slice(start, end)})` : snippet;
    change(draft.slice(0, start) + wrapped + draft.slice(end));
    const caret =
      start + wrapped.length - (snippet === '()' && start === end ? 1 : 0);
    selection.current = { start: caret, end: caret };
    setForcedSelection({ start: caret, end: caret });
    inputRef.current?.focus();
  };

  const submit = (text: string, original?: string) => {
    if (!parseEquation(text).ok) return;
    onSubmit(text, original);
  };

  const startEdit = (item: string) => {
    setEditing(item);
    setDraft(item);
    setTyped(false);
    setListOpen(false);
    selection.current = { start: item.length, end: item.length };
    setForcedSelection({ start: item.length, end: item.length });
    inputRef.current?.focus();
  };

  const remove = (item: string) => {
    if (editing === item) setEditing(null);
    onDelete(item);
  };

  const query = typed ? normalize(draft) : '';
  const items = saved.filter(s => normalize(s).includes(query));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.overlay,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Pressable
          accessibilityLabel={t('close')}
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}
        >
          <View style={styles.header}>
            <Text
              accessibilityRole="header"
              style={[styles.title, { color: colors.ink }]}
            >
              {t('enterEquation')}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={ARTICLES[locale].home.usage.title}
              hitSlop={8}
              style={[styles.help, { borderColor: colors.ink2 }]}
              onPress={() => setHelpOpen(true)}
            >
              <Text style={[styles.helpText, { color: colors.ink2 }]}>?</Text>
            </Pressable>
          </View>

          {editing !== null && (
            <View
              style={[styles.editing, { backgroundColor: colors.accentWash }]}
            >
              <Text
                numberOfLines={1}
                style={[styles.editingText, { color: colors.accent }]}
              >
                ✎ {t('editing')}: {editing}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('cancel')}
                hitSlop={8}
                onPress={() => {
                  setEditing(null);
                  setDraft(initial);
                }}
              >
                <Text style={[styles.editingText, { color: colors.accent }]}>
                  ✕
                </Text>
              </Pressable>
            </View>
          )}

          {/* 콤보 상자: 입력란 + 펼치는 목록 */}
          <View>
            <View
              style={[
                styles.field,
                listOpen && items.length > 0 && styles.fieldOpen,
                {
                  borderColor: hasError ? colors.error : colors.accent,
                  backgroundColor: colors.surface,
                },
              ]}
            >
              <TextInput
                ref={inputRef}
                autoFocus
                style={[styles.input, { color: colors.ink }]}
                accessibilityLabel={t('equation')}
                placeholder="x^4 − 5x^2 + 4 = 0"
                placeholderTextColor={colors.ink2}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                returnKeyType="done"
                value={draft}
                selection={forcedSelection}
                onSelectionChange={e => {
                  selection.current = e.nativeEvent.selection;
                  if (forcedSelection) setForcedSelection(undefined);
                }}
                onChangeText={value => change(prettify(value))}
                onSubmitEditing={() => submit(draft, editing ?? undefined)}
              />
              {draft.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('clear')}
                  hitSlop={8}
                  style={styles.fieldButton}
                  onPress={() => {
                    change('');
                    inputRef.current?.focus();
                  }}
                >
                  <Text
                    style={[styles.fieldButtonText, { color: colors.ink2 }]}
                  >
                    ✕
                  </Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('saved')}
                accessibilityState={{ expanded: listOpen }}
                hitSlop={8}
                style={styles.fieldButton}
                onPress={() => {
                  // 목록을 다시 펼칠 때는 거르지 않고 전부 보여 준다.
                  if (!listOpen) setTyped(false);
                  setListOpen(!listOpen);
                }}
              >
                <Text style={[styles.fieldButtonText, { color: colors.ink2 }]}>
                  {listOpen ? '▴' : '▾'}
                </Text>
              </Pressable>
            </View>

            {listOpen && items.length > 0 && (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                accessibilityLabel={t('saved')}
                style={[
                  styles.list,
                  {
                    borderColor: colors.accent,
                    backgroundColor: colors.surface,
                  },
                ]}
              >
                {items.map((item, i) => (
                  <View
                    key={item}
                    style={[
                      styles.option,
                      i > 0 && styles.optionDivider,
                      { borderColor: colors.line },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => submit(item)}
                      style={({ pressed }) => [
                        styles.optionMain,
                        pressed && { backgroundColor: colors.wash },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[styles.optionText, { color: colors.ink }]}
                      >
                        {item}
                      </Text>
                      {item === initial && (
                        <Text style={[styles.check, { color: colors.accent }]}>
                          ✓
                        </Text>
                      )}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${t('edit')}: ${item}`}
                      hitSlop={4}
                      onPress={() => startEdit(item)}
                      style={({ pressed }) => [
                        styles.optionAction,
                        pressed && { backgroundColor: colors.wash },
                      ]}
                    >
                      <Text style={[styles.optionIcon, { color: colors.ink2 }]}>
                        ✎
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${t('delete')}: ${item}`}
                      hitSlop={4}
                      onPress={() => remove(item)}
                      style={({ pressed }) => [
                        styles.optionAction,
                        pressed && { backgroundColor: colors.wash },
                      ]}
                    >
                      <Text
                        style={[styles.optionIcon, { color: colors.error }]}
                      >
                        ✕
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.status,
              {
                color: result.ok
                  ? colors.ink2
                  : hasError
                  ? colors.error
                  : colors.ink2,
              },
              result.ok && styles.math,
            ]}
          >
            {result.ok
              ? `${polynomialText(result.poly)} = 0`
              : t(`error.${result.error}`, result.params)}
          </Text>

          <View style={ui.row} accessibilityLabel={t('keys')}>
            {KEYS.map(k => (
              <Chip
                key={k.insert}
                math
                label={k.label}
                style={styles.key}
                textStyle={styles.keyText}
                accessibilityLabel={t('insertKey', {
                  key: k.name ?? t('parentheses'),
                })}
                onPress={() => insert(k.insert)}
              />
            ))}
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [
                styles.action,
                { backgroundColor: pressed ? colors.line : colors.wash },
              ]}
            >
              <Text style={[styles.actionText, { color: colors.ink }]}>
                {t('cancel')}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !result.ok }}
              disabled={!result.ok}
              onPress={() => submit(draft, editing ?? undefined)}
              style={({ pressed }) => [
                styles.action,
                {
                  backgroundColor: colors.accent,
                  opacity: !result.ok ? 0.4 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[styles.actionText, styles.primaryText]}>
                {t('solve')}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
      <EquationHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </Modal>
  );
}

/** 입력 방법 도움말 */
function EquationHelp({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { locale } = useI18n();
  const { colors } = useTheme();
  const { title, paragraphs, list } = ARTICLES[locale].home.usage;
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.helpBody,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}
        >
          <Text
            accessibilityRole="header"
            style={[ui.h2, { color: colors.ink }]}
          >
            {title}
          </Text>
          {paragraphs.map(p => (
            <Paragraph key={p} text={p} />
          ))}
          {list?.map(item => (
            <Paragraph key={item} text={`•  ${item}`} />
          ))}
          <Chip label="OK" onPress={onClose} style={styles.helpClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
  },
  barText: { flex: 1, fontSize: 22, fontFamily: MATH_FONT },
  barButton: { borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 },
  barTextCompact: { fontSize: 18 },
  barButtonCompact: { paddingHorizontal: 10, paddingVertical: 7 },
  barButtonText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },

  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  card: {
    width: '100%',
    maxWidth: 560,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    gap: 14,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, fontSize: 19, fontWeight: '700' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  fieldOpen: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  input: { flex: 1, fontSize: 22, paddingVertical: 12, fontFamily: MATH_FONT },
  fieldButton: { padding: 4, minWidth: 24, alignItems: 'center' },
  fieldButtonText: { fontSize: 16 },
  list: {
    maxHeight: 260,
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  option: { flexDirection: 'row', alignItems: 'center', paddingRight: 6 },
  optionDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  optionMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 11,
  },
  optionText: { flex: 1, fontSize: 18, fontFamily: MATH_FONT },
  optionAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIcon: { fontSize: 17 },
  editing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  editingText: { fontSize: 14, fontWeight: '600', flexShrink: 1 },
  check: { fontSize: 16, fontWeight: '700' },
  help: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpText: { fontSize: 14, fontWeight: '700' },
  status: { fontSize: 15, minHeight: 22 },
  math: { fontFamily: MATH_FONT, fontSize: 17 },
  key: { minWidth: 52 },
  keyText: { fontSize: 17 },
  actions: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  action: {
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 22,
    minWidth: 96,
    alignItems: 'center',
  },
  actionText: { fontSize: 16, fontWeight: '600' },
  primaryText: { color: '#ffffff' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  helpBody: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    gap: 10,
  },
  helpClose: { alignSelf: 'flex-end', minWidth: 72 },
});
