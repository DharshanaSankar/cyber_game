# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### CyberVerse (`artifacts/cyberverse`) — Preview: `/`
Complete interactive cybersecurity simulation game. 20 levels covering real-world cyber threats.

**Architecture**: Pure React + Vite frontend. No backend needed — all game logic runs client-side with Zustand state management.

**Key Features**:
- Cinematic intro with matrix rain + boot sequence animation
- 20 progressively difficult levels (Phishing → APT → Full System Siege)
- Dynamic tool system: Email, Browser, Terminal, Antivirus, Firewall, Network Monitor, Log Analyzer, File Explorer, URL Inspector
- Draggable desktop windows simulating a real OS
- Risk meter (failure by wrong actions, not timer)
- Learning summary with typed animations after each level
- Level unlock system with progress tracking
- AI hint assistant per level

**Tech**:
- React + Vite + TypeScript
- Zustand for game state
- Tailwind CSS with custom neon-green cyber theme
- Custom CSS animations (glitch, matrix rain, scanlines, neon pulse)

**Level Themes** (all 20):
1. Phishing Attack
2. Spear Phishing
3. Fake Login Page
4. Weak Password Attack
5. Brute Force Attack
6. Malware Infection
7. Trojan Horse
8. Ransomware
9. Spyware Detection
10. Network Intrusion
11. Suspicious IP Blocking
12. SQL Injection
13. XSS Attack
14. Data Breach Analysis
15. Insider Threat
16. Social Engineering
17. USB Attack
18. Log Analysis
19. Advanced Persistent Threat
20. FINAL: Total System Siege

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
