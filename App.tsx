/**
 * App.tsx - SYS.SCAN Entry Point
 * React Navigation stack with Camera default, Library modal overlay
 */

import React, { useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CameraScreen } from './src/screens/CameraScreen';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { PayloadScreen } from './src/screens/PayloadScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { COLORS } from './src/styles/moog-theme';
import type { MediaItem } from './src/utils/helpers';

const Stack = createStackNavigator();

export default function App() {
  const [libraryItems, setLibraryItems] = useState<MediaItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  const handleScanComplete = useCallback((item: MediaItem) => {
    setLibraryItems((prev) => [item, ...prev]);
  }, []);

  const handleSelectItem = useCallback((item: MediaItem) => {
    setSelectedItem(item);
  }, []);

  const navigationRef = React.useRef<any>(null);

  return (
    <SafeAreaProvider>
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            background: COLORS.bg,
            card: COLORS.bg,
            border: COLORS.border,
            text: COLORS.textPrimary,
            primary: COLORS.accent,
            notification: COLORS.bg,
          },
        }}
      >
      <StatusBar style="light" />
        <Stack.Navigator
          initialRouteName="Camera"
          screenOptions={{
            headerShown: false,
            gestureEnabled: true,
            cardStyle: {
              backgroundColor: COLORS.bg,
            },
          }}
        >
          <Stack.Screen name="Camera">
            {() => (
              <CameraScreen
                onScanComplete={handleScanComplete}
                onSelectItem={handleSelectItem}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Library">
            {() => (
              <LibraryScreen
                items={libraryItems}
                onSelectItem={handleSelectItem}
                onClose={() => navigationRef.current?.navigate('Camera')}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Payload" options={{ presentation: 'modal' }}>
            {() => (
              selectedItem ? (
                <PayloadScreen
                  item={selectedItem}
                  onBack={() => navigationRef.current?.goBack()}
                />
              ) : null
            )}
          </Stack.Screen>

          <Stack.Screen name="Settings" options={{ presentation: 'modal' }}>
            {() => <SettingsScreen onBack={() => navigationRef.current?.goBack()} />}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
