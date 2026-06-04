import { defineCommand, projectDir } from '#bin/commands/command.ts';
import { calculateStats } from '#server/buildStats.ts';
import { MainDatabase } from '#server/db.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';

export default defineCommand({
    command: 'stats',
    describe: 'Calculate and display statistics',
    handler: async () => {
        const db = new MainDatabase();
        const stats = await calculateStats(db, buildLocaleList(null, true), projectDir);
        await db.close();

        console.log(JSON.stringify(stats, null, 2));
    },
});
