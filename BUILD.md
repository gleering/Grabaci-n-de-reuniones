# Sales Copilot Desktop - Build and Release Guide

## Overview

This document covers building, packaging, and releasing Sales Copilot Desktop for Windows, macOS, and Linux.

## Prerequisites

### Required
- Node.js 18+ (LTS recommended)
- npm 8+
- Git

### For macOS builds
- Xcode Command Line Tools
- Apple Developer Certificate (for code signing)

### For Windows builds
- Visual Studio Build Tools or Visual Studio Community
- Windows code signing certificate (optional, for production)

### For Linux builds
- build-essential
- libx11-dev
- libxkbfile-dev

## Quick Start

### Development Build

```bash
# Install dependencies
npm ci

# Start development servers
./scripts/dev.sh
```

This starts:
- Next.js dev server on http://localhost:3000
- Electron app with hot reload
- DevTools automatically opened

### Production Build

```bash
# Build for all platforms (runs on current OS only)
./scripts/build.sh

# Build for specific platform
./scripts/build.sh mac      # macOS
./scripts/build.sh linux    # Linux
./scripts/build.sh win      # Windows
```

Built applications will be in the `dist/` directory.

## Build Process

The build process consists of 7 steps:

```
1. Install Dependencies
   └─ npm ci

2. Type Check
   └─ npm run typecheck

3. Lint Code
   └─ npm run lint

4. Run Tests
   └─ npm run test

5. Build Renderer (Next.js)
   ├─ cd packages/renderer
   └─ npm run build

6. Compile TypeScript
   └─ npm run build:ts

7. Build Electron Application
   └─ npx electron-builder [platform-specific]
```

## Electron Builder Configuration

The file `electron-builder.json` controls all build settings:

### Windows Build Options
- **NSIS Installer**: Full installer with uninstaller
- **Portable**: Standalone executable
- **Architectures**: x64 and ia32 (32-bit)

### macOS Build Options
- **DMG**: Disk image installer
- **ZIP**: Compressed archive
- **Notarization**: Optional Apple notarization

### Linux Build Options
- **AppImage**: Portable application image
- **DEB**: Debian package for apt

## Detailed Build Commands

### Type Checking
```bash
npm run typecheck
```

### Linting
```bash
npm run lint
npm run lint:fix  # Auto-fix issues
```

### Testing
```bash
npm run test              # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
npm run test:integration # Integration tests only
```

### Building Renderer
```bash
cd packages/renderer
npm run build
npm run dev    # Development server
```

### Compiling TypeScript
```bash
npm run build:ts
```

### Building Electron
```bash
# All platforms (runs on current OS)
npx electron-builder --publish=never

# Specific platform
npx electron-builder --mac --publish=never
npx electron-builder --linux --publish=never
npx electron-builder --win --publish=never

# With signing (macOS)
CSC_LINK="/path/to/cert.p12" CSC_KEY_PASSWORD="password" \
  npx electron-builder --mac --publish=never
```

## Code Signing

### macOS Signing

For production macOS builds, you need an Apple Developer Certificate:

```bash
# Export certificate
# 1. Open Keychain Access
# 2. Find your Developer Certificate
# 3. Right-click → Export
# 4. Save as `certificate.p12`

# Build with signing
export CSC_LINK="./certificate.p12"
export CSC_KEY_PASSWORD="your-password"
npx electron-builder --mac --publish=never
```

### Windows Signing

For production Windows builds, use a code signing certificate:

```bash
# Build with signing
npx electron-builder --win --publish=never \
  --certificateFile "path/to/cert.pfx" \
  --certificatePassword "password"
```

### Linux Signing

Linux AppImage builds don't require code signing.

## Release Process

### 1. Update Version

```bash
# Update version in package.json
npm version patch  # 1.0.0 → 1.0.1
npm version minor  # 1.0.0 → 1.1.0
npm version major  # 1.0.0 → 2.0.0
```

### 2. Create Changelog

Create `CHANGELOG.md` entry:

```markdown
## [v0.2.0] - 2024-01-15

### Added
- Feature 1
- Feature 2

### Fixed
- Bug fix 1
- Bug fix 2

### Changed
- Improvement 1
```

### 3. Commit and Tag

```bash
git add .
git commit -m "chore: release v0.2.0"
git tag -a v0.2.0 -m "Release v0.2.0"
git push origin main --tags
```

### 4. GitHub Actions Release

The `.github/workflows/release.yml` workflow will automatically:

1. **Test**: Run linting, type-check, and tests
2. **Build**: Build for macOS, Windows, and Linux
3. **Upload**: Create GitHub Release with artifacts

View progress at: https://github.com/gleering/Grabaci-n-de-reuniones/actions

### 5. Publish Release

Once the GitHub Actions workflow completes:

1. Go to Releases: https://github.com/gleering/Grabaci-n-de-reuniones/releases
2. Edit the auto-generated release
3. Review artifacts are attached
4. Click "Publish release"

## Distribution Options

### GitHub Releases (Current)
- Direct download from GitHub
- Automatic updates via `electron-updater`

### Package Managers (Future)

```bash
# Homebrew (macOS)
brew install gleering/salescopilot/desktop

# Chocolatey (Windows)
choco install salescopilot-desktop

# Snap (Linux)
snap install salescopilot-desktop
```

## Update Mechanism

The app includes automatic updates via `electron-updater`:

```typescript
// Enabled in main process
autoUpdater.checkForUpdatesAndNotify();
```

Users will be notified of new releases automatically.

## CI/CD Pipeline

GitHub Actions workflows handle:

### On Every Push (`lint-test.yml`)
- ✓ Lint
- ✓ Type check
- ✓ Run tests
- ✓ Upload coverage

### On Version Tag (`release.yml`)
- ✓ Run tests
- ✓ Build for all platforms
- ✓ Create GitHub Release
- ✓ Upload artifacts

### On Demand (`build.yml`)
- ✓ Build application
- ✓ Generate artifacts

## Troubleshooting

### Build Fails: "Not found: electron-builder"
```bash
npm install electron-builder --save-dev
```

### macOS Build Fails: "Code signing failure"
```bash
# Use unsigned build for development
npx electron-builder --mac --publish=never --sign=false
```

### Windows Build Fails: "NSIS not found"
```bash
# Install NSIS (Windows only)
# Or use portable build instead
npx electron-builder --win --portable --publish=never
```

### Linux Build Fails: Missing dependencies
```bash
# On Ubuntu
sudo apt-get install build-essential libx11-dev libxkbfile-dev

# On Fedora
sudo dnf install gcc g++ make libX11-devel libxkbfile-devel
```

## Performance Optimization

### Faster Builds

1. **Skip tests during development**:
```bash
./scripts/build.sh --no-test
```

2. **Use cache**:
```bash
npm ci --prefer-offline
```

3. **Parallel builds**:
```bash
npm run build:ts & cd packages/renderer && npm run build
```

## File Artifacts

### macOS
- `.dmg` - Disk image installer
- `.zip` - Portable archive

### Windows
- `.exe` (NSIS) - Full installer with uninstaller
- `.exe` (Portable) - Standalone executable

### Linux
- `.AppImage` - Portable application image
- `.deb` - Debian package

## Storage Requirements

During build process:
- node_modules: ~500 MB
- Build artifacts: ~300-500 MB (per platform)
- Total: ~2 GB

## Next Steps

1. Implement auto-updater configuration
2. Setup code signing certificates
3. Configure crash reporting (Sentry)
4. Setup analytics tracking
5. Create installer branding/icons

## References

- [Electron Builder Docs](https://www.electron.build/)
- [GitHub Actions](https://docs.github.com/en/actions)
- [Electron Security](https://www.electronjs.org/docs/tutorial/security)
- [Code Signing Guide](https://www.electron.build/code-signing)

