import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  activeFiltersCount?: number;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher une recette ou un ingrédient…',
  onFilterPress,
  activeFiltersCount = 0,
}: SearchBarProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const shadowStyle = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  return (
    <View style={[styles.row, { gap: spacing.sm }]}>
      <View
        style={[
          styles.container,
          shadowStyle,
          {
            backgroundColor: colors.surface,
            borderColor: isFocused ? colors.primary : colors.border,
            borderWidth: isFocused ? 1.5 : 1,
            borderRadius: radius.lg,
            paddingHorizontal: spacing.md - 2,
          },
        ]}
      >
        <Search
          size={18}
          color={isFocused ? colors.primary : colors.textMuted}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text, marginLeft: spacing.sm }]}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel={placeholder}
        />
        {value.length > 0 ? (
          <Pressable
            onPress={() => onChangeText('')}
            accessibilityRole="button"
            accessibilityLabel="Effacer la recherche"
            hitSlop={10}
            style={styles.clearButton}
          >
            <X size={16} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {onFilterPress ? (
        <Pressable
          onPress={onFilterPress}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir les filtres"
          style={({ pressed }) => [
            styles.filterButton,
            shadowStyle,
            {
              backgroundColor:
                activeFiltersCount > 0 ? colors.primary : colors.surface,
              borderColor:
                activeFiltersCount > 0 ? colors.primary : colors.border,
              borderRadius: radius.lg,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <SlidersHorizontal
            size={19}
            color={activeFiltersCount > 0 ? colors.primaryText : colors.text}
          />
          {activeFiltersCount > 0 ? (
            <View
              style={[
                styles.filterBadge,
                { backgroundColor: colors.accent },
              ]}
            >
              <AppText variant="label" color="#1F1A17" style={styles.badgeText}>
                {activeFiltersCount}
              </AppText>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 11,
  },
  clearButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButton: {
    width: 48,
    height: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
  },
});
