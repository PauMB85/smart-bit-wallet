/**
 * Polyfills for React Native to support ethers.js v6
 * Compatible with Expo Go (uses pure JS polyfills)
 *
 * IMPORTANT: This file must be imported BEFORE ethers.js in index.ts
 *
 * References:
 * - https://docs.ethers.org/v6/cookbook/react-native/
 * - https://docs.expo.dev/versions/latest/sdk/crypto/
 */

// 1. Setup Buffer polyfill
import { Buffer } from '@craftzdog/react-native-buffer';
// @ts-expect-error - Buffer polyfill compatibility
global.Buffer = Buffer;

// 2. Setup crypto random values
import 'react-native-get-random-values';

// 3. Setup TextEncoder/TextDecoder
import { TextEncoder, TextDecoder } from 'text-encoding';
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as any;

// NOTE: We're using ethers.js built-in crypto implementations
// which work well in Expo Go without requiring native modules.
// For production, consider using Expo Dev Client with react-native-quick-crypto
// for better performance.

console.log('✅ Ethers.js polyfills configured successfully (Expo Go compatible)');
