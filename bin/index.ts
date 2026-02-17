import SmokeTest from 'cmd/smoketest';
import Translation from 'cmd/translation';
import yargs from 'yargs';
import type { CommandModule } from 'yargs';
import { hideBin } from 'yargs/helpers';

yargs(hideBin(process.argv))
    .scriptName('ppage-cli')
    .help()
    .version('1.0.0')
    .alias({ v: 'version', h: 'help' })
    .command(SmokeTest as CommandModule)
    .command(Translation as CommandModule)
    .demandCommand(1, 'You need at least one command before moving on')
    .strict()
    .parseAsync();
