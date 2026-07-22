import React, { useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, useWindowDimensions } from 'react-native';
import { usePortfolio } from '../context/PortfolioContext';
import { useMarketData } from '../context/MarketDataContext';
import { formatRON, formatRONCompact } from '../utils/calculations';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme';
import { fs, isSmall } from '../responsive';
import { BarChart } from '../components/charts/BarChart';
import { DonutChart } from '../components/charts/DonutChart';
import { SettingsButton } from '../components/SettingsButton';

const PALETTE = [
  '#2563eb',
  '#059669',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#0891b2',
  '#db2777',
  '#84cc16',
];

const MONTH_LABELS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ro: ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Noi', 'Dec'],
};

export const StatsScreen: React.FC = () => {
  const { t, lang } = useT();
  const { colors, typography, shadow } = useTheme();
  const { portfolio } = usePortfolio();
  const { getDividendFor, yearlyDividend } = useMarketData();
  const styles = useMemo(() => makeStyles(colors, typography, shadow), [colors, typography, shadow]);

  const monthly = useMemo(() => {
    const arr = new Array(12).fill(0);
    portfolio.forEach((h) => {
      const d = getDividendFor(h.symbol);
      if (!d) return;
      const m = new Date(d.paymentDate).getMonth();
      arr[m] += h.shares * d.dividendPerShare;
    });
    return { labels: MONTH_LABELS[lang], data: arr };
  }, [portfolio, lang, getDividendFor]);

  const pie = useMemo(() => {
    return portfolio
      .map((h, i) => ({
        name: h.symbol,
        amount: yearlyDividend(h),
        color: PALETTE[i % PALETTE.length],
      }))
      .filter((x) => x.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [portfolio, yearlyDividend]);

  const total = monthly.data.reduce((a, b) => a + b, 0);
  const { width: winW } = useWindowDimensions();
  // Card = container padding (lg) on both sides, chartCard padding (md) on both sides.
  const chartInnerW = Math.max(240, winW - spacing.lg * 2 - spacing.md * 2);
  // Cap bar-chart height so it stays proportional on small screens and
  // doesn't take over the fold on large phones / web.
  const barH = Math.round(Math.min(240, Math.max(isSmall ? 170 : 190, winW * 0.52)));
  const donutSize = Math.min(220, chartInnerW - spacing.lg * 2);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.header}>{t.stats.title}</Text>
          <SettingsButton />
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>{t.stats.total}</Text>
          <Text
            style={styles.totalValue}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {formatRON(total)}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>{t.stats.monthly}</Text>
        <View style={styles.chartCard}>
          {monthly.data.some((v) => v > 0) ? (
            <BarChart
              labels={monthly.labels}
              data={monthly.data}
              width={chartInnerW}
              height={barH}
            />
          ) : (
            <Text style={styles.empty}>{t.stats.noData}</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>{t.stats.distribution}</Text>
        <View style={styles.chartCard}>
          {pie.length > 0 ? (
            <DonutChart
              data={pie}
              size={donutSize}
              thickness={24}
              centerLabel={t.stats.donutTotal}
              centerValue={formatRONCompact(total)}
            />
          ) : (
            <Text style={styles.empty}>{t.stats.distributionEmpty}</Text>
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
    sectionTitle: {
      ...typography.sectionLabel,
      marginTop: spacing.xl,
      marginBottom: spacing.md,
    },
    totalCard: {
      backgroundColor: colors.card,
      padding: spacing.xl,
      borderRadius: radius.lg,
      ...shadow,
    },
    totalLabel: { ...typography.sectionLabel, marginBottom: spacing.sm },
    totalValue: {
      fontSize: fs(24),
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.4,
    },
    chartCard: {
      backgroundColor: colors.card,
      padding: spacing.md,
      borderRadius: radius.lg,
      ...shadow,
    },
    empty: {
      color: colors.textFaint,
      padding: spacing.lg,
      textAlign: 'center',
      fontSize: fs(13),
    },
  });
