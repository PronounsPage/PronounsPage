import Create from './subcommands/create.ts';
import Merge from './subcommands/merge.ts';
import Migrate from './subcommands/migrate.ts';

import Command from '#bin/lib/command.ts';

const Translation = new Command(
    'translation',
    {
        describe: 'Translation utilities',
    },
    [],
    [
        Create,
        Merge,
        Migrate,
    ],
);

export default Translation;
