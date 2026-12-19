import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PayloadPanel } from '../../src/components/PayloadPanel';
import { BracketsOverlay } from '../../src/components/BracketsOverlay';
import { Viewfinder } from '../../src/components/Viewfinder';
import { CircuitPulse } from '../../src/components/CircuitPulse';

const PayloadScreen = () => {
  return (
    <View style={styles.container}>
      <CircuitPulse />
      <Viewfinder />
      <BracketsOverlay />
      <PayloadPanel result={{
        title: "Example Album",
        artist: "Example Artist",
        type: "vinyl",
        year: "2024",
        platforms: [
          { name: "Spotify", url: "https://open.spotify.com" },
          { name: "Apple Music", url: "https://music.apple.com" }
        ]
      }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PayloadScreen;
