import fs from 'node:fs/promises';

import { rootDir } from '~~/server/paths.ts';

export default defineEventHandler(async (_event) => {
    try {
        return JSON.parse(await fs.readFile(`${rootDir}/moderation/adsInternal.json`, 'utf-8'));
    } catch {
        return [];
    }
});
