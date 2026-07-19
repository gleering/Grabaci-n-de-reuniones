#!/bin/bash

# Sales Copilot Desktop - Development Script
# Starts the development environment with hot reload

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_header() {
    echo -e "${GREEN}=== $1 ===${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

print_header "Sales Copilot Desktop - Development Mode"

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    print_header "Installing Dependencies"
    npm ci
fi

# Build TypeScript
print_header "Building TypeScript"
npm run build:ts

# Start dev servers in parallel
print_header "Starting Development Servers"
print_info "Next.js dev server: http://localhost:3000"
print_info "Electron main process will connect to it"
print_info "DevTools will open automatically"
print_info ""
print_info "Keyboard shortcuts:"
print_info "  Ctrl+Shift+O - Toggle overlay window"
print_info "  Ctrl+R       - Reload window"
print_info "  Ctrl+I       - Open DevTools"
print_info "  Ctrl+Q       - Quit"
print_info ""

# Start Next.js dev server in background
print_header "Starting Next.js Development Server"
(cd packages/renderer && npm run dev) &
NEXT_PID=$!

# Wait for Next.js to start
print_info "Waiting for Next.js to start..."
sleep 3

# Start Electron main process
print_header "Starting Electron Main Process"
npm run dev:electron &
ELECTRON_PID=$!

# Function to cleanup on exit
cleanup() {
    echo ""
    print_info "Shutting down development servers..."
    kill $NEXT_PID 2>/dev/null || true
    kill $ELECTRON_PID 2>/dev/null || true
    exit 0
}

# Register cleanup function
trap cleanup EXIT INT TERM

# Wait for processes
wait $ELECTRON_PID
