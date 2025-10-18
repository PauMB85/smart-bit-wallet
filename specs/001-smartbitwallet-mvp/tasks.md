# Tasks: SmartBitWallet MVP

**Input**: Design documents from `/specs/001-smartbitwallet-mvp/`
**Prerequisites**: spec.md (required)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [Story] Description`

- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Monorepo structure**: `apps/mobile/`, `backend/`
- Mobile app: React Native/Expo structure under `apps/mobile/src/`
- Backend: CDK infrastructure + Lambda services

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and monorepo structure

- [x] T001 Create monorepo structure with npm workspaces: apps/, backend/
- [x] T002 Initialize npm workspace config in root package.json with workspaces
- [x] T003 Configure npm workspace with pipeline tasks (dev, build, test, lint)
- [x] T005 Configure ESLint and Prettier in root with shared configs
- [x] T006 Setup Husky pre-commit hooks for linting and type-checking

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Backend Foundation

- [ ] T010 Initialize AWS CDK project in infra/cdk with TypeScript
- [ ] T011 Create Cognito User Pool with SMS OTP config in infra/cdk/lib/auth-stack.ts
- [ ] T012 Configure SMS templates for OTP (send and resend) in Cognito
- [ ] T013 Create KMS key for HMAC-SHA256 salt in infra/cdk/lib/kms-stack.ts
- [ ] T014 Create DynamoDB table with schema: phone_hash (PK), wallet_address, created_at, updated_at in infra/cdk/lib/database-stack.ts
- [ ] T015 Create API Gateway with Cognito JWT authorizer in infra/cdk/lib/api-stack.ts
- [ ] T016 Setup Lambda function structure in services/address-book/src/
- [ ] T017 Implement Lambda utils: JWT validation, error handling, logging (no PII) in services/address-book/src/utils/
- [ ] T018 Configure API Gateway rate limiting (10 req/min per user) in infra/cdk/lib/api-stack.ts

### Mobile Foundation

- [ ] T019 Initialize Expo app in apps/mobile with bundleId: com.pauhmb.wallet
- [ ] T020 Configure app.json with app name "SmartBitWallet", temporary ₿ icon, splash screen
- [ ] T021 Setup React Navigation with bottom tabs (Home, Send, Receive, History, Settings)
- [ ] T022 Install and configure ethers.js v6 with RN polyfills (crypto, randomBytes, TextEncoder/Decoder) in apps/mobile/metro.config.js
- [ ] T023 Install react-native-keychain for iOS Keychain/Android Keystore integration
- [ ] T024 Install react-native-mmkv for high-performance cache storage
- [ ] T025 Install react-native-biometrics for Face ID/Touch ID/Fingerprint
- [ ] T026 Setup Zustand store for global state: auth, wallet, balances, transactions in apps/mobile/src/store/
- [ ] T027 Configure i18n with react-i18next for ES/EN locales in apps/mobile/src/i18n/
- [ ] T028 Create dark theme config with ₿ gold/black color scheme in apps/mobile/src/theme/
- [ ] T029 Implement secure storage wrapper around react-native-keychain in apps/mobile/src/utils/secureStorage.ts
- [ ] T030 Create Rootstock RPC client with retry logic in apps/mobile/src/services/rskClient.ts
- [ ] T031 Implement gas estimation utilities in apps/mobile/src/utils/gasEstimation.ts
- [ ] T032 Create phone number E.164 normalization utility in apps/mobile/src/utils/phoneNormalizer.ts
- [ ] T033 Implement HMAC-SHA256 hashing utility (client-side) in apps/mobile/src/utils/phoneHasher.ts
- [ ] T034 Create EIP-55 checksum validation utility in apps/mobile/src/utils/addressValidator.ts
- [ ] T035 Setup anonymous telemetry service with random device_id in apps/mobile/src/services/telemetry.ts
- [ ] T036 Create HTTP client with Axios interceptors for auth token injection and retry logic in apps/mobile/src/services/apiClient.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Wallet Creation & Onboarding (Priority: P1) 🎯 MVP

**Goal**: Enable new users to create non-custodial wallet with phone authentication in <60 seconds

**Independent Test**: Complete onboarding flow, verify seed phrase displayed, wallet registered to backend

### Backend for User Story 1

- [ ] T037 [US1] Implement PUT /me/address Lambda handler in services/address-book/src/handlers/registerAddress.ts
- [ ] T038 [US1] Add DynamoDB write logic with idempotency check in services/address-book/src/repositories/phoneMapping.ts
- [ ] T039 [US1] Add input validation (EIP-55 address check) in PUT /me/address handler
- [ ] T040 [US1] Wire PUT /me/address to API Gateway route with Cognito auth in infra/cdk/lib/api-stack.ts (depends on T015, T037)

### Mobile Implementation for User Story 1

- [ ] T041 [US1] Create wallet generation service using ethers.Wallet.createRandom() in apps/mobile/src/services/walletService.ts
- [ ] T042 [US1] Implement BIP39 seed phrase generation and storage (encrypted) in walletService.ts
- [ ] T043 [US1] Create private key storage logic using react-native-keychain with biometric protection in apps/mobile/src/utils/secureStorage.ts
- [ ] T044 [US1] Implement Cognito OTP request screen in apps/mobile/src/screens/auth/PhoneInputScreen.tsx
- [ ] T045 [US1] Implement Cognito OTP verification screen in apps/mobile/src/screens/auth/OtpVerificationScreen.tsx
- [ ] T046 [US1] Create seed phrase display screen with backup warning in apps/mobile/src/screens/onboarding/SeedPhraseScreen.tsx
- [ ] T047 [US1] Create seed phrase confirmation screen (user enters 3 random words) in apps/mobile/src/screens/onboarding/SeedConfirmationScreen.tsx
- [ ] T048 [US1] Implement onboarding flow orchestrator in apps/mobile/src/navigation/OnboardingNavigator.tsx (depends on T044, T045, T046, T047)
- [ ] T049 [US1] Implement PUT /me/address API call after wallet creation in apps/mobile/src/services/addressBookService.ts
- [ ] T050 [US1] Create balance fetching service for RBTC/DoC/BPRO in apps/mobile/src/services/balanceService.ts
- [ ] T051 [US1] Implement USD price fetching from CoinGecko/CoinMarketCap in apps/mobile/src/services/priceService.ts
- [ ] T052 [US1] Create home screen with balance display (RBTC, DoC, BPRO, total USD) in apps/mobile/src/screens/HomeScreen.tsx
- [ ] T053 [US1] Implement session persistence (store JWT token) in apps/mobile/src/store/authSlice.ts
- [ ] T054 [US1] Add telemetry events: onboarding_started, wallet_created, onboarding_completed in onboarding screens

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Send to Contact (Phone-Based Resolution) (Priority: P1) 🎯 MVP

**Goal**: Enable sending RBTC/DoC/BPRO to registered contacts via phone number in 3 taps

**Independent Test**: Select contact → resolve address → enter amount → review fees → confirm → see pending/confirmed

### Backend for User Story 2

- [ ] T055 [US2] Implement POST /contacts/resolve-single Lambda handler in services/address-book/src/handlers/resolveSingle.ts
- [ ] T056 [US2] Add DynamoDB query logic for phone_hash lookup in services/address-book/src/repositories/phoneMapping.ts
- [ ] T057 [US2] Handle 404 CONTACT_NOT_FOUND response in resolveSingle handler
- [ ] T058 [US2] Add rate limiting logic (10 req/min per user) in resolveSingle handler
- [ ] T059 [US2] Wire POST /contacts/resolve-single to API Gateway with Cognito auth in infra/cdk/lib/api-stack.ts (depends on T015, T055)

### Mobile Implementation for User Story 2

- [ ] T060 [US2] Request contact permissions in apps/mobile/src/utils/contactPermissions.ts
- [ ] T061 [US2] Implement contact list fetching and caching in apps/mobile/src/services/contactService.ts
- [ ] T062 [US2] Create contact selector screen with search in apps/mobile/src/screens/send/ContactSelectorScreen.tsx
- [ ] T063 [US2] Implement POST /contacts/resolve-single API call in apps/mobile/src/services/addressBookService.ts
- [ ] T064 [US2] Create amount input screen with asset selector (RBTC/DoC/BPRO) in apps/mobile/src/screens/send/AmountInputScreen.tsx
- [ ] T065 [US2] Implement real-time balance validation ("Insufficient balance") in AmountInputScreen
- [ ] T066 [US2] Create transaction review screen with gas fee estimate in apps/mobile/src/screens/send/ReviewTransactionScreen.tsx
- [ ] T067 [US2] Implement transaction signing with ethers.js using keystore-protected private key in apps/mobile/src/services/transactionService.ts
- [ ] T068 [US2] Implement transaction broadcast to Rootstock RPC in apps/mobile/src/services/transactionService.ts
- [ ] T069 [US2] Create transaction status polling service (5s interval, max 10 min) in apps/mobile/src/services/transactionService.ts
- [ ] T070 [US2] Implement local transaction storage (SQLite/AsyncStorage) with schema in apps/mobile/src/services/transactionHistoryService.ts
- [ ] T071 [US2] Create pending transaction screen with spinner in apps/mobile/src/screens/send/TransactionStatusScreen.tsx
- [ ] T072 [US2] Implement send flow orchestrator in apps/mobile/src/navigation/SendNavigator.tsx (depends on T062, T064, T066, T071)
- [ ] T073 [US2] Add telemetry events: resolve_ok, send_initiated, pending, confirmed in send flow
- [ ] T074 [US2] Add exponential backoff for failed resolution requests (1s, 2s, 4s) in addressBookService.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Send to Manual Address (Priority: P1) 🎯 MVP

**Goal**: Enable manual address entry fallback when contact not registered (404)

**Independent Test**: Trigger 404 response → tap "Enter Address Manually" → validate EIP-55 → complete transaction

### Mobile Implementation for User Story 3

- [ ] T075 [US3] Create manual address input screen with EIP-55 validation in apps/mobile/src/screens/send/ManualAddressInputScreen.tsx
- [ ] T076 [US3] Add inline validation error UI ("Invalid Ethereum address") in ManualAddressInputScreen
- [ ] T077 [US3] Create risk warning modal ("Unverified address. Double-check before sending.") in apps/mobile/src/components/RiskWarningModal.tsx
- [ ] T078 [US3] Integrate manual address flow into SendNavigator (shown on 404) in apps/mobile/src/navigation/SendNavigator.tsx
- [ ] T079 [US3] Add manual_address flag to transaction storage schema in transactionHistoryService.ts
- [ ] T080 [US3] Add telemetry event: resolve_not_found, manual_address_used in send flow

**Checkpoint**: At this point, User Stories 1, 2, AND 3 should all work independently

---

## Phase 6: User Story 4 - Receive Funds & View Balance (Priority: P1) 🎯 MVP

**Goal**: Enable users to share wallet address and view incoming transactions

**Independent Test**: Display QR code → share address → external tx sent → balance updates → view in history

### Mobile Implementation for User Story 4

- [ ] T081 [US4] Install react-native-qrcode-svg for QR code generation
- [ ] T082 [US4] Create receive screen with QR code and copyable address in apps/mobile/src/screens/ReceiveScreen.tsx
- [ ] T083 [US4] Implement share functionality (SMS/WhatsApp/Email) in ReceiveScreen
- [ ] T084 [US4] Implement balance polling service (10s interval) in apps/mobile/src/services/balanceService.ts
- [ ] T085 [US4] Add incoming transaction detection logic in balanceService (compare previous vs current balance)
- [ ] T086 [US4] Create transaction history screen with chronological list in apps/mobile/src/screens/HistoryScreen.tsx
- [ ] T087 [US4] Create transaction detail screen with block explorer link in apps/mobile/src/screens/TransactionDetailScreen.tsx
- [ ] T088 [US4] Add transaction direction logic (sent/received) in transactionHistoryService.ts
- [ ] T089 [US4] Add telemetry event: receive_address_shared, incoming_tx_detected in receive flow

**Checkpoint**: All P1 (MVP Core) user stories complete and independently functional

---

## Phase 7: User Story 5 - Token Swap (RBTC ↔ DoC/BPRO) (Priority: P2)

**Goal**: Enable asset diversification via Money on Chain DEX integration

**Independent Test**: Select RBTC→DoC → enter amount → see quote with slippage → confirm → swap confirmed

### Backend/Smart Contract Integration for User Story 5

- [ ] T090 [US5] Add Money on Chain contract ABIs to packages/abis/moc-exchange.json
- [ ] T091 [US5] Add Money on Chain contract addresses (mainnet/testnet) to packages/abis/addresses.json
- [ ] T092 [US5] Create optional GET /prices/estimate Lambda (proxy to MoC or public APIs) in services/address-book/src/handlers/priceEstimate.ts

### Mobile Implementation for User Story 5

- [ ] T093 [US5] Create swap screen with token selector (from/to dropdowns) in apps/mobile/src/screens/SwapScreen.tsx
- [ ] T094 [US5] Implement Money on Chain quote fetching in apps/mobile/src/services/mocService.ts
- [ ] T095 [US5] Add slippage tolerance selector (default 0.5%, max 5%) in SwapScreen
- [ ] T096 [US5] Implement ERC-20 approve transaction (for DoC/BPRO) in apps/mobile/src/services/transactionService.ts
- [ ] T097 [US5] Implement swap transaction construction (approve + swap) in apps/mobile/src/services/mocService.ts
- [ ] T098 [US5] Add swap-specific gas estimation in gasEstimation.ts
- [ ] T099 [US5] Create swap status screen with pending/confirmed/failed states in apps/mobile/src/screens/SwapStatusScreen.tsx
- [ ] T100 [US5] Implement transaction revert detection (slippage exceeded) in transactionService.ts
- [ ] T101 [US5] Add retry logic with adjusted slippage in SwapScreen
- [ ] T102 [US5] Add telemetry events: swap_initiated, swap_confirmed, swap_failed, slippage_exceeded in swap flow

**Checkpoint**: Swap functionality complete

---

## Phase 8: User Story 6 - Transaction History & States (Priority: P2)

**Goal**: Provide full transaction audit trail with status indicators

**Independent Test**: Navigate to history → see transactions sorted newest first → tap tx → view details with explorer link

### Mobile Implementation for User Story 6

- [ ] T103 [US6] Enhance HistoryScreen with status badges (pending spinner, confirmed checkmark, failed X) in apps/mobile/src/screens/HistoryScreen.tsx
- [ ] T104 [US6] Add transaction filtering (all/sent/received/swap) in HistoryScreen
- [ ] T105 [US6] Enhance TransactionDetailScreen with full details: tx_hash, block, timestamp, gas fee in apps/mobile/src/screens/TransactionDetailScreen.tsx
- [ ] T106 [US6] Add Rootstock block explorer link (explorer.rootstock.io) in TransactionDetailScreen
- [ ] T107 [US6] Implement retry button for failed transactions in TransactionDetailScreen
- [ ] T108 [US6] Add elapsed time display for pending transactions in HistoryScreen
- [ ] T109 [US6] Add telemetry events: history_viewed, transaction_detail_viewed, explorer_link_clicked in history flow

**Checkpoint**: Transaction history and states complete

---

## Phase 9: User Story 7 - Contact Badge Indicators (Priority: P3)

**Goal**: Show which contacts are registered on SmartBitWallet

**Independent Test**: Open send screen → see "₿" badge next to registered contacts

### Backend for User Story 7

- [ ] T110 [US7] Implement POST /contacts/resolve batch endpoint Lambda in services/address-book/src/handlers/resolveBatch.ts
- [ ] T111 [US7] Add batch DynamoDB query logic (max 100 hashes per request) in phoneMapping.ts
- [ ] T112 [US7] Add rate limiting for batch endpoint (10 req/min) in resolveBatch handler
- [ ] T113 [US7] Wire POST /contacts/resolve to API Gateway in infra/cdk/lib/api-stack.ts (depends on T015, T110)

### Mobile Implementation for User Story 7

- [ ] T114 [US7] Implement POST /contacts/resolve batch API call in addressBookService.ts
- [ ] T115 [US7] Add badge UI ("₿" icon) to contact list items in ContactSelectorScreen.tsx
- [ ] T116 [US7] Implement batch resolution on ContactSelectorScreen load with error handling (429) in ContactSelectorScreen.tsx
- [ ] T117 [US7] Add telemetry event: batch_resolve_success, batch_resolve_rate_limited in contact selector

**Checkpoint**: Contact badges complete

---

## Phase 10: User Story 8 - Error Handling & Retry Logic (Priority: P2)

**Goal**: Graceful error handling with exponential backoff and clear user messages

**Independent Test**: Simulate network failure → verify retry UI → verify backoff → verify success after retry

### Mobile Implementation for User Story 8

- [ ] T118 [US8] Enhance apiClient.ts with exponential backoff (1s, 2s, 4s, max 3 retries) for 500/timeout errors
- [ ] T119 [US8] Add 429 rate limit handling with countdown timer in apiClient.ts
- [ ] T120 [US8] Create network status indicator component in apps/mobile/src/components/NetworkStatus.tsx
- [ ] T121 [US8] Add offline/online state detection in apps/mobile/src/store/networkSlice.ts
- [ ] T122 [US8] Block transaction submission when offline in SendNavigator
- [ ] T123 [US8] Implement transaction draft persistence (encrypted local storage) in apps/mobile/src/utils/draftStorage.ts
- [ ] T124 [US8] Add transaction-specific error messages (insufficient gas, nonce conflict, revert) in transactionService.ts
- [ ] T125 [US8] Create error modal component with retry button in apps/mobile/src/components/ErrorModal.tsx
- [ ] T126 [US8] Add stuck transaction handling (10-min timeout with "Keep Waiting" / "Speed Up" options) in TransactionStatusScreen.tsx
- [ ] T127 [US8] Add telemetry events: network_error, retry_attempted, retry_success, retry_failed in error flows

**Checkpoint**: All error handling complete

---

## Phase 11: Telemetry & Logging Infrastructure

**Purpose**: Anonymous observability without PII

- [ ] T128 Enhance telemetry service with event batching in apps/mobile/src/services/telemetry.ts
- [ ] T129 Add structured logging utility with stable error codes in apps/mobile/src/utils/logger.ts
- [ ] T130 Implement PII-scrubbing validation (automated test) in apps/mobile/src/services/**tests**/telemetry.test.ts
- [ ] T131 Create optional telemetry backend (write-only DynamoDB table or third-party like Mixpanel/Amplitude) in infra/cdk/lib/telemetry-stack.ts
- [ ] T132 Add comprehensive telemetry audit: verify zero PII in all events (manual code review)

---

## Phase 12: App Store Preparation & Release

**Purpose**: Production builds and distribution setup

- [ ] T133 Configure EAS Build profiles (dev/internal/preview) in eas.json
- [ ] T134 Generate app icon (₿ symbol, black/gold) and splash screen in apps/mobile/assets/
- [ ] T135 Configure iOS app signing (provisioning profiles) in EAS
- [ ] T136 Configure Android app signing (keystore) in EAS
- [ ] T137 Create TestFlight beta group and upload build
- [ ] T138 Create Play Console closed track and upload build
- [ ] T139 Write minimal privacy policy (non-custodial, phone hashing, no PII collection) in docs/privacy-policy.md
- [ ] T140 Create App Store screenshots and descriptions (ES/EN) in docs/app-store-assets/
- [ ] T141 Submit iOS build to TestFlight for internal testing
- [ ] T142 Submit Android build to Play Console closed track for internal testing

---

## Phase 13: Documentation & Playbooks

**Purpose**: Developer and user documentation

- [ ] T143 Create root README.md with monorepo structure overview
- [ ] T144 Document architecture decisions (security, privacy, Rootstock, MoC) in docs/architecture.md
- [ ] T145 Create user playbook: lost device/seed phrase scenarios in docs/playbooks/lost-access.md
- [ ] T146 Create user playbook: phishing and security best practices in docs/playbooks/security.md
- [ ] T147 Create developer guide: running locally, testing, deploying in docs/developer-guide.md
- [ ] T148 Document common error codes and user-facing messages in docs/error-codes.md
- [ ] T149 Create quickstart guide for onboarding new developers in docs/quickstart.md

---

## Phase 14: Testing & Quality Gates (Constitution Compliance)

**Purpose**: Ensure 95% E2E coverage and zero blocking crashes

- [ ] T150 Setup Detox E2E testing framework in apps/mobile/e2e/
- [ ] T151 Write E2E test: User Story 1 (onboarding flow) in apps/mobile/e2e/onboarding.test.ts
- [ ] T152 Write E2E test: User Story 2 (send to registered contact) in apps/mobile/e2e/send-to-contact.test.ts
- [ ] T153 Write E2E test: User Story 3 (send to manual address) in apps/mobile/e2e/send-manual-address.test.ts
- [ ] T154 Write E2E test: User Story 4 (receive and balance update) in apps/mobile/e2e/receive.test.ts
- [ ] T155 Write E2E test: User Story 5 (token swap) in apps/mobile/e2e/swap.test.ts
- [ ] T156 Write E2E test: Error handling (network failure, 404, 429) in apps/mobile/e2e/error-handling.test.ts
- [ ] T157 Write unit tests for critical utilities (phoneHasher, addressValidator, gasEstimation) in apps/mobile/src/utils/**tests**/
- [ ] T158 Write unit tests for services (walletService, transactionService, balanceService) in apps/mobile/src/services/**tests**/
- [ ] T159 Run full E2E test suite on iOS and Android (verify 95% coverage)
- [ ] T160 Manual crash testing: force-quit during onboarding, send, swap (verify zero blocking crashes)
- [ ] T161 Manual security audit: verify private keys never logged or transmitted (code review + network inspection)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-10)**: All depend on Foundational phase completion
  - US1 (Phase 3): Can start after Foundational
  - US2 (Phase 4): Can start after Foundational (independent of US1 but uses shared foundation)
  - US3 (Phase 5): Depends on US2 completion (extends send flow)
  - US4 (Phase 6): Can start after Foundational (independent)
  - US5 (Phase 7): Can start after Foundational (independent)
  - US6 (Phase 8): Depends on US2/US3 completion (displays transaction history)
  - US7 (Phase 9): Can start after Foundational (independent)
  - US8 (Phase 10): Can start after Foundational (cross-cutting error handling)
- **Telemetry (Phase 11)**: Can run in parallel with user stories (cross-cutting)
- **App Store (Phase 12)**: Depends on US1-US4 completion (MVP core)
- **Documentation (Phase 13)**: Can run in parallel throughout
- **Testing (Phase 14)**: Depends on all user story implementations

### User Story Dependencies

- **US1 (Onboarding)**: No dependencies on other stories - foundation only
- **US2 (Send to Contact)**: No dependencies on other stories - foundation only
- **US3 (Manual Address)**: Extends US2 send flow - MUST complete US2 first
- **US4 (Receive)**: No dependencies on other stories - foundation only
- **US5 (Swap)**: No dependencies on other stories - foundation only
- **US6 (History)**: Requires transactions from US2/US3/US5 to display
- **US7 (Contact Badges)**: No dependencies on other stories - foundation only
- **US8 (Error Handling)**: Cross-cutting - can be integrated incrementally

### Parallel Opportunities

**Phase 1 (Setup):**

- All tasks T002-T009 can run in parallel after T001 completes

**Phase 2 (Foundational):**

- Backend tasks T010-T018 can run in parallel
- Mobile tasks T019-T036 can run in parallel
- Backend and Mobile can run in parallel with each other

**Phase 3 (US1):**

- Backend tasks T037-T039 can run in parallel
- Mobile tasks T041-T047, T050-T051 can run in parallel
- Backend and Mobile can run in parallel

**Phase 4 (US2):**

- Backend tasks T055-T058 can run in parallel
- Mobile tasks T060-T066, T069-T070 can run in parallel

**Phase 5 (US3):**

- Tasks T075-T077 can run in parallel

**Phase 6 (US4):**

- Tasks T081-T087 can run in parallel

**Phase 7 (US5):**

- Tasks T090-T091, T093-T096, T099 can run in parallel

**Phase 8-14:**

- Most tasks within each phase are parallelizable (marked with )

### Critical Path (Minimum Viable MVP)

To achieve fastest time to first user:

1. **Week 1**: Phase 1 (Setup) + Phase 2 (Foundational) - T001 through T036
2. **Week 2**: Phase 3 (US1 Onboarding) - T037 through T054
3. **Week 3**: Phase 4 (US2 Send to Contact) + Phase 5 (US3 Manual Address) - T055 through T080
4. **Week 4**: Phase 6 (US4 Receive) + Phase 12 (App Store Prep) - T081 through T089, T133 through T142
5. **Week 5**: Phase 14 (Testing) + Phase 13 (Docs) - T143 through T161

**MVP Launch**: End of Week 5 with US1-US4 (onboarding, send, receive)

**Post-MVP** (Phase 7-11): US5 (swap), US6 (history), US7 (badges), US8 (error polish)

---

## Implementation Strategy

### MVP First (US1-US4 Only)

1. Complete Phase 1: Setup → monorepo ready
2. Complete Phase 2: Foundational → backend + mobile infrastructure ready
3. Complete Phase 3: US1 → users can onboard
4. Complete Phase 4 + 5: US2 + US3 → users can send (registered + manual)
5. Complete Phase 6: US4 → users can receive
6. **STOP and VALIDATE**: Test full send/receive loop independently
7. Complete Phase 12: App Store Prep → deploy to TestFlight/Play Console closed track
8. **MVP LAUNCH**: Onboarding + send + receive = functional Bizum-like wallet

### Incremental Delivery (Full MVP)

1. MVP First (above) → US1-US4 deployed
2. Add Phase 7: US5 (swap) → users can diversify into DoC/BPRO
3. Add Phase 8: US6 (history) → users can audit transactions
4. Add Phase 9: US7 (contact badges) → network effect visibility
5. Add Phase 10: US8 (error handling polish) → production-grade resilience
6. Add Phase 11: Telemetry → observability dashboard
7. Each phase adds value without breaking previous features

### Parallel Team Strategy

With 3 developers:

1. **Team**: Complete Setup + Foundational together (Week 1)
2. Once Foundational done:
   - **Dev A**: US1 (onboarding) → US4 (receive)
   - **Dev B**: US2 (send to contact) → US3 (manual address)
   - **Dev C**: Backend (all endpoints) → US5 (swap)
3. **Week 4**: Dev A + Dev B converge on testing; Dev C continues US6/US7
4. **Week 5**: All devs on E2E testing and app store prep

---

## Notes

- tasks = different files, no dependencies within same phase
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- **Constitution compliance**: Zero PII in telemetry (audit in Phase 14), <60s onboarding (E2E test in T151), 3-tap send (E2E test in T152), zero blocking crashes (manual test in T160)

---

## Total Tasks: 161

- **Phase 1 (Setup)**: 9 tasks
- **Phase 2 (Foundational)**: 27 tasks (CRITICAL PATH)
- **Phase 3 (US1 Onboarding)**: 18 tasks
- **Phase 4 (US2 Send to Contact)**: 20 tasks
- **Phase 5 (US3 Manual Address)**: 6 tasks
- **Phase 6 (US4 Receive)**: 9 tasks
- **Phase 7 (US5 Swap)**: 13 tasks
- **Phase 8 (US6 History)**: 7 tasks
- **Phase 9 (US7 Contact Badges)**: 8 tasks
- **Phase 10 (US8 Error Handling)**: 10 tasks
- **Phase 11 (Telemetry)**: 5 tasks
- **Phase 12 (App Store)**: 10 tasks
- **Phase 13 (Documentation)**: 7 tasks
- **Phase 14 (Testing)**: 12 tasks

**MVP Core (US1-US4)**: 89 tasks (Phases 1-6)
**Full MVP**: 161 tasks (all phases)
