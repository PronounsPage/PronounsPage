#!/bin/bash
# wrapper for external contexts (cronjob, supervisor) which have no access to nvm to
# use the correct node version and execute node scripts

cd "$(dirname "$0")" || exit

if [ "$1" = "start" ]; then
    # the part of -- is not meant as a functioning argument, but to tag the process in the process list
    exec bun --preload ./.output/server/sentry.server.config.mjs .output/server/index.mjs -- "$(dirname "$0")" "$PORT"
else
    exec bun run "$@"
fi
