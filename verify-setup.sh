#!/bin/bash
set -e

echo "🔍 Verifying TypeScript Setup..."
echo ""

echo "1️⃣ Checking if dependencies are installed..."
if [ ! -d "node_modules" ]; then
    echo "❌ node_modules not found. Please run: npm install"
    exit 1
fi
echo "✅ node_modules found"
echo ""

echo "2️⃣ Checking TypeScript installation..."
if ! command -v npx &> /dev/null; then
    echo "❌ npx not found"
    exit 1
fi

if ! npx tsc --version &> /dev/null; then
    echo "❌ TypeScript not installed"
    exit 1
fi
echo "✅ TypeScript installed: $(npx tsc --version)"
echo ""

echo "3️⃣ Running type check on JavaScript files..."
npm run typecheck
echo "✅ Type check passed (no errors expected with allowJs: true, checkJs: false)"
echo ""

echo "4️⃣ Verifying tsconfig.json..."
if [ ! -f "tsconfig.json" ]; then
    echo "❌ tsconfig.json not found"
    exit 1
fi
echo "✅ tsconfig.json exists"
echo ""

echo "🎉 TypeScript setup verified successfully!"
echo ""
echo "Next steps:"
echo "  1. Start converting files from .js to .ts/.tsx"
echo "  2. Add type annotations gradually"
echo "  3. Run 'npm run typecheck' after each file conversion"
echo "  4. Use 'npm run typecheck:watch' for continuous checking"
