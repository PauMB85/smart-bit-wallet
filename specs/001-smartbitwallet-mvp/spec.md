# Feature Specification: SmartBitWallet MVP

**Feature Branch**: `001-smartbitwallet-mvp`
**Created**: 2025-10-12
**Status**: Draft
**Input**: Mobile wallet with Bizum-like phone number transfers on Rootstock (RSK)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Wallet Creation & Onboarding (Priority: P1) 🎯 MVP CORE

**Description**: As a new user, I want to create a non-custodial wallet using my phone number so I can start sending and receiving crypto with self-custody.

**Why this priority**: This is the entry point for all users. Without onboarding, no other functionality is accessible. Achieves <60s onboarding goal from constitution.

**Independent Test**: User can complete full onboarding flow in under 60 seconds, resulting in a functional wallet with visible seed phrase and registered phone→wallet mapping.

**Acceptance Scenarios**:

1. **Given** user has the app installed, **When** they enter a valid E.164 phone number, **Then** they receive an SMS OTP via AWS Cognito
2. **Given** user receives OTP, **When** they enter the correct code within 5 minutes, **Then** authentication succeeds and wallet generation begins
3. **Given** authentication succeeds, **When** wallet generation completes, **Then** a new Ethereum-compatible wallet is created client-side with keys stored in iOS Keychain/Android Keystore
4. **Given** wallet is created, **When** onboarding displays seed phrase, **Then** user can view, copy, and confirm they've backed it up (with warning that it never leaves device)
5. **Given** seed phrase is confirmed, **When** app calls `PUT /me/address`, **Then** the backend stores `phone_hash → wallet_address` mapping in DynamoDB
6. **Given** onboarding completes, **When** user lands on home screen, **Then** wallet balance (RBTC, DoC, BPRO) is displayed with total in USD equivalent

---

### User Story 2 - Send to Contact (Phone-Based Resolution) (Priority: P1) 🎯 MVP CORE

**Description**: As a user, I want to send RBTC or stablecoins to a contact using only their phone number, so I can transfer funds as easily as using Bizum.

**Why this priority**: Core value proposition of the app. Differentiates from standard crypto wallets by providing phone-based addressing.

**Independent Test**: User can select a contact, resolve their wallet address via phone hash, see fee estimate, sign transaction, and see it confirmed on Rootstock - all within 3 taps.

**Acceptance Scenarios**:

1. **Given** user is on home screen, **When** they tap "Send" and select a contact, **Then** app computes `phone_hash` locally (E.164 → HMAC-SHA256) and calls `POST /contacts/resolve-single`
2. **Given** contact's phone is registered (200 response), **When** resolution succeeds with `wallet_address`, **Then** app pre-loads address and shows amount entry screen with asset selection (RBTC/DoC/BPRO)
3. **Given** user enters amount and asset, **When** they tap "Review", **Then** app displays transaction summary with real-time gas fee estimate and total cost
4. **Given** user reviews transaction, **When** they tap "Confirm", **Then** transaction is signed client-side using device keystore and broadcasted to Rootstock
5. **Given** transaction is broadcasted, **When** tx_hash is returned, **Then** app shows "Pending" state and polls for confirmation
6. **Given** transaction is mined, **When** confirmation is received, **Then** app updates to "Confirmed" state and stores lightweight tx record with counterparty_hash_prefix (no PII)

---

### User Story 3 - Send to Manual Address (Contact Not Found) (Priority: P1) 🎯 MVP CORE

**Description**: As a user, when my contact is not registered on SmartBitWallet, I want to manually enter their wallet address so I can still complete the transfer.

**Why this priority**: Critical fallback for P2P scenarios. Without this, users cannot send to non-registered contacts, breaking the UX.

**Independent Test**: When contact resolution returns 404, user can manually input an EIP-55 address, validate it, see fee estimate, and complete transaction.

**Acceptance Scenarios**:

1. **Given** user selects a contact, **When** `POST /contacts/resolve-single` returns 404 `CONTACT_NOT_FOUND`, **Then** app displays "This contact has no linked address" with option to "Enter Address Manually"
2. **Given** user taps "Enter Address Manually", **When** they input an address, **Then** app validates EIP-55 checksum in real-time with inline error feedback
3. **Given** address is valid, **When** user proceeds, **Then** app displays risk warning: "Unverified address. Double-check before sending."
4. **Given** user confirms address, **When** they enter amount and asset, **Then** flow continues identical to User Story 2 (fee estimate → review → sign → broadcast)
5. **Given** manual address transaction succeeds, **When** tx is confirmed, **Then** app stores tx record with status "confirmed" and manual_address flag (no contact hash)

---

### User Story 4 - Receive Funds & View Balance (Priority: P1) 🎯 MVP CORE

**Description**: As a user, I want to share my wallet address (via phone number alias or direct address) and see incoming transactions reflected in my balance.

**Why this priority**: Receiving is the other half of the send/receive core loop. Users need to verify incoming funds and track balances.

**Independent Test**: User can display their wallet address as QR code, share via messaging, and see balance update after incoming transaction is confirmed.

**Acceptance Scenarios**:

1. **Given** user taps "Receive", **When** screen loads, **Then** app displays their wallet address as QR code and copyable text with "Share Address" button
2. **Given** user taps "Share Address", **When** share sheet opens, **Then** user can send address via SMS, WhatsApp, email, etc.
3. **Given** external party sends funds to user's address, **When** transaction is broadcasted and confirmed, **Then** app detects incoming transaction via balance polling
4. **Given** incoming transaction is detected, **When** balance updates, **Then** home screen shows updated balance for relevant asset (RBTC/DoC/BPRO) and total USD equivalent
5. **Given** user taps on asset, **When** transaction history screen loads, **Then** incoming transaction appears with timestamp, amount, asset, sender address (truncated), and "Received" label

---

### User Story 5 - Token Swap (RBTC ↔ DoC/BPRO) (Priority: P2)

**Description**: As a user, I want to swap RBTC to stablecoins (DoC) or BPRO for volatility protection or yield opportunities, using Money on Chain DEX.

**Why this priority**: Enables asset diversification and yield generation. DoC provides stability; BPRO offers leveraged BTC exposure. Not blocking for basic send/receive.

**Independent Test**: User can swap RBTC → DoC, see slippage estimate, sign transaction, and verify new token balances after confirmation.

**Acceptance Scenarios**:

1. **Given** user has RBTC balance, **When** they tap "Swap" on home screen, **Then** swap interface loads with "From" (RBTC/DoC/BPRO) and "To" (RBTC/DoC/BPRO) dropdowns
2. **Given** user selects RBTC → DoC, **When** they enter amount, **Then** app queries Money on Chain contract for quote and displays estimated output with slippage tolerance
3. **Given** user reviews swap quote, **When** they tap "Confirm Swap", **Then** app constructs swap transaction (approve + swap if needed), estimates gas, and shows total cost
4. **Given** user confirms, **When** transaction is signed and broadcasted, **Then** app shows "Pending" state and polls for confirmation
5. **Given** swap is confirmed, **When** transaction settles, **Then** app updates both RBTC and DoC balances and displays "Swap Complete" notification
6. **Given** swap fails (slippage/reverted), **When** transaction status is "failed", **Then** app displays error message with option to retry with adjusted slippage

---

### User Story 6 - Transaction History & States (Priority: P2)

**Description**: As a user, I want to view my full transaction history with clear status indicators (pending/confirmed/failed) so I can track all activity.

**Why this priority**: Essential for trust and transparency. Users need to audit their transactions and debug issues. Not blocking for initial send/receive testing.

**Independent Test**: User can navigate to history screen, see chronological list of transactions with statuses, and tap any tx to view details (tx_hash, block, timestamp, fees paid).

**Acceptance Scenarios**:

1. **Given** user has completed transactions, **When** they tap "History" tab, **Then** app displays chronological list (newest first) with: date, asset, amount, direction (sent/received/swap), counterparty (contact name or truncated address), and status badge
2. **Given** transaction is pending, **When** user views history, **Then** pending tx shows animated spinner with "Confirming..." label and elapsed time
3. **Given** transaction is confirmed, **When** user views history, **Then** confirmed tx shows green checkmark with block number and timestamp
4. **Given** transaction failed, **When** user views history, **Then** failed tx shows red X with error code and "Retry" button (if applicable)
5. **Given** user taps on any transaction, **When** detail screen loads, **Then** app displays full details: tx_hash (with Rootstock explorer link), block number, timestamp, gas fee paid, and raw transaction status
6. **Given** user taps "View on Explorer", **When** link opens, **Then** browser loads Rootstock block explorer (e.g., explorer.rootstock.io) with transaction details

---

### User Story 7 - Contact Badge Indicators (Batch Resolve) (Priority: P3)

**Description**: As a user, when I view my contacts list, I want to see which contacts are already on SmartBitWallet so I can prioritize sending to registered users.

**Why this priority**: Nice-to-have UX polish. Helps users discover the network effect but not required for core functionality.

**Independent Test**: User opens send screen, sees contacts list, and each contact shows a badge (e.g., "₿" icon) if they're registered on SmartBitWallet.

**Acceptance Scenarios**:

1. **Given** user taps "Send", **When** contacts list loads, **Then** app computes `phone_hash[]` for all contacts and calls `POST /contacts/resolve` (batch)
2. **Given** batch resolve returns, **When** results contain `wallet_address` for some contacts, **Then** app displays "₿" badge next to registered contacts
3. **Given** contact has no wallet_address, **When** results show empty/null, **Then** no badge is displayed (but contact is still selectable)
4. **Given** batch request rate-limited (429), **When** error is returned, **Then** app displays contacts without badges and logs telemetry event `batch_resolve_rate_limited`

---

### User Story 8 - Error Handling & Retry Logic (Priority: P2)

**Description**: As a user, when network errors or rate limits occur, I want clear error messages and automatic retry mechanisms so I can complete my transaction without frustration.

**Why this priority**: Critical for production resilience. Prevents user abandonment due to transient failures. Aligns with constitution's offline-first principle.

**Independent Test**: Simulate network failure during address resolution, verify app shows error message with retry button, and successfully retries with exponential backoff.

**Acceptance Scenarios**:

1. **Given** user initiates send flow, **When** `POST /contacts/resolve-single` times out or returns 500, **Then** app displays "Network error. Retrying..." and attempts exponential backoff (1s, 2s, 4s, max 3 retries)
2. **Given** all retries fail, **When** max attempts exceeded, **Then** app displays "Unable to verify contact address. Please try again later." with manual address entry option
3. **Given** user broadcasts transaction, **When** Rootstock RPC returns error, **Then** app displays specific error (e.g., "Insufficient gas", "Nonce too low") with suggested action
4. **Given** rate limit (429) on address resolution, **When** error is returned, **Then** app displays "Too many requests. Please wait [X seconds]" countdown and blocks further attempts until backoff expires
5. **Given** user loses connectivity mid-flow, **When** network returns, **Then** app resumes from last successful step without losing transaction draft (cached locally)

---

### Edge Cases

- **What happens when user loses seed phrase?**
  - **Answer**: Unrecoverable. App displays warning during onboarding: "Your seed phrase is your only recovery method. SmartBitWallet cannot restore your wallet." No backend backup per Security First principle.

- **What happens when two users register the same phone number (e.g., SIM swap attack)?**
  - **Answer**: Latest registration overwrites DynamoDB entry (last-write-wins). App logs telemetry event `address_overwrite_detected` with anonymized device_id. Future enhancement: add email verification or multi-factor auth.

- **What happens when user changes phone number?**
  - **Answer**: MVP does not support phone number changes. User must create new wallet. Future enhancement: allow updating phone_hash via re-authentication with new OTP.

- **What happens when contact has multiple wallets (edge case: same phone registered on testnet and mainnet)?**
  - **Answer**: DynamoDB key is `phone_hash` (no network discriminator in MVP). Testnet and mainnet share same phone_hash space. Future enhancement: add `network` field to DynamoDB schema.

- **How does system handle failed transaction broadcasts (e.g., nonce conflict)?**
  - **Answer**: App stores transaction in local pending queue with retry logic. After 3 failed broadcasts, transaction moves to "failed" state with error code. User can manually retry or cancel.

- **What happens when user tries to send more than their balance?**
  - **Answer**: Amount input field validates in real-time. "Insufficient balance" error prevents proceeding to review screen. Fee estimation includes gas cost, so max send amount is `balance - estimated_gas`.

- **How does app handle stale balance data (e.g., user sent tx from another device)?**
  - **Answer**: App polls balance every 10 seconds on home screen (configurable interval). On send screen load, forces fresh balance fetch. Future enhancement: WebSocket or push notifications for real-time updates.

- **What happens when Money on Chain swap fails due to slippage?**
  - **Answer**: Transaction reverts on-chain. App detects revert via transaction receipt, displays "Swap failed: slippage exceeded" with option to retry with higher slippage tolerance (default 0.5%, max 5%).

- **How does app validate EIP-55 checksum on manual address entry?**
  - **Answer**: Uses `ethers.js` `getAddress()` which throws if checksum is invalid. Invalid addresses show inline error: "Invalid Ethereum address. Please check and try again."

- **What happens when backend returns 401/403 during send flow?**
  - **Answer**: App clears auth token, redirects to login screen, and preserves transaction draft in encrypted local storage. After re-authentication, user can resume transaction.

- **How does app handle transaction stuck in pending state (never confirmed)?**
  - **Answer**: After 10 minutes (configurable), app displays "Transaction delayed. Network may be congested." with options: "Keep Waiting", "Speed Up (increase gas)", or "Cancel (if possible)". Speed-up and cancel require broadcasting replacement tx with higher gas.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Wallet & Key Management
- **FR-001**: System MUST generate Ethereum-compatible wallet (secp256k1 keypair) client-side using secure random number generation
- **FR-002**: System MUST store private keys exclusively in iOS Keychain (with kSecAttrAccessibleWhenUnlockedThisDeviceOnly) or Android Keystore (StrongBox if available)
- **FR-003**: System MUST derive 12-word BIP39 seed phrase and display it once during onboarding with mandatory backup confirmation
- **FR-004**: System MUST encrypt seed phrase at rest using device biometric-protected encryption (Face ID/Touch ID/Fingerprint)
- **FR-005**: System MUST NEVER transmit private keys, seed phrases, or mnemonic to backend or any external service
- **FR-006**: All transaction signing MUST occur client-side using locally stored private key

#### Authentication & Identity
- **FR-007**: System MUST authenticate users via phone number (E.164 format) using AWS Cognito OTP SMS
- **FR-008**: System MUST normalize phone numbers to E.164 format client-side before hashing
- **FR-009**: System MUST hash phone numbers using HMAC-SHA256 with KMS-managed salt before transmitting to backend
- **FR-010**: System MUST store `phone_hash → wallet_address` mapping in DynamoDB with schema: `{ phone_hash (PK), wallet_address, created_at, updated_at }`
- **FR-011**: System MUST support registration via `PUT /me/address` endpoint (authenticated, idempotent)
- **FR-012**: System MUST validate JWT tokens on all backend requests; return 401/403 for invalid/expired tokens

#### Address Resolution
- **FR-013**: System MUST implement `POST /contacts/resolve-single` endpoint accepting `{ phone_hash }` and returning `{ wallet_address }` (200) or `{ code: "CONTACT_NOT_FOUND" }` (404)
- **FR-014**: System MUST implement `POST /contacts/resolve` batch endpoint accepting `{ phone_hashes: string[] }` and returning `{ results: { phone_hash, wallet_address? }[] }`
- **FR-015**: System MUST rate-limit resolution endpoints: max 10 requests/minute per user (return 429 with Retry-After header)
- **FR-016**: System MUST implement exponential backoff (1s, 2s, 4s) for failed resolution requests with max 3 retries

#### Transaction Flow
- **FR-017**: System MUST support sending RBTC, DoC, and BPRO tokens on Rootstock mainnet
- **FR-018**: System MUST validate recipient address checksum (EIP-55) before allowing transaction signature
- **FR-019**: System MUST estimate gas fees in real-time using Rootstock RPC `eth_estimateGas` before transaction signature
- **FR-020**: System MUST display total transaction cost (amount + gas fee) on review screen before confirmation
- **FR-021**: System MUST construct, sign, and broadcast transactions client-side using ethers.js or web3.js
- **FR-022**: System MUST poll transaction status every 5 seconds after broadcast until confirmed/failed (max 10 minutes)
- **FR-023**: System MUST support transaction states: `resolve_ok | resolve_not_found → pending → confirmed → failed → retry`
- **FR-024**: System MUST handle transaction failures with specific error codes (insufficient gas, nonce conflict, revert) and user-friendly messages

#### Token Swap (Money on Chain)
- **FR-025**: System MUST integrate Money on Chain smart contracts for RBTC ↔ DoC and RBTC ↔ BPRO swaps
- **FR-026**: System MUST query Money on Chain for real-time swap quotes with slippage tolerance (default 0.5%, user-adjustable up to 5%)
- **FR-027**: System MUST handle ERC-20 token approvals (DoC/BPRO) before swap execution (2-step transaction flow)
- **FR-028**: System MUST detect swap transaction reverts (slippage exceeded) and display retry option with adjusted slippage

#### Balance & History
- **FR-029**: System MUST fetch and display balances for RBTC (native), DoC, and BPRO using Rootstock RPC and ERC-20 `balanceOf` calls
- **FR-030**: System MUST poll balances every 10 seconds on home screen and force refresh on send/receive screen load
- **FR-031**: System MUST display USD-equivalent total balance using real-time price feeds (e.g., CoinGecko, CoinMarketCap APIs)
- **FR-032**: System MUST store transaction history locally (SQLite/AsyncStorage) with schema: `{ tx_hash, timestamp, token, amount, direction, status, counterparty_hash_prefix }`
- **FR-033**: System MUST display transaction history in chronological order (newest first) with status badges: Pending (spinner), Confirmed (green checkmark), Failed (red X)
- **FR-034**: System MUST provide transaction detail screen with tx_hash, block number, timestamp, gas fee, and Rootstock explorer link

#### Privacy & Telemetry
- **FR-035**: System MUST generate random `device_id` locally and persist it for telemetry correlation (never PII)
- **FR-036**: System MUST log anonymous telemetry events: `screen_view`, `action`, `error_code` with device_id and timestamp only
- **FR-037**: System MUST NEVER log phone numbers, wallet addresses, transaction amounts, or any PII in telemetry or crash reports
- **FR-038**: System MUST log transaction state transitions: `resolve_ok`, `resolve_not_found`, `pending`, `confirmed`, `failed`, `retry` without counterparty identifiers

#### Error Handling & Offline Support
- **FR-039**: System MUST cache last known balances and transaction states locally for offline viewing
- **FR-040**: System MUST display network connectivity status (online/offline) and block transaction submission when offline
- **FR-041**: System MUST implement exponential backoff for failed RPC calls to Rootstock nodes (1s, 2s, 4s, max 3 retries)
- **FR-042**: System MUST preserve transaction drafts (recipient, amount, asset) in encrypted local storage if app is killed mid-flow
- **FR-043**: System MUST handle 429 rate limit errors with countdown timer before allowing retry

### Key Entities *(include if feature involves data)*

- **User**: Authenticated entity; has `phone_number` (E.164, client-only), `phone_hash` (HMAC-SHA256, backend), `wallet_address`, `jwt_token`, `device_id` (random, telemetry-only)
- **Wallet**: Client-side entity; has `address`, `private_key` (keystore-encrypted), `seed_phrase` (biometric-protected), `balances: { RBTC, DoC, BPRO }`, `nonce`, `network: mainnet|testnet`
- **Contact**: Client-side entity; has `name`, `phone_number`, `phone_hash` (computed), `wallet_address?` (nullable, resolved from backend), `is_registered: boolean`
- **Transaction**: Local + remote entity; has `tx_hash`, `from_address`, `to_address`, `token`, `amount`, `gas_fee`, `status: pending|confirmed|failed`, `timestamp`, `block_number?`, `error_code?`, `counterparty_hash_prefix` (first 8 chars, no PII)
- **PhoneMapping** (DynamoDB): Backend entity; schema `{ phone_hash (PK), wallet_address, created_at (ISO8601), updated_at (ISO8601) }`
- **TelemetryEvent**: Backend entity (optional write-only); schema `{ device_id, event_type, timestamp, metadata: { screen, action?, error_code? } }` (no PII)

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete onboarding (OTP → wallet creation → seed backup → address registration) in under 60 seconds (95th percentile)
- **SC-002**: Send flow (contact selection → resolution → amount entry → review → sign → broadcast) requires maximum 3 taps for registered contacts
- **SC-003**: Address resolution (`POST /contacts/resolve-single`) responds in under 200ms (p95) for cached entries, under 500ms (p95) for cold lookups
- **SC-004**: Transaction confirmation latency (broadcast → confirmed) averages under 30 seconds on Rootstock mainnet (network-dependent)
- **SC-005**: Zero blocking crashes in onboarding and send flows (tracked via crash reporting with no PII)
- **SC-006**: 90% of users successfully complete first send transaction without customer support intervention
- **SC-007**: Manual address entry (404 fallback) shows EIP-55 validation error within 200ms of input with actionable message
- **SC-008**: Token swap quotes (Money on Chain) return within 3 seconds; swap transactions confirm within 60 seconds (p95)
- **SC-009**: App handles network failures gracefully: 100% of failed API calls trigger retry logic with user-visible status
- **SC-010**: Telemetry logs transaction state transitions (resolve_ok/pending/confirmed/failed) with zero PII leakage (manual audit pass)

### Constitution Alignment

- **Security First**: FR-001 through FR-006 enforce non-custodial architecture; private keys never leave device
- **Privacy by Default**: FR-009, FR-037, FR-038 ensure phone number hashing and zero PII in telemetry
- **Simple UX**: SC-001 (60s onboarding), SC-002 (3-tap send), FR-020 (transparent fees) meet simplicity goals
- **Transparency & Sustainability**: FR-019, FR-020 display fees before signing; comprehensive state machine (FR-023) ensures clarity
- **Observability Without PII**: FR-035, FR-036, FR-038 enable anonymous debugging with device_id and state transitions only

---

## Out of Scope (Non-Goals for MVP)

- **Social recovery**: No seed phrase recovery via trusted contacts (future consideration)
- **Gasless transactions**: User always pays network fees (no meta-transactions)
- **Multi-chain support**: Rootstock mainnet only; no Ethereum, Polygon, or other EVM chains
- **Push notifications**: No real-time alerts for incoming transactions (polling-based balance updates only)
- **Advanced DeFi**: No lending (Tropykus, Sovryn), yield farming, or liquidity provision in MVP
- **Fiat on/off ramps**: No credit card purchases or bank transfers (crypto-only)
- **Multi-device sync**: Wallet tied to single device; no cloud backup or cross-device sync
- **NFTs**: No NFT display, transfer, or marketplace integration
- **Transaction speedup/cancellation**: Basic retry logic only; no replace-by-fee (RBF) or gas price adjustment UI (deferred to P2)
- **Contact syncing**: No automatic contact list upload; user manually selects contacts per transaction
- **Biometric transaction signing**: Biometrics protect seed phrase access only; transaction confirmation requires explicit tap (no passwordless signing)

---

## Technical Notes

### Rootstock Integration
- **Mainnet RPC**: Use public nodes (e.g., `https://public-node.rsk.co`) with fallback to alternative providers
- **Testnet RPC**: Use `https://public-node.testnet.rsk.co` for development and QA
- **Block time**: ~30 seconds average on Rootstock (Bitcoin merge-mined); UI should reflect this latency
- **Gas token**: RBTC (not ETH); gas price denominated in wei (same units as Ethereum)

### Money on Chain ABIs
- **MoC Exchange Contract**: Provides `mintBProVendors`, `redeemBProVendors`, `mintDoc`, `redeemFreeDoc` functions
- **Quote endpoints**: Use `getBitcoinPrice()`, `getBitcoinMovingAverage()` for RBTC/USD pricing
- **Slippage**: Calculate expected output vs actual output; revert if difference exceeds tolerance

### Backend Architecture
- **API Gateway**: REST API with Cognito authorizer (JWT validation)
- **Lambda functions**: Node.js 18.x runtime; individual functions for `/me/address`, `/contacts/resolve-single`, `/contacts/resolve`
- **DynamoDB**: Single-table design with `phone_hash` as PK; GSI optional for reverse lookup (wallet_address → phone_hash) if needed for future features
- **KMS**: Managed key for HMAC-SHA256 salt; rotate quarterly per security best practices

### Mobile App Stack
- **Framework**: React Native 0.73+ with TypeScript
- **State Management**: Zustand or Redux Toolkit (lightweight, avoids Redux boilerplate)
- **Crypto libraries**: `ethers.js` v6 for wallet management, signing, and Rootstock interaction
- **Keystore**: `react-native-keychain` (iOS) and Android Keystore API via `react-native-encrypted-storage`
- **Biometrics**: `react-native-biometrics` for Face ID/Touch ID/Fingerprint
- **HTTP client**: Axios with interceptors for auth token injection and retry logic
- **Local storage**: `@react-native-async-storage/async-storage` for transaction history and app state; SQLite (`react-native-sqlite-storage`) for structured queries if needed

---

## Validation Checklist

- [ ] All 43 functional requirements (FR-001 through FR-043) testable via E2E scenarios
- [ ] All 8 user stories independently implementable with clear acceptance criteria
- [ ] All 10 success criteria measurable via telemetry or manual testing
- [ ] All edge cases documented with explicit system behavior
- [ ] Zero PII logged in telemetry (manual code review gate)
- [ ] All API endpoints documented with request/response schemas and error codes
- [ ] All third-party integrations (Cognito, Rootstock RPC, Money on Chain) identified with fallback strategies
- [ ] All constitution principles mapped to functional requirements
- [ ] All non-goals explicitly documented to prevent scope creep

---

## Next Steps

1. **Run `/speckit.plan`** to generate implementation plan with technical research and architecture decisions
2. **Clarify ambiguities** using `/speckit.clarify` if any requirements need user input
3. **Generate tasks** using `/speckit.tasks` after plan is approved
4. **Implement incrementally** by user story priority: US1 (onboarding) → US2/US3 (send flows) → US4 (receive) → US5 (swap) → US6 (history) → US7/US8 (polish)
