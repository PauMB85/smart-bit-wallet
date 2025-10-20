import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { generateWallet, truncateAddress, type WalletInfo } from './utils/walletGenerator';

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
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#141a3a',
    borderBottomWidth: 1,
    borderBottomColor: '#1e2952',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8b92b3',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8b92b3',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  walletInfo: {
    gap: 20,
  },
  infoSection: {
    backgroundColor: '#141a3a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e2952',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8b92b3',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  value: {
    fontSize: 13,
    color: '#ffffff',
    fontFamily: 'monospace',
    lineHeight: 20,
  },
  mnemonicValue: {
    fontSize: 15,
    color: '#ffffff',
    fontWeight: '500',
    lineHeight: 24,
  },
  truncated: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
    fontFamily: 'monospace',
  },
  warning: {
    fontSize: 11,
    color: '#f59e0b',
    marginTop: 8,
    fontWeight: '500',
  },
  footer: {
    padding: 20,
    backgroundColor: '#141a3a',
    borderTopWidth: 1,
    borderTopColor: '#1e2952',
    paddingBottom: 40,
  },
  button: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: '#6b7280',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  footerNote: {
    fontSize: 12,
    color: '#10b981',
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '500',
  },
});
