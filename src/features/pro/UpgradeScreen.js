/**
 * SYS.SCAN — Pro Subscription / Upgrade Screen
 *
 * Features:
 *  - Pricing tiers display
 *  - 7-day free trial
 *  - In-app purchase integration (react-native-iap)
 *  - Download past purchases
 *  - Subscription status display
 */

import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { usePro, PRO_PLANS } from './ProContext';

/**
 * Upgrade Screen — pricing, trial CTA, and IAP integration.
 */
export default function UpgradeScreen({ onBack }) {
  const { isPro, isTrial, trialDaysRemaining, upgradeToPro, activateTrial, downloadPurchased, isLoading } = usePro();

  const [selectedPlan, setSelectedPlan] = React.useState(PRO_PLANS.MONTHLY);
  const [processing, setProcessing] = React.useState(null);

  async function handlePurchase() {
    if (isPro) return;
    setProcessing(selectedPlan.productId);
    try {
      // In production, integrate react-native-iap:
      // await initConnection();
      // await purchaseSubscription({ sku: selectedPlan.productId });
      // await finishTransaction();
      const success = await upgradeToPro(selectedPlan.productId);
      if (success) {
        Alert.alert(
          'Welcome to Pro! 🎉',
          'You now have full access to all premium features.'
        );
      }
    } catch (err) {
      Alert.alert('Purchase Failed', err.message || 'Could not complete purchase');
    }
    setProcessing(null);
  }

  async function handleTrial() {
    if (isTrial) return;
    try {
      const success = await activateTrial();
      if (success) {
        Alert.alert(
          'Trial Active! 🎉',
          'You have 7 days of full Pro access.'
        );
      }
    } catch (err) {
      Alert.alert('Trial Failed', err.message);
    }
  }

  async function handleDownload() {
    const success = await downloadPurchased();
    if (success) {
      Alert.alert('Purchases Restored', 'Your previous purchase has been restored.');
    }
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#00c8ff" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isPro ? 'PRO ACTIVE' : 'UPGRADE TO PRO'}
        </Text>
      </View>

      {/* Current Status */}
      {isPro && (
        <View style={styles.statusCard}>
          <Text style={styles.statusIcon}>✅</Text>
          <Text style={styles.statusText}>
            {isTrial
              ? `Trial: ${trialDaysRemaining} days remaining`
              : 'Pro Subscription Active'}
          </Text>
        </View>
      )}

      {!isPro && (
        <>
          {/* Trial CTA */}
          <View style={styles.trialCard}>
            <Text style={styles.trialTitle}>Start Free 7-Day Trial</Text>
            <Text style={styles.trialDesc}>
              Full Pro access. No payment required. Cancel anytime.
            </Text>
            <TouchableOpacity
              style={[styles.trialBtn, processing === PRO_PLANS.TRIAL.productId && styles.btnDisabled]}
              onPress={handleTrial}
              disabled={processing !== null}
            >
              {processing === PRO_PLANS.TRIAL.productId ? (
                <ActivityIndicator color="#000" size="small" />
              ) : (
                <Text style={styles.trialBtnText}>Start Trial</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Pricing Plans */}
          <Text style={styles.plansTitle}>Choose Your Plan</Text>

          {Object.values(PRO_PLANS)
            .filter((p) => p.id !== PRO_PLANS.TRIAL.id)
            .map((plan) => (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  selectedPlan.id === plan.id && styles.planCardSelected,
                  processing === plan.productId && styles.btnDisabled,
                ]}
                onPress={() => setSelectedPlan(plan)}
              >
                <View style={styles.planHeader}>
                  <Text style={styles.planName}>{plan.title}</Text>
                  {selectedPlan.id === plan.id && <Text style={styles.selectedBadge}>Selected</Text>}
                </View>
                <View style={styles.planPriceRow}>
                  <Text style={styles.planPrice}>{plan.price}</Text>
                  <Text style={styles.planPeriod}>{plan.period}</Text>
                </View>
                <Text style={styles.planDesc}>{plan.description}</Text>

                <TouchableOpacity
                  style={[styles.planPurchaseBtn, selectedPlan.id !== plan.id && styles.planPurchaseBtnSecondary]}
                  onPress={handlePurchase}
                  disabled={processing !== null}
                >
                  {processing === plan.productId ? (
                    <ActivityIndicator color="#000" size="small" />
                  ) : (
                    <Text style={[styles.planPurchaseText, selectedPlan.id !== plan.id && styles.planPurchaseTextSecondary]}>
                      Subscribe
                    </Text>
                  )}
                </TouchableOpacity>
              </TouchableOpacity>
            ))}

          {/* Restore Purchase */}
          <TouchableOpacity style={styles.restoreBtn} onPress={handleDownload}>
            <Text style={styles.restoreText}>Restore Previous Purchases</Text>
          </TouchableOpacity>
        </>
      )}

      {/* Feature Comparison */}
      <View style={styles.featuresSection}>
        <Text style={styles.featuresTitle}>What's Included</Text>
        {[
          'Discogs market pricing & valuation',
          'Value trend charts',
          'Cloud sync across devices',
          'Barcode scanning',
          'Catalog number parsing',
          'Discogs auto-sync',
          'Custom tagging system',
          'CSV/JSON export',
          'Advanced search filters',
        ].map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <Text style={styles.featureCheck}>✅</Text>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Cancel anytime. Terms apply.
        </Text>
        <Text style={styles.footerSubtext}>
          In-app purchases managed through App Store / Google Play.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0a0a' },
  header: { paddingHorizontal: 16, paddingVertical: 16 },
  backBtn: { marginBottom: 12 },
  backText: { color: '#00c8ff', fontSize: 16 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  statusCard: {
    margin: 16,
    padding: 16,
    backgroundColor: '#00e67622',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00e67644',
  },
  statusIcon: { fontSize: 24, marginRight: 12 },
  statusText: { color: '#00e676', fontSize: 16, fontWeight: '600' },
  trialCard: {
    margin: 16,
    padding: 24,
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#00c8ff44',
    alignItems: 'center',
  },
  trialTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  trialDesc: { color: '#888', fontSize: 14, textAlign: 'center', marginBottom: 16, lineHeight: 20 },
  trialBtn: {
    backgroundColor: '#00e676',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  trialBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold' },
  plansTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginHorizontal: 16, marginTop: 24, marginBottom: 12 },
  planCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  planCardSelected: { borderColor: '#00c8ff', backgroundColor: '#1a1a3e' },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  planName: { color: '#fff', fontSize: 16, fontWeight: '600' },
  selectedBadge: { color: '#00c8ff', fontSize: 11, backgroundColor: '#00c8ff22', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  planPriceRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 4 },
  planPrice: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  planPeriod: { color: '#666', fontSize: 14, marginLeft: 4 },
  planDesc: { color: '#888', fontSize: 13, marginBottom: 12 },
  planPurchaseBtn: {
    backgroundColor: '#00c8ff',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  planPurchaseBtnSecondary: {
    backgroundColor: '#333',
  },
  planPurchaseText: { color: '#000', fontSize: 14, fontWeight: '600' },
  planPurchaseTextSecondary: { color: '#888', fontSize: 14 },
  restoreBtn: {
    margin: 16,
    padding: 14,
    alignItems: 'center',
  },
  restoreText: { color: '#00c8ff', fontSize: 14, fontWeight: '600' },
  featuresSection: {
    margin: 16,
    padding: 16,
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
  },
  featuresTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  featureCheck: { fontSize: 14, marginRight: 8 },
  featureText: { color: '#ccc', fontSize: 14 },
  footer: { padding: 16, alignItems: 'center', paddingBottom: 48 },
  footerText: { color: '#444', fontSize: 12, marginBottom: 4 },
  footerSubtext: { color: '#333', fontSize: 11 },
  btnDisabled: { opacity: 0.5 },
});
