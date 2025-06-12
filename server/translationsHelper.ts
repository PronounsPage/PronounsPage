import fs from 'node:fs/promises';

/* Commented out due to being unused (prevents lint error)
import { deepKeys as _deepKeys } from 'dot-prop';
import _Suml from 'suml';
*/

import type { Config } from '~/locale/config.ts';
import type { Translations } from '~/locale/translations.ts';
import { loadSuml } from '~/server/loader.ts';
import { rootDir } from '~/server/paths.ts';
import { DictNode, parse } from '~/server/sumlAst.ts';
import type { Node } from '~/server/sumlAst.ts';
import { deepListKeys } from '~/src/helpers.ts';
// Commented out due to being unused (prevents linting error)
// import { deepSet, deepGet } from '~/src/helpers.ts';
import { listMissingTranslations } from '~/src/missingTranslations.ts';

const loadDocument = async (name: string) => {
    return parse(await fs.readFile(`${rootDir}/${name}.suml`, 'utf-8'));
};

const saveDocument = async (name: string, document: Node) => {
    await fs.writeFile(`${rootDir}/${name}.suml`, `${document.toString()}\n`);
};

const mergeTranslationProposals = async (locale: string, proposalsFile: string) => {
    const baseTranslationsDocument = await loadDocument('locale/_base/translations');
    const localeTranslationsDocument = await loadDocument(`locale/${locale}/translations`);
    const proposalsDocument = await loadDocument(proposalsFile);

    if (!(proposalsDocument instanceof DictNode) ||
        !(baseTranslationsDocument instanceof DictNode) ||
        !(localeTranslationsDocument instanceof DictNode)) {
        throw new Error('input nodes must be DictNode');
    }

    merge(proposalsDocument, baseTranslationsDocument, localeTranslationsDocument);
    await saveDocument(`locale/${locale}/translations`, localeTranslationsDocument);
};

const merge = (source: DictNode, base: DictNode, target: DictNode) => {
    const baseKeys = base.items.map((entry) => entry.key);
    for (const sourceEntry of source.items) {
        const baseEntry = base.items.find((baseEntry) => baseEntry.key === sourceEntry.key);
        const targetEntry = target.items.find((targetEntry) => targetEntry.key === sourceEntry.key);
        if (targetEntry === undefined) {
            let insertIndex = 0;
            if (baseEntry === undefined) {
                insertIndex = target.items.length;
            } else {
                const baseIndex = baseKeys.indexOf(baseEntry.key);
                const previousKeys = baseKeys.slice(0, baseIndex).toReversed();
                for (const previousKey of previousKeys) {
                    const targetIndex = target.items.findIndex((targetEntry) => targetEntry.key === previousKey);
                    if (targetIndex !== -1) {
                        insertIndex = targetIndex + 1;
                        break;
                    }
                }
            }
            target.items.splice(insertIndex, 0, sourceEntry);
        } else if (targetEntry.value instanceof DictNode) {
            if (!(sourceEntry.value instanceof DictNode)) {
                throw new Error('source entry must be an DictNode when merging');
            }
            const childBase = baseEntry?.value instanceof DictNode ? baseEntry.value : new DictNode([], []);
            merge(sourceEntry.value, childBase, targetEntry.value);
        } else {
            targetEntry.value = sourceEntry.value;
        }
    }
};

const createTranslationFiles = async (locale: string) => {
    const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');
    const config = await loadSuml<Config>('locale/_base/config.suml');

    const configDocument = await loadDocument('locale/_base/config');
    const translationsDocument = await loadDocument('locale/_base/translations');

    const requiredTranslationKeys = listMissingTranslations({}, baseTranslations, config);
    for (const key of deepListKeys(baseTranslations)) {
        if (!requiredTranslationKeys.includes(key)) {
            remove(translationsDocument, key.split('.'));
        }
    }

    await fs.mkdir(`${rootDir}/locale/${locale}`, { recursive: true });
    await saveDocument(`locale/${locale}/config`, configDocument);
    await saveDocument(`locale/${locale}/translations`, translationsDocument);
};

const remove = (node: Node, path: string[]) => {
    if (!(node instanceof DictNode)) {
        throw new Error('node must be DictNode');
    }

    if (path.length === 1) {
        node.items = node.items.filter((item) => item.key !== path[0]);
        return;
    }
    const childNode = node.items.find((item) => item.key === path[0])?.value;
    if (!childNode) {
        return;
    }
    remove(childNode, path.slice(1));
    node.items = node.items.filter((item) => !(item.value instanceof DictNode) || item.value.items.length > 0);
};

const main = async () => {
    if (process.argv.length < 2) {
        console.log('Missing action.');
        return;
    }

    switch (process.argv[2]) {
        case 'merge':
            if (process.argv.length < 4) {
                console.error('Missing locale and proposal file');
            }
            await mergeTranslationProposals(process.argv[3], process.argv[4]);
            break;
        case 'create':
            await createTranslationFiles(process.argv[3]);
            break;
        default:
            console.error(`Unknown action ${process.argv[2]}`);
    }
};

await main();
