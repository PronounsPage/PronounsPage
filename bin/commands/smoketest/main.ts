import Command from 'lib/command';

import Diff from './subcommands/diff.ts';
import Run from './subcommands/run.ts';

export default new Command(
    'smoketest',
    {
        describe: 'Smoketest utilities',
    },
    [],
    [
        Diff,
        Run,
    ],
);
