#!/bin/bash

for file in locale/*/config.suml; do
    echo "$file"
    pnpm run-file playground/ltt.ts "$file" --in-place --clip="\n\npronouns:\n|\n\n"
done
