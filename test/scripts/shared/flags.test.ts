import fs from 'node:fs/promises';

import { expect, test } from 'vitest';

import { buildFlags, flags } from '#shared/flags.ts';

test('flags correspond to static image files', async () => {
    const expectedFlagNames = (await fs.readdir(`${import.meta.dirname}/../../../public/flags/`))
        .filter((flagName) => {
            return !flagName.startsWith('.') && !flagName.startsWith('_');
        })
        .map((flagName) => flagName.replace(/\.png$/, ''));
    expect(new Set(Object.keys(flags))).toEqual(new Set(expectedFlagNames));
});

test('building flags removes locale foreign flags', () => {
    const flags = buildFlags('en');
    expect(Object.keys(flags)).toContain('-en-Genderdoe');
    expect(Object.keys(flags)).not.toContain('-Drag');
    expect(Object.keys(flags)).not.toContain('-pl-Dukaizmy');
});
