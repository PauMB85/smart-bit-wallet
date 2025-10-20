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

## Next Steps

- [ ] Implement secure wallet storage (react-native-keychain)
- [ ] Add wallet recovery from mnemonic
- [ ] Implement transaction signing
- [ ] Connect to Rootstock network
- [ ] Add biometric authentication
- [ ] Implement phone number hashing (HMAC-SHA256)

## References

- [Ethers.js v6 React Native Guide](https://docs.ethers.org/v6/cookbook/react-native/)
- [react-native-quick-crypto](https://www.npmjs.com/package/react-native-quick-crypto)
- [Expo Documentation](https://docs.expo.dev/)
