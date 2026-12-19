/**
 * CameraScreen
 * Main scan view with camera, brackets, and bottom controls
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Viewfinder } from '../components/Viewfinder';
import type { MediaItem } from '../utils/helpers';

interface CameraScreenProps {
  onScanComplete?: (item: MediaItem) => void;
  onSelectItem?: (item: MediaItem) => void;
  onOpenLibrary?: () => void;
}

export function CameraScreen({ onScanComplete, onSelectItem, onOpenLibrary }: CameraScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Viewfinder
        onScanComplete={onScanComplete}
        onSelectItem={onSelectItem}
        onOpenLibrary={onOpenLibrary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
