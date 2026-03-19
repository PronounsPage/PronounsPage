import fs from 'node:fs/promises';

import { createGenerator } from 'ts-json-schema-generator';
import type { CommandModule } from 'yargs';

const Generate: CommandModule = {
    command: 'generate',
    describe: 'Generate locale-related files',
    handler: async () => {
        const __dirname = process.cwd();

        const generateJsonSchema = async (path: string, typeName: string) => {
            const schema = createGenerator({
                path,
                tsconfig: `${__dirname}/.nuxt/tsconfig.node.json`,
                strictTuples: true,
                markdownDescription: true,
                // speed up schema generation; type checking happens separately
                skipTypeCheck: true,
            }).createSchema(typeName);
            await fs.writeFile(
                `${__dirname}/locale/${typeName[0].toLowerCase()}${typeName.substring(1)}.schema.json`,
                `${JSON.stringify(schema, null, 4)}\n`,
            );
        };

        await Promise.all([
            generateJsonSchema(`${__dirname}/locale/config.ts`, 'Config'),
            generateJsonSchema(`${__dirname}/locale/translations.ts`, 'Translations'),
            generateJsonSchema(`${__dirname}/../src/nouns.ts`, 'NounsData'),
        ]);
    },
};

export default Generate;
