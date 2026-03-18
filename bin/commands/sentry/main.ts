import Release from './subcommands/release.ts';

import Command from '#bin/lib/command.ts';

const Sentry = new Command(
    'sentry',
    {
        describe: 'Sentry utilities',
    },
    [],
    [
        Release,
    ],
);

export default Sentry;
