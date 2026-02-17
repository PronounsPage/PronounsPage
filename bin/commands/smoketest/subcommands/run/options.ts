import Option from 'lib/option';
import z from 'zod';

export default [
    new Option(
        'locale',
        {
            alias: 'l',
            demandOption: true,
            describe: 'The locale to use for translation',
            type: 'string',
        },
        z.string(),
    ),
];
