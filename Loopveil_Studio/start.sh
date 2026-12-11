#!/bin/sh
cd "$(dirname "$0")/.."
exec python3 loopveil-backend/server.py --demo "$@"
