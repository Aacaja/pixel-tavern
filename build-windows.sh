#!/usr/bin/env bash
set -euo pipefail

SERVER_ADDR="${PIXEL_TAVERN_SERVER:-127.0.0.1:7777}"
mkdir -p dist

echo "Building Windows client (default server: ${SERVER_ADDR})..."
docker build \
  --file Dockerfile.winbuild \
  --build-arg "PIXEL_TAVERN_SERVER=${SERVER_ADDR}" \
  --output type=local,dest=./dist \
  .

ls -lh dist/pixel-tavern.exe
echo "Done! Send dist/pixel-tavern.exe directly to your friends."
