import React, { useMemo } from 'react';
import { View, Text, SectionList, StyleSheet, SafeAreaView } from 'react-native';
import { usePortfolio } from '../context/PortfolioContext';
import { useMarketData } from '../context/MarketDataContext';
import { formatRON, formatDividend } from '../utils/calculations';
import { Dividend } from '../types';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme';
import { SettingsButton } from '../components/SettingsButton';
import { fs } from '../responsive';

export const DividendsScreen: React.FC = () => {
  const { t } = useT();
  const { colors, typography, shadow } = useTheme();
  const { portfolio } = usePortfolio();
  const { companies, getDividendFor } = useMarketData();
  const companyName = (symbol: string) =>
    companies.find((c) => c.symbol === symbol)?.name || symbol;
  const styles = useMemo(() => makeStyles(colors, typography, shadow), [colors, typography, shadow]);

  const monthLabel = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(t.locale, { month: 'long', year: 'numeric' });
  };

  const sections = useMemo(() => {
    const entries: (Dividend & { shares: number })[] = portfolio
      .map((h) => {
        const d = getDividendFor(h.symbol);
        return d ? { ...d, shares: h.shares } : null;
      })
      .filter((d): d is Dividend & { shares: number } => !!d)
      .sort((a, b) => a.paymentDate.localeCompare(b.paymentDate));

    const grouped: Record<string, (Dividend & { shares: number })[]> = {};
    entries.forEach((e) => {
      const key = monthLabel(e.paymentDate);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(e);
    });
    return Object.entries(grouped).map(([title, data]) => ({ title, data }));
  }, [portfolio, t.locale]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.header}>{t.dividends.title}</Text>
          <SettingsButton />
        </View>
        {sections.length === 0 ? (
          <Text style={styles.empty}>{t.dividends.empty}</Text>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item, i) => item.symbol + i}
            renderSectionHeader={({ section }) => (
              <Text style={styles.sectionTitle}>{section.title}</Text>
            )}
            ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={{ flex: 1, paddingRight: spacing.sm }}>
                  <Text style={styles.symbol} numberOfLines={1}>
                    {item.symbol}
                  </Text>
                  <Text style={styles.name} numberOfLines={1}>
                    {companyName(item.symbol)}
                  </Text>
                  <Text style={styles.meta} numberOfLines={2}>
                    {formatDividend(item.dividendPerShare)} {t.dividends.perShare} · {item.shares}{' '}
                    {t.dividends.shares}
                  </Text>
                </View>
                <View style={styles.amountCol}>
                  <Text
                    style={styles.amount}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {formatRON(item.dividendPerShare * item.shares)}
                  </Text>
                  <Text style={styles.date} numberOfLines={1}>
                    {t.dividends.ex} {item.exDate}
                  </Text>
                  <Text style={styles.date} numberOfLines={1}>
                    {t.dividends.pay} {item.paymentDate}
                  </Text>
                </View>
              </View>
            )}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={{ paddingBottom: spacing.xl }}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const makeStyles = (colors: any, typography: any, shadow: any) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    container: { flex: 1, padding: spacing.lg },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    header: typography.h1,
    sectionTitle: {
      ...typography.sectionLabel,
      marginTop: spacing.lg,
      marginBottom: spacing.sm,
    },
    card: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      padding: spacing.md,
      borderRadius: radius.lg,
      ...shadow,
    },
    amountCol: { alignItems: 'flex-end', flexShrink: 0, maxWidth: '48%' },
    symbol: { fontSize: fs(15), fontWeight: '700', color: colors.text, letterSpacing: 0.2 },
    name: { fontSize: fs(12), color: colors.textMuted, marginTop: 2 },
    meta: { fontSize: fs(11), color: colors.textFaint, marginTop: spacing.xs },
    amount: { fontSize: fs(15), fontWeight: '700', color: colors.success, letterSpacing: -0.2 },
    date: { fontSize: fs(11), color: colors.textFaint, marginTop: 2 },
    empty: {
      color: colors.textFaint,
      padding: spacing.lg,
      textAlign: 'center',
      fontSize: fs(13),
    },
  });
