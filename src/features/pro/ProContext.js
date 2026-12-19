/**
 * SYS.SCAN — Pro Tier Context & Subscription Management
 *
 * Features:
 *  - isProUser() using expo-secure-store
 *  - Trial tracking (7-day free trial)
 *  - Upgrade/download flows
 *  - Graceful degradation for non-Pro features
 */

import * as React from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const PRO_STORAGE_KEY = 'sys_scan_is_pro';
const TRIAL_START_KEY = 'sys_scan_trial_start';
const PRO_EXPIRY_KEY = 'sys_scan_pro_expiry';

export const PRO_PLANS = {
  MONTHLY: {
    id: 'sys_scan_pro_monthly',
    price: '$4.99',
    period: '/month',
    title: 'Pro Monthly',
    description: 'Full access, cancel anytime',
    productId: 'sys.scan.pro.monthly',
  },
  ANNUAL: {
    id: 'sys_scan_pro_annual',
    price: '$39.99',
    period: '/year',
    title: 'Pro Annual',
    description: 'Save 33% — best value',
    productId: 'sys.scan.pro.annual',
  },
  TRIAL: {
    id: 'sys_scan_pro_trial',
    price: 'Free',
    period: '7 days',
    title: '7-Day Free Trial',
    description: 'Full Pro access, no payment required',
    productId: 'sys.scan.pro.trial',
  },
};

// ─── State Management ──────────────────────────────────────────────────

const PRO_CONTEXT_KEY = 'sys_scan_pro_context';

async function _getIsPro() {
  if (Platform.OS === 'web') {
    try {
      return localStorage.getItem(PRO_CONTEXT_KEY) === 'true';
    } catch {
      return false;
    }
  }
  try {
    const data = await SecureStore.getItemAsync(PRO_STORAGE_KEY);
    if (!data) return false;
    const { isPro, expiresAt } = JSON.parse(data);
    if (!isPro) return false;
    // Check expiry
    if (expiresAt && new Date(expiresAt) < new Date()) return false;
    return true;
  } catch {
    return false;
  }
}

async function _setPro(isPro) {
  const data = JSON.stringify({
    isPro,
    expiresAt: isPro ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null,
  });
  if (Platform.OS === 'web') {
    localStorage.setItem(PRO_CONTEXT_KEY, String(isPro));
  } else {
    await SecureStore.setItemAsync(PRO_STORAGE_KEY, data);
  }
}

async function _getTrialStart() {
  if (Platform.OS === 'web') {
    try {
      return localStorage.getItem(TRIAL_START_KEY)
        ? parseInt(localStorage.getItem(TRIAL_START_KEY), 10)
        : null;
    } catch {
      return null;
    }
  }
  try {
    const val = await SecureStore.getItemAsync(TRIAL_START_KEY);
    return val ? parseInt(val, 10) : null;
  } catch {
    return null;
  }
}

async function _setTrialStart() {
  const now = Date.now();
  if (Platform.OS === 'web') {
    localStorage.setItem(TRIAL_START_KEY, String(now));
  } else {
    await SecureStore.setItemAsync(TRIAL_START_KEY, String(now));
  }
}

async function _getTrialDaysRemaining() {
  const start = await _getTrialStart();
  if (!start) return 0;
  const msElapsed = Date.now() - start;
  const daysElapsed = Math.floor(msElapsed / (24 * 60 * 60 * 1000));
  return Math.max(0, 7 - daysElapsed);
}

// ─── Context ───────────────────────────────────────────────────────────

const ProContext = React.createContext({
  isPro: false,
  isTrial: false,
  trialDaysRemaining: 0,
  isLoading: true,
  upgradeToPro: () => Promise.resolve(),
  activateTrial: () => Promise.resolve(),
  downloadPurchased: () => Promise.resolve(),
  refreshProStatus: () => Promise.resolve(),
});

export function ProProvider({ children }) {
  const [state, setState] = React.useState({
    isPro: false,
    isTrial: false,
    trialDaysRemaining: 0,
    isLoading: true,
  });

  React.useEffect(() => {
    refresh();
  }, []);

  async function refresh() {
    try {
      const isPro = await _getIsPro();
      const trialStart = await _getTrialStart();
      const isTrial = trialStart !== null && trialStart > 0;
      const trialDaysRemaining = isTrial ? await _getTrialDaysRemaining() : 0;
      setState({ isPro, isTrial, trialDaysRemaining, isLoading: false });
    } catch (err) {
      console.warn('[Pro] Failed to refresh status:', err);
      setState({ isPro: false, isTrial: false, trialDaysRemaining: 0, isLoading: false });
    }
  }

  async function upgradeToPro(planId = PRO_PLANS.MONTHLY.productId) {
    try {
      // In production, integrate react-native-iap purchase flow here
      // For now, simulate successful purchase
      await _setPro(true);
      await _setTrialStart();
      setState((prev) => ({ ...prev, isPro: true, isTrial: true, trialDaysRemaining: 7, isLoading: false }));
      return true;
    } catch (err) {
      console.warn('[Pro] Upgrade failed:', err);
      return false;
    }
  }

  async function activateTrial() {
    try {
      await _setTrialStart();
      // Activate trial for 7 days, mark as pro
      await _setPro(true);
      setState((prev) => ({ ...prev, isPro: true, isTrial: true, trialDaysRemaining: 7, isLoading: false }));
      return true;
    } catch (err) {
      console.warn('[Pro] Trial activation failed:', err);
      return false;
    }
  }

  async function downloadPurchased() {
    try {
      await _setPro(true);
      setState((prev) => ({ ...prev, isPro: true, isLoading: false }));
      return true;
    } catch (err) {
      console.warn('[Pro] Purchase download failed:', err);
      return false;
    }
  }

  return (
    <ProContext.Provider value={{ ...state, upgradeToPro, activateTrial, downloadPurchased, refreshProStatus: refresh }}>
      {children}
    </ProContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────────────

export function usePro() {
  const context = React.useContext(ProContext);
  if (!context) {
    throw new Error('usePro must be used within a ProProvider');
  }
  return context;
}

// ─── Utility ───────────────────────────────────────────────────────────

/**
 * Check if user is Pro (static helper for non-React contexts).
 */
export async function isProUser() {
  return _getIsPro();
}

/**
 * Check if a feature should be available.
 * Non-Pro users get a locked/grayed-out version.
 */
export function isFeatureAvailable(feature) {
  const proFeatures = [
    'collection_valuation',
    'cloud_sync',
    'collector_metadata',
    'custom_tagging',
    'csv_export',
    'json_export',
    'advanced_search',
    'discogs_sync',
    'market_pricing',
  ];
  return proFeatures.includes(feature);
}

export default {
  ProProvider,
  ProContext,
  usePro,
  isProUser,
  isFeatureAvailable,
  PRO_PLANS,
};
