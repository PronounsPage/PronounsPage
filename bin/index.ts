import yargs, { Argv, CommandModule } from 'yargs';
import { hideBin } from 'yargs/helpers';

import FooGreet from './commands/foo/greet.ts';
import BarGreet from "./commands/bar/greet.ts";
import BarGreetz from "./commands/bar/greetz.ts";

// FIXME any
const GroupedCommands = (name: string, description: string, commands: CommandModule<object, any>[]) => ({
    command: name,
    describe: description,
    builder: (yargs: Argv) => {
        for (const command of commands) {
            yargs = yargs.command(command);
        }
        return yargs.demandCommand(1).strict()
    },
    handler: () => {},
});

yargs(hideBin(process.argv))
    .scriptName('pnpm cli')
    .help()
    .alias({ h: 'help' })
    .command(GroupedCommands(
        'foo',
        'foo group',
        [
            FooGreet,
        ]
    ))
    .command(GroupedCommands(
        'bar',
        'bar group',
        [
            BarGreet,
            BarGreetz,
        ]
    ))
    .demandCommand(1)
    .strict()
    .parseAsync();
