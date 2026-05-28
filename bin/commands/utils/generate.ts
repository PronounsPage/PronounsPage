import fs from 'node:fs/promises';

import { createGenerator } from 'ts-json-schema-generator';

import { defineCommand, projectDir } from '#bin/commands/command.ts';

export default defineCommand({
    command: 'generate',
    describe: 'Generate json schema files from typescript types',
    handler: async () => {
        const generateJsonSchema = async (path: string, typeName: string) => {
            const schema = createGenerator({
                path,
                tsconfig: `${projectDir}/.nuxt/tsconfig.node.json`,
                strictTuples: true,
                markdownDescription: true,
                // speed up schema generation; type checking happens separately
                skipTypeCheck: true,
            }).createSchema(typeName);
            await fs.writeFile(
                `${projectDir}/locale/${typeName[0].toLowerCase()}${typeName.substring(1)}.schema.json`,
                `${JSON.stringify(schema, null, 4)}\n`,
            );
        };

        await Promise.all([
            generateJsonSchema(`${projectDir}/locale/config.ts`, 'Config'),
            generateJsonSchema(`${projectDir}/locale/translations.ts`, 'Translations'),
            generateJsonSchema(`${projectDir}/shared/nouns.ts`, 'NounsData'),
        ]);
    },
});
