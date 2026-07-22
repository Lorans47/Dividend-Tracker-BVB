import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { usePortfolio } from '../context/PortfolioContext';
import { useMarketData } from '../context/MarketDataContext';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme';
import { fs } from '../responsive';

type Props = {
  visible: boolean;
  symbol: string | null;
  onClose: () => void;
};

export const EditSharesModal: React.FC<Props> = ({ visible, symbol, onClose }) => {
  const { t } = useT();
  const { colors, typography } = useTheme();
  const { portfolio, updateShares } = usePortfolio();
  const { companies } = useMarketData();
  const companyName = (s: string) =>
    companies.find((c) => c.symbol === s)?.name || s;
  const current = portfolio.find((h) => h.symbol === symbol);
  const [shares, setShares] = useState('');
  const styles = useMemo(() => makeStyles(colors, typography), [colors, typography]);

  useEffect(() => {
    if (visible && current) setShares(String(current.shares));
  }, [visible, current]);

  const handleSave = () => {
    if (!symbol) return;
    const n = parseInt(shares, 10);
    if (!isNaN(n) && n > 0) {
      updateShares(symbol, n);
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{t.modal.editTitle}</Text>
          {symbol && (
            <View style={styles.tag}>
              <Text style={styles.symbol}>{symbol}</Text>
              <Text style={styles.name}>{companyName(symbol)}</Text>
            </View>
          )}

          <Text style={styles.label}>{t.modal.sharesLabel}</Text>
          <TextInput
            style={styles.input}
            value={shares}
            onChangeText={setShares}
            placeholder={t.modal.sharesPlaceholder}
            placeholderTextColor={colors.textFaint}
            keyboardType="number-pad"
            autoFocus
          />

          <View style={styles.row}>
            <TouchableOpacity style={[styles.btn, styles.secondary]} onPress={onClose}>
              <Text style={styles.secondaryText}>{t.modal.cancel}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.primary]} onPress={handleSave}>
              <Text style={styles.primaryText}>{t.modal.save}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const makeStyles = (colors: any, typography: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: colors.card,
      padding: spacing.xl,
      paddingTop: spacing.md,
      borderTopLeftRadius: radius.lg + 8,
      borderTopRightRadius: radius.lg + 8,
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      alignSelf: 'center',
      marginBottom: spacing.lg,
    },
    title: { ...typography.h2, marginBottom: spacing.md },
    tag: {
      backgroundColor: colors.chipBg,
      padding: spacing.md,
      borderRadius: radius.md,
      marginBottom: spacing.md,
    },
    symbol: { fontWeight: '700', fontSize: fs(15), color: colors.text, letterSpacing: 0.2 },
    name: { color: colors.textMuted, fontSize: fs(12), marginTop: 2 },
    label: {
      ...typography.sectionLabel,
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      fontSize: fs(14),
      color: colors.text,
    },
    row: { flexDirection: 'row', marginTop: spacing.lg, gap: spacing.md },
    btn: {
      flex: 1,
      paddingVertical: spacing.md + 2,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    primary: { backgroundColor: colors.primary },
    primaryText: { color: '#fff', fontWeight: '700', fontSize: fs(14) },
    secondary: { backgroundColor: colors.primarySoft },
    secondaryText: { color: colors.primary, fontWeight: '600', fontSize: fs(14) },
  });
