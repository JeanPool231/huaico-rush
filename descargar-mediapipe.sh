#!/usr/bin/env sh
# Huaico Rush · descarga MediaPipe y el modelo de la cara dentro del proyecto,
# para que la demo funcione aunque el wifi del aula falle.
# Correr una sola vez (necesita internet). Después js/config.js los usa solo ('auto').
set -e
cd "$(dirname "$0")"
VER=0.10.14
CDN="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@$VER"
mkdir -p lib/mediapipe/wasm models
curl -fL "$CDN/vision_bundle.mjs" -o lib/mediapipe/vision_bundle.mjs
for f in vision_wasm_internal.js vision_wasm_internal.wasm vision_wasm_nosimd_internal.js vision_wasm_nosimd_internal.wasm; do
  curl -fL "$CDN/wasm/$f" -o "lib/mediapipe/wasm/$f"
done
curl -fL "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task" -o models/face_landmarker.task
echo "Listo: MediaPipe $VER y el modelo quedaron en lib/ y models/."
