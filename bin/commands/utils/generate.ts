import fs from 'node:fs/promises';

import { createGenerator } from 'ts-json-schema-generator';

import { defineCommand, projectDir } from '#bin/commands/command.ts';
import localeDescriptions from '~~/locale/locales.ts';

export default defineCommand({
    command: 'generate',
    describe: 'Generate json schema files from typescript types and other dynamic-imports files',
    handler: async () => {
        await Promise.all([
            generateJsonSchema(`${projectDir}/locale/config.ts`, 'Config'),
            generateJsonSchema(`${projectDir}/locale/translations.ts`, 'Translations'),
            generateJsonSchema(`${projectDir}/shared/nouns.ts`, 'NounsData'),
            generateCalendarEventsModule(),
        ]);
    },
});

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

const generateCalendarEventsModule = async () => {
    // workaround to have a dynamic import with variables which currently does not work in Rollup
    // https://github.com/rollup/rollup/issues/2097
    // this can be probably migrated away with Nitro v3, as it would use Vite then
    const imports = localeDescriptions.map((locale) => {
        return `    ${locale.code}: async () => (await import('~~/locale/${locale.code}/calendar/events.ts')).default,\n`;
    });
    const content = `import type { Event } from '#shared/calendar/helpers.ts';\n` +
        `import type { LocaleCode } from '~~/locale/locales.ts';\n\n` +
        `export const calendarEventsByLocale: Partial<Record<LocaleCode, () => Promise<Event[]>>> = ` +
        `{\n${imports.join('')}};\n`;
    await fs.writeFile(`${projectDir}/locale/calendar.ts`, content);
};
