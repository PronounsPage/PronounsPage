import CalendarBot from './subcommands/calendarBot.ts';
import CleanupAccounts from './subcommands/cleanupAccounts.ts';
import Generate from './subcommands/generate.ts';
import Migrate from './subcommands/migrate.ts';
import Notify from './subcommands/notify.ts';
import Stats from './subcommands/stats.ts';
import Subscriptions from './subcommands/subscriptions.ts';

import Command from '#bin/lib/command.ts';

export default new Command(
    'utils',
    {
        describe: 'General repository utilities',
    },
    [],
    [
        CalendarBot,
        CleanupAccounts,
        Generate,
        Migrate,
        Notify,
        Stats,
        Subscriptions,
    ],
);
