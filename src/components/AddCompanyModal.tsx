import React, { useMemo, useState } from 'react';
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
import { CompanyAutocomplete } from './CompanyAutocomplete';
import { Company } from '../types';
import { usePortfolio } from '../context/PortfolioContext';
import { useT } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme';
import { fs } from '../responsive';

type Props = {
  visible: boolean;
  onClose: () => void;
  mode?: 'portfolio' | 'wishlist';
};

export const AddCompanyModal: React.FC<Props> = ({ visible, onClose, mode = 'portfolio' }) => {
  const { t } = useT();
  const { colors, typography } = useTheme();
  const { addHolding, toggleFavorite, favorites } = usePortfolio();
  const [selected, setSelected] = useState<Company | null>(null);
  const [shares, setShares] = useState('');
  const wishlistMode = mode === 'wishlist';
  const styles = useMemo(() => makeStyles(colors, typography), [colors, typography]);

  const reset = () => {
    setSelected(null);
    setShares('');
  };

  const handleSave = () => {
    if (!selected) return;
    const n = parseInt(shares, 10);
    if (!isNaN(n) && n > 0) {
      addHolding(selected.symbol, n);
    }
    reset();
    onClose();
  };

  const handleFavorite = () => {
    if (!selected) return;
    if (!favorites.includes(selected.symbol)) toggleFavorite(selected.symbol);
    reset();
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
          <Text style={styles.title}>
            {wishlistMode ? t.modal.addToWishlistTitle : t.modal.addTitle}
          </Text>

          <CompanyAutocomplete onSelect={setSelected} />

          {!wishlistMode && (
            <>
              <Text style={styles.label}>{t.modal.sharesLabel}</Text>
              <TextInput
                style={styles.input}
                value={shares}
                onChangeText={setShares}
                placeholder={t.modal.sharesPlaceholder}
                placeholderTextColor={colors.textFaint}
                keyboardType="number-pad"
              />
            </>
          )}

          <View style={styles.row}>
            {wishlistMode ? (
              <TouchableOpacity style={[styles.btn, styles.primary]} onPress={handleFavorite}>
                <Text style={styles.primaryText}>{t.modal.addToWishlist}</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  style={[styles.btn, styles.secondary]}
                  onPress={handleFavorite}
                >
                  <Text style={styles.secondaryText}>{t.modal.addToWishlist}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.primary]} onPress={handleSave}>
                  <Text style={styles.primaryText}>{t.modal.save}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <TouchableOpacity
            style={styles.cancel}
            onPress={() => {
              reset();
              onClose();
            }}
          >
            <Text style={styles.cancelText}>{t.modal.cancel}</Text>
          </TouchableOpacity>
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
    title: { ...typography.h2, marginBottom: spacing.lg },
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
    cancel: { padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
    cancelText: { color: colors.textMuted, fontSize: fs(13) },
  });
