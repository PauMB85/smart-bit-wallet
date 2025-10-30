import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { generateWallet, truncateAddress, type WalletInfo } from './utils/walletGenerator';
import { theme } from './theme';

export default function App() {
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateWallet = async () => {
    try {
      setLoading(true);
      console.log('🔑 Generating new wallet...');

      const newWallet = generateWallet();

      console.log('✅ Wallet generated successfully!');
      console.log('Address:', newWallet.address);

      setWallet(newWallet);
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

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.title}>SmartBitWallet</Text>
        <Text style={styles.subtitle}>Ethers.js v6 + React Native</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {!wallet ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No wallet generated yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the button below to create a new wallet using ethers.js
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
              <Text style={styles.label}>Public Key</Text>
              <Text style={styles.value} selectable numberOfLines={2}>
                {wallet.publicKey}
              </Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Mnemonic (Seed Phrase)</Text>
              <Text style={styles.mnemonicValue} selectable>
                {wallet.mnemonic}
              </Text>
              <Text style={styles.warning}>⚠️ Never share your seed phrase!</Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Private Key</Text>
              <Text style={styles.value} selectable numberOfLines={2}>
                {wallet.privateKey}
              </Text>
              <Text style={styles.warning}>⚠️ Never share your private key!</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleGenerateWallet}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Generating...' : wallet ? 'Generate New Wallet' : 'Generate Wallet'}
          </Text>
        </TouchableOpacity>

        {wallet && (
          <Text style={styles.footerNote}>
            ✅ Ethers.js v6 with react-native-quick-crypto is working!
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
    color: theme.colors.primary[500], // Bitcoin Orange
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

  warning: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.warning.main,
    marginTop: theme.spacing.sm,
    fontWeight: theme.typography.fontWeight.medium,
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
    backgroundColor: theme.colors.primary[500], // Bitcoin Orange
    shadowColor: theme.colors.shadow.primary,
  },

  buttonDisabled: {
    backgroundColor: theme.colors.button.primary.disabled,
    shadowOpacity: 0,
    elevation: 0,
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
