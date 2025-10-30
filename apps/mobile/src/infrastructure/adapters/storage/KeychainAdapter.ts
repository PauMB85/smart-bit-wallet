/**
 * Keychain Adapter - Infrastructure Implementation
 *
 * Implements ISecureStorage using react-native-keychain
 *
 * Platform-specific storage:
 * - iOS: Keychain with Secure Enclave protection
 * - Android: Keystore with StrongBox (when available)
 *
 * Security features:
 * - Hardware-level encryption
 * - Biometric protection (Face ID/Touch ID/Fingerprint)
 * - Data survives app uninstall (user must explicitly delete)
 *
 * Architecture: Hexagonal (Adapter)
 * Layer: Infrastructure
 */

import * as Keychain from 'react-native-keychain';
import {
  ISecureStorage,
  SecureStorageKey,
  BiometryOptions,
  IBiometryService,
} from '../../../domain';

/**
 * Service name for Keychain/Keystore
 * All items are stored under this service
 */
const SERVICE_NAME = 'com.pauhmb.wallet.secure';

/**
 * Keychain implementation of secure storage
 *
 * Uses react-native-keychain with biometric protection
 */
export class KeychainAdapter implements ISecureStorage {
  constructor(private biometryService: IBiometryService) {}

  /**
   * Store a value in Keychain with optional biometric protection
   */
  async set(key: SecureStorageKey, value: string, options?: BiometryOptions): Promise<void> {
    try {
      // Determine access control level based on biometry requirement
      const accessControl = this.getAccessControl(options);

      // Store in Keychain
      await Keychain.setGenericPassword(key, value, {
        service: this.getServiceName(key),
        accessControl,
        accessible: Keychain.ACCESSIBLE.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
        securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE,
      });

      console.log(`[KeychainAdapter] Stored ${key} successfully`);
    } catch (error) {
      console.error(`[KeychainAdapter] Error storing ${key}:`, error);
      throw new Error(`Failed to store ${key} in secure storage: ${this.getErrorMessage(error)}`);
    }
  }

  /**
   * Retrieve a value from Keychain with optional biometric authentication
   */
  async get(key: SecureStorageKey, options?: BiometryOptions): Promise<string | null> {
    try {
      // If biometry is required, authenticate first
      if (options?.required !== false) {
        const authResult = await this.biometryService.authenticate(options);

        if (!authResult.success) {
          throw new Error(authResult.errorMessage || 'Biometric authentication failed');
        }
      }

      // Retrieve from Keychain
      const credentials = await Keychain.getGenericPassword({
        service: this.getServiceName(key),
      });

      if (!credentials) {
        console.log(`[KeychainAdapter] ${key} not found`);
        return null;
      }

      // Verify the username matches the key (sanity check)
      if (credentials.username !== key) {
        console.warn(
          `[KeychainAdapter] Key mismatch: expected ${key}, got ${credentials.username}`
        );
        return null;
      }

      console.log(`[KeychainAdapter] Retrieved ${key} successfully`);
      return credentials.password;
    } catch (error) {
      console.error(`[KeychainAdapter] Error retrieving ${key}:`, error);

      // If item not found, return null instead of throwing
      if (this.isNotFoundError(error)) {
        return null;
      }

      throw new Error(
        `Failed to retrieve ${key} from secure storage: ${this.getErrorMessage(error)}`
      );
    }
  }

  /**
   * Check if a key exists in Keychain
   */
  async has(key: SecureStorageKey): Promise<boolean> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: this.getServiceName(key),
      });

      return credentials !== false && credentials.username === key;
    } catch (error) {
      console.error(`[KeychainAdapter] Error checking ${key}:`, error);
      return false;
    }
  }

  /**
   * Remove a specific key from Keychain
   */
  async remove(key: SecureStorageKey): Promise<void> {
    try {
      await Keychain.resetGenericPassword({
        service: this.getServiceName(key),
      });

      console.log(`[KeychainAdapter] Removed ${key} successfully`);
    } catch (error) {
      console.error(`[KeychainAdapter] Error removing ${key}:`, error);
      throw new Error(
        `Failed to remove ${key} from secure storage: ${this.getErrorMessage(error)}`
      );
    }
  }

  /**
   * Clear all stored values
   * DANGEROUS: Use only for logout or wallet reset
   */
  async clearAll(options?: BiometryOptions): Promise<void> {
    try {
      // Require biometric confirmation for this dangerous operation
      if (options?.required !== false) {
        const authResult = await this.biometryService.authenticate({
          ...options,
          prompt: options?.prompt || 'Authenticate to clear all wallet data',
        });

        if (!authResult.success) {
          throw new Error(
            authResult.errorMessage || 'Biometric authentication required to clear wallet data'
          );
        }
      }

      // Remove all keys
      const keys = Object.values(SecureStorageKey);
      await Promise.all(
        keys.map((key) =>
          Keychain.resetGenericPassword({
            service: this.getServiceName(key),
          }).catch((error) => {
            // Ignore errors for keys that don't exist
            console.warn(`[KeychainAdapter] Could not remove ${key}:`, error);
          })
        )
      );

      console.log('[KeychainAdapter] Cleared all secure storage');
    } catch (error) {
      console.error('[KeychainAdapter] Error clearing all:', error);
      throw new Error(`Failed to clear secure storage: ${this.getErrorMessage(error)}`);
    }
  }

  /**
   * Get service name for a specific key
   * Namespaces each key to prevent conflicts
   */
  private getServiceName(key: SecureStorageKey): string {
    return `${SERVICE_NAME}.${key}`;
  }

  /**
   * Determine access control level based on biometry options
   */
  private getAccessControl(options?: BiometryOptions): Keychain.ACCESS_CONTROL | undefined {
    // If biometry is explicitly disabled, use no access control
    if (options?.required === false) {
      return undefined;
    }

    // Use biometry with passcode fallback (per constitution - inclusive UX)
    // BIOMETRY_ANY allows Face ID, Touch ID, or Fingerprint
    // Fallback to device passcode if biometry fails
    return Keychain.ACCESS_CONTROL.BIOMETRY_CURRENT_SET_OR_DEVICE_PASSCODE;
  }

  /**
   * Check if error is "not found" error
   */
  private isNotFoundError(error: unknown): boolean {
    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      return (
        message.includes('not found') ||
        message.includes('no entry') ||
        message.includes('item not found')
      );
    }
    return false;
  }

  /**
   * Extract human-readable error message
   */
  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }
}

/**
 * Factory function to create secure storage instance
 * Requires biometry service as dependency
 */
export function createSecureStorage(biometryService: IBiometryService): ISecureStorage {
  return new KeychainAdapter(biometryService);
}
