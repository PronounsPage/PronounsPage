import '../src/dotenv.js';

import dbConnection from './db.js';
import { calculateStats } from '../src/stats.js';
import buildLocaleList from '../src/buildLocaleList.js';
import util from 'util';

const __dirname = new URL('.', import.meta.url).pathname;

async function calculate() {
    const db = await dbConnection();
    const stats = await calculateStats(db, buildLocaleList(null, true), `${__dirname}/..`);
    await db.close();

    console.log(util.inspect(stats, { showHidden: false, depth: null, colors: true }));
}

calculate();
