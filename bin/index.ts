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
    .command(LazyCommandGroup('jwt', 'JSON Web Token utilities', [
        './commands/jwt/decrypt.ts',
        './commands/jwt/encrypt.ts',
    ]))
    .command(LazyCommandGroup('sentry', 'Sentry utilities', [
        './commands/sentry/release.ts',
    ]))
    .command(LazyCommandGroup('translation', 'Translation utilities', [
        './commands/translation/create.ts',
        './commands/translation/merge.ts',
        './commands/translation/migrate.ts',
    ]))
    .command(LazyCommandGroup('pronouns', 'Pronoun example sentence utilities', [
        './commands/pronouns/migrate.ts',
    ]))
    .command(LazyCommandGroup('cleanup', 'Cleanup utility commands', [
        './commands/cleanup/account.ts',
        './commands/cleanup/audit.ts',
        './commands/cleanup/images.ts',
    ]))
    .command(LazyCommandGroup('utils', 'Utility commands', [
        './commands/utils/generate.ts',
        './commands/utils/nounTemplates.ts',
    ]))
    .command(LazyCommandGroup('subscriptions', 'Subscription utilities', [
        './commands/subscriptions/sendMessages.ts',
    ]))
    .command(LazyCommandGroup('calendar', 'Calendar utility commands', [
        './commands/calendar/bot.ts',
        './commands/calendar/fetchMiastamaszerujace.ts',
        './commands/calendar/generateImages.ts',
    ]))
    .command(LazyCommandGroup('db', 'Migration utility commands', [
        './commands/utils/migrate.ts',
        './commands/utils/testDatabase.ts',
    ]))
    .command(LazyCommandGroup('admin', 'Admin utility commands', [
        './commands/utils/notify.ts',
        './commands/utils/stats.ts',
    ]))
    .command(LazyCommandGroup('worker', 'Background Workers', [
        './commands/worker/analyseLinks.ts',
        './commands/worker/generateCards.ts',
    ]))
    .demandCommand(1)
    .strict()
    .parseAsync();
