import React, { useMemo, useRef, useState } from 'react';
import { TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useT } from '../i18n/I18nContext';
import { SettingsModal } from './SettingsModal';
import { radius } from '../theme';

/**
 * Icon-only gear button that opens a dropdown menu anchored right under itself.
 * Measures the button's on-screen position so the dropdown lines up with it.
 */
export const SettingsButton: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<{ top: number; right: number }>({ top: 60, right: 16 });
  const btnRef = useRef<any>(null);
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const handleOpen = () => {
    const node = btnRef.current;
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x: number, y: number, width: number, height: number) => {
        const winW = Dimensions.get('window').width;
        setAnchor({
          top: Math.max(0, y + height + 6),
          right: Math.max(0, winW - (x + width)),
        });
        setOpen(true);
      });
    } else {
      setOpen(true);
    }
  };

  return (
    <>
      <TouchableOpacity
        ref={btnRef}
        style={styles.btn}
        onPress={handleOpen}
        activeOpacity={0.7}
        accessibilityLabel={t.settings.title}
        accessibilityRole="button"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="settings-outline" size={20} color={colors.text} />
      </TouchableOpacity>
      <SettingsModal visible={open} anchor={anchor} onClose={() => setOpen(false)} />
    </>
  );
};

const makeStyles = (colors: any) =>
  StyleSheet.create({
    btn: {
      width: 40,
      height: 40,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
