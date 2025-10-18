# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## MCP Tools Available

**Context7 MCP**: This repository has access to the Context7 MCP server globally configured. Use it for technical documentation queries.

**IMPORTANT**: When you need to look up technical documentation for any library, framework, or API used in this project, you MUST use the Context7 MCP tool instead of searching the web or guessing.

### How to Use Context7

Before implementing features that require external APIs or libraries, query Context7:

```
use context7 to search for [library/framework name] [specific topic]
```

**Examples**:

- `use context7 to search for ethers.js v6 wallet creation`
- `use context7 to search for React Native Keychain secure storage`
- `use context7 to search for AWS Cognito SMS OTP configuration`
- `use context7 to search for Rootstock RPC eth_estimateGas`
- `use context7 to search for Money on Chain contract ABIs`
- `use context7 to search for React Native biometric authentication`
- `use context7 to search for DynamoDB single table design patterns`

### When to Use Context7

Always use Context7 when:

- Implementing wallet generation (ethers.js)
- Setting up secure storage (react-native-keychain, Android Keystore)
- Configuring AWS services (Cognito, DynamoDB, KMS, Lambda)
- Integrating Rootstock RPC calls
- Working with Money on Chain smart contracts
- Setting up biometric authentication
- Implementing E2E tests with Detox
- Configuring React Native polyfills for crypto APIs

**Never guess API signatures or configurations** - always verify with Context7 first.

## Project Overview

**SmartBitWallet** is a non-custodial mobile wallet for Rootstock (RSK) that enables Bizum-like phone number transfers. Users can send/receive RBTC and stablecoins (DoC, BPRO) using phone numbers as aliases, with future DeFi integrations (Money on Chain, Tropykus, Sovryn).

**Critical Security Model**: This is a non-custodial wallet. Private keys NEVER leave the device. Backend stores only `phone_hash → wallet_address` mappings. Any code that transmits private keys, seed phrases, or raw phone numbers violates the security model and must be rejected.

## Constitution & Non-Negotiable Principles

The project is governed by `.specify/memory/constitution.md` (v1.0.0). All code MUST comply:

### I. Security First (NON-NEGOTIABLE)

- Private keys stored ONLY in iOS Keychain/Android Keystore
- All transaction signing happens client-side
- Zero custodial model: backend never sees keys or seed phrases
- Seed phrase shown once during onboarding with mandatory backup

### II. Privacy by Default

- Phone numbers hashed with HMAC-SHA256 (KMS-managed salt) before backend transmission
- Original phone numbers NEVER logged or persisted server-side
- No third-party analytics with PII in MVP
- Telemetry uses random `device_id` only (no user identifiers)

### III. Simple UX (NON-NEGOTIABLE)

- Onboarding must complete in <60 seconds (OTP → wallet → seed backup)
- Send flow requires max 3 taps (contact → amount → confirm)
- Transaction states: `resolve_ok | resolve_not_found → pending → confirmed → failed → retry`
- Fee estimates displayed before every transaction signature

### IV. Transparency & Sustainability

- User pays all network fees (no hidden costs)
- 95% E2E test coverage of critical paths (Detox)
- Zero blocking crashes in onboarding/send flows (quality gate)
- CI/CD with TestFlight/Play Console closed tracks

### V. Observability Without PII

- Telemetry logs state transitions and error codes only
- NEVER log: phone numbers, addresses, transaction amounts, user names
- Structured logging: `{ device_id, event_type, timestamp, error_code }`
- Exponential backoff for network failures (1s, 2s, 4s)

**Priority order when principles conflict**: Security > Privacy > UX > Transparency > Observability

## Project Structure (Planned Monorepo)

```
apps/
  mobile/                    # React Native/Expo app (com.pauhmb.wallet)
    src/
      screens/              # UI screens organized by flow
      services/             # Business logic (wallet, transaction, balance)
      utils/                # Pure functions (hashing, validation, gas estimation)
      store/                # Zustand state management
      navigation/           # React Navigation setup
      i18n/                 # ES/EN localization

infra/
  cdk/                      # AWS CDK infrastructure-as-code
    lib/
      auth-stack.ts         # Cognito User Pool + OTP SMS
      kms-stack.ts          # KMS key for HMAC salt
      database-stack.ts     # DynamoDB phone_hash mapping
      api-stack.ts          # API Gateway + Lambda integrations
      telemetry-stack.ts    # Optional anonymous telemetry

services/
  address-book/             # Backend Lambda functions
    src/
      handlers/             # Lambda entry points (registerAddress, resolveSingle, resolveBatch)
      repositories/         # DynamoDB access layer
      utils/                # JWT validation, error handling, logging

packages/
  abis/                     # Money on Chain contract ABIs + addresses
  shared/                   # Common types and utilities
  mcp-context7/             # Optional scaffolding helpers

specs/
  001-smartbitwallet-mvp/
    spec.md                 # Feature specification with 8 user stories
    tasks.md                # 161 tasks organized by user story
```

## Architecture Patterns

### Phone Number Privacy Flow

```
User inputs phone → E.164 normalization (client) → HMAC-SHA256 with KMS salt (client) →
Backend receives phone_hash → DynamoDB lookup → Returns wallet_address (200) or CONTACT_NOT_FOUND (404)
```

**Critical**: Raw phone numbers NEVER sent to backend. Hashing happens client-side using salt derived from KMS.

### Transaction State Machine

```
resolve_ok (200) ──┐
                   ├─→ pending → confirmed (success)
resolve_not_found  │              │
(404) → manual     │              └─→ failed → retry (optional)
address entry ─────┘
```

### Send Flow (3-tap requirement)

1. **Tap 1**: Select contact → backend resolves phone_hash → wallet_address (or 404 → manual entry)
2. **Tap 2**: Enter amount + asset (RBTC/DoC/BPRO) → display gas estimate + total
3. **Tap 3**: Confirm → sign client-side → broadcast to Rootstock → poll for confirmation

### Key Management

- **Generation**: `ethers.Wallet.createRandom()` on device
- **Storage**: React Native Keychain (iOS) / Android Keystore (StrongBox if available)
- **Encryption**: Biometric-protected (Face ID/Touch ID/Fingerprint)
- **Backup**: 12-word BIP39 seed phrase shown once with confirmation quiz
- **Recovery**: User responsible; no backend recovery mechanism

## Tech Stack

### Mobile

- React Native 0.73+ with Expo
- TypeScript (strict mode)
- ethers.js v6 (with RN polyfills: crypto, randomBytes, TextEncoder/Decoder)
- react-native-keychain (secure storage)
- react-native-mmkv (high-performance cache)
- react-native-biometrics (Face ID/Touch ID)
- Zustand (state management)
- React Navigation (bottom tabs + stack navigators)
- react-i18next (ES/EN localization)

### Backend

- AWS API Gateway + Lambda (Node.js 18.x)
- DynamoDB (single-table design: phone_hash → wallet_address)
- Cognito (phone OTP authentication)
- KMS (HMAC salt management)
- CDK (infrastructure-as-code)

### Blockchain

- Rootstock mainnet (public RPC: `https://public-node.rsk.co`)
- Rootstock testnet (public RPC: `https://public-node.testnet.rsk.co`)
- Money on Chain DEX (RBTC ↔ DoC/BPRO swaps)
- ~30 second block time (Bitcoin merge-mined)

## API Contracts

### PUT /me/address (authenticated)

Register user's wallet address to phone_hash mapping.

```json
Request: { "wallet_address": "0x..." }
Response 200: { "ok": true }
Response 400: { "error": "Invalid address" }
Response 401/403: { "error": "Unauthorized" }
```

### POST /contacts/resolve-single (authenticated)

Resolve single phone_hash to wallet_address.

```json
Request: { "phone_hash": "abc123..." }
Response 200: { "wallet_address": "0x..." }
Response 404: { "code": "CONTACT_NOT_FOUND", "message": "No address linked" }
Response 429: { "error": "Rate limit exceeded", "retry_after": 60 }
```

### POST /contacts/resolve (authenticated, batch)

Resolve multiple phone_hashes for contact badges.

```json
Request: { "phone_hashes": ["abc123...", "def456..."] }
Response 200: { "results": [
  { "phone_hash": "abc123...", "wallet_address": "0x..." },
  { "phone_hash": "def456...", "wallet_address": null }
]}
Response 429: { "error": "Rate limit exceeded" }
```

**Rate Limits**: 10 requests/minute per user (JWT sub). Return 429 with Retry-After header.

## SpecKit Workflow

This project uses the SpecKit workflow for feature development:

### Available Commands

- `/speckit.constitution` - Create/update project constitution
- `/speckit.specify` - Create feature specification from description
- `/speckit.plan` - Generate implementation plan with research/design
- `/speckit.tasks` - Generate actionable task list from spec
- `/speckit.clarify` - Identify underspecified areas and ask questions
- `/speckit.analyze` - Cross-artifact consistency analysis
- `/speckit.implement` - Execute implementation plan
- `/speckit.checklist` - Generate custom checklist

### Feature Development Flow

1. Write spec: `/speckit.specify <feature description>`
2. Generate plan: `/speckit.plan` (creates research.md, data-model.md, contracts/, quickstart.md)
3. Clarify gaps: `/speckit.clarify` (optional)
4. Generate tasks: `/speckit.tasks` (creates tasks.md with 161 tasks for MVP)
5. Implement: `/speckit.implement` or manually work through tasks.md phases

### Current MVP Status

- **Constitution**: v1.0.0 (ratified 2025-10-12)
- **Spec**: `specs/001-smartbitwallet-mvp/spec.md` (8 user stories, 43 functional requirements)
- **Tasks**: `specs/001-smartbitwallet-mvp/tasks.md` (161 tasks across 14 phases)
- **Implementation**: Not started (repository initialized)

## Development Priorities

### MVP Core (Phase 1-6, ~89 tasks)

Must be completed for initial TestFlight/Play Console release:

1. **US1**: Wallet Creation & Onboarding (<60s)
2. **US2**: Send to Contact (phone-based, 3 taps)
3. **US3**: Send to Manual Address (404 fallback)
4. **US4**: Receive Funds & View Balance

### Post-MVP (Phase 7-11)

5. **US5**: Token Swap (RBTC ↔ DoC/BPRO via Money on Chain)
6. **US6**: Transaction History & States
7. **US7**: Contact Badge Indicators (batch resolve)
8. **US8**: Error Handling & Retry Logic

### Quality Gates (Phase 14)

- E2E tests for all user stories (Detox)
- 95% coverage of critical paths
- Zero blocking crashes in onboarding/send flows
- Manual security audit: verify no key/PII leakage

## Common Validation Rules

### Phone Numbers

- Must normalize to E.164 format client-side: `+[country_code][number]`
- Hash with HMAC-SHA256 before any backend call
- NEVER log or persist raw phone numbers

### Wallet Addresses

- Must validate EIP-55 checksum before transaction
- Use `ethers.utils.getAddress()` for validation (throws on invalid)
- Display truncated addresses in UI: `0x1234...5678` (first 6 + last 4 chars)

### Gas Estimation

- Call `eth_estimateGas` before every transaction
- Display total cost: `amount + gasEstimate * gasPrice`
- Show fees in both RBTC and USD equivalent

### Transaction Polling

- Poll every 5 seconds after broadcast
- Max 10 minutes before marking as "delayed"
- States: pending (spinner) → confirmed (checkmark) → failed (X with retry button)

### Error Handling

- Exponential backoff: 1s, 2s, 4s (max 3 retries)
- 429 rate limits: show countdown timer, block further attempts
- Network errors: display "Retrying..." with manual retry option
- Offline: block transaction submission, cache last known state

## PII & Security Checklist

Before committing any code, verify:

- [ ] No raw phone numbers transmitted to backend
- [ ] No private keys, seed phrases, or mnemonics logged
- [ ] No wallet addresses in telemetry events
- [ ] No transaction amounts in logs
- [ ] Phone hashing uses KMS-managed salt (never hardcoded)
- [ ] Transaction signing happens client-side only
- [ ] Secure storage uses Keychain/Keystore (no AsyncStorage for keys)
- [ ] Biometric protection enabled for seed phrase access
- [ ] JWT tokens stored securely (not in plain AsyncStorage)

## Testing Strategy

### E2E Tests (Detox)

- `apps/mobile/e2e/onboarding.test.ts` - US1 (wallet creation)
- `apps/mobile/e2e/send-to-contact.test.ts` - US2 (phone-based send)
- `apps/mobile/e2e/send-manual-address.test.ts` - US3 (404 fallback)
- `apps/mobile/e2e/receive.test.ts` - US4 (QR code, balance update)
- `apps/mobile/e2e/swap.test.ts` - US5 (Money on Chain)
- `apps/mobile/e2e/error-handling.test.ts` - US8 (network failures)

### Unit Tests

- `apps/mobile/src/utils/__tests__/` - phoneHasher, addressValidator, gasEstimation
- `apps/mobile/src/services/__tests__/` - walletService, transactionService, balanceService
- `services/address-book/src/__tests__/` - Lambda handlers, DynamoDB repositories

### Manual Security Testing

- Network inspection: verify no raw phone numbers/keys in requests
- Code review: search for `console.log` with sensitive data
- Keystore verification: ensure keys stored with biometric protection
- Crash reporting: verify no PII in error logs

## Out of Scope for MVP

Do NOT implement (explicitly deferred):

- Social recovery mechanisms
- Gasless transactions (meta-transactions)
- Multi-chain support (Ethereum, Polygon, etc.)
- Push notifications
- Advanced DeFi (lending, yield farming, liquidity provision)
- Fiat on/off ramps
- Multi-device wallet sync
- NFT support
- Transaction speedup/cancellation UI (replace-by-fee)
- Automatic contact list syncing

## Changelog Conventions

This project maintains a detailed CHANGELOG.md following emoji-based categorization. See `.changelogrc.md` for full conventions.

### When to Update CHANGELOG

Update CHANGELOG.md when:

- Completing a task phase (e.g., Phase 1, Phase 2)
- Implementing a user story (US1, US2, etc.)
- Releasing a version (even internal milestones)
- Making significant configuration or infrastructure changes

### Emoji Categories (most common)

Use these emojis to categorize changes:

- 🏗️ **Infrastructure** - Monorepo, workspaces, build system
- ⚙️ **Configuration** - ESLint, Prettier, TypeScript config
- 🔒 **Security** - .gitignore, secrets, key storage
- ✨ **Features** - User stories, new functionality
- 🐛 **Bug Fixes** - Error corrections
- 📜 **Documentation** - README, guides, CLAUDE.md
- 📱 **Mobile** - React Native, Expo, wallet UI
- 🔧 **Backend** - AWS CDK, Lambda, Cognito
- ⛓️ **Blockchain** - Rootstock, ethers.js, smart contracts
- 📦 **Dependencies** - Package updates

See `.changelogrc.md` for the complete list and usage rules.

### Version Strategy

- **Phase-based releases**: Each completed phase gets a minor version
  - v0.1.0 - Phase 1 (Setup)
  - v0.2.0 - Phase 2 (Foundational)
  - v0.3.0 - Phase 3 (US1: Wallet Creation)
  - ...
  - v1.0.0 - MVP Complete (all 8 User Stories)

### Example Entry

```markdown
## [0.1.0] - 2025-10-18

### 🏗️ Infrastructure

- Created npm workspaces monorepo (apps/, services/, infra/, packages/)

### ⚙️ Configuration

- Configured ESLint with TypeScript and Prettier integration
- Added Husky pre-commit hooks with lint-staged

### 🔒 Security

- Added comprehensive .gitignore with secrets protection

### Tasks Completed

- ✅ T001: Create monorepo structure
- ✅ T002: Initialize npm workspaces
- ✅ T003: Configure pipeline scripts
- ✅ T005: Configure ESLint and Prettier
- ✅ T006: Setup Husky pre-commit hooks
```

## Useful References

- **Constitution**: `.specify/memory/constitution.md` - Governance and principles (v1.0.0)
- **MVP Spec**: `specs/001-smartbitwallet-mvp/spec.md` - 8 user stories, 43 functional requirements
- **Task List**: `specs/001-smartbitwallet-mvp/tasks.md` - 161 tasks, 14 phases, dependencies
- **Changelog Conventions**: `.changelogrc.md` - Emoji system and formatting rules
- **Rootstock Docs**: https://dev.rootstock.io/ - RPC endpoints, gas pricing, block time
- **Money on Chain**: https://moneyonchain.com/developers/ - DEX contract ABIs and addresses
- **Ethers.js v6**: https://docs.ethers.org/v6/ - Wallet management, signing, RPC calls

## Git Workflow Notes

- Feature branch: `001-smartbitwallet-mvp` (already created in spec)
- Commit after each logical task group (not individual tasks)
- Manual testing required: onboarding flow, send flow, receive flow
- TestFlight submission: after Phase 6 (US1-US4 complete)
- Play Console submission: parallel to TestFlight (closed track)
