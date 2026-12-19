/**
 * SYS.SCAN — Custom Tagging & Export Feature
 *
 * Features:
 *  - Custom tags (CRUD per scan)
 *  - Condition tracking
 *  - Purchase price logging
 *  - CSV export (expo-sharing)
 *  - JSON export
 */

import * as React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { exportToCSV, exportToJSON, updateScan } from '../../database';
import { usePro } from './ProContext';

const CONDITION_OPTIONS = ['Mint (NM)', 'Near Mint (NM)', 'Very Good Plus (VG+)', 'Very Good (VG)', 'Good (G)', 'Fair (F)', 'Poor (P)'];

/**
 * Custom Tagging & Export Panel
 */
export default function CustomTagging({ scan, onClose }) {
  const { isPro } = usePro();

  const [tags, setTags] = React.useState(scan?.tags || []);
  const [notes, setNotes] = React.useState(scan?.notes || '');
  const [condition, setCondition] = React.useState(scan?.condition || '');
  const [purchasePrice, setPurchasePrice] = React.useState(scan?.purchasePrice?.toString() || '');
  const [newTag, setNewTag] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  function addTag() {
    const tag = newTag.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setNewTag('');
    }
  }

  function removeTag(tag) {
    setTags(tags.filter((t) => t !== tag));
  }

  async function saveAll() {
    if (!scan) return;
    setSaving(true);
    try {
      await updateScan(scan.id, {
        tags: JSON.stringify(tags),
        notes,
        condition,
        purchasePrice: parseFloat(purchasePrice) || 0,
      });
      Alert.alert('Saved', 'Tags and metadata updated');
    } catch (err) {
      Alert.alert('Error', 'Failed to save');
    }
    setSaving(false);
  }

  async function exportCSV() {
    try {
      const csv = await exportToCSV([scan]);
      const fileUri = FileSystem.cacheDirectory + 'scan_export.csv';
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', UTI: 'public.csv' });
      } else {
        Alert.alert('Export', `CSV saved to: ${fileUri}`);
      }
    } catch (err) {
      Alert.alert('Export Error', err.message);
    }
  }

  async function exportJSON() {
    try {
      const json = await exportToJSON([scan]);
      const fileUri = FileSystem.cacheDirectory + 'scan_export.json';
      await FileSystem.writeAsStringAsync(fileUri, json, { encoding: FileSystem.EncodingType.UTF8 });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'application/json', UTI: 'public.json' });
      } else {
        Alert.alert('Export', `JSON saved to: ${fileUri}`);
      }
    } catch (err) {
      Alert.alert('Export Error', err.message);
    }
  }

  // ─── Pro-locked state ────────────────────────────────────────────────

  if (!isPro) {
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>🏷️ Custom Tagging & Export</Text>
          <Text style={styles.lockedBadge}>🔒 Pro</Text>
        </View>
        <Text style={styles.desc}>
          Create custom tags, track condition and purchase price, and export your collection.
        </Text>
      </View>
    );
  }

  if (!scan) {
    return (
      <View style={styles.container}>
        <Text style={styles.sectionTitle}>🏷️ Custom Tagging & Export</Text>
        <Text style={styles.emptyText}>No scan selected. Tap a scan to edit.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>🏷️ Custom Tagging & Export</Text>

      {/* Tags */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Tags</Text>
        <View style={styles.tagsContainer}>
          {tags.map((tag) => (
            <TouchableOpacity key={tag} style={styles.tagChip} onPress={() => removeTag(tag)}>
              <Text style={styles.tagText}>#{tag}</Text>
              <Text style={styles.tagRemove}>×</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.tagInputRow}>
          <TextInput
            style={styles.tagInput}
            value={newTag}
            onChangeText={setNewTag}
            placeholder="New tag..."
            onSubmitEditing={addTag}
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.addTagButton} onPress={addTag}>
            <Text style={styles.addTagText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Condition */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Condition</Text>
        <View style={styles.conditionRow}>
          {CONDITION_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.conditionChip,
                condition === opt && styles.conditionChipActive,
              ]}
              onPress={() => setCondition(opt)}
            >
              <Text style={[
                styles.conditionText,
                condition === opt && styles.conditionTextActive,
              ]}>
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Purchase Price */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Purchase Price ($)</Text>
        <TextInput
          style={styles.priceInput}
          value={purchasePrice}
          onChangeText={setPurchasePrice}
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
      </View>

      {/* Notes */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Notes</Text>
        <TextInput
          style={styles.notesInput}
          value={notes}
          onChangeText={setNotes}
          placeholder="Collection notes..."
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      {/* Export */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Export</Text>
        <View style={styles.exportRow}>
          <TouchableOpacity style={styles.exportBtn} onPress={exportCSV}>
            <Text style={styles.exportBtnText}>📄 CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportBtn} onPress={exportJSON}>
            <Text style={styles.exportBtnText}>📋 JSON</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Save */}
      <TouchableOpacity style={styles.saveButton} onPress={saveAll} disabled={saving}>
        <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, padding: 16 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '600', marginHorizontal: 16, marginBottom: 16 },
  lockedBadge: { color: '#ff5252', fontSize: 12, backgroundColor: '#ff525222', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  desc: { color: '#666', fontSize: 13, marginBottom: 16 },
  emptyText: { color: '#444', fontSize: 14, textAlign: 'center', padding: 32 },
  fieldGroup: { marginBottom: 20, paddingHorizontal: 16 },
  fieldLabel: { color: '#888', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00c8ff22',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: { color: '#00c8ff', fontSize: 13 },
  tagRemove: { color: '#ff5252', fontSize: 16, marginLeft: 4, fontWeight: 'bold' },
  tagInputRow: { flexDirection: 'row', alignItems: 'center' },
  tagInput: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: 10,
    borderRadius: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  addTagButton: {
    marginLeft: 8,
    backgroundColor: '#00c8ff',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addTagText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
  conditionRow: { flexDirection: 'row', flexWrap: 'wrap' },
  conditionChip: {
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#333',
  },
  conditionChipActive: { backgroundColor: '#00c8ff22', borderColor: '#00c8ff' },
  conditionText: { color: '#888', fontSize: 12 },
  conditionTextActive: { color: '#00c8ff', fontWeight: '600' },
  priceInput: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  notesInput: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#333',
    minHeight: 80,
  },
  exportRow: { flexDirection: 'row', gap: 8 },
  exportBtn: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  exportBtnText: { color: '#ccc', fontSize: 14 },
  saveButton: {
    backgroundColor: '#00c8ff',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    margin: 16,
    marginBottom: 32,
  },
  saveButtonText: { color: '#000', fontSize: 14, fontWeight: '600' },
});
