#!/bin/bash
# Build script for URL4PFS - Bundles dependencies with esbuild

set -e

# Install dependencies if node_modules is missing
if [ ! -d "node_modules" ]; then
  echo "Installing npm dependencies (this may take a minute)..."
  npm install
fi

# Clean and create build directory
rm -rf build
mkdir -p build

# Bundle JavaScript with esbuild
echo "Bundling JavaScript..."
npx esbuild src/app.js --bundle --format=esm --outfile=build/app.bundle.js

# Copy and adjust HTML to use bundled file
echo "Preparing HTML..."
sed 's|src="src/app.js"|src="app.bundle.js"|' index.html > build/index.html

# Also copy the old separate files for reference? Not needed.
echo ""
echo "✓ Build complete!"
echo ""
echo "To run locally: make run"
echo "Or open: build/index.html (via local HTTP server)"
echo ""
echo "Deploy by uploading these files:"
echo "  - build/index.html"
echo "  - build/app.bundle.js"
echo ""
