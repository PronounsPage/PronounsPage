import Command from 'lib/command';

import Options from './options.ts';
import Diff from './subcommands/diff/command.ts';
import Run from './subcommands/run/command.ts';

export default new Command(
    'smoketest',
    {
        describe: 'Smoketest utilities',
    },
    Options,
    [
        Diff,
        Run,
    ],
);
