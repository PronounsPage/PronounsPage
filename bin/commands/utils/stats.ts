import '#server/setup.ts';

import type { CommandModule } from 'yargs';

import { MainDatabase } from '#server/db.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';

export default {
    command: 'stats',
    describe: 'Calculate and display statistics',
    handler: async () => {
        const __dirname = process.cwd();
        const { calculateStats } = await import('#server/buildStats.ts');
        const db = new MainDatabase();
        const stats = await calculateStats(db, buildLocaleList(null, true), `${__dirname}`);
        await db.close();

        console.log(JSON.stringify(stats, null, 2));
    },
} as CommandModule;
