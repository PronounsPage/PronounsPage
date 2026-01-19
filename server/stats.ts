import './setup.ts';

import util from 'util';

import { LazyDatabase } from './index.ts';

import buildLocaleList from '#shared/buildLocaleList.ts';
import { calculateStats } from '~~/server/buildStats.ts';

const __dirname = new URL('.', import.meta.url).pathname;

async function calculate(): Promise<void> {
    const db = new LazyDatabase();
    const stats = await calculateStats(db, buildLocaleList(null, true), `${__dirname}/..`);
    await db.close();

    console.log(util.inspect(stats, { showHidden: false, depth: null, colors: true }));
}

await calculate();
