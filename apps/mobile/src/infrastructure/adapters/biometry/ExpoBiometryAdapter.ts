/**
 * Expo Biometry Adapter - Infrastructure Implementation
 *
 * Implements IBiometryService using expo-local-authentication
 *
 * Platform support:
 * - iOS: Face ID, Touch ID
 * - Android: Fingerprint, Face recognition, Iris
 *
 * Architecture: Hexagonal (Adapter)
 * Layer: Infrastructure
 */

import * as LocalAuthentication from 'expo-local-authentication';
import {
  IBiometryService,
  BiometryOptions,
  BiometryResult,
  BiometryAvailability,
  BiometryError,
} from '../../../domain';

/**
 * Expo implementation of biometric authentication service
 */
export class ExpoBiometryAdapter implements IBiometryService {
  /**
   * Check biometry availability on device
   */
  async checkAvailability(): Promise<BiometryAvailability> {
    try {
      // Check if device has biometric hardware
      const hasHardware = await LocalAuthentication.hasHardwareAsync();

      // Check if user has enrolled biometric credentials
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      // Get supported authentication types
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

      // Map to biometry type
      let biometryType: BiometryAvailability['biometryType'] | undefined;

      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        // iOS: Face ID or Android: Face
        biometryType = 'FACE_ID';
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        biometryType = 'FINGERPRINT';
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        biometryType = 'IRIS';
      }

      return {
        hasHardware,
        isEnrolled,
        biometryType,
      };
    } catch (error) {
      console.error('[ExpoBiometryAdapter] Error checking availability:', error);
      return {
        hasHardware: false,
        isEnrolled: false,
      };
    }
  }

  /**
   * Authenticate user with biometrics
   */
  async authenticate(options?: BiometryOptions): Promise<BiometryResult> {
    const {
      prompt = 'Authenticate to access your wallet',
      fallbackToPasscode = true,
      cancelLabel = 'Cancel',
    } = options || {};

    try {
      // Check availability first
      const availability = await this.checkAvailability();

      if (!availability.hasHardware) {
        return {
          success: false,
          error: BiometryError.NOT_AVAILABLE,
          errorMessage: 'This device does not support biometric authentication',
        };
      }

      if (!availability.isEnrolled) {
        return {
          success: false,
          error: BiometryError.NOT_ENROLLED,
          errorMessage:
            'No biometric credentials enrolled. Please set up Face ID or fingerprint in device settings.',
        };
      }

      // Attempt authentication
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: prompt,
        cancelLabel,
        disableDeviceFallback: !fallbackToPasscode,
        fallbackLabel: fallbackToPasscode ? 'Use passcode' : undefined,
      });

      if (result.success) {
        return {
          success: true,
        };
      }

      // Handle authentication failure
      return this.mapAuthenticationError(result);
    } catch (error) {
      console.error('[ExpoBiometryAdapter] Authentication error:', error);
      return {
        success: false,
        error: BiometryError.SYSTEM_ERROR,
        errorMessage: error instanceof Error ? error.message : 'Unknown authentication error',
      };
    }
  }

  /**
   * Quick check if biometry is available
   */
  async isAvailable(): Promise<boolean> {
    const availability = await this.checkAvailability();
    return availability.hasHardware && availability.isEnrolled;
  }

  /**
   * Map expo authentication result to biometry error
   */
  private mapAuthenticationError(
    result: LocalAuthentication.LocalAuthenticationResult
  ): BiometryResult {
    if (result.success) {
      return { success: true };
    }

    // User cancelled authentication
    if (result.error === 'user_cancel' || result.error === 'app_cancel') {
      return {
        success: false,
        error: BiometryError.USER_CANCELLED,
        errorMessage: 'Authentication was cancelled',
      };
    }

    // Authentication failed (wrong credentials)
    if (result.error === 'authentication_failed') {
      return {
        success: false,
        error: BiometryError.AUTHENTICATION_FAILED,
        errorMessage: 'Authentication failed. Please try again.',
      };
    }

    // Lockout (too many attempts)
    if (result.error === 'lockout') {
      return {
        success: false,
        error: BiometryError.LOCKOUT,
        errorMessage: 'Too many failed attempts. Please try again later.',
      };
    }

    // System error
    return {
      success: false,
      error: BiometryError.SYSTEM_ERROR,
      errorMessage: result.error || 'Biometric authentication failed',
    };
  }
}

/**
 * Factory function to create biometry service instance
 * Use this in dependency injection
 */
export function createBiometryService(): IBiometryService {
  return new ExpoBiometryAdapter();
}
