/**
 * Wallet Generator Utility using ethers.js v6
 *
 * This utility creates new Ethereum/Rootstock wallets using BIP-39 mnemonics
 */

import { HDNodeWallet } from 'ethers';

export interface WalletInfo {
  address: string;
  privateKey: string;
  mnemonic: string;
  publicKey: string;
}

/**
 * Generate a new random HD wallet
 * @returns WalletInfo containing address, private key, mnemonic, and public key
 */
export function generateWallet(): WalletInfo {
  try {
    // Create a new random HD wallet with 12-word mnemonic
    const wallet = HDNodeWallet.createRandom();

    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic?.phrase || '',
      publicKey: wallet.publicKey,
    };
  } catch (error) {
    console.error('Error generating wallet:', error);
    throw new Error(
      `Failed to generate wallet: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Restore wallet from mnemonic phrase
 * @param mnemonic - 12 or 24 word mnemonic phrase
 * @returns WalletInfo containing address, private key, mnemonic, and public key
 */
export function restoreWalletFromMnemonic(mnemonic: string): WalletInfo {
  try {
    const wallet = HDNodeWallet.fromPhrase(mnemonic);

    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic?.phrase || '',
      publicKey: wallet.publicKey,
    };
  } catch (error) {
    console.error('Error restoring wallet:', error);
    throw new Error(
      `Failed to restore wallet: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Truncate address for display (0x1234...5678)
 * @param address - Full Ethereum address
 * @returns Truncated address
 */
export function truncateAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
