#!/bin/bash

# Sales Copilot Desktop - Build Script
# Builds the application for the specified platform or all platforms

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
print_header() {
    echo -e "${GREEN}=== $1 ===${NC}"
}

print_error() {
    echo -e "${RED}ERROR: $1${NC}"
    exit 1
}

print_warning() {
    echo -e "${YELLOW}WARNING: $1${NC}"
}

# Parse arguments
TARGET=${1:-"all"}
PLATFORM=$(uname -s)

print_header "Sales Copilot Desktop Build"

# Step 1: Install dependencies
if [ "$TARGET" = "all" ] || [ "$TARGET" = "install" ]; then
    print_header "Installing Dependencies"
    npm ci
fi

# Step 2: Type check
if [ "$TARGET" = "all" ] || [ "$TARGET" = "typecheck" ]; then
    print_header "Type Checking"
    npm run typecheck || print_warning "Type check failed"
fi

# Step 3: Lint
if [ "$TARGET" = "all" ] || [ "$TARGET" = "lint" ]; then
    print_header "Linting"
    npm run lint || print_warning "Lint errors found"
fi

# Step 4: Test
if [ "$TARGET" = "all" ] || [ "$TARGET" = "test" ]; then
    print_header "Running Tests"
    npm run test || print_warning "Some tests failed"
fi

# Step 5: Build renderer
print_header "Building React/Next.js Renderer"
cd packages/renderer
npm run build
cd ../..

# Step 6: Compile TypeScript
print_header "Compiling TypeScript"
npm run build:ts

# Step 7: Build Electron app
print_header "Building Electron Application"
if [ "$TARGET" = "all" ]; then
    # Build for all platforms
    if [ "$PLATFORM" = "Darwin" ]; then
        # macOS
        npx electron-builder --mac --publish=never
    elif [ "$PLATFORM" = "Linux" ]; then
        # Linux
        npx electron-builder --linux --publish=never
    elif [ "$PLATFORM" = "MINGW64_NT" ] || [ "$PLATFORM" = "MSYS_NT" ]; then
        # Windows
        npx electron-builder --win --publish=never
    else
        # Unknown platform - try native build
        npx electron-builder --publish=never
    fi
elif [ "$TARGET" = "mac" ]; then
    npx electron-builder --mac --publish=never
elif [ "$TARGET" = "linux" ]; then
    npx electron-builder --linux --publish=never
elif [ "$TARGET" = "win" ]; then
    npx electron-builder --win --publish=never
else
    print_error "Unknown target: $TARGET (use: all, mac, linux, win, install, typecheck, lint, test)"
fi

print_header "Build Complete"
echo -e "${GREEN}✓ Build finished successfully${NC}"
echo "Output directory: dist/"
