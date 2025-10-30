# Secure Storage Implementation Guide

## Overview

This guide explains the secure storage architecture implemented for SmartBitWallet using hexagonal architecture with:

- **react-native-keychain@10.0.0** (iOS Keychain + Android Keystore)
- **expo-local-authentication** (Face ID, Touch ID, Fingerprint)
- **ethers.js@6.13.5** (Wallet generation)

---

## Architecture

### Hexagonal Architecture (Ports & Adapters)

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
│                      (App.tsx, screens)                      │
└──────────────────────────┬───────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                          │
│                    (Business Logic)                          │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ WalletService                                        │  │
│  │  - generateWallet()                                  │  │
│  │  - getPrivateKey() [requires biometry]              │  │
│  │  - getMnemonic() [requires biometry]                │  │
│  │  - restoreFromMnemonic()                            │  │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                      DOMAIN LAYER                            │
│                     (Pure Business Logic)                    │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Interfaces (Ports)                                   │  │
│  │  - ISecureStorage                                    │  │
│  │  - IBiometryService                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Entities                                             │  │
│  │  - Wallet                                            │  │
│  │  - BiometryTypes                                     │  │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  INFRASTRUCTURE LAYER                        │
│                     (Technical Implementation)               │
│                                                              │
│  ┌────────────────────┐        ┌─────────────────────────┐ │
│  │ KeychainAdapter    │        │ ExpoBiometryAdapter     │ │
│  │ (ISecureStorage)   │        │ (IBiometryService)      │ │
│  │                    │        │                         │ │
│  │ - Keychain (iOS)   │        │ - Face ID (iOS)         │ │
│  │ - Keystore (Android)│        │ - Touch ID (iOS)        │ │
│  │ - StrongBox        │        │ - Fingerprint (Android) │ │
│  └────────────────────┘        └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Directory Structure

```
apps/mobile/src/
├── domain/                           # Core business logic (pure)
│   ├── entities/
│   │   ├── Wallet.ts                 # Wallet entity definition
│   │   └── BiometryTypes.ts          # Biometry types & enums
│   ├── ports/                        # Interfaces (contracts)
│   │   ├── ISecureStorage.ts         # Secure storage interface
│   │   └── IBiometryService.ts       # Biometry interface
│   └── index.ts                      # Barrel export
│
├── application/                      # Business logic (use cases)
│   ├── services/
│   │   ├── WalletService.ts          # Wallet operations orchestration
│   │   └── index.ts
│   └── index.ts
│
├── infrastructure/                   # Technical implementations
│   ├── adapters/
│   │   ├── storage/
│   │   │   ├── KeychainAdapter.ts    # react-native-keychain implementation
│   │   │   └── index.ts
│   │   └── biometry/
│   │       ├── ExpoBiometryAdapter.ts # expo-local-authentication implementation
│   │       └── index.ts
│   └── index.ts
│
├── di/                               # Dependency injection
│   └── container.ts                  # Service factory & DI container
│
└── index.ts                          # Main barrel export
```

---

## Key Components

### 1. Domain Layer (Pure Business Logic)

#### `ISecureStorage` Interface

```typescript
export interface ISecureStorage {
  set(key: SecureStorageKey, value: string, options?: BiometryOptions): Promise<void>;
  get(key: SecureStorageKey, options?: BiometryOptions): Promise<string | null>;
  has(key: SecureStorageKey): Promise<boolean>;
  remove(key: SecureStorageKey): Promise<void>;
  clearAll(options?: BiometryOptions): Promise<void>;
}
```

#### `IBiometryService` Interface

```typescript
export interface IBiometryService {
  checkAvailability(): Promise<BiometryAvailability>;
  authenticate(options?: BiometryOptions): Promise<BiometryResult>;
  isAvailable(): Promise<boolean>;
}
```

#### Storage Keys Enum

```typescript
export enum SecureStorageKey {
  PRIVATE_KEY = 'private_key', // Wallet private key
  MNEMONIC = 'mnemonic', // BIP39 seed phrase
  AUTH_TOKEN = 'auth_token', // JWT token (future)
  KMS_SALT = 'kms_salt', // Phone hashing salt (future)
}
```

---

### 2. Infrastructure Layer (Adapters)

#### `KeychainAdapter` (react-native-keychain)

- **iOS**: Stores in Keychain with Secure Enclave protection
- **Android**: Stores in Keystore with StrongBox (when available)
- **Access Control**: `BIOMETRY_CURRENT_SET_OR_DEVICE_PASSCODE`
  - Allows Face ID/Touch ID OR passcode fallback (inclusive UX per constitution)
- **Accessibility**: `WHEN_PASSCODE_SET_THIS_DEVICE_ONLY`
  - Only accessible when device is unlocked
  - Data survives app uninstall
- **Security Level**: `SECURE_HARDWARE`
  - Hardware-level encryption

#### `ExpoBiometryAdapter` (expo-local-authentication)

- Checks biometry availability (hardware + enrollment)
- Authenticates with Face ID/Touch ID/Fingerprint
- Maps expo errors to domain errors (`BiometryError` enum)
- Supports passcode fallback

---

### 3. Application Layer (Services)

#### `WalletService`

Main orchestrator for wallet operations:

**Methods**:

1. **`generateWallet(options?)`**
   - Generates HD wallet with ethers.js
   - Stores private key + mnemonic in Keychain
   - Returns address + mnemonic (for user backup)
   - Used in US1 (Onboarding)

2. **`getPrivateKey(options?)`**
   - **ALWAYS requires biometric authentication**
   - Retrieves private key from Keychain
   - Used immediately before signing transactions (US2)
   - Private key MUST be cleared from memory after use

3. **`getMnemonic(options?)`**
   - Requires biometric authentication
   - Retrieves seed phrase from Keychain
   - Only for backup/recovery display

4. **`restoreFromMnemonic(mnemonic, options?)`**
   - Restores wallet from 12-word seed phrase
   - Stores both private key + mnemonic
   - Used for wallet recovery (future)

5. **`hasWallet()`**
   - Checks if wallet exists in secure storage
   - No biometry required

6. **`deleteWallet(options?)`**
   - Removes wallet from Keychain
   - Requires biometric confirmation
   - DANGEROUS: User loses access unless they have seed backup

---

### 4. Dependency Injection Container

```typescript
// Usage in any file
import { getWalletService } from './src';

const walletService = getWalletService();
const result = await walletService.generateWallet();
```

**Singleton pattern** ensures all services share the same instances.

---

## Security Flows

### Flow 1: Wallet Generation (US1 - Onboarding)

```typescript
// User starts onboarding
const walletService = getWalletService();

// 1. Generate wallet (no biometry yet - user hasn't configured)
const result = await walletService.generateWallet({
  required: false, // Don't require biometry during initial setup
});

// 2. Private key stored in Keychain automatically
// 3. Mnemonic stored in Keychain automatically

// 4. Show mnemonic to user ONCE (for backup)
console.log('Write this down:', result.mnemonic);

// 5. User confirms seed phrase (future)

// 6. Setup biometry (iOS/Android settings)
// From this point, all private key access requires Face ID/Touch ID
```

---

### Flow 2: Transaction Signing (US2 - Send)

```typescript
// User taps "Send" and confirms amount
const walletService = getWalletService();

// 1. Request private key (triggers biometry prompt)
const privateKey = await walletService.getPrivateKey({
  prompt: 'Authenticate to sign transaction',
});

if (!privateKey) {
  throw new Error('Could not retrieve private key');
}

// 2. Sign transaction with ethers.js
const wallet = new Wallet(privateKey);
const signedTx = await wallet.signTransaction(transaction);

// 3. Clear private key from memory IMMEDIATELY
// privateKey = null; (in production)

// 4. Broadcast transaction to Rootstock
await provider.sendTransaction(signedTx);
```

---

### Flow 3: Biometry Authentication

```typescript
const biometryService = getBiometryService();

// Check availability
const availability = await biometryService.checkAvailability();
console.log('Biometry type:', availability.biometryType); // FACE_ID, TOUCH_ID, FINGERPRINT

// Authenticate
const result = await biometryService.authenticate({
  prompt: 'Authenticate to access wallet',
  fallbackToPasscode: true, // Allow passcode if Face ID fails
});

if (result.success) {
  // Proceed with sensitive operation
} else {
  // Handle error
  console.error(result.error, result.errorMessage);
}
```

---

## Configuration

### iOS Setup

Add to `app.json`:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSFaceIDUsageDescription": "SmartBitWallet uses Face ID to protect your wallet and authorize transactions."
      }
    }
  }
}
```

### Android Setup

Permissions are added automatically by `expo-local-authentication`:

- `android.permission.USE_BIOMETRIC`
- `android.permission.USE_FINGERPRINT`

---

## Testing the Implementation

### Option 1: Use App.new.tsx (Recommended)

```bash
# 1. Rename files
cd apps/mobile
mv App.tsx App.old.tsx
mv App.new.tsx App.tsx

# 2. Restart Expo
npm start

# 3. Test on device (biometry doesn't work on simulators properly)
```

### Option 2: Test Individual Components

```typescript
// Test biometry
import { getBiometryService } from './src';

const biometry = getBiometryService();
const result = await biometry.authenticate();
console.log('Biometry result:', result);

// Test secure storage
import { getSecureStorage } from './src';

const storage = getSecureStorage();
await storage.set(SecureStorageKey.PRIVATE_KEY, '0x123...', { required: false });
const key = await storage.get(SecureStorageKey.PRIVATE_KEY, { required: true });
console.log('Retrieved key:', key);

// Test wallet service
import { getWalletService } from './src';

const walletService = getWalletService();
const wallet = await walletService.generateWallet();
console.log('Wallet address:', wallet.address);
```

---

## Constitution Compliance

✅ **Security First**

- Private keys stored in iOS Keychain / Android Keystore
- Hardware-level encryption (Secure Enclave / StrongBox)
- Never logged or transmitted

✅ **Privacy by Default**

- No PII in logs
- Private keys protected by biometry

✅ **Simple UX**

- Allows passcode fallback (inclusive - not all devices have biometry)
- Clear error messages
- Non-blocking authentication flow

---

## Next Steps

1. ✅ **Test on physical device** (biometry doesn't work properly on simulators)
2. ⏳ **Implement MMKV cache** (T024 - for non-sensitive data)
3. ⏳ **Create src/presentation/** folder structure (screens, components)
4. ⏳ **Migrate wallet generation UI** to proper screens
5. ⏳ **Implement React Navigation** (T021)
6. ⏳ **Add Zustand store** (T026)
7. ⏳ **Implement Rootstock RPC client** (T030)

---

## Troubleshooting

### Error: "Cannot find module './src'"

Make sure TypeScript is compiled or using metro bundler properly. Check `tsconfig.json` paths.

### Biometry always fails on simulator

**Expected behavior**: iOS Simulator doesn't have real Face ID/Touch ID. Use a physical device for testing.

### "User cancelled" error

User tapped "Cancel" on biometry prompt. This is normal behavior.

### Keychain error on Android

Ensure device has a lock screen (PIN/Pattern/Password) set up. Keystore requires device to be secured.

---

## References

- [react-native-keychain](https://github.com/oblador/react-native-keychain)
- [expo-local-authentication](https://docs.expo.dev/versions/latest/sdk/local-authentication/)
- [Hexagonal Architecture](<https://en.wikipedia.org/wiki/Hexagonal_architecture_(software)>)
- [SmartBitWallet Constitution](../../.specify/memory/constitution.md)
