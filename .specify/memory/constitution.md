<!--
Sync Impact Report
==================
Version Change: 0.0.0 → 1.0.0
Rationale: Initial constitution creation with complete principle definition

Modified Principles:
- NEW: I. Security First (non-custodial architecture)
- NEW: II. Privacy by Default (minimal data collection)
- NEW: III. Simple UX (60s onboarding, clear state machine)
- NEW: IV. Transparency & Sustainability (fee visibility, technical quality)
- NEW: V. Observability Without PII (anonymous telemetry)

Added Sections:
- Technical Constraints
- Development Workflow & Quality Gates
- Governance

Templates Requiring Updates:
- ✅ .specify/templates/plan-template.md (to be validated)
- ✅ .specify/templates/spec-template.md (to be validated)
- ✅ .specify/templates/tasks-template.md (to be validated)

Follow-up TODOs: None
-->

# SmartBitWallet Constitution

## Core Principles

### I. Security First (NON-NEGOTIABLE)
- Private keys MUST remain exclusively on-device (iOS Keychain / Android Keystore)
- Zero custodial model: backend MUST NOT store keys, seed phrases, or recovery materials
- All cryptographic operations (signing, key derivation) MUST execute client-side only
- No key backup to backend servers; user responsible for seed phrase safekeeping

**Rationale**: Non-custodial is the foundation of user sovereignty and trust in a
blockchain wallet. Any compromise here invalidates the product's core value proposition.

### II. Privacy by Default
- Phone numbers MUST be hashed (HMAC-SHA256 with KMS-managed salt) before persistence
- Minimal personal data collection: only what's required for phone→wallet resolution
- No third-party analytics SDKs that collect PII in MVP
- Lookup tables use hashed identifiers only; original phone numbers never logged or stored

**Rationale**: Privacy protection builds user trust and reduces regulatory surface area,
especially important in financial applications where usage patterns reveal sensitive info.

### III. Simple UX (NON-NEGOTIABLE)
- Onboarding flow MUST complete in under 60 seconds (OTP + wallet creation)
- Send flow MUST require maximum 3 taps: recipient selection, amount, confirm
- State machine clarity: resolve_ok / resolve_not_found → pending → confirmed → failed → retry
- All fee estimates MUST be shown before transaction signature; no hidden costs

**Rationale**: Mass adoption requires removing friction. Complex flows increase
abandonment rates and support burden. Transparency on fees prevents user surprise and
builds trust.

### IV. Transparency & Sustainability
- Users absorb network fees; wallet displays real-time gas price estimates
- Monorepo architecture with clear module boundaries
- Comprehensive testing: E2E (Detox) + unit tests covering 95% of critical paths
- CI/CD pipeline with build signing and closed testing tracks (TestFlight/Play Console)
- Zero blocking crashes in onboarding or send flows (quality gate)

**Rationale**: Fee transparency prevents negative surprises. Technical sustainability
through testing and CI/CD ensures long-term maintainability and rapid iteration.

### V. Observability Without PII
- Telemetry MUST be anonymous: no phone numbers, addresses, or transaction amounts logged
- Structured logging with only event types, states, and error codes (no sensitive data)
- Minimal event set: enough to debug state transitions and failures, nothing more
- Offline-first capable: contact cache, last known state, exponential backoff retries

**Rationale**: We need to debug production issues without compromising user privacy.
Structured, anonymous telemetry achieves both goals.

## Technical Constraints

### Architecture & Stack
- **Blockchain**: Rootstock (RSK) mainnet for RBTC and DoC stablecoin
- **Backend**: Serverless (AWS API Gateway + Lambda), DynamoDB for phone→wallet lookup
- **Authentication**: AWS Cognito with SMS OTP (E.164 phone format)
- **Mobile**: React Native monorepo with TypeScript
- **State Management**: Clear resolution state machine per Principle III
- **Offline Support**: Reasonable caching for contacts and transaction states; no full offline mode

### Non-Goals for MVP
The following are explicitly OUT OF SCOPE for the MVP phase:
- Custodial services or social recovery mechanisms
- Gasless transactions (meta-transactions)
- Multi-chain support beyond Rootstock
- Push notifications
- Advanced DeFi integrations (planned for post-MVP: Money on Chain, Tropykus, Sovryn)

**Rationale**: Focus on core send/receive with phone number experience. Feature creep
delays MVP and dilutes core value proposition validation.

## Development Workflow & Quality Gates

### Testing Requirements
- **Unit tests**: All business logic and utilities with >80% coverage
- **E2E tests**: Detox covering onboarding, send, receive, error states (95% critical path coverage)
- **Pre-merge gate**: All tests MUST pass; no blocking crashes tolerated
- **Manual testing**: TestFlight/Play Console closed track validation before wider release

### Code Standards
- TypeScript strict mode enabled
- Linting: ESLint + Prettier enforced in pre-commit hooks
- No hardcoded secrets: use environment variables and KMS for sensitive config
- Pragmatic compliance: No KYC in MVP, but architecture prepared for limits/policies

### Scalability & Performance
- DynamoDB provisioned for burst lookup traffic during viral growth
- API Gateway throttling configured to prevent abuse
- Exponential backoff on failed blockchain RPC calls
- State machine prevents double-spend via idempotency checks

## Governance

### Amendment Procedure
- Constitution changes require proposal with rationale and migration plan
- Version increments follow semantic versioning:
  - **MAJOR**: Breaking principle changes or removals
  - **MINOR**: New principles or significant additions
  - **PATCH**: Clarifications, typo fixes, non-semantic refinements
- All amendments update `LAST_AMENDED_DATE` to current date
- Dependent templates (plan, spec, tasks) MUST be validated for consistency after amendments

### Compliance & Review
- All PRs MUST align with these principles; reviewers verify compliance
- Any deviation from principles requires explicit justification and constitution amendment
- Complexity additions must demonstrate clear user/business value
- For runtime development guidance, refer to agent-specific files (if created)

### Conflict Resolution
- In case of principle conflict, priority order: Security > Privacy > UX > Transparency > Observability
- Non-negotiable principles (Security First, Simple UX) override all other considerations
- When in doubt, choose the path that maximizes user sovereignty and minimizes data exposure

---

**Version**: 1.0.0 | **Ratified**: 2025-10-12 | **Last Amended**: 2025-10-12
