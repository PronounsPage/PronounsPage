import yargs from 'yargs';
import type { CommandModule } from 'yargs';
import { hideBin } from 'yargs/helpers';

import * as Commands from './commands/main.ts';

yargs(hideBin(process.argv))
    .scriptName('ppage-cli')
    .help()
    .version('1.0.0')
    .alias({ v: 'version', h: 'help' })
    .command(Object.values(Commands) as CommandModule[])
    .demandCommand(1, 'You need at least one command before moving on')
    .strict()
    .parseAsync();
