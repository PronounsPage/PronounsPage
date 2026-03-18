import Release from './subcommands/release.ts';

import Command from '#bin/lib/command.ts';

export default new Command(
    'sentry',
    {
        describe: 'Sentry utilities',
    },
    [],
    [
        Release,
    ],
);
