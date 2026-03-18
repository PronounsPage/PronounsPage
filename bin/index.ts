import yargs from 'yargs';
import type { CommandModule } from 'yargs';
import { hideBin } from 'yargs/helpers';

import JWT from './commands/jwt/main.ts';
import Sentry from './commands/sentry/main.ts';
import Translation from './commands/translation/main.ts';
import Utils from './commands/utils/main.ts';

process.env.IS_CLI = 'true';

yargs(hideBin(process.argv))
    .scriptName('ppage-cli')
    .help()
    .version('1.0.0')
    .alias({ v: 'version', h: 'help' })
    .command(JWT as CommandModule)
    .command(Sentry as CommandModule)
    .command(Translation as CommandModule)
    .command(Utils as CommandModule)
    .demandCommand(1, 'You need at least one command before moving on')
    .strict()
    .parseAsync();
