#!/bin/bash
# Runs the tests in Terminal using the JavaScript engine built into macOS.
# Usage: bash tests/run-tests.sh
# Exits with an error if any test fails, so automated updates can stop.

JSC="/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"

if [ ! -x "$JSC" ]; then
  echo "Can't find the JavaScript engine at $JSC"
  exit 1
fi

# Run from the project folder so the file paths in run-tests.js work.
cd "$(dirname "$0")/.." || exit 1

OUTPUT=$("$JSC" tests/run-tests.js 2>&1)
echo "$OUTPUT"

if echo "$OUTPUT" | grep -q "^RESULT: ALL TESTS PASSED$"; then
  exit 0
fi
exit 1
