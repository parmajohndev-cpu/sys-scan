/**
 * Viewfinder Component
 * Full-screen camera viewfinder with scan region indicator
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  Pressable,
} from 'react-native';
import { CameraView } from 'expo-camera';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { BracketsOverlay } from './BracketsOverlay';
import { CircuitPulse } from './CircuitPulse';
import { PayloadPanel, type PayloadPanelRef } from './PayloadPanel';
import type { MediaItem } from '../utils/helpers';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const SCAN_REGION_RATIO = 0.55;
const SCAN_REGION_SIZE = SCREEN_W * SCAN_REGION_RATIO;

interface ViewfinderProps {
  onScanComplete?: (item: MediaItem) => void;
  onSelectItem?: (item: MediaItem) => void;
  scanRegion?: { x: number; y: number; width: number; height: number } | null;
  onOpenLibrary?: () => void;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  scanOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    fontFamily: 'monospace',
    fontSize: 11,
    letterSpacing: 2,
    color: 'rgba(0,255,65,0.85)',
    textTransform: 'uppercase',
  },
  scanLine: {
    position: 'absolute',
    width: '80%',
    height: 2,
    backgroundColor: 'rgba(232,93,4,0.6)',
    shadowColor: '#e85d04',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(10,10,10,0.85)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(232,93,4,0.3)',
  },
  formatBtn: {
    fontFamily: 'monospace',
    fontSize: 13,
    fontWeight: '700',
    color: '#e85d04',
    letterSpacing: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e85d04',
    borderRadius: 2,
  },
  libraryBtn: {
    fontFamily: 'monospace',
    fontSize: 13,
    fontWeight: '700',
    color: '#00ff41',
    letterSpacing: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#00ff41',
    borderRadius: 2,
  },
});

export function Viewfinder({ onScanComplete, onSelectItem, onOpenLibrary }: ViewfinderProps) {
  const cameraRef = useRef<CameraView>(null);
  const panelRef = useRef<PayloadPanelRef>(null);
  const [scanning, setScanning] = React.useState(true);
  const [formatIndex, setFormatIndex] = React.useState(0);
  const [showPanel, setShowPanel] = React.useState(false);
  const [lastItem, setLastItem] = React.useState<MediaItem | null>(null);

  const scanLineY = useSharedValue(0);

  const cycleFormat = () => {
    setFormatIndex((prev) => (prev + 1) % 6);
  };

  // Animate scan line
  useEffect(() => {
    scanLineY.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000 }),
        withTiming(0, { duration: 2000 }),
      ),
      -1,
      false,
    );
  }, [scanLineY]);

  const scanLineStyle = useAnimatedStyle(() => ({
    top: `${interpolate(scanLineY.value, [0, 1], [10, 85])}%`,
    opacity: interpolate(scanLineY.value, [0, 0.5, 1], [0.2, 0.6, 0.2]),
  }));

  const statusText = scanning
    ? 'SCANNING'
    : showPanel
      ? 'MATCH FOUND'
      : 'STANDBY';

  const handleCapture = async () => {
    if (!scanning) return;
    setScanning(false);

    // Simulate scan / AI detection
    await new Promise((r) => setTimeout(r, 800));

    const mockItem: MediaItem = {
      id: `scan-${Date.now()}`,
      title: 'Random Access Memories',
      artist: 'Daft Punk',
      year: 2013,
      format: 'vinyl-lp',
      source: 'discogs',
      matchScore: 94,
    };

    setLastItem(mockItem);
    setShowPanel(true);
    setScanning(true);
    onScanComplete?.(mockItem);
  };

  const closePanel = () => {
    setShowPanel(false);
    setLastItem(null);
  };

  const rescan = () => {
    setShowPanel(false);
    setLastItem(null);
  };

  const openLibrary = () => {
    onOpenLibrary?.();
  };

  const formatLabel = ['LP', 'SP', 'MAXI', 'CD', 'CAS', 'DIG'][formatIndex];

  return (
    <View style={styles.container}>
      {/* Camera */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
      />

      {/* Dark overlay with scan region cutout */}
      <View style={styles.scanOverlay}>
        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
          <BracketsOverlay />
          {/* Scan line animation */}
          <Animated.View style={[styles.scanLine, scanLineStyle]} />
          {/* Circuit pulse decoration */}
          <CircuitPulse />
        </View>
      </View>

      {/* Status text */}
      <Text style={styles.statusText}>
        <Text style={{ color: '#e85d04' }}>SYS</Text>
        {'.'}
        <Text style={{ color: '#00ff41' }}>SCAN</Text>
        {'  |  '}
        <Text style={{ color: scanning ? '#00ff41' : '#e85d04' }}>
          {statusText}
        </Text>
      </Text>

      {/* Payload Slide-Up Panel */}
      <PayloadPanel
        ref={panelRef}
        visible={showPanel}
        item={lastItem}
        onClose={closePanel}
        onRescan={rescan}
      />

      {/* Bottom Control Bar */}
      <View style={styles.bottomBar}>
        <Pressable style={styles.formatBtn} onPress={cycleFormat}>
          <Text>{formatLabel}</Text>
        </Pressable>
        <Text style={{ fontFamily: 'monospace', fontSize: 10, color: '#555', letterSpacing: 1 }}>
          SYS.SCAN v1.0
        </Text>
        <Pressable style={styles.libraryBtn} onPress={openLibrary}>
          <Text>LIBRARY</Text>
        </Pressable>
      </View>

      {/* Capture button (tap center to scan) */}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <View style={{ position: 'absolute', bottom: 80, alignSelf: 'center' }}>
          <Pressable
            onPress={handleCapture}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              borderWidth: 2,
              borderColor: '#e85d04',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(232,93,4,0.15)',
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: scanning ? '#e85d04' : '#333',
              }}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
