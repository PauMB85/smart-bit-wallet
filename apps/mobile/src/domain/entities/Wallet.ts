/**
 * Wallet Entity - Domain Model
 * Represents a non-custodial Ethereum/Rootstock wallet
 */

export interface Wallet {
  /**
   * Ethereum address (0x...)
   * EIP-55 checksum format
   */
  address: string;

  /**
   * BIP39 mnemonic phrase (12 words)
   * CRITICAL: Never log or transmit
   */
  mnemonic: string;

  /**
   * Private key (hex format with 0x prefix)
   * CRITICAL: Never log or transmit
   */
  privateKey: string;

  /**
   * Public key (compressed format)
   */
  publicKey: string;

  /**
   * Creation timestamp
   */
  createdAt?: Date;
}

/**
 * Wallet creation result
 * Used during onboarding (US1)
 */
export interface WalletCreationResult {
  /**
   * Public wallet address (safe to display)
   */
  address: string;

  /**
   * Mnemonic phrase (show once to user for backup)
   */
  mnemonic: string;

  /**
   * Whether wallet was stored securely
   */
  isStored: boolean;
}
