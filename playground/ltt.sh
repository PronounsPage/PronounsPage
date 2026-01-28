#!/bin/bash

for file in locale/*/pronouns/pronounGroups.tsv; do
    echo "$file"
    pnpm run-file playground/ltt.ts "$file" --in-place
done
