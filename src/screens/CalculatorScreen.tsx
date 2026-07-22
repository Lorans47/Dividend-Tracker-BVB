import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { CompanyAutocomplete } from '../components/CompanyAutocomplete';
import { Company } from '../types';
import { useMarketData } from '../context/MarketDataContext';
import { formatRON, formatDividend } from '../utils/calculations';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme';
import { SettingsButton } from '../components/SettingsButton';
import { fs } from '../responsive';

export const CalculatorScreen: React.FC = () => {
  const { t } = useT();
  const { colors, typography, shadow } = useTheme();
  const { getDividendFor } = useMarketData();
  const [company, setCompany] = useState<Company | null>(null);
  const [shares, setShares] = useState('');
  const styles = useMemo(() => makeStyles(colors, typography, shadow), [colors, typography, shadow]);

  const div = company ? getDividendFor(company.symbol) : undefined;
  const n = parseInt(shares, 10) || 0;

  const yearly = useMemo(() => {
    if (!div) return 0;
    return n * div.dividendPerShare;
  }, [div, n]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <Text style={styles.header}>{t.calculator.title}</Text>
          <SettingsButton />
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.label}>{t.calculator.company}</Text>
          <CompanyAutocomplete onSelect={setCompany} />

          <Text style={[styles.label, { marginTop: spacing.md }]}>
            {t.calculator.shares}
          </Text>
          <TextInput
            style={styles.input}
            value={shares}
            onChangeText={setShares}
            keyboardType="number-pad"
            placeholder={t.calculator.placeholder}
            placeholderTextColor={colors.textFaint}
          />
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>{t.calculator.result}</Text>
          <Text
            style={styles.resultValue}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}
          >
            {formatRON(yearly)}
          </Text>
          {div && (
            <View style={styles.metaGroup}>
              <Text style={styles.meta}>{t.calculator.formula(formatDividend(div.dividendPerShare), n)}</Text>
              <View style={styles.divider} />
              <Text style={styles.meta}>
                {t.calculator.exDate} {div.exDate}
              </Text>
              <Text style={styles.meta}>
                {t.calculator.payDate} {div.paymentDate}
              </Text>
            </View>
          )}
          {!company && <Text style={styles.meta}>{t.calculator.selectPrompt}</Text>}
          {company && !div && (
            <Text style={styles.meta}>{t.calculator.noData(company.symbol)}</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const makeStyles = (colors: any, typography: any, shadow: any) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    container: { padding: spacing.lg, paddingBottom: spacing.xxl },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    header: typography.h1,
    inputCard: {
      backgroundColor: colors.card,
      padding: spacing.lg,
      borderRadius: radius.lg,
      ...shadow,
    },
    label: {
      ...typography.sectionLabel,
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
    resultCard: {
      marginTop: spacing.lg,
      backgroundColor: colors.card,
      padding: spacing.lg,
      borderRadius: radius.lg,
      ...shadow,
    },
    resultLabel: { ...typography.sectionLabel, marginBottom: spacing.sm },
    resultValue: {
      fontSize: fs(28),
      fontWeight: '800',
      color: colors.success,
      letterSpacing: -0.6,
      marginBottom: spacing.sm,
    },
    metaGroup: { marginTop: spacing.sm },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
    meta: { fontSize: fs(12), color: colors.textMuted, marginTop: 2 },
  });
