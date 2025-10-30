/**
 * ISecureStorage Port - Domain Interface
 *
 * Defines the contract for secure storage operations.
 * Implementations (adapters) will use platform-specific secure storage:
 * - iOS: Keychain with Secure Enclave
 * - Android: Keystore with StrongBox
 *
 * Architecture: Hexagonal (Port)
 * Layer: Domain
 */

import { BiometryOptions } from '../entities/BiometryTypes';

/**
 * Secure storage keys enum
 * Ensures type safety and prevents typos
 */
export enum SecureStorageKey {
  /** Wallet private key (hex format) */
  PRIVATE_KEY = 'private_key',

  /** BIP39 mnemonic phrase (12 words) */
  MNEMONIC = 'mnemonic',

  /** JWT authentication token from Cognito */
  AUTH_TOKEN = 'auth_token',

  /** KMS salt for phone number hashing */
  KMS_SALT = 'kms_salt',
}

/**
 * Secure Storage Port
 *
 * Contract for storing and retrieving sensitive data with biometric protection
 */
export interface ISecureStorage {
  /**
   * Store a value securely
   *
   * @param key - Storage key identifier
   * @param value - Value to store (will be encrypted)
   * @param options - Biometric authentication options
   * @throws {Error} If storage fails or biometry is required but not available
   */
  set(key: SecureStorageKey, value: string, options?: BiometryOptions): Promise<void>;

  /**
   * Retrieve a value securely
   *
   * @param key - Storage key identifier
   * @param options - Biometric authentication options
   * @returns The stored value, or null if not found
   * @throws {Error} If biometry is required but authentication fails
   */
  get(key: SecureStorageKey, options?: BiometryOptions): Promise<string | null>;

  /**
   * Check if a key exists in secure storage
   *
   * @param key - Storage key identifier
   * @returns True if key exists, false otherwise
   */
  has(key: SecureStorageKey): Promise<boolean>;

  /**
   * Remove a specific key from secure storage
   *
   * @param key - Storage key identifier
   */
  remove(key: SecureStorageKey): Promise<void>;

  /**
   * Clear all stored values
   * DANGEROUS: Use only for logout or wallet reset
   *
   * @param options - Biometric authentication options (require confirmation)
   */
  clearAll(options?: BiometryOptions): Promise<void>;
}
