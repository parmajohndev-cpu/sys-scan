/**
 * PayloadScreen
 * Standalone view for a single scanned match
 */

import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZES } from '../styles/moog-theme';
import type { MediaItem } from '../utils/helpers';

interface PayloadScreenProps {
  item: MediaItem;
  onBack?: () => void;
}

export function PayloadScreen({ item, onBack }: PayloadScreenProps) {
  const scoreColor =
    item.matchScore >= 80
      ? COLORS.green
      : item.matchScore >= 60
        ? COLORS.yellow
        : COLORS.accent;

  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={onBack}>
          <Text style={styles.backBtn}>← BACK</Text>
        </Pressable>
        <Text style={styles.headerTitle}>PAYLOAD DATA</Text>
        <Text style={styles.scanId}>{item.id?.toUpperCase()}</Text>
      </View>

      {/* Cover */}
      {item.coverUrl ? (
        <Image
          source={{ uri: item.coverUrl }}
          style={styles.cover}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Text style={styles.coverLetter}>{item.title.charAt(0)}</Text>
        </View>
      )}

      {/* Title & Artist */}
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.artist}>{item.artist}</Text>

      {/* Metadata */}
      <View style={styles.metaRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.format.toUpperCase()}</Text>
        </View>
        {item.year && <Text style={styles.metaText}>{item.year}</Text>}
        <Text style={styles.metaText}>{item.source.toUpperCase()}</Text>
      </View>

      {/* Match Score */}
      <View style={styles.scoreSection}>
        <Text style={styles.scoreLabel}>MATCH SCORE</Text>
        <View style={styles.scoreBar}>
          <View
            style={[
              styles.scoreFill,
              { width: `${item.matchScore}%`, backgroundColor: scoreColor },
            ]}
          />
        </View>
        <Text style={[styles.scoreValue, { color: scoreColor }]}>
          {item.matchScore}%
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable style={styles.ctaButton}>
          <Text style={styles.ctaText}>▶ STREAM / BUY</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>↻ RESCAN</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>↓ SAVE</Text>
        </Pressable>
      </View>

      {/* Full metadata */}
      {item.metadata && Object.keys(item.metadata).length > 0 && (
        <View style={styles.metadataSection}>
          <Text style={styles.metadataTitle}>DETAILED METADATA</Text>
          {Object.entries(item.metadata).map(([key, val]) => (
            <View key={key} style={styles.metaRow}>
              <Text style={styles.metaKey}>{key}:</Text>
              <Text style={styles.metaVal}>{String(val)}</Text>
            </View>
          ))}
        </View>
      )}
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
  },
  backBtn: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.accent,
  },
  headerTitle: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.textMuted,
    letterSpacing: 2,
  },
  scanId: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
  },
  cover: {
    width: '100%',
    height: 240,
    backgroundColor: COLORS.bgTertiary,
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  coverLetter: {
    fontFamily: 'monospace',
    fontSize: 72,
    color: COLORS.textMuted,
  },
  title: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.xlarge,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  artist: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.medium,
    color: COLORS.accent,
    marginTop: SPACING.xs,
    paddingHorizontal: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  badge: {
    backgroundColor: COLORS.accentDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 2,
  },
  badgeText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.accent,
    fontWeight: '700',
  },
  metaText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.textSecondary,
  },
  scoreSection: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  scoreLabel: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: SPACING.xs,
  },
  scoreBar: {
    height: 6,
    backgroundColor: COLORS.bgTertiary,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  scoreFill: {
    height: '100%',
    borderRadius: 3,
  },
  scoreValue: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.large,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  ctaButton: {
    flex: 1,
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 1,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    borderRadius: 6,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  secondaryText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },
  metadataSection: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  metadataTitle: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  metaKey: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.accent,
  },
  metaVal: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.textSecondary,
  },
});
