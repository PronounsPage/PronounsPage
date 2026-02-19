import JWT from 'cmd/jwt';
import Sentry from 'cmd/sentry';
import SmokeTest from 'cmd/smoketest';
import Translation from 'cmd/translation';
import Utils from 'cmd/utils';
import yargs from 'yargs';
import type { CommandModule } from 'yargs';
import { hideBin } from 'yargs/helpers';

process.env.IS_CLI = 'true';

yargs(hideBin(process.argv))
    .scriptName('ppage-cli')
    .help()
    .version('1.0.0')
    .alias({ v: 'version', h: 'help' })
    .command(JWT as CommandModule)
    .command(Sentry as CommandModule)
    .command(SmokeTest as CommandModule)
    .command(Translation as CommandModule)
    .command(Utils as CommandModule)
    .demandCommand(1, 'You need at least one command before moving on')
    .strict()
    .parseAsync();
