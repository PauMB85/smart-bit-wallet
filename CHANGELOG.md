# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

See [.changelogrc.md](.changelogrc.md) for emoji conventions and formatting rules.

## [Unreleased]

## [0.1.0] - 2025-10-18

### 🏗️ Infrastructure

- Created npm workspaces monorepo with 4 workspace directories:
  - `apps/*` - Mobile applications (React Native/Expo)
  - `services/*` - Backend services (Lambda functions)
  - `infra/*` - Infrastructure as code (AWS CDK)
  - `packages/*` - Shared packages and utilities
- Set Node.js engine requirement to >=22.0.0 (LTS)
- Set npm engine requirement to >=10.0.0
- Initialized Git repository with proper ignore patterns

### ⚙️ Configuration

- **ESLint** (v8.57.0)
  - Configured TypeScript parser with `@typescript-eslint/parser` and `@typescript-eslint/eslint-plugin` (v7.0.0)
  - Integrated Prettier for consistent formatting
  - Custom rules:
    - Warn on `console.log` (allow `console.warn` and `console.error`)
    - Error on unused variables (except those prefixed with `_`)
    - Warn on `any` type usage
  - Added `.eslintignore` for build artifacts and generated files

- **Prettier** (v3.2.0)
  - 100 character line width
  - Single quotes
  - Semicolons required
  - Trailing commas (ES5 style)
  - LF line endings
  - 2-space indentation
  - Added `.prettierignore` for generated files

- **TypeScript** (v5.3.0)
  - Strict mode enabled
  - ES2022 target and lib
  - CommonJS module system
  - Source maps and declarations enabled
  - Composite project configuration for monorepo support
  - Created base `tsconfig.json` configuration

- **Development Scripts**
  - `dev:mobile` - Start Expo development server
  - `dev:backend` - Start backend services in development mode
  - `dev:infra` - CDK watch mode for infrastructure changes
  - `build:mobile` - Build mobile app for production
  - `build:backend` - Compile backend services
  - `build:infra` - Synthesize CloudFormation templates
  - `build` - Build all workspaces
  - `test` - Run tests across all workspaces
  - `lint` - Run ESLint on all workspaces
  - `lint:fix` - Run ESLint with auto-fix
  - `typecheck` - TypeScript type checking across workspaces
  - `clean` - Clean all build artifacts and node_modules
  - `mobile:android` - Run on Android device/emulator
  - `mobile:ios` - Run on iOS device/simulator
  - `infra:deploy` - Deploy infrastructure to AWS
  - `prepare` - Husky initialization hook

### 🔒 Security

- **Comprehensive .gitignore**
  - Environment variables: `.env*` files
  - Secrets: `*.key`, `*.p12`, `*.p8`, `*.jks`, `*.mobileprovision`
  - AWS credentials: `.aws/credentials`, `config`
  - Certificates and keystores for iOS/Android
  - Build artifacts: `build/`, `dist/`, `cdk.out/`, `.expo/`
  - Dependencies: `node_modules/`, `.pnp`
  - Platform-specific: iOS Pods, Android Gradle cache
  - IDE configurations: `.vscode/`, `.idea/`
  - OS files: `.DS_Store`, `Thumbs.db`

### 🚀 CI/CD

- **Husky Pre-commit Hooks** (v9.0.0)
  - Automatic code linting with ESLint (auto-fix enabled)
  - Automatic code formatting with Prettier
  - Only checks staged files for performance (via `lint-staged` v15.2.0)
  - Prevents commits with linting errors
  - Hook configuration in `.husky/pre-commit`:
    - `*.{js,jsx,ts,tsx}` → ESLint --fix + Prettier
    - `*.{json,md,yml,yaml}` → Prettier only

### 📜 Documentation

- Created `CHANGELOG.md` with emoji-based categorization
- Created `.changelogrc.md` with changelog conventions and emoji reference
- Updated `CLAUDE.md` with:
  - Changelog conventions section
  - Version strategy (phase-based releases)
  - Reference to `.changelogrc.md`
- Updated `specs/001-smartbitwallet-mvp/tasks.md` with Phase 1 completion status

### 📦 Dependencies

Added root-level development dependencies:

- `@typescript-eslint/eslint-plugin` ^7.0.0
- `@typescript-eslint/parser` ^7.0.0
- `eslint` ^8.57.0
- `eslint-config-prettier` ^9.1.0
- `eslint-plugin-prettier` ^5.1.0
- `husky` ^9.0.0
- `lint-staged` ^15.2.0
- `prettier` ^3.2.0
- `typescript` ^5.3.0

### Tasks Completed

- ✅ T001: Create monorepo structure with npm workspaces: apps/, backend/
- ✅ T002: Initialize npm workspace config in root package.json with workspaces
- ✅ T003: Configure npm workspace with pipeline tasks (dev, build, test, lint)
- ✅ T005: Configure ESLint and Prettier in root with shared configs
- ✅ T006: Setup Husky pre-commit hooks for linting and type-checking

### Phase 1 Summary

**Goal**: Establish a solid foundation for the SmartBitWallet monorepo with proper tooling, linting, and development workflow.

**Status**: ✅ Complete (5/5 tasks)

**Next Phase**: Phase 2 - Foundational (Blocking Prerequisites)

- Backend foundation (AWS CDK, Cognito, DynamoDB, KMS, Lambda)
- Mobile foundation (Expo app, React Native setup, ethers.js, secure storage)

---

## Version Strategy

This project follows phase-based versioning for MVP development:

- `v0.1.0` - Phase 1: Setup (Shared Infrastructure) ← **Current**
- `v0.2.0` - Phase 2: Foundational (Backend + Mobile)
- `v0.3.0` - Phase 3: User Story 1 (Wallet Creation & Onboarding)
- `v0.4.0` - Phase 4: User Story 2 (Send to Contact)
- `v0.5.0` - Phase 5: User Story 3 (Send to Manual Address)
- `v0.6.0` - Phase 6: User Story 4 (Receive Funds & View Balance)
- `v0.7.0` - Phase 7: User Story 5 (Token Swap)
- `v0.8.0` - Phase 8: User Story 6 (Transaction History)
- `v0.9.0` - Phase 9: User Story 7 (Contact Badge Indicators)
- `v0.10.0` - Phase 10: User Story 8 (Error Handling & Retry)
- `v1.0.0` - MVP Complete (All 8 User Stories + Quality Gates)

[unreleased]: https://github.com/hedasoft/smart-bit-wallet/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/hedasoft/smart-bit-wallet/releases/tag/v0.1.0
