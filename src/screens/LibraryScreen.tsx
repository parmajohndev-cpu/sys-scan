/**
 * LibraryScreen (Digital Shelf)
 * Grid of covers with filter buttons
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZES } from '../styles/moog-theme';
import { FilterBar } from '../components/FilterBar';
import { MediaGrid } from '../components/MediaGrid';
import type { MediaItem, FormatKey } from '../utils/helpers';
import { getMockItems } from '../utils/helpers';

interface LibraryScreenProps {
  items?: MediaItem[];
  onSelectItem?: (item: MediaItem) => void;
  onClose?: () => void;
}

export function LibraryScreen({ items, onSelectItem, onClose }: LibraryScreenProps) {
  const [activeFilter, setActiveFilter] = useState<FormatKey | 'all'>('all');
  const [libraryItems] = useState<MediaItem[]>(() => getMockItems(12));

  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>DIGITAL SHELF</Text>
        {onClose && (
          <Text style={styles.closeBtn} onPress={onClose}>✕</Text>
        )}
      </View>

      {/* Sub-header with scan count */}
      <View style={styles.subHeader}>
        <Text style={styles.subText}>
          {libraryItems.length} SCANNED ITEMS
        </Text>
      </View>

      {/* Filter Bar */}
      <FilterBar
        activeFormat={activeFilter}
        onFormatChange={setActiveFilter}
      />

      {/* Media Grid */}
      <ScrollView style={styles.gridContainer} showsVerticalScrollIndicator={false}>
        <MediaGrid
          items={libraryItems}
          activeFilter={activeFilter}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.bgSecondary,
  },
  headerTitle: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.accent,
    letterSpacing: 3,
    fontWeight: '700',
  },
  closeBtn: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
  },
  subHeader: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bgTertiary,
    backgroundColor: COLORS.bgSecondary,
  },
  subText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  gridContainer: {
    flex: 1,
  },
});
