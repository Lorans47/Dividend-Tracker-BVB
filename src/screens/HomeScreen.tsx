import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { usePortfolio } from '../context/PortfolioContext';
import { useMarketData, usePriceRefresh } from '../context/MarketDataContext';
import { formatRON, formatDividend } from '../utils/calculations';
import { AddCompanyModal } from '../components/AddCompanyModal';
import { EditSharesModal } from '../components/EditSharesModal';
import { SettingsButton } from '../components/SettingsButton';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme';
import { fs } from '../responsive';

export const HomeScreen: React.FC = () => {
  const { t } = useT();
  const { colors, typography, shadow } = useTheme();
  const { portfolio, favorites, removeHolding, toggleFavorite } = usePortfolio();
  const {
    companies,
    getDividendFor,
    totalYearlyDividend,
    nextDividend,
    portfolioValue,
    getPriceFor,
    pricesUpdatedAt,
    pricesLoading,
    refreshPrices,
  } = useMarketData();
  const companyName = (symbol: string) =>
    companies.find((c) => c.symbol === symbol)?.name || symbol;
  const [modalOpen, setModalOpen] = useState(false);
  const [wishlistModalOpen, setWishlistModalOpen] = useState(false);
  const [editSymbol, setEditSymbol] = useState<string | null>(null);

  const styles = useMemo(() => makeStyles(colors, typography, shadow), [colors, typography, shadow]);

  const total = totalYearlyDividend(portfolio);
  const next = nextDividend(portfolio);

  // Keep prices fresh: fetch on mount + every 15 min for every held symbol.
  const heldSymbols = useMemo(() => portfolio.map((h) => h.symbol), [portfolio]);
  usePriceRefresh(heldSymbols);

  // Pull-to-refresh: triggers an immediate price fetch for currently held
  // symbols. Inside `refreshPrices` we already coalesce overlapping calls
  // and skip the network entirely when the BVB is closed.
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshPrices(heldSymbols);
    } finally {
      setRefreshing(false);
    }
  }, [refreshPrices, heldSymbols]);

  const pricesStatus = useMemo(() => {
    if (pricesLoading) return t.home.pricesLoading;
    if (!pricesUpdatedAt) return null;
    const diffMin = Math.max(0, Math.round((Date.now() - Date.parse(pricesUpdatedAt)) / 60000));
    if (diffMin < 1) return t.home.pricesUpdatedJustNow;
    if (diffMin < 60) return t.home.pricesUpdatedMinutes(diffMin);
    return t.home.pricesUpdatedHours(Math.floor(diffMin / 60));
  }, [pricesLoading, pricesUpdatedAt, t]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || pricesLoading}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <View style={styles.headerRow}>
          <Text style={styles.header}>{t.home.title}</Text>
          <SettingsButton />
        </View>

        <View style={styles.summary}>
          <View style={styles.card}>
            <Text style={styles.cardLabel} numberOfLines={2}>
              {t.home.estimatedYearly}
            </Text>
            <Text
              style={styles.cardValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {formatRON(total)}
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardLabel} numberOfLines={2}>
              {t.home.nextDividend}
            </Text>
            {next ? (
              <>
                <Text style={styles.cardValue} numberOfLines={1}>
                  {next.symbol}
                </Text>
                <Text style={styles.cardSub} numberOfLines={1}>
                  {next.paymentDate}
                </Text>
              </>
            ) : (
              <Text style={styles.cardSub}>{t.home.noneUpcoming}</Text>
            )}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>{t.home.holdings}</Text>
            {pricesStatus && <Text style={styles.pricesStatus}>{pricesStatus}</Text>}
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setModalOpen(true)}>
            <Text style={styles.addBtnText}>{t.home.add}</Text>
          </TouchableOpacity>
        </View>

        {portfolio.length === 0 ? (
          <Text style={styles.empty}>{t.home.noHoldings}</Text>
        ) : (
          portfolio.map((item) => {
            const price = getPriceFor(item.symbol);
            const value = portfolioValue(item);
            const div = getDividendFor(item.symbol);
            return (
              <View key={item.symbol} style={styles.row}>
                <View style={{ flex: 1, paddingRight: spacing.sm }}>
                  <Text style={styles.symbol} numberOfLines={1}>
                    {item.symbol}
                  </Text>
                  <Text style={styles.name} numberOfLines={1}>
                    {companyName(item.symbol)}
                  </Text>
                  <Text style={styles.meta} numberOfLines={1}>
                    {item.shares} {t.home.shares}
                    {typeof price === 'number'
                      ? ` · ${t.home.pricePrefix} ${price.toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${t.home.perShare}`
                      : div
                        ? ` · ${formatDividend(div.dividendPerShare)} ${t.home.perShare}`
                        : ''}
                  </Text>
                </View>
                <View style={styles.amountCol}>
                  <Text
                    style={styles.amount}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {value !== null ? formatRON(value) : t.home.priceUnavailable}
                  </Text>
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => setEditSymbol(item.symbol)}
                    >
                      <Text style={styles.edit}>{t.home.edit}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => removeHolding(item.symbol)}
                    >
                      <Text style={styles.remove}>{t.home.remove}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={[styles.sectionHeader, { marginTop: spacing.xl }]}>
          <Text style={styles.sectionTitle}>{t.home.wishlist}</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setWishlistModalOpen(true)}
          >
            <Text style={styles.addBtnText}>{t.home.add}</Text>
          </TouchableOpacity>
        </View>
        {favorites.length === 0 ? (
          <Text style={styles.empty}>{t.home.noFavorites}</Text>
        ) : (
          favorites.map((s) => (
            <View key={s} style={styles.favRow}>
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <Text style={styles.symbol} numberOfLines={1}>
                  {s}
                </Text>
                <Text style={styles.name} numberOfLines={1}>
                  {companyName(s)}
                </Text>
              </View>
              <TouchableOpacity style={styles.actionBtn} onPress={() => toggleFavorite(s)}>
                <Text style={styles.remove}>{t.home.remove}</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <AddCompanyModal visible={modalOpen} onClose={() => setModalOpen(false)} />
      <AddCompanyModal
        visible={wishlistModalOpen}
        onClose={() => setWishlistModalOpen(false)}
        mode="wishlist"
      />
      <EditSharesModal
        visible={editSymbol !== null}
        symbol={editSymbol}
        onClose={() => setEditSymbol(null)}
      />
    </SafeAreaView>
  );
};

const makeStyles = (colors: any, typography: any, shadow: any) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    scroll: { flex: 1 },
    container: {
      padding: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    header: typography.h1,
    summary: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
    card: {
      flex: 1,
      backgroundColor: colors.card,
      padding: spacing.lg,
      borderRadius: radius.lg,
      ...shadow,
    },
    cardLabel: { ...typography.sectionLabel, marginBottom: spacing.sm },
    cardValue: {
      fontSize: fs(20),
      fontWeight: '700',
      color: colors.text,
      letterSpacing: -0.3,
    },
    cardSub: { ...typography.meta, marginTop: spacing.xs },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    sectionTitle: typography.sectionLabel,
    pricesStatus: {
      fontSize: fs(11),
      color: colors.textFaint,
      marginTop: 2,
      letterSpacing: 0.2,
    },
    addBtn: {
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.pill,
    },
    addBtnText: { color: '#fff', fontWeight: '700', fontSize: fs(13), letterSpacing: 0.2 },
    row: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      padding: spacing.md,
      borderRadius: radius.lg,
      marginBottom: spacing.sm,
      ...shadow,
    },
    favRow: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      padding: spacing.md,
      borderRadius: radius.lg,
      marginBottom: spacing.sm,
      alignItems: 'center',
      ...shadow,
    },
    amountCol: { alignItems: 'flex-end', flexShrink: 0, maxWidth: '45%' },
    symbol: { fontSize: fs(15), fontWeight: '700', color: colors.text, letterSpacing: 0.2 },
    name: { fontSize: fs(12), color: colors.textMuted, marginTop: 2 },
    meta: { fontSize: fs(11), color: colors.textFaint, marginTop: spacing.xs },
    amount: { fontSize: fs(15), fontWeight: '700', color: colors.success, letterSpacing: -0.2 },
    actions: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
    actionBtn: {
      paddingVertical: 4,
      paddingHorizontal: 8,
      borderRadius: radius.sm,
      backgroundColor: colors.chipBg,
    },
    edit: { color: colors.primary, fontSize: fs(11), fontWeight: '600' },
    remove: { color: colors.danger, fontSize: fs(11), fontWeight: '600' },
    empty: {
      color: colors.textFaint,
      padding: spacing.lg,
      textAlign: 'center',
      fontSize: fs(13),
    },
  });
