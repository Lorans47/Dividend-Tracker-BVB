import React, { useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { FlagRO, FlagGB } from './Flags';
import { radius, spacing } from '../theme';
import { fs } from '../responsive';

type Anchor = { top: number; right: number };

type Props = {
  visible: boolean;
  anchor: Anchor;
  onClose: () => void;
};

/**
 * Dropdown menu anchored under the gear button.
 * Two rows, each: [section label on the left] [compact icon-only segmented switch on the right].
 */
export const SettingsModal: React.FC<Props> = ({ visible, anchor, onClose }) => {
  const { t, lang, setLang } = useT();
  const { colors, typography, shadow, mode, setMode } = useTheme();
  const styles = useMemo(
    () => makeStyles(colors, typography, shadow, anchor),
    [colors, typography, shadow, anchor]
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.menu}>
              {/* Language */}
              <View style={styles.row}>
                <Text style={styles.rowLabel}>{t.settings.language}</Text>
                <View style={styles.segmented}>
                  <TouchableOpacity
                    onPress={() => setLang('ro')}
                    style={[styles.segBtn, lang === 'ro' && styles.segBtnActive]}
                    activeOpacity={0.7}
                    accessibilityLabel="Română"
                  >
                    <FlagRO width={18} height={12} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setLang('en')}
                    style={[styles.segBtn, lang === 'en' && styles.segBtnActive]}
                    activeOpacity={0.7}
                    accessibilityLabel="English"
                  >
                    <FlagGB width={18} height={12} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Theme */}
              <View style={styles.row}>
                <Text style={styles.rowLabel}>{t.settings.theme}</Text>
                <View style={styles.segmented}>
                  <TouchableOpacity
                    onPress={() => setMode('light')}
                    style={[styles.segBtn, mode === 'light' && styles.segBtnActive]}
                    activeOpacity={0.7}
                    accessibilityLabel={t.settings.light}
                  >
                    <Ionicons
                      name="sunny-outline"
                      size={16}
                      color={mode === 'light' ? colors.primary : colors.textMuted}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setMode('dark')}
                    style={[styles.segBtn, mode === 'dark' && styles.segBtnActive]}
                    activeOpacity={0.7}
                    accessibilityLabel={t.settings.dark}
                  >
                    <Ionicons
                      name="moon-outline"
                      size={16}
                      color={mode === 'dark' ? colors.primary : colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const makeStyles = (colors: any, typography: any, shadow: any, anchor: Anchor) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
    },
    menu: {
      position: 'absolute',
      top: anchor.top,
      right: anchor.right,
      minWidth: 220,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      ...shadow,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    rowLabel: {
      fontSize: fs(13),
      fontWeight: '600',
      color: colors.text,
    },
    segmented: {
      flexDirection: 'row',
      backgroundColor: colors.chipBg,
      borderRadius: radius.pill,
      padding: 2,
      gap: 2,
    },
    segBtn: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: radius.pill,
    },
    segBtnActive: {
      backgroundColor: colors.card,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.sm,
    },
  });
