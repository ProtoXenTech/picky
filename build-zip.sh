#!/usr/bin/env bash
# Build script to package Picky Chrome Extension for Chrome Web Store submission

set -euo pipefail

PACKAGE_NAME="picky-v1.0.0.zip"
OUTPUT_DIR="dist"

echo "📦 Packaging Picky for Chrome Web Store..."

mkdir -p "${OUTPUT_DIR}"
rm -f "${OUTPUT_DIR}/${PACKAGE_NAME}"

# Create zip with required extension assets only
zip -r "${OUTPUT_DIR}/${PACKAGE_NAME}" \
    manifest.json \
    background.js \
    popup.html \
    popup.js \
    popup.css \
    content.js \
    content.css \
    icons/

echo "✅ Package created successfully at: ${OUTPUT_DIR}/${PACKAGE_NAME}"
echo "📊 Package contents:"
unzip -l "${OUTPUT_DIR}/${PACKAGE_NAME}"
