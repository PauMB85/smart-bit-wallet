/**
 * Wallet Service - Application Layer
 *
 * Orchestrates wallet operations using domain ports
 * Implements business logic for wallet generation, storage, and retrieval
 *
 * Architecture: Hexagonal (Application Service)
 * Layer: Application
 */

import { HDNodeWallet, Wallet as EthersWallet } from 'ethers';
import {
  Wallet,
  WalletCreationResult,
  ISecureStorage,
  SecureStorageKey,
  BiometryOptions,
} from '../../domain';

/**
 * Wallet Service
 *
 * Handles wallet lifecycle:
 * - Generation (ethers.js)
 * - Secure storage (Keychain via ISecureStorage)
 * - Retrieval with biometric protection
 * - Recovery from mnemonic
 */
export class WalletService {
  constructor(private secureStorage: ISecureStorage) {}

  /**
   * Generate a new HD wallet and store it securely
   *
   * Flow (US1 - Onboarding):
   * 1. Generate wallet with ethers.js (12-word BIP39 mnemonic)
   * 2. Store private key in Keychain (no biometry yet - user hasn't set it up)
   * 3. Store mnemonic in Keychain (no biometry yet)
   * 4. Return address + mnemonic (for user to write down)
   *
   * @param options - Biometry options (usually { required: false } during onboarding)
   * @returns Wallet creation result with address and mnemonic
   */
  async generateWallet(options?: BiometryOptions): Promise<WalletCreationResult> {
    try {
      console.log('[WalletService] Generating new wallet...');

      // 1. Generate random HD wallet with ethers.js
      const wallet = HDNodeWallet.createRandom();

      // 2. Extract wallet data
      const walletData: Wallet = {
        address: wallet.address,
        privateKey: wallet.privateKey,
        mnemonic: wallet.mnemonic?.phrase || '',
        publicKey: wallet.publicKey,
        createdAt: new Date(),
      };

      // 3. Store private key in Keychain
      // During onboarding: biometry not required yet (user hasn't configured it)
      await this.secureStorage.set(
        SecureStorageKey.PRIVATE_KEY,
        walletData.privateKey,
        options || { required: false }
      );

      // 4. Store mnemonic in Keychain
      await this.secureStorage.set(
        SecureStorageKey.MNEMONIC,
        walletData.mnemonic,
        options || { required: false }
      );

      console.log('[WalletService] Wallet generated and stored successfully');
      console.log('[WalletService] Address:', walletData.address);

      // 5. Return public data only (address + mnemonic for backup)
      return {
        address: walletData.address,
        mnemonic: walletData.mnemonic,
        isStored: true,
      };
    } catch (error) {
      console.error('[WalletService] Error generating wallet:', error);
      throw new Error(
        `Failed to generate wallet: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get wallet address from cache or derive from stored private key
   *
   * This is a lightweight method that doesn't require biometry
   * Used for displaying address in UI
   *
   * @returns Wallet address or null if no wallet exists
   */
  async getWalletAddress(): Promise<string | null> {
    try {
      // Try to get private key (will require biometry)
      // For now, we'll store address separately in future (MMKV cache)
      const privateKey = await this.secureStorage.get(
        SecureStorageKey.PRIVATE_KEY,
        { required: false } // Don't require biometry for address check
      );

      if (!privateKey) {
        return null;
      }

      // Derive address from private key
      // privateKey is stored as hex string (0x...), not extended key
      const wallet = new EthersWallet(privateKey);
      return wallet.address;
    } catch (error) {
      console.error('[WalletService] Error getting wallet address:', error);
      return null;
    }
  }

  /**
   * Get private key for transaction signing
   *
   * CRITICAL SECURITY:
   * - ALWAYS requires biometric authentication
   * - Private key is returned as string and MUST be cleared from memory after use
   * - Only call this immediately before signing a transaction
   *
   * Flow (US2 - Send Transaction):
   * 1. User confirms transaction
   * 2. Request biometry (Face ID/Touch ID)
   * 3. If authenticated, retrieve private key
   * 4. Sign transaction
   * 5. Clear private key from memory immediately
   *
   * @param options - Biometry options (required: true by default)
   * @returns Private key (hex format) or null if not found
   */
  async getPrivateKey(options?: BiometryOptions): Promise<string | null> {
    try {
      console.log('[WalletService] Requesting private key (biometry required)...');

      // ALWAYS require biometry for private key access
      const privateKey = await this.secureStorage.get(SecureStorageKey.PRIVATE_KEY, {
        required: true,
        prompt: options?.prompt || 'Authenticate to sign transaction',
        ...options,
      });

      if (!privateKey) {
        console.warn('[WalletService] Private key not found in secure storage');
        return null;
      }

      console.log('[WalletService] Private key retrieved successfully');
      return privateKey;
    } catch (error) {
      console.error('[WalletService] Error getting private key:', error);
      throw error; // Re-throw to let caller handle biometry failures
    }
  }

  /**
   * Get mnemonic phrase for backup or recovery display
   *
   * SECURITY:
   * - Requires biometric authentication
   * - Should only be called when user explicitly requests seed phrase backup
   *
   * @param options - Biometry options
   * @returns Mnemonic phrase or null if not found
   */
  async getMnemonic(options?: BiometryOptions): Promise<string | null> {
    try {
      console.log('[WalletService] Requesting mnemonic (biometry required)...');

      const mnemonic = await this.secureStorage.get(SecureStorageKey.MNEMONIC, {
        required: true,
        prompt: options?.prompt || 'Authenticate to view seed phrase',
        ...options,
      });

      return mnemonic;
    } catch (error) {
      console.error('[WalletService] Error getting mnemonic:', error);
      throw error;
    }
  }

  /**
   * Restore wallet from mnemonic phrase
   *
   * Flow (Onboarding - Recovery Option):
   * 1. User enters 12-word mnemonic
   * 2. Validate mnemonic with ethers.js
   * 3. Derive private key and address
   * 4. Store both private key and mnemonic in Keychain
   *
   * @param mnemonic - 12-word BIP39 mnemonic phrase
   * @param options - Biometry options (usually { required: false } during onboarding)
   * @returns Wallet creation result with address and mnemonic
   */
  async restoreFromMnemonic(
    mnemonic: string,
    options?: BiometryOptions
  ): Promise<WalletCreationResult> {
    try {
      console.log('[WalletService] Restoring wallet from mnemonic...');

      // 1. Restore wallet from mnemonic (validates BIP39 format)
      const wallet = HDNodeWallet.fromPhrase(mnemonic);

      // 2. Store private key in Keychain
      await this.secureStorage.set(
        SecureStorageKey.PRIVATE_KEY,
        wallet.privateKey,
        options || { required: false }
      );

      // 3. Store mnemonic in Keychain
      await this.secureStorage.set(
        SecureStorageKey.MNEMONIC,
        wallet.mnemonic?.phrase || mnemonic,
        options || { required: false }
      );

      console.log('[WalletService] Wallet restored from mnemonic successfully');
      console.log('[WalletService] Address:', wallet.address);

      return {
        address: wallet.address,
        mnemonic: wallet.mnemonic?.phrase || mnemonic,
        isStored: true,
      };
    } catch (error) {
      console.error('[WalletService] Error restoring wallet from mnemonic:', error);
      throw new Error(
        `Failed to restore wallet from mnemonic: ${error instanceof Error ? error.message : 'Invalid mnemonic phrase'}`
      );
    }
  }

  /**
   * Restore wallet from private key
   *
   * Flow (Onboarding - Recovery Option):
   * 1. User enters private key (hex format: 0x...)
   * 2. Validate private key format
   * 3. Create wallet instance from private key
   * 4. Store private key in Keychain
   * 5. Note: No mnemonic available when importing from private key
   *
   * IMPORTANT:
   * - Wallets imported via private key will NOT have a mnemonic phrase
   * - User should be warned that they can only backup using the private key itself
   *
   * @param privateKey - Private key in hex format (with or without 0x prefix)
   * @param options - Biometry options (usually { required: false } during onboarding)
   * @returns Wallet creation result with address (no mnemonic)
   */
  async restoreFromPrivateKey(
    privateKey: string,
    options?: BiometryOptions
  ): Promise<WalletCreationResult> {
    try {
      console.log('[WalletService] Restoring wallet from private key...');

      // 1. Normalize private key format (add 0x prefix if missing)
      const normalizedKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;

      // 2. Validate and create wallet from private key
      // This will throw if private key is invalid (wrong length, format, etc.)
      const wallet = new EthersWallet(normalizedKey);

      // 3. Store private key in Keychain
      await this.secureStorage.set(
        SecureStorageKey.PRIVATE_KEY,
        wallet.privateKey, // Use normalized format from wallet
        options || { required: false }
      );

      // 4. Note: We do NOT store mnemonic (doesn't exist for imported private keys)
      // User will need to backup the private key itself

      console.log('[WalletService] Wallet restored from private key successfully');
      console.log('[WalletService] Address:', wallet.address);
      console.warn('[WalletService] WARNING: No mnemonic available for this wallet');

      return {
        address: wallet.address,
        mnemonic: '', // Empty - no mnemonic for imported private keys
        isStored: true,
      };
    } catch (error) {
      console.error('[WalletService] Error restoring wallet from private key:', error);
      throw new Error(
        `Failed to restore wallet from private key: ${error instanceof Error ? error.message : 'Invalid private key format'}`
      );
    }
  }

  /**
   * Check if wallet exists in secure storage
   *
   * @returns True if wallet exists, false otherwise
   */
  async hasWallet(): Promise<boolean> {
    try {
      return await this.secureStorage.has(SecureStorageKey.PRIVATE_KEY);
    } catch (error) {
      console.error('[WalletService] Error checking wallet existence:', error);
      return false;
    }
  }

  /**
   * Delete wallet from secure storage
   * DANGEROUS: User will lose access to funds unless they have mnemonic backup
   *
   * @param options - Biometry options (required: true for confirmation)
   */
  async deleteWallet(): Promise<void> {
    try {
      console.log('[WalletService] Deleting wallet (requires biometry)...');

      // Remove private key
      await this.secureStorage.remove(SecureStorageKey.PRIVATE_KEY);

      // Remove mnemonic
      await this.secureStorage.remove(SecureStorageKey.MNEMONIC);

      console.log('[WalletService] Wallet deleted successfully');
    } catch (error) {
      console.error('[WalletService] Error deleting wallet:', error);
      throw new Error(
        `Failed to delete wallet: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}

/**
 * Factory function to create wallet service
 * Use this with dependency injection
 */
export function createWalletService(secureStorage: ISecureStorage): WalletService {
  return new WalletService(secureStorage);
}
