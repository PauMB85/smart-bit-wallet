/**
 * SmartBitWallet App - NEW VERSION with Secure Storage
 *
 * This version uses the hexagonal architecture with:
 * - Secure storage (Keychain/Keystore)
 * - Biometric authentication (Face ID/Touch ID/Fingerprint)
 * - Proper separation of concerns
 *
 * TODO: Replace App.tsx with this file after testing
 */

import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { theme } from './theme';
import { getWalletService, getBiometryService } from './src';
import { WalletCreationResult } from './src/domain';

export default function App() {
  const [wallet, setWallet] = useState<WalletCreationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasBiometry, setHasBiometry] = useState(false);

  // Initialize services
  const walletService = getWalletService();
  const biometryService = getBiometryService();

  // Check biometry availability on mount
  useEffect(() => {
    checkBiometryAvailability();
    checkExistingWallet();
  }, []);

  const checkBiometryAvailability = async () => {
    try {
      const isAvailable = await biometryService.isAvailable();
      setHasBiometry(isAvailable);

      if (isAvailable) {
        const availability = await biometryService.checkAvailability();
        console.log('🔐 Biometry available:', availability.biometryType);
      } else {
        console.log('⚠️  Biometry not available (will use passcode fallback)');
      }
    } catch (error) {
      console.error('Error checking biometry:', error);
    }
  };

  const checkExistingWallet = async () => {
    try {
      const exists = await walletService.hasWallet();
      if (exists) {
        console.log('✅ Existing wallet found in secure storage');
        // Note: We don't load the wallet automatically to avoid biometry prompt on app start
      }
    } catch (error) {
      console.error('Error checking existing wallet:', error);
    }
  };

  const handleGenerateWallet = async () => {
    try {
      setLoading(true);
      console.log('🔑 Generating new wallet with secure storage...');

      // Generate wallet and store in Keychain
      // During first generation, biometry is not required (user hasn't set it up yet)
      const newWallet = await walletService.generateWallet({
        required: false, // Don't require biometry during initial creation
      });

      console.log('✅ Wallet generated and stored in Keychain!');
      console.log('📍 Address:', newWallet.address);
      console.log('🔐 Private key: STORED SECURELY (not displayed)');

      setWallet(newWallet);

      // Show success alert
      Alert.alert(
        'Wallet Created',
        `Your wallet has been created and stored securely!\n\nAddress: ${truncateAddress(newWallet.address)}\n\nBiometry: ${hasBiometry ? 'Enabled ✅' : 'Fallback to passcode 🔑'}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('❌ Error generating wallet:', error);
      Alert.alert(
        'Error',
        `Failed to generate wallet: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestBiometry = async () => {
    try {
      console.log('🔐 Testing biometric authentication...');

      const result = await biometryService.authenticate({
        prompt: 'Authenticate to test Face ID/Touch ID',
      });

      if (result.success) {
        Alert.alert('Success', 'Biometric authentication successful! ✅');
      } else {
        Alert.alert('Failed', result.errorMessage || 'Authentication failed');
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  const handleGetPrivateKey = async () => {
    if (!wallet) {
      Alert.alert('No Wallet', 'Please generate a wallet first');
      return;
    }

    try {
      console.log('🔑 Requesting private key (biometry required)...');

      // This will trigger Face ID/Touch ID prompt
      const privateKey = await walletService.getPrivateKey({
        prompt: 'Authenticate to view private key',
      });

      if (privateKey) {
        // Show in alert (for demo only - never do this in production!)
        Alert.alert(
          'Private Key Retrieved',
          `${truncateAddress(privateKey)}\n\n⚠️  In production, private keys are NEVER displayed. They are only used for signing transactions.`,
          [{ text: 'OK' }]
        );

        // Clear from memory immediately
        // privateKey = null; // TypeScript doesn't allow this, but in production we'd clear it
      }
    } catch (error) {
      Alert.alert(
        'Authentication Failed',
        error instanceof Error ? error.message : 'Could not retrieve private key'
      );
    }
  };

  const truncateAddress = (address: string): string => {
    if (!address || address.length < 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.title}>SmartBitWallet</Text>
        <Text style={styles.subtitle}>Secure Storage + Biometry</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Biometry Status */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Biometric Authentication</Text>
          <Text style={styles.statusValue}>
            {hasBiometry ? '✅ Available' : '⚠️  Fallback to passcode'}
          </Text>
        </View>

        {!wallet ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No wallet generated yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the button below to create a new wallet stored securely in Keychain/Keystore
            </Text>
          </View>
        ) : (
          <View style={styles.walletInfo}>
            <View style={styles.infoSection}>
              <Text style={styles.label}>Address</Text>
              <Text style={styles.value} selectable>
                {wallet.address}
              </Text>
              <Text style={styles.truncated}>{truncateAddress(wallet.address)}</Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Mnemonic (Seed Phrase)</Text>
              <Text style={styles.mnemonicValue} selectable>
                {wallet.mnemonic}
              </Text>
              <Text style={styles.warning}>⚠️ Write this down! Never share it!</Text>
              <Text style={styles.helperText}>
                This is shown once during creation. After this screen, it's stored encrypted in
                Keychain.
              </Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Private Key</Text>
              <Text style={styles.secureText}>🔐 Stored securely in Keychain</Text>
              <Text style={styles.helperText}>
                Protected by {hasBiometry ? 'Face ID/Touch ID' : 'device passcode'}
              </Text>

              <TouchableOpacity style={styles.secondaryButton} onPress={handleGetPrivateKey}>
                <Text style={styles.secondaryButtonText}>Retrieve Private Key (Demo)</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Storage Info</Text>
              <Text style={styles.helperText}>
                ✅ Private key encrypted in Keychain{'\n'}✅ Mnemonic encrypted in Keychain{'\n'}✅
                Survives app uninstall{'\n'}✅ Hardware-level encryption
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {!wallet && (
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleGenerateWallet}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Generating...' : 'Generate Secure Wallet'}
            </Text>
          </TouchableOpacity>
        )}

        {wallet && (
          <TouchableOpacity
            style={[styles.button, styles.secondaryButtonStyle]}
            onPress={handleTestBiometry}
          >
            <Text style={styles.buttonText}>Test Biometry</Text>
          </TouchableOpacity>
        )}

        {wallet && (
          <Text style={styles.footerNote}>
            ✅ Wallet secured with Keychain + {hasBiometry ? 'Biometry' : 'Passcode'}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: theme.components.container,

  header: {
    paddingTop: 60,
    paddingBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },

  title: {
    ...theme.components.text.h2,
    color: theme.colors.primary[500],
    marginBottom: theme.spacing.xs,
  },

  subtitle: {
    ...theme.components.text.caption,
    color: theme.colors.text.secondary,
  },

  content: {
    flex: 1,
  },

  contentContainer: {
    padding: theme.spacing.lg,
  },

  statusCard: {
    ...theme.components.card,
    marginBottom: theme.spacing.lg,
  },

  statusLabel: {
    ...theme.components.text.label,
    marginBottom: theme.spacing.xs,
  },

  statusValue: {
    ...theme.components.text.body,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing['3xl'],
  },

  emptyText: {
    ...theme.components.text.body,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.sm,
  },

  emptySubtext: {
    ...theme.components.text.caption,
    color: theme.colors.text.tertiary,
    textAlign: 'center',
    paddingHorizontal: theme.spacing['2xl'],
  },

  walletInfo: {
    gap: theme.spacing.lg,
  },

  infoSection: {
    ...theme.components.card,
  },

  label: {
    ...theme.components.text.label,
  },

  value: {
    ...theme.components.text.mono,
    color: theme.colors.text.primary,
  },

  mnemonicValue: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    lineHeight: theme.typography.fontSize.base * theme.typography.lineHeight.relaxed,
  },

  truncated: {
    ...theme.components.text.mono,
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },

  secureText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.success.main,
    fontWeight: theme.typography.fontWeight.medium,
    marginTop: theme.spacing.sm,
  },

  warning: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.warning.main,
    marginTop: theme.spacing.sm,
    fontWeight: theme.typography.fontWeight.medium,
  },

  helperText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.text.tertiary,
    marginTop: theme.spacing.sm,
    lineHeight: theme.typography.fontSize.xs * 1.5,
  },

  footer: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
    paddingBottom: theme.spacing['2xl'],
  },

  button: {
    ...theme.components.button.primary,
    backgroundColor: theme.colors.primary[500],
    shadowColor: theme.colors.shadow.primary,
  },

  buttonDisabled: {
    backgroundColor: theme.colors.button.primary.disabled,
    shadowOpacity: 0,
    elevation: 0,
  },

  secondaryButton: {
    backgroundColor: theme.colors.button.secondary.background,
    borderWidth: 1,
    borderColor: theme.colors.button.secondary.border,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },

  secondaryButtonStyle: {
    backgroundColor: theme.colors.button.secondary.background,
    borderWidth: 1,
    borderColor: theme.colors.primary[500],
  },

  secondaryButtonText: {
    color: theme.colors.primary[500],
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
  },

  buttonText: {
    color: theme.colors.button.primary.text,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
  },

  footerNote: {
    ...theme.components.text.caption,
    color: theme.colors.success.main,
    textAlign: 'center',
    marginTop: theme.spacing.md,
    fontWeight: theme.typography.fontWeight.medium,
  },
});
