/**
 * IBiometryService Port - Domain Interface
 *
 * Defines the contract for biometric authentication operations.
 * Implementations will use platform-specific biometry:
 * - iOS: Face ID, Touch ID
 * - Android: Fingerprint, Face, Iris
 *
 * Architecture: Hexagonal (Port)
 * Layer: Domain
 */

import { BiometryOptions, BiometryResult, BiometryAvailability } from '../entities/BiometryTypes';

/**
 * Biometry Service Port
 *
 * Contract for biometric authentication operations
 */
export interface IBiometryService {
  /**
   * Check if biometric authentication is available on this device
   *
   * @returns Biometry availability status (hardware, enrollment, type)
   */
  checkAvailability(): Promise<BiometryAvailability>;

  /**
   * Authenticate user with biometric credentials
   *
   * @param options - Authentication options (prompt, fallback, etc.)
   * @returns Authentication result (success or error)
   */
  authenticate(options?: BiometryOptions): Promise<BiometryResult>;

  /**
   * Check if biometry is currently available and enrolled
   * Convenience method for quick checks
   *
   * @returns True if biometry is ready to use
   */
  isAvailable(): Promise<boolean>;
}
