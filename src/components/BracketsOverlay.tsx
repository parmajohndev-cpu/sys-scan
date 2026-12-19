/**
 * BracketsOverlay Component
 * Corner brackets that frame the scan region with glow animation
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

const BRACKET_THICKNESS = 3;
const BRACKET_LENGTH = 40;
const BRACKET_MARGIN = 20;

interface BracketsOverlayProps {
  cornerSize?: number;
  color?: string;
  glowIntensity?: number;
}

export function BracketsOverlay({
  cornerSize = BRACKET_LENGTH,
  color = '#e85d04',
  glowIntensity = 0.6,
}: BracketsOverlayProps) {
  const glowValue = useSharedValue(0);

  React.useEffect(() => {
    glowValue.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.3, { duration: 1500 }),
      ),
      -1,
      false,
    );
  }, [glowValue]);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: interpolate(glowValue.value, [0, 1], [0.1, glowIntensity]),
    shadowRadius: interpolate(glowValue.value, [0, 1], [2, 12]),
  }));

  const bracketColor = color;

  return (
    <Animated.View style={[styles.overlay, glowStyle]} pointerEvents="none">
      {/* Top-left: horizontal right, then vertical down */}
      <View style={[styles.bracket, styles.topLeftH, { width: cornerSize, height: BRACKET_THICKNESS, borderColor: bracketColor }]} />
      <View style={[styles.bracket, styles.topLeftV, { width: BRACKET_THICKNESS, height: cornerSize, borderColor: bracketColor }]} />
      {/* Top-right: horizontal left, then vertical down */}
      <View style={[styles.bracket, styles.topRightH, { width: cornerSize, height: BRACKET_THICKNESS, borderColor: bracketColor }]} />
      <View style={[styles.bracket, styles.topRightV, { width: BRACKET_THICKNESS, height: cornerSize, borderColor: bracketColor }]} />
      {/* Bottom-left: horizontal right, then vertical up */}
      <View style={[styles.bracket, styles.bottomLeftH, { width: cornerSize, height: BRACKET_THICKNESS, borderColor: bracketColor }]} />
      <View style={[styles.bracket, styles.bottomLeftV, { width: BRACKET_THICKNESS, height: cornerSize, borderColor: bracketColor }]} />
      {/* Bottom-right: horizontal left, then vertical up */}
      <View style={[styles.bracket, styles.bottomRightH, { width: cornerSize, height: BRACKET_THICKNESS, borderColor: bracketColor }]} />
      <View style={[styles.bracket, styles.bottomRightV, { width: BRACKET_THICKNESS, height: cornerSize, borderColor: bracketColor }]} />

      {/* Corner dots */}
      <View style={[styles.dot, styles.dotTL, { backgroundColor: bracketColor }]} />
      <View style={[styles.dot, styles.dotTR, { backgroundColor: bracketColor }]} />
      <View style={[styles.dot, styles.dotBL, { backgroundColor: bracketColor }]} />
      <View style={[styles.dot, styles.dotBR, { backgroundColor: bracketColor }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bracket: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  topLeftH: {
    top: BRACKET_MARGIN,
    left: BRACKET_MARGIN,
  },
  topLeftV: {
    top: BRACKET_MARGIN,
    left: BRACKET_MARGIN,
  },
  topRightH: {
    top: BRACKET_MARGIN,
    right: BRACKET_MARGIN,
  },
  topRightV: {
    top: BRACKET_MARGIN,
    right: BRACKET_MARGIN,
  },
  bottomLeftH: {
    bottom: BRACKET_MARGIN,
    left: BRACKET_MARGIN,
  },
  bottomLeftV: {
    bottom: BRACKET_MARGIN,
    left: BRACKET_MARGIN,
  },
  bottomRightH: {
    bottom: BRACKET_MARGIN,
    right: BRACKET_MARGIN,
  },
  bottomRightV: {
    bottom: BRACKET_MARGIN,
    right: BRACKET_MARGIN,
  },
  dot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotTL: {
    top: BRACKET_MARGIN - 3,
    left: BRACKET_MARGIN - 3,
  },
  dotTR: {
    top: BRACKET_MARGIN - 3,
    right: BRACKET_MARGIN - 3,
  },
  dotBL: {
    bottom: BRACKET_MARGIN - 3,
    left: BRACKET_MARGIN - 3,
  },
  dotBR: {
    bottom: BRACKET_MARGIN - 3,
    right: BRACKET_MARGIN - 3,
  },
});
