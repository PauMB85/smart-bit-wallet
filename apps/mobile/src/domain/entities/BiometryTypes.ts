/**
 * Biometry Types - Domain Models
 * Represents biometric authentication configuration and results
 */

/**
 * Biometric authentication options
 */
export interface BiometryOptions {
  /**
   * Require biometric authentication
   * If false, allows passcode fallback
   * @default true
   */
  required?: boolean;

  /**
   * Custom prompt message for biometric dialog
   * @default "Authenticate to access your wallet"
   */
  prompt?: string;

  /**
   * Allow device passcode as fallback if biometry fails
   * @default true (per constitution - inclusive UX)
   */
  fallbackToPasscode?: boolean;

  /**
   * Cancel button label
   * @default "Cancel"
   */
  cancelLabel?: string;
}

/**
 * Biometric authentication result
 */
export interface BiometryResult {
  /**
   * Whether authentication was successful
   */
  success: boolean;

  /**
   * Error code if authentication failed
   */
  error?: BiometryError;

  /**
   * Human-readable error message
   */
  errorMessage?: string;
}

/**
 * Biometry error types
 */
export enum BiometryError {
  /** Device does not have biometric hardware */
  NOT_AVAILABLE = 'BIOMETRY_NOT_AVAILABLE',

  /** User has not enrolled biometric credentials */
  NOT_ENROLLED = 'BIOMETRY_NOT_ENROLLED',

  /** User cancelled the authentication prompt */
  USER_CANCELLED = 'BIOMETRY_USER_CANCELLED',

  /** Authentication failed (wrong fingerprint/face) */
  AUTHENTICATION_FAILED = 'BIOMETRY_AUTHENTICATION_FAILED',

  /** Too many failed attempts, temporarily locked */
  LOCKOUT = 'BIOMETRY_LOCKOUT',

  /** System error or permission denied */
  SYSTEM_ERROR = 'BIOMETRY_SYSTEM_ERROR',
}

/**
 * Biometry availability status
 */
export interface BiometryAvailability {
  /**
   * Whether device has biometric hardware
   */
  hasHardware: boolean;

  /**
   * Whether user has enrolled biometric credentials
   */
  isEnrolled: boolean;

  /**
   * Type of biometry available
   * - iOS: Face ID or Touch ID
   * - Android: Fingerprint or Face
   */
  biometryType?: 'FACE_ID' | 'TOUCH_ID' | 'FINGERPRINT' | 'FACE' | 'IRIS';
}
