#!/bin/bash
# BUILD & DEPLOY — Full SYS.SCAN web export pipeline
# Usage: bash scripts/build-and-deploy.sh [--dry-run] [--cloudflare] [--github]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
DIST_DIR="$PROJECT_ROOT/dist"
WEB_ENTRY="$PROJECT_ROOT/web-entry.js"
DRY_RUN=0
DEPLOY_TARGET=""

if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=1
  shift
fi

if [[ "${1:-}" == "--cloudflare" ]]; then
  DEPLOY_TARGET="cloudflare"
elif [[ "${1:-}" == "--github" ]]; then
  DEPLOY_TARGET="github"
fi

echo "=== SYS.SCAN Build & Deploy ==="
echo "Project: $PROJECT_ROOT"
echo "Dist: $DIST_DIR"
echo "Dry run: $DRY_RUN"
echo ""

# Step 1: Check prerequisites
echo "[1/5] Checking prerequisites..."
command -v npx &>/dev/null || { echo "ERROR: npx not found. Install Node.js."; exit 1; }
command -v python3 &>/dev/null || { echo "ERROR: python3 not found."; exit 1; }
echo "  ✓ npx, python3 available"
echo ""

# Step 2: Build
echo "[2/5] Building web export..."
cd "$PROJECT_ROOT"
if [[ $DRY_RUN -eq 0 ]]; then
  npx expo export -p web 2>&1
else
  echo "  [DRY RUN] Would run: npx expo export -p web"
fi
echo ""

# Step 3: Copy web-entry.js to dist/
echo "[3/5] Copying web-entry.js to dist/..."
if [[ $DRY_RUN -eq 0 ]]; then
  cp "$WEB_ENTRY" "$DIST_DIR/web-entry.js"
  echo "  ✓ Copied"
else
  echo "  [DRY RUN] Would copy web-entry.js"
fi
echo ""

# Step 4: Verify
echo "[4/5] Verifying build..."
if [[ $DRY_RUN -eq 0 ]]; then
  if [[ -f "$DIST_DIR/index.html" ]] && [[ -f "$DIST_DIR/web-entry.js" ]]; then
    echo "  ✓ index.html and web-entry.js present"
    
    # Check for CDN React references
    if grep -q 'react-cdn' "$DIST_DIR/index.html" 2>/dev/null || grep -q 'reactjs.org' "$DIST_DIR/index.html" 2>/dev/null; then
      echo "  ✓ React CDN references found"
    fi
    
    # Check for ReactDOM references
    if grep -q 'react-dom-cdn' "$DIST_DIR/index.html" 2>/dev/null || grep -q 'reactjs.org' "$DIST_DIR/index.html" 2>/dev/null; then
      echo "  ✓ ReactDOM CDN references found"
    fi
    
    # Check for web-entry.js reference
    if grep -q 'web-entry.js' "$DIST_DIR/index.html" 2>/dev/null; then
      echo "  ✓ web-entry.js reference in index.html"
    else
      echo "  ⚠ WARNING: web-entry.js reference NOT found in index.html"
    fi
  else
    echo "  ✗ Build verification failed: missing files"
    exit 1
  fi
else
  echo "  [DRY RUN] Would verify files"
fi
echo ""

# Step 5: Deploy
if [[ -n "$DEPLOY_TARGET" ]]; then
  echo "[5/5] Deploying to $DEPLOY_TARGET..."
  if [[ $DRY_RUN -eq 1 ]]; then
    echo "  [DRY RUN] Would deploy to $DEPLOY_TARGET"
  else
    case "$DEPLOY_TARGET" in
      cloudflare)
        echo "  Deploying to Cloudflare Pages..."
        echo "  Open: https://workers.cloudflare.com/pages"
        echo "  Drag dist/ folder into the upload area"
        echo "  OR use: wrangler pages deploy dist/"
        if command -v wrangler &>/dev/null; then
          wrangler pages deploy "$DIST_DIR"
        fi
        ;;
      github)
        echo "  Deploying to GitHub Pages..."
        echo "  Copy dist/* to docs/ folder:"
        echo "    cp -r $DIST_DIR/* $PROJECT_ROOT/docs/"
        echo "  Then commit and push to main"
        cp -r "$DIST_DIR"/* "$PROJECT_ROOT/docs/" 2>/dev/null && echo "  ✓ Copied to docs/" || echo "  ⚠ docs/ directory not found"
        ;;
    esac
  fi
else
  echo "=== Build complete ==="
  echo "To deploy, run with --cloudflare or --github"
  echo ""
  echo "For quick local preview:"
  echo "  cd $DIST_DIR && python3 -m http.server 9090"
fi
echo ""
echo "Done!"
