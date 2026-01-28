#!/bin/bash

for file in locale/*/pronouns/pronouns.tsv; do
    echo "$file"
    pnpm run-file playground/ltt.ts "$file" --in-place # --clip="\n\npronouns:\n|\n\n"
done
