# Sales Copilot Desktop

An AI-powered sales assistant desktop application for Windows, macOS, and Linux. Captures and analyzes videocalls in real-time to provide actionable insights, suggested questions, objection detection, and automatic documentation.

## Vision

Every sales call matters. Sales Copilot Desktop is your AI partner that:
- Captures conversations during videocalls (Zoom, Google Meet, Microsoft Teams, etc.)
- Transcribes in real-time with streaming
- Analyzes conversation context with AI
- Provides real-time suggestions in a floating overlay
- Detects objections and recommends next steps
- Generates executive summaries and action items
- Automatically syncs with your CRM (HubSpot, Salesforce, Pipedrive, etc.)

## Stack

| Layer | Technology |
|-------|-----------|
| Desktop | Electron + Node.js |
| Frontend | React + Next.js + TypeScript |
| Backend | Node.js + Clean Architecture |
| Styling | TailwindCSS |
| Database | SQLite (MVP) → PostgreSQL (production) |
| Testing | Jest |
| Logging | Pino |
| CI/CD | GitHub Actions |

## Architecture

```
Desktop App (Electron)
├── Main Process (Node.js Services)
│   ├── Audio Capture
│   ├── Streaming Engine
│   ├── AI Coach
│   ├── Database Layer
│   └── Service Container (DI)
└── Renderer (React + Next.js)
    ├── Dashboard
    ├── Settings
    ├── Floating Overlay
    └── Call History
```

### Core Modules

- **Audio Capture**: System audio and microphone input
- **Streaming Engine**: Real-time event streaming
- **Speech-to-Text**: Provider-agnostic transcription (Deepgram, AssemblyAI)
- **AI Coach**: Provider-agnostic analysis (OpenAI, Anthropic)
- **Summary Engine**: Post-call analysis and documentation
- **CRM Manager**: Multi-provider CRM integration
- **Database**: SQLite with migration system
- **Settings**: Configuration and API key management
- **Analytics**: Event tracking and logging
- **Call Session**: Call workflow orchestration

## Project Structure

```
sales-copilot-desktop/
├── packages/
│   ├── shared/          # Types, interfaces, constants
│   ├── electron-main/   # Electron main process
│   └── renderer/        # React + Next.js frontend
├── src/                 # Core services (Node.js)
│   ├── features/
│   │   ├── audio/
│   │   ├── streaming/
│   │   ├── speech-to-text/
│   │   ├── ai-coach/
│   │   ├── summary/
│   │   ├── crm/
│   │   ├── database/
│   │   ├── settings/
│   │   ├── analytics/
│   │   └── call-session/
│   └── lib/             # Configuration, logging, DI
├── .github/workflows/   # CI/CD
└── [config files]
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- macOS 11+, Windows 10+, or Ubuntu 20+

### Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env.local

# Run in development mode
npm run dev

# Type check
npm run type-check

# Run tests
npm run test

# Lint and format
npm run lint
npm run format
```

### Available Scripts

- `npm run dev` - Start development (Electron + Next.js)
- `npm run build` - Build all packages
- `npm run lint` - Lint TypeScript
- `npm run lint:fix` - Auto-fix linting issues
- `npm run format` - Format code with Prettier
- `npm run test` - Run all tests
- `npm run test:watch` - Run tests in watch mode
- `npm run type-check` - Check TypeScript types

## Roadmap

### Phase 1: Bootstrap ✅
- Project setup and structure
- TypeScript configuration
- ESLint and Prettier
- Core shared types and interfaces
- Monorepo with workspaces

### Phase 2: Core Infrastructure
- Service Container (Dependency Injection)
- Logger with structured logging
- Configuration management
- Error handling system
- SQLite database and migrations

### Phase 3: Event Streaming & IPC
- Event streaming engine
- Electron IPC channels
- React hooks for IPC communication
- Real-time event subscriptions

### Phase 4: Service Scaffolding
- All service interfaces and stubs
- Provider pattern implementation
- Mock providers for testing

### Phase 5: Electron Setup
- Main process initialization
- Preload script and IPC bridge
- Window management
- Development and production builds

### Phase 6: React & UI
- Next.js configuration
- Base layouts and components
- Dashboard and settings pages
- Call history interface

### Phase 7: Floating Overlay
- Overlay window implementation
- Real-time insight display
- Interactive UI components

### Phase 8: Testing & Documentation
- Unit test structure
- Integration tests
- Architecture documentation
- Contribution guidelines

### Phase 9: Build & Packaging
- Electron builder configuration
- Multi-platform builds
- Installer generation
- GitHub Actions workflows

### Future: Feature Implementation
- [ ] Real audio capture (Phase 10)
- [ ] Live transcription (Phase 11)
- [ ] AI analysis engine (Phase 12)
- [ ] Automatic summaries (Phase 13)
- [ ] CRM integrations (Phase 14)
- [ ] Analytics dashboard (Phase 15)

## Conventions

### Code Style

- **TypeScript**: Strict mode, explicit types
- **No comments**: Code should be self-documenting
- **Naming**: camelCase for variables, PascalCase for classes/interfaces
- **Imports**: Group by: external, internal, relative
- **Error handling**: Always use `AppError` from shared utils
- **Logging**: Use injectable `Logger` instance

### File Organization

- Feature-based structure with co-located tests
- Services end with `.service.ts`
- Interfaces start with `I` prefix
- Types exported from `types/` folder
- Constants in `constants/` folder

### Git Workflow

- Branch: `claude/sales-copilot-desktop-mvp-ozsdbt`
- Commits: Small, focused, descriptive messages
- Format: `type(scope): description`
  - `feat(audio): add microphone input support`
  - `fix(ipc): handle channel timeout errors`
  - `docs(readme): update installation steps`
  - `refactor(database): simplify migration system`

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines.

## License

MIT

## Support

For questions or issues:
1. Check existing [GitHub Issues](https://github.com/gleering/grabaci-n-de-reuniones/issues)
2. Create a new issue with detailed description
3. Include error logs from `.logs/` directory

## Roadmap Tracking

Track progress in [GitHub Projects](https://github.com/gleering/grabaci-n-de-reuniones/projects)

---

**Status**: MVP Bootstrap Phase - Architecture & Infrastructure Setup
