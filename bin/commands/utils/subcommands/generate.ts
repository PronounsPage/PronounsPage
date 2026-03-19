import fs from 'node:fs/promises';

import { createGenerator } from 'ts-json-schema-generator';

import Command from '#bin/lib/command.ts';
import { __dirname } from '#bin/src/utils/base.ts';

const Generate = new Command(
    'generate',
    {
        describe: 'Generate locale-related files',
    },
    [],
    [],
);

Generate.handle = async (_argv) => {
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
        generateJsonSchema(`${__dirname}/shared/nouns.ts`, 'NounsData'),
    ]);
};

export default Generate;
