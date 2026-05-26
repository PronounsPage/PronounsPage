import fs from 'fs/promises';

import { createGenerator } from 'ts-json-schema-generator';

const generateJsonSchema = async (path: string, typeName: string) => {
    const schema = createGenerator({
        path,
        tsconfig: `${import.meta.dirname}/../.nuxt/tsconfig.node.json`,
        strictTuples: true,
        markdownDescription: true,
        // speed up schema generation; type checking happens separately
        skipTypeCheck: true,
    }).createSchema(typeName);
    await fs.writeFile(
        `${import.meta.dirname}/${typeName[0].toLowerCase()}${typeName.substring(1)}.schema.json`,
        `${JSON.stringify(schema, null, 4)}\n`,
    );
};

await Promise.all([
    generateJsonSchema(`${import.meta.dirname}/config.ts`, 'Config'),
    generateJsonSchema(`${import.meta.dirname}/translations.ts`, 'Translations'),
    generateJsonSchema(`${import.meta.dirname}/../shared/nouns.ts`, 'NounsData'),
]);
