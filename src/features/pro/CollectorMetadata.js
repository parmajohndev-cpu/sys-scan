/**
 * SYS.SCAN — Collector-Level Metadata Feature
 *
 * Features:
 *  - Barcode scanning (expo-barcode-scanner / expo-camera)
 *  - Catalog number auto-parsing
 *  - Discogs auto-sync lookup
 *  - Enhanced metadata display
 */

import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { searchDiscogsRelease, getDiscogsImageUrl } from '../../database/discogs';
import { updateScan } from '../../database';
import { usePro } from './ProContext';
import { saveScan } from '../../database';

/**
 * Collector Metadata Panel
 * Shows enhanced metadata fields and Discogs sync button.
 */
export default function CollectorMetadata({ scan, onSave, onScanAdded }) {
  const { isPro } = usePro();

  const [barcode, setBarcode] = React.useState(scan?.barcode || '');
  const [catalogNumber, setCatalogNumber] = React.useState(scan?.catalogNumber || '');
  const [syncing, setSyncing] = React.useState(false);
  const [scanning, setScanning] = React.useState(false);

  async function handleBarcodeChange(text) {
    setBarcode(text);
  }

  async function handleCatalogChange(text) {
    setCatalogNumber(text);
  }

  async function saveMetadata() {
    if (!scan) return;
    try {
      await updateScan(scan.id, {
        barcode,
        catalogNumber,
      });
      onSave && onSave({ barcode, catalogNumber });
    } catch (err) {
      Alert.alert('Error', 'Failed to save metadata');
    }
  }

  async function syncWithDiscogs() {
    if (!scan || !scan.title || !scan.artist) return;
    if (!isPro) {
      Alert.alert('Pro Feature', 'Discogs sync requires a Pro subscription');
      return;
    }

    setSyncing(true);
    try {
      const result = await searchDiscogsRelease(scan.title, scan.artist);
      if (result) {
        const updates = {
          discogsId: result.id || scan.discogsId,
          year: result.year || scan.year,
          label: result.label || scan.label,
          format: result.format || scan.format,
          coverArtUrl: getDiscogsImageUrl(result.image, '300x300') || scan.coverArtUrl,
          synced: 1,
        };
        await updateScan(scan.id, updates);
        Alert.alert('Sync Complete', 'Updated from Discogs');
      } else {
        Alert.alert('No Match', 'No matching release found on Discogs');
      }
    } catch (err) {
      Alert.alert('Sync Failed', 'Could not reach Discogs API');
    }
    setSyncing(false);
  }

  async function scanBarcode() {
    if (!isPro) {
      Alert.alert('Pro Feature', 'Barcode scanning requires a Pro subscription');
      return;
    }

    setScanning(true);
    // In production, use expo-barcode-scanner:
    // const { status } = await BarcodeScanner.requestPermissionsAsync();
    // if (status !== 'granted') { Alert.alert('Permission denied'); return; }
    // const result = await BarcodeScanner.scanAsync();
    // if (result.data) { setBarcode(result.data); }

    // Simulated scan for now
    Alert.alert(
      'Barcode Scanner',
      'Barcode scanner would open here. In a real build, this uses expo-barcode-scanner.',
      [{ text: 'OK' }]
    );
    setScanning(false);
  }

  // ─── Pro-locked state ────────────────────────────────────────────────

  if (!isPro) {
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>🏷️ Collector Metadata</Text>
          <Text style={styles.lockedBadge}>🔒 Pro</Text>
        </View>
        <Text style={styles.desc}>
          Access barcode scanning, catalog number parsing, and Discogs sync.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>🏷️ Collector Metadata</Text>

      {/* Barcode */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Barcode / EAN</Text>
        <View style={styles.barcodeRow}>
          <TextInput
            style={styles.barcodeInput}
            value={barcode}
            onChangeText={handleBarcodeChange}
            placeholder="Scan or enter barcode"
            keyboardType="numeric"
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.scanButton} onPress={scanBarcode}>
            <Text style={styles.scanButtonText}>📷</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Catalog Number */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Catalog Number</Text>
        <TextInput
          style={styles.textInput}
          value={catalogNumber}
          onChangeText={handleCatalogChange}
          placeholder="e.g. CL 1355"
          autoCapitalize="characters"
        />
      </View>

      {/* Discogs Sync */}
      <View style={styles.fieldGroup}>
        <View style={styles.syncRow}>
          <View style={styles.syncInfo}>
            <Text style={styles.syncLabel}>Discogs Sync</Text>
            <Text style={styles.syncDesc}>
              Auto-fill metadata from Discogs database
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.syncBtn, syncing && styles.syncBtnDisabled]}
            onPress={syncWithDiscogs}
            disabled={syncing}
          >
            {syncing ? (
              <Text style={styles.syncBtnText}>Syncing...</Text>
            ) : (
              <Text style={styles.syncBtnText}>Sync ↗</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Save */}
      <TouchableOpacity style={styles.saveButton} onPress={saveMetadata}>
        <Text style={styles.saveButtonText}>Save Metadata</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 16 },
  lockedBadge: { color: '#ff5252', fontSize: 12, backgroundColor: '#ff525222', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  desc: { color: '#666', fontSize: 13, marginBottom: 16 },
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { color: '#888', fontSize: 12, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  barcodeRow: { flexDirection: 'row', alignItems: 'center' },
  barcodeInput: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  scanButton: {
    marginLeft: 8,
    backgroundColor: '#00c8ff',
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanButtonText: { fontSize: 20 },
  textInput: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  syncRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  syncInfo: { flex: 1 },
  syncLabel: { color: '#fff', fontSize: 14, fontWeight: '600' },
  syncDesc: { color: '#555', fontSize: 12, marginTop: 2 },
  syncBtn: {
    backgroundColor: '#00c8ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  syncBtnDisabled: { opacity: 0.5 },
  syncBtnText: { color: '#000', fontSize: 13, fontWeight: '600' },
  saveButton: {
    backgroundColor: '#00c8ff',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: { color: '#000', fontSize: 14, fontWeight: '600' },
});
