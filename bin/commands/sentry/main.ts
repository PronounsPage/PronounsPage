import Command from 'lib/command';

import Release from './subcommands/release.ts';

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
