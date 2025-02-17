import './setup.ts';

import fs from 'fs';

import Pageres from 'pageres';

import type { Config } from '../locale/config.ts';

import dbConnection from './db.ts';

import { loadSuml } from '~/server/loader.ts';
import { buildCalendar } from '~/src/calendar/calendar.ts';

const __dirname = new URL('.', import.meta.url).pathname;

const config = loadSuml('config') as Config;

const dir = `${__dirname}/../public/calendar`;

const force = process.argv[2] === '-f' || process.argv[2] === '--force';

const shoot = async (url: string, filename: string): Promise<void> => {
    const pr = new Pageres({
        delay: 3,
        scale: 2,
    });
    pr.source(process.env.NUXT_PUBLIC_BASE_URL + url, ['1500x300']);
    for (const buffer of await pr.run()) {
        fs.mkdirSync(dir, { recursive: true });
        const target = `${dir}/${filename}.png`;
        console.log(target);
        fs.writeFileSync(target, buffer);
    }
};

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

    const prevPath = `${__dirname}/../cache/calendar.json`;
    const prev = fs.existsSync(prevPath) ? JSON.parse(fs.readFileSync(prevPath, 'utf-8')) : {};

    const localEvents = (await import(`../locale/${config.locale}/calendar/events.ts`)).default;
    const current = buildCalendar(localEvents, process.env.NUXT_PUBLIC_BASE_URL!).buildSummary();
    const changedYears = new Set();
    for (const day in current) {
        if (!Object.hasOwn(current, day)) {
            continue;
        }
        const year = day.substring(0, 4);
        if (current[day] !== prev[day] || !fs.existsSync(`${dir}/${day}.png`) || force) {
            await shoot(`/${config.calendar.route}/${day}?layout=basic`, `${day}`);
            changedYears.add(year);
        }
        if (!fs.existsSync(`${dir}/${year}-overview.png`) || !fs.existsSync(`${dir}/${year}-labels.png`) || force) {
            changedYears.add(year);
        }
    }

    for (const year of changedYears) {
        await shoot(`/${config.calendar.route}/${year}?layout=basic`, `${year}-overview`);
        await shoot(`/${config.calendar.route}/${year}?layout=basic&labels=true`, `${year}-labels`);
    }

    fs.writeFileSync(prevPath, JSON.stringify(current, null, 4));

    await dumpNameDays();
})();
