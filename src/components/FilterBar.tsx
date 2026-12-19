/**
 * FilterBar Component
 * Format filter buttons for the library grid
 */

import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../styles/moog-theme';
import { FORMATS, type FormatKey } from '../utils/helpers';

interface FilterBarProps {
  activeFormat: FormatKey | 'all';
  onFormatChange: (format: FormatKey | 'all') => void;
}

export function FilterBar({ activeFormat, onFormatChange }: FilterBarProps) {
  const filters = [
    { key: 'all' as const, label: 'ALL' },
    ...FORMATS.map((f) => ({ key: f.key as FormatKey, label: f.label })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {filters.map((f) => {
        const isActive = activeFormat === f.key;
        return (
          <Pressable
            key={f.key}
            onPress={() => onFormatChange(f.key)}
            style={[
              styles.filterBtn,
              isActive && styles.filterBtnActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                isActive && styles.filterTextActive,
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  filterBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 2,
    backgroundColor: COLORS.bgTertiary,
  },
  filterBtnActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentDim,
  },
  filterText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },
  filterTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
});
