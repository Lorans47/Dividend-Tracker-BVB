import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Company } from '../types';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { useMarketData } from '../context/MarketDataContext';
import { radius, spacing } from '../theme';
import { fs } from '../responsive';

type Props = {
  onSelect: (company: Company | null) => void;
  placeholder?: string;
  initialValue?: string;
};

export const CompanyAutocomplete: React.FC<Props> = ({
  onSelect,
  placeholder,
  initialValue = '',
}) => {
  const { t } = useT();
  const { colors, shadow } = useTheme();
  const { companies } = useMarketData();
  const [query, setQuery] = useState(initialValue);
  const [showList, setShowList] = useState(false);
  // Tracks whether `query` currently shows a selected company ("TLV – …").
  // While locked, any keystroke wipes the field entirely so the user
  // doesn't have to backspace through the whole label.
  const [selected, setSelected] = useState<Company | null>(null);
  const styles = useMemo(() => makeStyles(colors, shadow), [colors, shadow]);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return companies
      .filter(
        (c) =>
          c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, companies]);

  const handleSelect = (c: Company) => {
    setSelected(c);
    setQuery(`${c.symbol} – ${c.name}`);
    setShowList(false);
    onSelect(c);
  };

  const handleChangeText = (txt: string) => {
    // If a company is currently locked in and the user modifies the input
    // in any way (typically pressing backspace), clear everything at once
    // and notify the parent that the selection is gone. This both fixes
    // the "stale dividend keeps calculating after clearing the company"
    // bug and removes the need to backspace through the whole label.
    if (selected) {
      setSelected(null);
      setQuery('');
      setShowList(false);
      onSelect(null);
      return;
    }
    setQuery(txt);
    setShowList(true);
    if (!txt) onSelect(null);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={handleChangeText}
        onFocus={() => setShowList(true)}
        placeholder={placeholder ?? t.autocomplete.placeholder}
        placeholderTextColor={colors.textFaint}
        autoCapitalize="characters"
      />
      {showList && matches.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={matches}
            keyExtractor={(item) => item.symbol}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.item} onPress={() => handleSelect(item)}>
                <Text style={styles.symbol}>{item.symbol}</Text>
                <Text style={styles.name}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

const makeStyles = (colors: any, shadow: any) =>
  StyleSheet.create({
    container: { marginBottom: spacing.xs },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      fontSize: fs(14),
      color: colors.text,
    },
    dropdown: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      marginTop: spacing.xs,
      maxHeight: 240,
      overflow: 'hidden',
      ...shadow,
    },
    item: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
    },
    symbol: {
      fontWeight: '700',
      marginRight: spacing.sm,
      width: 56,
      color: colors.text,
      fontSize: fs(13),
      letterSpacing: 0.2,
    },
    name: { color: colors.textMuted, flex: 1, fontSize: fs(13) },
  });
