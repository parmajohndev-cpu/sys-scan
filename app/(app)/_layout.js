/**
 * SYS.SCAN — Root Layout & Tab Navigator
 *
 * Uses Expo Router file-based routing:
 *  - (app)/_layout.js — root layout with tabs
 *  - (app)/index.js — Library (home)
 *  - (app)/camera.js — Camera scanner
 *  - (app)/settings.js — Settings
 *  - (app)/pro.js — Pro upgrade
 */

import * as React from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { ProProvider } from '../../src/features/pro';
import { usePro } from '../../src/features/pro';

function TabIcon({ name, focused, label }) {
  const icons = {
    library: '📚',
    camera: '📷',
    settings: '⚙️',
    pro: '⭐',
  };

  return (
    <View style={styles.tabIcon}>
      <Text style={[styles.tabIconText, focused && styles.tabIconTextActive]}>
        {icons[name] || '📁'}
      </Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
        {label}
      </Text>
    </View>
  );
}

function TabNavigator() {
  const { isPro } = usePro();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#0a0a0a' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarItemStyle: { backgroundColor: '#0a0a0a' },
        tabBarStyle: {
          backgroundColor: '#0a0a0a',
          borderTopColor: '#1a1a2e',
          borderTopWidth: 1,
          paddingBottom: Platform.OS === 'ios' ? 8 : 4,
          height: Platform.OS === 'ios' ? 88 : 60,
        },
        tabBarActiveTintColor: '#00c8ff',
        tabBarInactiveTintColor: '#555',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Library',
          headerTitle: 'SYS.SCAN',
          tabBarIcon: ({ focused }) => <TabIcon name="library" focused={focused} label="Library" />,
        }}
      />
      <Tabs.Screen
        name="camera"
        options={{
          title: 'Scan',
          headerTitle: 'Camera',
          tabBarIcon: ({ focused }) => <TabIcon name="camera" focused={focused} label="Scan" />,
        }}
      />
      <Tabs.Screen
        name="pro"
        options={{
          title: 'Pro',
          headerTitle: 'Pro Features',
          tabBarIcon: ({ focused }) => <TabIcon name="pro" focused={focused} label="Pro" />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          headerTitle: 'Settings',
          tabBarIcon: ({ focused }) => <TabIcon name="settings" focused={focused} label="Settings" />,
        }}
      />
    </Tabs>
  );
}

export default function RootLayout() {
  return (
    <ProProvider>
      <TabNavigator />
    </ProProvider>
  );
}

const styles = StyleSheet.create({
  tabIcon: { alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  tabIconText: { fontSize: 22 },
  tabIconTextActive: { transform: 'scale(1.1)' },
  tabLabel: { fontSize: 10, color: '#555', marginTop: 2 },
  tabLabelActive: { color: '#00c8ff' },
});
