import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

import { createFixture } from '~~/helpers/db/createFixture.ts';

yargs(hideBin(process.argv))
    .scriptName('db')
    .help()
    .showHidden()
    .version()
    .demandCommand()
    .command(
        'create-fixture',
        'Create an pseudonymised database fixture',
        (build) => {
            return build
                .options({
                    databaseFile: {
                        describe: 'Path to .sqlite file to be pseudonymised',
                        demandOption: true,
                        type: 'string',
                        nargs: 1,
                    },
                })
                .usage('$0 create-fixture --database-file <database-file>');
        },
        async (args) => {
            await createFixture(args.databaseFile);
        },
    )
    .usage('$0 <command> [options]')
    .showHelpOnFail(false, 'Specify --help for available options')
    .wrap(null)
    .parse();
