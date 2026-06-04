import { defineCommand, editor } from '#bin/commands/command.ts';
import { loadDocument, merge, saveDocument } from '#bin/commands/translation/shared/functions.ts';
import { DictNode, parse } from '#bin/commands/translation/shared/sumlAst.ts';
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
        .usage('Usage: $0 translation merge -l <locale>'),
    handler: async (argv) => {
        const proposals = await editor('Paste the proposed translations:');
        const proposalsDocument = parse(proposals);

        const baseTranslationsDocument = await loadDocument('locale/_base/translations.suml');
        const localeTranslationsFilename = `locale/${argv.locale}/translations.suml`;
        const localeTranslationsDocument = await loadDocument(localeTranslationsFilename);

        if (!(proposalsDocument instanceof DictNode) ||
            !(baseTranslationsDocument instanceof DictNode) ||
            !(localeTranslationsDocument instanceof DictNode)) {
            throw new Error('input nodes must be DictNode');
        }

        merge(proposalsDocument, baseTranslationsDocument, localeTranslationsDocument);
        await saveDocument(localeTranslationsFilename, localeTranslationsDocument);
        console.log(`Merged proposals into ${localeTranslationsFilename}`);
    },
});
