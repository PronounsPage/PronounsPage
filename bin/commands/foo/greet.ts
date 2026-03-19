import type { ArgumentsCamelCase, CommandModule } from 'yargs';

type Args = {
    name: string;
    shout: boolean;
};

const FooGreet: CommandModule<object, Args> = {
    command: 'greet <name>',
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
        const message = `Hello, ${name}!`;
        console.log(shout ? message.toUpperCase() : message);
    },
};

export default FooGreet;
