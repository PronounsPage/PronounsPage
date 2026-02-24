#!/usr/bin/env bash
set -euo pipefail

# This script is intended to be run in CI after tests have completed, to handle the results of those tests.
# It will convert coverage reports to the appropriate format and merge junit test reports.
# Some scripts will needed to be installed (e.g. lcov2xml) for this to work,
# and the paths may need to be adjusted if the test results are stored in a different location.

mkdir -p coverage
lcov2xml test/results/nuxt/coverage/lcov.info test/results/bun/coverage/lcov.info -o coverage/cobertura-coverage.xml
bunx -p junit-report-merger jrm junit.xml test/results/*/junit.xml