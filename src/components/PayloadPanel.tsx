/**
 * PayloadPanel Component
 * Slide-up panel showing scan match data
 * With streaming CTA, close, and rescan buttons
 */

import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
  interpolate,
} from 'react-native-reanimated';
import { COLORS, SPACING, FONT_SIZES } from '../styles/moog-theme';
import type { MediaItem } from '../utils/helpers';

export interface PayloadPanelRef {
  open: () => void;
  close: () => void;
}

interface PayloadPanelProps {
  visible: boolean;
  item: MediaItem | null;
  onClose: () => void;
  onRescan: () => void;
}

export const PayloadPanel = forwardRef<PayloadPanelRef, PayloadPanelProps>(
  ({ visible, item, onClose, onRescan }, ref) => {
    const translateY = useSharedValue(100);
    const opacity = useSharedValue(0);

    useImperativeHandle(ref, () => ({
      open: () => {
        translateY.value = withTiming(0, { duration: 400 });
        opacity.value = withTiming(1, { duration: 300 });
      },
      close: () => {
        translateY.value = withTiming(100, { duration: 300 });
        opacity.value = withTiming(0, { duration: 200 });
      },
    }));

    // Control visibility
    useEffect(() => {
      if (visible) {
        translateY.value = withTiming(0, { duration: 400 });
        opacity.value = withTiming(1, { duration: 300 });
      } else {
        translateY.value = withTiming(100, { duration: 300 });
        opacity.value = withTiming(0, { duration: 200 });
      }
    }, [visible, translateY, opacity]);

    const panelStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    }));

    const scoreColor =
      item?.matchScore && item.matchScore >= 80
        ? COLORS.green
        : item?.matchScore && item.matchScore >= 60
          ? COLORS.yellow
          : COLORS.accent;

    const scorePct = item?.matchScore ?? 0;

    if (!item || !visible) {
      return null;
    }

    return (
      <Animated.View style={[styles.container, panelStyle]}>
        {/* Backdrop */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        {/* Panel content */}
        <View style={styles.panel}>
          {/* Header bar */}
          <View style={styles.header}>
            <Text style={styles.headerLabel}>MATCH DATA</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </Pressable>
          </View>

          {/* Cover / Poster */}
          {item.coverUrl ? (
            <Image
              source={{ uri: item.coverUrl }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.coverPlaceholder}>
              <Text style={styles.coverPlaceholderText}>
                {item.title?.charAt(0)}
              </Text>
            </View>
          )}

          {/* Title & Artist */}
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.artist}>{item.artist}</Text>

          {/* Metadata row */}
          <View style={styles.metaRow}>
            <View style={styles.metaBadge}>
              <Text style={styles.metaText}>{item.format?.toUpperCase()}</Text>
            </View>
            {item.year && (
              <Text style={styles.metaText}>{item.year}</Text>
            )}
            <Text
              style={[
                styles.metaText,
                { color: COLORS.textMuted },
              ]}
            >
              {item.source.toUpperCase()}
            </Text>
          </View>

          {/* Match Score */}
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>MATCH</Text>
            <View style={styles.scoreBar}>
              <Animated.View
                style={[
                  styles.scoreFill,
                  {
                    width: `${scorePct}%`,
                    backgroundColor: scoreColor,
                  },
                ]}
              />
            </View>
            <Text
              style={[
                styles.scoreValue,
                { color: scoreColor },
              ]}
            >
              {scorePct}%
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            <Pressable style={styles.ctaButton}>
              <Text style={styles.ctaText}>▶ STREAM</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={onRescan}>
              <Text style={styles.secondaryText}>↻ RESCAN</Text>
            </Pressable>
          </View>

          {/* Scan ID footer */}
          <Text style={styles.scanId}>
            {item.id?.toUpperCase()}
          </Text>
        </View>
      </Animated.View>
    );
  },
);

PayloadPanel.displayName = 'PayloadPanel';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 50,
  },
  panel: {
    margin: 16,
    marginBottom: 90,
    backgroundColor: COLORS.bgPanel,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    maxHeight: '55%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerLabel: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.accent,
    letterSpacing: 2,
  },
  closeBtn: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
  },
  coverImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.bgTertiary,
  },
  coverPlaceholder: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.bgTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  coverPlaceholderText: {
    fontFamily: 'monospace',
    fontSize: 64,
    color: COLORS.textMuted,
  },
  title: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.large,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  artist: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.accent,
    marginBottom: SPACING.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  metaBadge: {
    backgroundColor: COLORS.accentDim,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 2,
  },
  metaText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.textSecondary,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  scoreLabel: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  scoreBar: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.bgTertiary,
    borderRadius: 2,
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: 2,
  },
  scoreValue: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
    minWidth: 40,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  ctaButton: {
    flex: 1,
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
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
    paddingVertical: 12,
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
  scanId: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
    textAlign: 'center',
    letterSpacing: 1,
  },
});
