/**
 * CircuitPulse Component
 * Decorative circuit-board pulse animation along edges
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

interface CircuitPulseProps {
  speed?: number;
  color?: string;
}

export function CircuitPulse({ speed = 2000, color = '#00ff41' }: CircuitPulseProps) {
  const pulseValue = useSharedValue(0);

  React.useEffect(() => {
    pulseValue.value = withRepeat(
      withSequence(
        withTiming(1, { duration: speed / 2 }),
        withTiming(0, { duration: speed / 2 }),
      ),
      -1,
      false,
    );
  }, [pulseValue, speed]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulseValue.value, [0, 1], [0.1, 0.8]),
  }));

  const dimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulseValue.value, [0, 1], [0.3, 0.5]),
  }));

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Top circuit line */}
      <Animated.View style={[styles.circuitLine, styles.topLine, pulseStyle]} />
      <Animated.View style={[styles.circuitNode, styles.topNode1, pulseStyle]} />
      <Animated.View style={[styles.circuitNode, styles.topNode2, dimStyle]} />
      {/* Bottom circuit line */}
      <Animated.View style={[styles.circuitLine, styles.bottomLine, dimStyle]} />
      <Animated.View style={[styles.circuitNode, styles.bottomNode1, pulseStyle]} />
      <Animated.View style={[styles.circuitNode, styles.bottomNode2, pulseStyle]} />
      {/* Left circuit line */}
      <Animated.View style={[styles.circuitLine, styles.leftLine, dimStyle]} />
      <Animated.View style={[styles.circuitNode, styles.leftNode1, dimStyle]} />
      {/* Right circuit line */}
      <Animated.View style={[styles.circuitLine, styles.rightLine, pulseStyle]} />
      <Animated.View style={[styles.circuitNode, styles.rightNode1, pulseStyle]} />
      {/* Horizontal accent traces */}
      <View style={styles.traceH1}><Animated.View style={[StyleSheet.absoluteFill, dimStyle]} /></View>
      <View style={styles.traceH2}><Animated.View style={[StyleSheet.absoluteFill, pulseStyle]} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  circuitLine: {
    position: 'absolute',
    backgroundColor: '#00ff41',
  },
  circuitNode: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#00ff41',
  },
  topLine: { top: 80, left: '20%', width: '15%', height: 1 },
  topNode1: { top: 78, left: '35%' },
  topNode2: { top: 78, left: '30%' },
  bottomLine: { bottom: 80, right: '25%', width: '12%', height: 1 },
  bottomNode1: { bottom: 78, right: '37%' },
  bottomNode2: { bottom: 78, right: '25%' },
  leftLine: { left: 30, top: '35%', width: 1, height: '10%' },
  leftNode1: { left: 28, top: '39%' },
  rightLine: { right: 30, bottom: '30%', width: 1, height: '12%' },
  rightNode1: { right: 28, bottom: '33%' },
  traceH1: { position: 'absolute', top: '50%', left: '15%', width: '8%', height: 1, backgroundColor: '#2a2a2a' },
  traceH2: { position: 'absolute', top: '52%', right: '15%', width: '10%', height: 1, backgroundColor: '#2a2a2a' },
});
