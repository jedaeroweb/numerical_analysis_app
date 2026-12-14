import {
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { useI18n } from '../i18n';
import { useTheme } from '../theme';

const HOMEPAGE = 'https://www.jedaeroweb.co.kr';

type Props = { visible: boolean; onClose: () => void };

/** 앱 정보(버전과 만든 곳)를 화면 가운데 작은 창으로 보여 준다. */
export function InfoDialog({ visible, onClose }: Props) {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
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
          <Text style={styles.appIcon}>📈</Text>
          <Text
            accessibilityRole="header"
            style={[styles.appName, { color: colors.ink }]}
          >
            {t('title')}
          </Text>

          <View style={[styles.box, { borderColor: colors.line }]}>
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: colors.ink }]}>
                {t('version')}
              </Text>
              <Text style={[styles.rowValue, { color: colors.ink2 }]}>
                {DeviceInfo.getVersion()} ({DeviceInfo.getBuildNumber()})
              </Text>
            </View>
            <Pressable
              accessibilityRole="link"
              onPress={() => Linking.openURL(HOMEPAGE)}
              style={({ pressed }) => [
                styles.row,
                styles.divider,
                { borderColor: colors.line },
                pressed && { backgroundColor: colors.wash },
              ]}
            >
              <Text style={[styles.rowLabel, { color: colors.ink }]}>
                {t('developer')}
              </Text>
              <Text style={[styles.rowValue, { color: colors.accent }]}>
                Jedaeroweb ›
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.copyright, { color: colors.ink2 }]}>
            Copyleft © 2020 Jedaeroweb. All wrongs reserved.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [
              styles.close,
              { backgroundColor: pressed ? colors.accentWash : colors.wash },
            ]}
          >
            <Text style={[styles.closeText, { color: colors.accent }]}>
              {t('close')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    gap: 14,
    alignItems: 'stretch',
  },
  appIcon: { fontSize: 48, textAlign: 'center' },
  appName: { fontSize: 19, fontWeight: '700', textAlign: 'center' },
  box: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth },
  rowLabel: { flex: 1, fontSize: 15 },
  rowValue: { fontSize: 15, fontVariant: ['tabular-nums'] },
  copyright: { fontSize: 12, textAlign: 'center' },
  close: { borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  closeText: { fontSize: 16, fontWeight: '600' },
});
