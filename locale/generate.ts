import fs from 'fs/promises';

// import { createGenerator } from 'ts-json-schema-generator';

import type { Config } from '~~/locale/config.ts';
import localeDescriptions from '~~/locale/locales.ts';
import { loadSuml } from '~~/server/loader.ts';

const __dirname = new URL('.', import.meta.url).pathname;

// const generateJsonSchema = async (path: string, typeName: string) => {
//     const schema = createGenerator({
//         path,
//         tsconfig: `${__dirname}/../.nuxt/tsconfig.node.json`,
//         strictTuples: true,
//         markdownDescription: true,
//         // speed up schema generation; type checking happens separately
//         skipTypeCheck: true,
//     }).createSchema(typeName);
//     await fs.writeFile(
//         `${__dirname}/${typeName[0].toLowerCase()}${typeName.substring(1)}.schema.json`,
//         `${JSON.stringify(schema, null, 4)}\n`,
//     );
// };

const generateCalendarEventsModule = async () => {
    // workaround to have a dynamic import with variables which currently does not work in Rollup
    // https://github.com/rollup/rollup/issues/2097
    const imports = localeDescriptions.map((locale) => {
        return `${locale.code}: async () => (await import('~~/locale/${locale.code}/calendar/events.ts')).default,\n`;
    });
    const content = `import type { Event } from '#shared/calendar/helpers.ts';\n` +
        `import type { LocaleCode } from '~~/locale/locales.ts';\n\n` +
        `export const calendarEventsByLocale: Partial<Record<LocaleCode, () => Promise<Event[]>>> = ` +
        `{\n${imports.join('')}};`;
    await fs.writeFile(`${__dirname}/calendar.ts`, content);
};

const generateFontsModule = async () => {
    const configByLocale = Object.fromEntries(await Promise.all(localeDescriptions.map(async (locale) => {
        return [locale.code, await loadSuml<Config>(`locale/${locale.code}/config.suml`)] as const;
    })));

    const fontHeadingsByLocale = Object.fromEntries(Object.entries(configByLocale)
        .map(([localeCode, config]) => [localeCode, config.style.fontHeadings]));

    await fs.writeFile(
        `${__dirname}/fonts.ts`,
        `export const fontHeadingsByLocale: Record<string, string[]> = ${JSON.stringify(fontHeadingsByLocale)}`,
    );
};

await Promise.all([
    // generateJsonSchema(`${__dirname}/config.ts`, 'Config'),
    // generateJsonSchema(`${__dirname}/translations.ts`, 'Translations'),
    // generateJsonSchema(`${__dirname}/../src/nouns.ts`, 'NounsData'),
    generateCalendarEventsModule(),
    generateFontsModule(),
]);
