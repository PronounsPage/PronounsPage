import Command from 'lib/command';
import { generateCalendarEventsModule, generateFontsModule, generateJsonSchema } from 'src/utils/generate';

const __dirname = `${process.cwd()}/locale`;

const Generate = new Command(
    'generate',
    {
        describe: 'Generate locale-related files',
    },
    [],
    [],
);

Generate.handle = async (_argv) => {
    await Promise.all([
        generateJsonSchema(`${__dirname}/config.ts`, 'Config'),
        generateJsonSchema(`${__dirname}/translations.ts`, 'Translations'),
        generateJsonSchema(`${__dirname}/../src/nouns.ts`, 'NounsData'),
        generateCalendarEventsModule(),
        generateFontsModule(),
    ]);
};

export default Generate;
