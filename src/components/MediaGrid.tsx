/**
 * MediaGrid Component
 * Responsive grid of media covers with format badges
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  FlatList,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../styles/moog-theme';
import { type MediaItem, getFormatLabel } from '../utils/helpers';

const { width: SCREEN_W } = Dimensions.get('window');

const GRID_COLS = 2;
const CARD_WIDTH = (SCREEN_W - SPACING.md * 2 - SPACING.sm) / GRID_COLS;
const CARD_HEIGHT = CARD_WIDTH * 1.1;

interface MediaGridProps {
  items: MediaItem[];
  activeFilter?: string;
  onItemPress?: (item: MediaItem) => void;
}

function MediaCard({ item, onPress }: { item: MediaItem; onPress?: () => void }) {
  const [imageLoaded, setImageLoaded] = React.useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.coverContainer}>
        {item.coverUrl ? (
          <Image
            source={{ uri: item.coverUrl }}
            style={[styles.cover, !imageLoaded && styles.coverPlaceholder]}
            resizeMode="cover"
            onLoad={() => setImageLoaded(true)}
          />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Text style={styles.coverLetter}>
              {item.title.charAt(0)}
            </Text>
          </View>
        )}
        {/* Format badge */}
        <View style={styles.formatBadge}>
          <Text style={styles.formatBadgeText}>
            {getFormatLabel(item.format)}
          </Text>
        </View>
      </View>
      <Text style={styles.itemTitle} numberOfLines={1}>
        {item.title}
      </Text>
      <Text style={styles.itemArtist} numberOfLines={1}>
        {item.artist}
      </Text>
      {item.year && (
        <Text style={styles.itemYear}>{item.year}</Text>
      )}
    </View>
  );
}

export function MediaGrid({
  items,
  activeFilter,
  onItemPress,
}: MediaGridProps) {
  const filteredItems =
    activeFilter && activeFilter !== 'all'
      ? items.filter((i) => i.format === activeFilter)
      : items;

  if (filteredItems.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>NO MATCHES</Text>
        <Text style={styles.emptySubtext}>
          {'>'} Try another format filter
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={filteredItems}
      numColumns={GRID_COLS}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <MediaCard
          item={item}
          onPress={() => onItemPress?.(item)}
        />
      )}
      columnWrapperStyle={styles.row}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  row: {
    justifyContent: 'flex-start',
    gap: SPACING.sm,
  },
  card: {
    width: CARD_WIDTH,
    marginBottom: SPACING.md,
  },
  coverContainer: {
    position: 'relative',
    width: '100%',
    height: CARD_HEIGHT,
    backgroundColor: COLORS.bgTertiary,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs,
  },
  cover: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.bgTertiary,
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverLetter: {
    fontFamily: 'monospace',
    fontSize: 48,
    color: COLORS.textMuted,
  },
  formatBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(10,10,10,0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  formatBadgeText: {
    fontFamily: 'monospace',
    fontSize: 8,
    color: COLORS.accent,
    letterSpacing: 0.5,
  },
  itemTitle: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginTop: 4,
  },
  itemArtist: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.accent,
  },
  itemYear: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.large,
    color: COLORS.textMuted,
    letterSpacing: 2,
  },
  emptySubtext: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
});
