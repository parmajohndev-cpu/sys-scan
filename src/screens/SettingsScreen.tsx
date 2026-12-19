/**
 * SettingsScreen
 * Platform preference and format filter settings
 */

import React, { useState, ReactNode } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Switch, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZES } from '../styles/moog-theme';
import { FORMATS, type FormatKey } from '../utils/helpers';

interface SettingsScreenProps {
  onBack?: () => void;
}

type PlatformPref = 'discogs' | 'tmdb' | 'both';

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const [platformPref, setPlatformPref] = useState<PlatformPref>('both');
  const [autoScan, setAutoScan] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [scanSound, setScanSound] = useState(false);
  const [defaultFormat, setDefaultFormat] = useState<FormatKey>('vinyl-lp');

  const RadioOption = ({
    active,
    onPress,
    label,
    value,
  }: {
    active: boolean;
    onPress: () => void;
    label: string;
    value: string;
  }) => (
    <Pressable
      onPress={onPress}
      style={[styles.radioBtn, active && styles.radioBtnActive]}
    >
      <View style={[styles.radioDot, active && styles.radioDotActive]} />
      <Text style={[styles.radioLabel, active && styles.radioLabelActive]}>
        {label}
      </Text>
    </Pressable>
  );

  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={onBack}>
          <Text style={styles.backBtn}>← BACK</Text>
        </Pressable>
        <Text style={styles.headerTitle}>SETTINGS</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        {/* Platform Preference */}
        <Section title="SOURCE PREFERENCE">
          <RadioOption
            active={platformPref === 'discogs'}
            onPress={() => setPlatformPref('discogs')}
            label="DISCOGS"
            value="discogs"
          />
          <RadioOption
            active={platformPref === 'tmdb'}
            onPress={() => setPlatformPref('tmdb')}
            label="TMDB"
            value="tmdb"
          />
          <RadioOption
            active={platformPref === 'both'}
            onPress={() => setPlatformPref('both')}
            label="BOTH"
            value="both"
          />
        </Section>

        {/* Default Format */}
        <Section title="DEFAULT SCAN FORMAT">
          <View style={styles.formatRow}>
            {FORMATS.map((f) => (
              <Pressable
                key={f.key}
                onPress={() => setDefaultFormat(f.key)}
                style={[
                  styles.formatChip,
                  defaultFormat === f.key && styles.formatChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.formatChipText,
                    defaultFormat === f.key && styles.formatChipTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Section>

        {/* Toggles */}
        <Section title="SCAN BEHAVIOR">
          <ToggleRow
            label="AUTOMATIC SCAN"
            desc="Scan on camera focus lock"
            value={autoScan}
            onToggle={setAutoScan}
          />
          <ToggleRow
            label="HAPTIC FEEDBACK"
            desc="Vibrate on scan match"
            value={hapticFeedback}
            onToggle={setHapticFeedback}
          />
          <ToggleRow
            label="SCAN SOUND"
            desc="Play beep on match"
            value={scanSound}
            onToggle={setScanSound}
          />
        </Section>

        {/* About */}
        <Section title="ABOUT">
          <Text style={styles.aboutLabel}>VERSION</Text>
          <Text style={styles.aboutValue}>1.0.0 (build 20261217)</Text>
          <Text style={styles.aboutLabel}>TECH STACK</Text>
          <Text style={styles.aboutValue}>React Native + Expo</Text>
          <Text style={styles.aboutLabel}>DATABASES</Text>
          <Text style={styles.aboutValue}>Discogs API, TMDB API</Text>
          <Text style={styles.aboutLabel}>LOCAL STORAGE</Text>
          <Text style={styles.aboutValue}>SQLite (expo-sqlite)</Text>
          <Text style={styles.aboutLabel}>AI ENGINE</Text>
          <Text style={styles.aboutValue}>Google Gemini API</Text>
        </Section>
      </View>
    </SafeAreaView>
  );
}

interface SectionProps {
  title: string;
  children: ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

interface ToggleRowProps {
  label: string;
  desc?: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}

function ToggleRow({ label, desc, value, onToggle }: ToggleRowProps) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleText}>
        <Text style={styles.toggleLabel}>{label}</Text>
        {desc && <Text style={styles.toggleDesc}>{desc}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.bgTertiary, true: COLORS.accentDim }}
        thumbColor={value ? COLORS.accent : COLORS.textSecondary}
      />
    </View>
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
    backgroundColor: COLORS.bgSecondary,
  },
  backBtn: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.accent,
  },
  headerTitle: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.accent,
    letterSpacing: 3,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  section: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bgTertiary,
  },
  sectionTitle: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.accent,
    letterSpacing: 2,
    marginBottom: SPACING.sm,
  },
  radioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  radioBtnActive: {
    backgroundColor: COLORS.accentDim,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 2,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
  },
  radioDotActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accent,
  },
  radioLabel: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.textSecondary,
  },
  radioLabelActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  formatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  formatChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 2,
    backgroundColor: COLORS.bgTertiary,
  },
  formatChipActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentDim,
  },
  formatChipText: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.tiny,
    color: COLORS.textSecondary,
  },
  formatChipTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  toggleText: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  toggleLabel: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.textPrimary,
  },
  toggleDesc: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  aboutLabel: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.micro,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginTop: SPACING.sm,
  },
  aboutValue: {
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.small,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
