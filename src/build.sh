#!/bin/bash
# Reface assets/cam3d.js din src/. Are nevoie de three și esbuild: ./build.sh <folder cu node_modules sau three/package> <esbuild>
cd "$(dirname "$0")"
"$2" cam3d.js --bundle --minify --format=iife --target=es2020 --alias:three="$1/build/three.module.js" --alias:three/addons="$1/examples/jsm" --outfile=../assets/cam3d.js --log-level=warning && ls -la ../assets/cam3d.js && gzip -9c ../assets/cam3d.js | wc -c
