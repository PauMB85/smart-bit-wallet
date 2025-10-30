# SmartBitWallet Mobile App

React Native mobile application for SmartBitWallet with ethers.js v6 integration.

## Setup

This app uses:

- **Expo ~54.0.13** - React Native framework
- **React Native 0.81.4** - Latest React Native
- **Ethers.js 6.13.5** - Latest ethers.js for blockchain interactions
- **react-native-quick-crypto 0.7.6** - Native crypto implementations

## Prerequisites

- Node.js >= 22.0.0
- npm >= 10.0.0
- Expo Go app on your phone (iOS/Android)

## Installation

```bash
cd apps/mobile
npm install
```

## Running the App

### Start Development Server

```bash
npm start
```

This will open Expo Dev Tools. You can then:

- Scan QR code with Expo Go (Android)
- Scan QR code with Camera app (iOS)
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Press `w` for web browser

### Platform-Specific Commands

```bash
npm run ios      # Open in iOS simulator
npm run android  # Open in Android emulator
npm run web      # Open in web browser
```

## Features Implemented

### ✅ Wallet Generation

- Generate new HD wallets using ethers.js v6
- Display wallet address, public key, private key, and mnemonic
- Truncated address display for better UX

### ✅ Ethers.js v6 Configuration

- Full polyfill setup for React Native compatibility
- react-native-quick-crypto integration for native crypto operations
- Buffer, TextEncoder/TextDecoder polyfills
- Custom crypto function registration (randomBytes, HMAC, PBKDF2, SHA256, SHA512)

## Project Structure

```
apps/mobile/
├── App.tsx                 # Main app component with wallet UI
├── index.ts                # Entry point (imports polyfills first!)
├── polyfills.ts            # Ethers.js v6 polyfills configuration
├── utils/
│   └── walletGenerator.ts  # Wallet generation utilities
├── package.json
└── tsconfig.json
```

## Important Notes

### Polyfills Loading Order

**CRITICAL**: Polyfills MUST be imported before any other code in `index.ts`:

```typescript
// index.ts
import './polyfills'; // ← MUST be first!
import { registerRootComponent } from 'expo';
import App from './App';
```

### Security Warnings

- **Never share private keys or seed phrases**
- This is a demo app - do not use generated wallets for real funds
- In production, wallets should be stored in secure storage (iOS Keychain / Android Keystore)

## Dependencies

### Core

- `expo`: ~54.0.13
- `react`: 19.1.0
- `react-native`: 0.81.4

### Blockchain

- `ethers`: 6.13.5

### Polyfills

- `react-native-quick-crypto`: 0.7.6 - Native crypto implementations
- `@craftzdog/react-native-buffer`: 6.0.5 - Buffer polyfill
- `react-native-get-random-values`: 1.11.0 - Crypto random values
- `text-encoding`: 0.7.0 - TextEncoder/TextDecoder

## Troubleshooting

### Error: "Cannot find module 'crypto'"

Make sure polyfills.ts is imported first in index.ts

### Error: "randomBytes is not a function"

Check that react-native-quick-crypto is properly installed and initialized

### TypeScript Errors

Run `npm run typecheck` to verify TypeScript configuration

## Storage Architecture

SmartBitWallet uses a dual-storage strategy to balance security and performance:

### Secure Storage (Keychain/Keystore)

**Purpose**: Store sensitive cryptographic material with hardware-level encryption

**Technology**:

- iOS: **Keychain** (Secure Enclave protection)
- Android: **Keystore** (StrongBox when available)
- Library: `react-native-keychain@10.0.0`

**What we store**:

- 🔐 Private keys (never leave the device)
- 🔐 Seed phrases (BIP39 mnemonic) - encrypted
- 🔐 JWT authentication tokens
- 🔐 KMS salt for phone hashing

**Characteristics**:

- ✅ Hardware-encrypted
- ✅ Biometric-protected (Face ID/Touch ID/Fingerprint)
- ✅ Survives app uninstall (user must explicitly delete)
- 🐢 Slow access (~100ms per operation)
- 🔒 Requires biometric authentication to read

**Access pattern**: Rare (only when signing transactions or deriving keys)

---

### Cache Storage (MMKV)

**Purpose**: High-performance cache for non-sensitive, frequently accessed data

**Technology**:

- Library: `react-native-mmkv@4.x`
- Based on WeChat's MMKV (memory-mapped key-value storage)

**What we store**:

- 💰 Balance cache (RBTC, DoC, BPRO)
- 📊 Transaction history (last 50 transactions)
- 📇 Contact cache (phone_hash → name mappings)
- 🌐 Network state (online/offline, last sync timestamp)
- 💵 USD price cache
- 🎨 UI preferences (theme, language)

**Characteristics**:

- ⚡ Extremely fast (~1ms, ~30x faster than AsyncStorage)
- ⚡ Synchronous API (no await needed)
- ❌ NOT encrypted (plain text storage)
- ❌ NO biometric protection
- 🔄 Cleared on app uninstall

**Access pattern**: Constant (every render, polling, state updates)

---

### Visual Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SmartBitWallet Storage                    │
└─────────────────────────────────────────────────────────────┘

┌──────────────────────────┐  ┌──────────────────────────────┐
│  SECURE STORAGE          │  │  CACHE STORAGE (MMKV)        │
│  (Keychain/Keystore)     │  │  (Fast, Non-sensitive)       │
├──────────────────────────┤  ├──────────────────────────────┤
│                          │  │                              │
│  🔐 Private Key          │  │  💰 Balance Cache            │
│  🔐 Seed Phrase          │  │     - RBTC: 0.5              │
│  🔐 JWT Token            │  │     - DoC: 100.0             │
│                          │  │     - BPRO: 0.01             │
│                          │  │                              │
│  Protected by:           │  │  📊 Transaction History      │
│  - Hardware encryption   │  │     - Last 50 transactions   │
│  - Biometric lock        │  │                              │
│  - Secure Enclave (iOS)  │  │  📇 Contact Cache            │
│  - StrongBox (Android)   │  │     - phone_hash → name      │
│                          │  │                              │
│  Access: SLOW (~100ms)   │  │  🌐 Network Cache            │
│  Frequency: Rare         │  │     - Last sync timestamp    │
│                          │  │     - USD prices             │
│                          │  │                              │
│                          │  │  Access: FAST (~1ms)         │
│                          │  │  Frequency: Constant         │
└──────────────────────────┘  └──────────────────────────────┘
         ↑                              ↑
         │                              │
         │                              │
    Face ID/Touch ID              No protection
    Required to access            (data is public)
```

---

### Storage Rules (Constitution Compliance)

**NEVER store in MMKV**:

- ❌ Private keys
- ❌ Seed phrases
- ❌ Raw phone numbers
- ❌ Authentication tokens
- ❌ Any PII (Personally Identifiable Information)

**NEVER store in Keychain**:

- ❌ Balances (use MMKV)
- ❌ Transaction history (use MMKV)
- ❌ UI state (use MMKV or memory)

**Key Security Flows**:

1. **Wallet Generation** (US1):

   ```
   Generate wallet → Private key to Keychain 🔐
                  → Address to MMKV cache ⚡
                  → Show seed phrase once (user writes down)
   ```

2. **Transaction Signing** (US2):

   ```
   User taps "Send" → Request Face ID/Touch ID 👆
                    → Read private key from Keychain 🔐
                    → Sign transaction
                    → Clear key from memory immediately
                    → Broadcast to Rootstock
   ```

3. **Balance Updates** (US4):
   ```
   Fetch from RPC → Update MMKV cache ⚡
                  → UI reads from cache (instant)
                  → Poll every 10s
   ```

---

## Next Steps

- [ ] Implement secure wallet storage (react-native-keychain)
- [ ] Add biometric authentication (expo-local-authentication)
- [ ] Implement cache storage wrapper (react-native-mmkv)
- [ ] Add wallet recovery from mnemonic
- [ ] Implement transaction signing with biometric protection
- [ ] Connect to Rootstock network
- [ ] Implement phone number hashing (HMAC-SHA256)

## References

- [Ethers.js v6 React Native Guide](https://docs.ethers.org/v6/cookbook/react-native/)
- [react-native-keychain](https://github.com/oblador/react-native-keychain)
- [expo-local-authentication](https://docs.expo.dev/versions/latest/sdk/local-authentication/)
- [react-native-mmkv](https://github.com/mrousavy/react-native-mmkv)
- [Expo Documentation](https://docs.expo.dev/)
