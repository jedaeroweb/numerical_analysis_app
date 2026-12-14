import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ARTICLES, FAQ_CATEGORIES, type FaqCategory } from '../i18n/articles';
import { useI18n } from '../i18n';
import { useTheme } from '../theme';
import { AdBanner } from './AdBanner';
import { Formula } from './Formula';
import { ApproximationFigure, MethodFigure } from './MethodFigure';
import { Chip, Paragraph, styles as ui } from './ui';

function PageTitle({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <Text accessibilityRole="header" style={[styles.h1, { color: colors.ink }]}>
      {text}
    </Text>
  );
}

function H2({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <Text accessibilityRole="header" style={[styles.h2, { color: colors.ink }]}>
      {text}
    </Text>
  );
}

export function Methods() {
  const { locale } = useI18n();
  const { title, intro, sections } = ARTICLES[locale].methods;
  return (
    <View style={styles.page}>
      <PageTitle text={title} />
      <AdBanner size="rectangle" />
      <View style={styles.section}>
        <H2 text={intro.title} />
        {intro.paragraphs.map(p => (
          <Paragraph key={p} text={p} />
        ))}
        <ApproximationFigure label={intro.title} />
      </View>
      {sections.map(s => (
        <View key={s.formula ?? 'real-solutions'} style={styles.section}>
          <H2 text={s.title} />
          <Paragraph text={s.paragraphs[0]} />
          <MethodFigure method={s.formula} label={s.title} />
          {s.formula && <Formula method={s.formula} />}
          {s.paragraphs.slice(1).map(p => (
            <Paragraph key={p} text={p} />
          ))}
        </View>
      ))}
    </View>
  );
}

export function Faq() {
  const { locale } = useI18n();
  const { colors } = useTheme();
  const { title, all, categories, items } = ARTICLES[locale].faq;
  const [category, setCategory] = useState<FaqCategory | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const select = (next: FaqCategory | null) => {
    setCategory(next);
    setOpenId(null);
  };

  return (
    <View style={styles.page}>
      <PageTitle text={title} />
      <AdBanner size="rectangle" />
      <View style={ui.row} accessibilityLabel={title}>
        <Chip
          label={all}
          pressed={category === null}
          onPress={() => select(null)}
        />
        {FAQ_CATEGORIES.map(c => (
          <Chip
            key={c}
            label={categories[c]}
            pressed={category === c}
            onPress={() => select(c)}
          />
        ))}
      </View>
      <View
        style={[
          styles.faqList,
          { borderColor: colors.line, backgroundColor: colors.surface },
        ]}
      >
        {items
          .filter(item => category === null || item.category === category)
          .map((item, i) => {
            const open = item.id === openId;
            return (
              <View
                key={item.id}
                style={[
                  i > 0 && styles.faqDivider,
                  { borderColor: colors.line },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  onPress={() => setOpenId(open ? null : item.id)}
                  style={styles.question}
                >
                  <Text style={[styles.questionText, { color: colors.ink }]}>
                    {item.question}
                  </Text>
                  <Text style={[styles.chevron, { color: colors.ink2 }]}>
                    {open ? '−' : '+'}
                  </Text>
                </Pressable>
                {open && <Paragraph text={item.answer} style={styles.answer} />}
              </View>
            );
          })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 20 },
  h1: { fontSize: 26, fontWeight: '800' },
  h2: { fontSize: 20, fontWeight: '700' },
  section: { gap: 12 },
  faqList: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    overflow: 'hidden',
  },
  faqDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  questionText: { flex: 1, fontSize: 16, fontWeight: '600', lineHeight: 22 },
  chevron: { fontSize: 20, width: 20, textAlign: 'center' },
  answer: { paddingHorizontal: 16, paddingBottom: 16 },
});
