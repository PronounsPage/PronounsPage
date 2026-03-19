import type { ArgumentsCamelCase, CommandModule } from 'yargs';

type Args = {
    name: string;
    shout: boolean;
};

const BarGreetz: CommandModule<object, Args> = {
    command: 'greetz <name>',
    describe: 'Greet someone by name',
    builder: (yargs) =>
        yargs
            .positional('name', {
                describe: 'The name to greet',
                type: 'string',
                demandOption: true,
            })
            .option('shout', {
                alias: 's',
                describe: 'Output in uppercase',
                type: 'boolean',
                default: false,
            }),
    handler: async ({ name, shout }: ArgumentsCamelCase<Args>) => {
        const message = `Greetz, ${name}!`;
        console.log(shout ? message.toUpperCase() : message);
    },
};

export default BarGreetz;
