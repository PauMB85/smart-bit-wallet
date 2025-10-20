/**
 * Entry point for SmartBitWallet Mobile App
 * IMPORTANT: Polyfills MUST be imported first
 */

// 1. Import polyfills FIRST (before any other imports)
import './polyfills';

// 2. Now import Expo and App
import { registerRootComponent } from 'expo';
import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
