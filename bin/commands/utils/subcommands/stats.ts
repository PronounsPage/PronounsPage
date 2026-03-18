import '~~/server/setup.ts';

import Command from '#bin/lib/command.ts';
import { __dirname } from '#bin/src/utils/base.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';
import { calculateStats } from '~~/server/buildStats.ts';
import { MainDatabase } from '~~/server/db.ts';

const Stats = new Command(
    'stats',
    {
        describe: 'Calculate and display statistics',
    },
    [],
    [],
);

Stats.handle = async (_argv) => {
    async function calculate(): Promise<void> {
        const db = new MainDatabase();
        const stats = await calculateStats(db, buildLocaleList(null, true), `${__dirname}`);
        await db.close();

        console.log(JSON.stringify(stats, null, 2));
    }

    await calculate();
};

export default Stats;
