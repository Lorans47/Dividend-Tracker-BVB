import React, { useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { Lang } from '../i18n/translations';
import { FlagRO, FlagGB } from './Flags';
import { radius, spacing } from '../theme';

const FLAGS: Record<Lang, React.FC<{ width?: number; height?: number }>> = {
  ro: FlagRO,
  en: FlagGB,
};

export const LanguageSwitcher: React.FC = () => {
  const { lang, setLang } = useT();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.row}>
      {(['ro', 'en'] as Lang[]).map((l) => {
        const Flag = FLAGS[l];
        const active = lang === l;
        return (
          <TouchableOpacity
            key={l}
            onPress={() => setLang(l)}
            style={[styles.btn, active && styles.active]}
            activeOpacity={0.7}
          >
            <Flag width={26} height={17} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const makeStyles = (colors: any) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.xs + 2 },
    btn: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    active: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
  });
