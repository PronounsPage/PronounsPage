import CalendarBot from './subcommands/calendarBot.ts';
import Cleanup from './subcommands/cleanup/main.ts';
import Generate from './subcommands/generate.ts';
import Migrate from './subcommands/migrate.ts';
import Notify from './subcommands/notify.ts';
import Stats from './subcommands/stats.ts';
import Subscriptions from './subcommands/subscriptions.ts';
import TestDatabase from './subcommands/testDatabase.ts';

import Command from '#bin/lib/command.ts';

const Utils = new Command(
    'utils',
    {
        describe: 'General repository utilities',
    },
    [],
    [
        CalendarBot,
        Cleanup,
        Generate,
        Migrate,
        Notify,
        Stats,
        Subscriptions,
        TestDatabase,
    ],
);

export default Utils;
