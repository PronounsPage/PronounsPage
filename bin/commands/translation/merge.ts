import { defineCommand } from '#bin/commands/command.ts';
import { loadDocument, merge, saveDocument } from '#bin/commands/translation/shared/functions.ts';
import { DictNode } from '#bin/commands/translation/shared/sumlAst.ts';
import locales from '~~/locale/locales.ts';

export default defineCommand({
    command: 'merge',
    describe: 'Merge in pending translation changes',
    builder: (yargs) => yargs
        .option('locale', {
            alias: 'l',
            demandOption: true,
            describe: 'The locale code with pending translation changes',
            type: 'string',
            choices: locales.map((locale) => locale.code),
        })
        .option('file', {
            alias: 'f',
            demandOption: true,
            describe: 'The .suml file containing the pending translation changes',
            type: 'string',
        })
        .usage('Usage: $0 translation merge -l <locale> -f <file>'),
    handler: async (argv) => {
        const baseTranslationsDocument = await loadDocument('locale/_base/translations.suml');
        const localeTranslationsDocument = await loadDocument(`locale/${argv.locale}/translations.suml`);
        const proposalsDocument = await loadDocument(argv.file);

        if (!(proposalsDocument instanceof DictNode) ||
            !(baseTranslationsDocument instanceof DictNode) ||
            !(localeTranslationsDocument instanceof DictNode)) {
            throw new Error('input nodes must be DictNode');
        }

        merge(proposalsDocument, baseTranslationsDocument, localeTranslationsDocument);
        await saveDocument(`locale/${argv.locale}/translations.suml`, localeTranslationsDocument);
    },
});
