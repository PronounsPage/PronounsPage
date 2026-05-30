import yargs from 'yargs';
import type { Argv, CommandModule } from 'yargs';
import { hideBin } from 'yargs/helpers';

import '#server/dotenv.ts';

import CalendarBot from './commands/calendar/bot.ts';
import CalendarFetchMiastamaszerujace from './commands/calendar/fetchMiastamaszerujace.ts';
import CalendarGenerateImages from './commands/calendar/generateImages.ts';
import CleanupAccount from './commands/cleanup/account.ts';
import CleanupAudit from './commands/cleanup/audit.ts';
import CleanupImages from './commands/cleanup/images.ts';
import JwtDecrypt from './commands/jwt/decrypt.ts';
import JwtEncrypt from './commands/jwt/encrypt.ts';
import PronounsMigrate from './commands/pronouns/migrate.ts';
import SentryRelease from './commands/sentry/release.ts';
import SubscriptionsSendMessages from './commands/subscriptions/sendMessages.ts';
import TranslationCreate from './commands/translation/create.ts';
import TranslationMerge from './commands/translation/merge.ts';
import TranslationMigrate from './commands/translation/migrate.ts';
import Generate from './commands/utils/generate.ts';
import Migrate from './commands/utils/migrate.ts';
import Notify from './commands/utils/notify.ts';
import NounTemplates from './commands/utils/nounTemplates.ts';
import Stats from './commands/utils/stats.ts';
import TestDatabase from './commands/utils/testDatabase.ts';
import WorkerAnalyseLinks from './commands/worker/analyseLinks.ts';
import WorkerGenerateCards from './commands/worker/generateCards.ts';

// TODO: fix any type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GroupedCommands = (name: string, description: string, commands: CommandModule<object, any>[]) => ({
    command: name,
    describe: description,
    builder: (yargs: Argv) => {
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
    .command(GroupedCommands('jwt', 'JSON Web Token utilities', [
        JwtDecrypt,
        JwtEncrypt,
    ]))
    .command(GroupedCommands('sentry', 'Sentry utilities', [
        SentryRelease,
    ]))
    .command(GroupedCommands('translation', 'Translation utilities', [
        TranslationCreate,
        TranslationMerge,
        TranslationMigrate,
    ]))
    .command(GroupedCommands('pronouns', 'Pronoun example sentence utilities', [
        PronounsMigrate,
    ]))
    .command(GroupedCommands('cleanup', 'Cleanup utility commands', [
        CleanupAccount,
        CleanupAudit,
        CleanupImages,
    ]))
    .command(GroupedCommands('utils', 'Utility commands', [
        NounTemplates,
    ]))
    .command(GroupedCommands('subscriptions', 'Subscription utilities', [
        SubscriptionsSendMessages,
    ]))
    .command(GroupedCommands('calendar', 'Calendar utility commands', [
        CalendarBot,
        CalendarFetchMiastamaszerujace,
        CalendarGenerateImages,
    ]))
    .command(GroupedCommands('db', 'Migration utility commands', [
        Migrate,
        TestDatabase,
    ]))
    .command(GroupedCommands('admin', 'Admin utility commands', [
        Notify,
        Stats,
    ]))
    .command(Generate)
    .command(GroupedCommands('worker', 'Background Workers', [
        WorkerAnalyseLinks,
        WorkerGenerateCards,
    ]))
    .demandCommand(1)
    .strict()
    .parseAsync();
