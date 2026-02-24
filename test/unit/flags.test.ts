import fs from 'node:fs/promises';

import { expect, test } from 'bun:test';

import { buildFlags, flags } from '#shared/flags.ts';

const __dirname = new URL('.', import.meta.url).pathname;

test('flags correspond to static image files', async () => {
    const expectedFlagNames = (await fs.readdir(`${__dirname}/../../public/flags/`))
        .filter((flagName) => {
            return !flagName.startsWith('.') && !flagName.startsWith('_');
        })
        .map((flagName) => flagName.replace(/\.png$/, ''));
    expect(Object.keys(flags)).toHaveArrayContaining(expectedFlagNames);
});

test('building flags removes locale foreign flags', () => {
    const flags = buildFlags('en');
    expect(Object.keys(flags)).toContain('-en-Genderdoe');
    expect(Object.keys(flags)).not.toContain('-Drag');
    expect(Object.keys(flags)).not.toContain('-pl-Dukaizmy');
});
