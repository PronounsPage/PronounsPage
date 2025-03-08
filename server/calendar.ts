import './setup.ts';

import fs from 'fs';

import type { Config } from '../locale/config.ts';

import dbConnection from './db.ts';

import { loadSuml } from '~/server/loader.ts';

const __dirname = new URL('.', import.meta.url).pathname;

const config = loadSuml('config') as Config;

const dumpNameDays = async (): Promise<void> => {
    if (!config.names || !config.names.enabled || !config.names.namedays) {
        return;
    }
    const db = await dbConnection();
    const names = await db.all(`
        SELECT n.name, n.namedays
        FROM names n
        WHERE n.namedays IS NOT NULL
          AND approved = 1
          AND deleted = 0
    `);
    const output: Record<string, string[]> = {};
    for (const { name, namedays } of names) {
        output[name] = namedays.split('|');
    }
    fs.writeFileSync(`${__dirname}/../locale/${process.env.NUXT_PUBLIC_LOCALE}/names/namedays.json`, JSON.stringify(output));
};

(async (): Promise<void> => {
    if (!config.calendar?.enabled) {
        return;
    }

    await dumpNameDays();
})();
