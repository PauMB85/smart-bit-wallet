/**
 * Dependency Injection Container
 *
 * Central place to wire up all dependencies (adapters → services)
 * Implements manual dependency injection for React Native
 *
 * Architecture: Hexagonal (Composition Root)
 * Layer: Infrastructure
 */

import { createBiometryService, createSecureStorage } from '../infrastructure';
import { createWalletService, WalletService } from '../application';
import { IBiometryService, ISecureStorage } from '../domain';

/**
 * Application container
 * Singleton that holds all service instances
 */
class Container {
  private static instance: Container;

  // Service instances
  private _biometryService?: IBiometryService;
  private _secureStorage?: ISecureStorage;
  private _walletService?: WalletService;

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  /**
   * Get biometry service
   * Lazy-loaded singleton
   */
  getBiometryService(): IBiometryService {
    if (!this._biometryService) {
      console.log('[Container] Initializing BiometryService...');
      this._biometryService = createBiometryService();
    }
    return this._biometryService;
  }

  /**
   * Get secure storage
   * Lazy-loaded singleton with biometry service dependency
   */
  getSecureStorage(): ISecureStorage {
    if (!this._secureStorage) {
      console.log('[Container] Initializing SecureStorage...');
      const biometryService = this.getBiometryService();
      this._secureStorage = createSecureStorage(biometryService);
    }
    return this._secureStorage;
  }

  /**
   * Get wallet service
   * Lazy-loaded singleton with secure storage dependency
   */
  getWalletService(): WalletService {
    if (!this._walletService) {
      console.log('[Container] Initializing WalletService...');
      const secureStorage = this.getSecureStorage();
      this._walletService = createWalletService(secureStorage);
    }
    return this._walletService;
  }

  /**
   * Reset all services (for testing or logout)
   * WARNING: Use with caution
   */
  reset(): void {
    console.log('[Container] Resetting all services...');
    this._biometryService = undefined;
    this._secureStorage = undefined;
    this._walletService = undefined;
  }
}

/**
 * Export singleton instance
 * Usage: import { container } from '@/di/container';
 */
export const container = Container.getInstance();

/**
 * Convenience exports for direct access
 */
export function getBiometryService(): IBiometryService {
  return container.getBiometryService();
}

export function getSecureStorage(): ISecureStorage {
  return container.getSecureStorage();
}

export function getWalletService(): WalletService {
  return container.getWalletService();
}
