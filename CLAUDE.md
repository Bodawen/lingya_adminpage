# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server at http://localhost:3000
npm run build        # Production build (no type check)
npm run build:check  # Production build with type check
npm run type-check   # TypeScript type check only (vue-tsc --noEmit)
npm run lint         # ESLint with auto-fix
npm run lint:check   # ESLint without auto-fix
npm run format       # Prettier format
npm run preview      # Preview production build
```

There are no tests in this project.

## Architecture

This is a Vue 3 + TypeScript admin panel for 领涯甄选 (Lingya), a gaokao college advisory platform. The backend is **entirely serverless** — all data flows through Tencent CloudBase (WeChat mini-program cloud functions), with no traditional REST server.

### Backend Communication Pattern

All API calls go through `src/utils/cloud.ts` → `callCloudFunction(name, data)`, which:
1. Initializes `@cloudbase/js-sdk` with env `cloud1-2gsbot1q56a957e7` (region: `ap-shanghai`)
2. Performs anonymous sign-in on first call to satisfy CloudBase auth requirements
3. Attaches the admin JWT (`admin_token` from localStorage) to every cloud function payload
4. Returns `result.result` from the CloudBase response

The cloud functions (deployed on WeChat mini-program side, not in this repo):
- `admin-auth` — login, getUserInfo, createAdmin, listAdmins
- `admin` — user management, dashboard data, operation logs, system config
- `content-admin` — news, banners, experts, media management
- `paper` — assessment papers/questions/dimensions
- `import-majors` — major data CRUD
- `payment` — orders and refunds
- `report` — comprehensive assessment reports
- `activation-code` — activation code generation/management
- `permission-admin` — roles, permissions, admin management
- `distributor-admin` — distributor management
- `experts` — expert team management

`src/api/cloud.ts` wraps all cloud function calls into typed API objects: `authApi`, `userApi`, `questionApi`, `contentApi`, `majorApi`, `orderApi`, `reportApi`, `systemApi`, `analyticsApi`, `distributorApi`, `mediaApi`.

`src/api/request.ts` exists as an axios instance but is largely unused — the primary transport is cloud functions, not HTTP.

### Auth Flow

- Token stored in both cookie (`admin_token` via `js-cookie`) and `localStorage`
- `src/stores/auth.ts` (Pinia) holds `token` and `adminInfo` state
- `src/router/guards.ts` checks auth on every route; unauthenticated users go to `/login`
- Roles: `super_admin`, `admin`, `editor`, `viewer` — `super_admin` bypasses all permission checks
- Permissions use `resource:action` format (e.g., `user:view`, `content:publish`)

### Key Directories

- `src/api/` — `cloud.ts` (primary API), `request.ts` (axios, secondary)
- `src/utils/cloud.ts` — CloudBase SDK initialization and `callCloudFunction` wrapper
- `src/stores/` — Pinia stores (currently only `auth.ts`)
- `src/router/index.ts` — All routes; nested under a `Layout` shell component at `/`
- `src/components/Layout/` — Main shell with sidebar navigation
- `src/components/RichTextEditor/` — TinyMCE wrapper
- `src/components/FileUpload/` — File upload component
- `src/views/` — Page components organized by module: `Dashboard`, `Users`, `Content`, `Questions`, `Data`, `Analytics`, `Finance`, `Reports`, `System`
- `src/types/auth.ts` — Auth types and permission constants (`PERMISSION_ACTIONS`, `ROLE_PERMISSIONS`)

### Build Configuration

`vite.config.ts` sets up:
- Path alias: `@` → `src/`
- Dev proxy: `/api` → `VITE_API_BASE_URL` (unused in practice)
- Manual chunks: `vue`/`elementPlus`/`echarts` split for production
- CSP headers are intentionally commented out to allow CloudBase API calls in dev

### Environment Variables

Copy `.env.example` to `.env`. Only `VITE_CLOUD_ENV_ID` is functionally required (hardcoded fallback in `cloud.ts`). `VITE_MOCK_API` and `VITE_API_BASE_URL` are present but currently have no effect.
