import yargs from 'yargs';
import type { Argv } from 'yargs';
import { hideBin } from 'yargs/helpers';

import '#server/dotenv.ts';

const LazyCommandGroup = (name: string, describe: string, subcommandsPaths: string[]) => ({
    command: name,
    describe,
    builder: async (yargs: Argv) => {
        const commands = await Promise.all(subcommandsPaths.map((p) => import(p).then((m) => m.default)));
        for (const command of commands) {
            yargs = yargs.command(command);
        }
        return yargs.demandCommand(1).strict();
    },
    handler: () => { },
});

yargs(hideBin(process.argv))
    .scriptName('pnpm cli')
    .help()
    .alias({ h: 'help' })
    .command(LazyCommandGroup('jwt', 'JSON Web Token utility commands', [
        './commands/jwt/decrypt.ts',
        './commands/jwt/encrypt.ts',
    ]))
    .command(LazyCommandGroup('sentry', 'Sentry utility commands', [
        './commands/sentry/release.ts',
    ]))
    .command(LazyCommandGroup('translation', 'Translation utility commands', [
        './commands/translation/create.ts',
        './commands/translation/merge.ts',
        './commands/translation/migrate.ts',
    ]))
    .command(LazyCommandGroup('pronouns', 'Pronoun example sentence utilities', [
        './commands/pronouns/migrate.ts',
    ]))
    .command(LazyCommandGroup('cleanup', 'Cleanup utility commands', [
        './commands/cleanup/accounts.ts',
        './commands/cleanup/audit.ts',
        './commands/cleanup/images.ts',
    ]))
    .command(LazyCommandGroup('generate', 'Generate utility commands', [
        './commands/generate/schemas.ts',
        './commands/generate/nounTemplates.ts',
    ]))
    .command(LazyCommandGroup('subscriptions', 'Subscription utility commands', [
        './commands/subscriptions/sendMessages.ts',
    ]))
    .command(LazyCommandGroup('calendar', 'Calendar utility commands', [
        './commands/calendar/bot.ts',
        './commands/calendar/fetchMiastamaszerujace.ts',
        './commands/calendar/generateImages.ts',
    ]))
    .command(LazyCommandGroup('db', 'Database utility commands', [
        './commands/db/migrate.ts',
        './commands/db/initTest.ts',
    ]))
    .command(LazyCommandGroup('admin', 'Admin utility commands', [
        './commands/admin/notify.ts',
        './commands/admin/stats.ts',
    ]))
    .command(LazyCommandGroup('worker', 'Background Workers', [
        './commands/worker/analyseLinks.ts',
        './commands/worker/generateCards.ts',
    ]))
    .demandCommand(1)
    .strict()
    .parseAsync();
