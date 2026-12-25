#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
: "${RUNTIME_DIR:?RUNTIME_DIR must point to the worker runtime}"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an output directory outside the project}"

run() { /usr/bin/time -p "$@"; }
case "$CAPTURE_URL" in http://*|https://*) ;; *) echo 'CAPTURE_URL must be an http(s) URL.' >&2; exit 1 ;; esac
capture_abs="$(run realpath -m "$CAPTURE_DIR")"
case "$capture_abs/" in "$PROJECT_DIR/"*) echo 'CAPTURE_DIR must be outside the project source.' >&2; exit 1 ;; esac
run mkdir -p "$capture_abs"

export CAPTURE_URL CAPTURE_DIR="$capture_abs"
export CAPTURE_READY_SELECTOR='canvas'
export CAPTURE_START_SELECTOR='#start'
export CAPTURE_AUTO_START=true
export CAPTURE_STRICT=1
run node "$RUNTIME_DIR/scripts/default-capture.mjs"
