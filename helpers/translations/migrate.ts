import {
    traverse,
    loadDocument,
    saveDocument,
    traverseOrCreateDict,
    remove,
} from '~~/helpers/translations/functions.ts';
import { DictEntry, SingleLineScalarNode } from '~~/helpers/translations/sumlAst.ts';
import type { Node } from '~~/helpers/translations/sumlAst.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

type Migration = (translationsDocument: Node) => Promise<string | undefined>;

const appendToEnd = (key: string, search: string, insertBefore: string): Migration => {
    return async (translationsDocument) => {
        const node = traverse(translationsDocument, key.split('.'));
        if (node === undefined) {
            return undefined;
        }
        if (!(node instanceof SingleLineScalarNode) || typeof node.value !== 'string') {
            throw new Error(`${key} must be string`);
        }
        if (node.value.includes(search)) {
            return undefined;
        }
        node.value += insertBefore + search;
        return `added ${insertBefore + search} to ${key}`;
    };
};

const move = (oldKey: string, newKey: string): Migration => {
    return async (translationsDocument) => {
        const node = traverse(translationsDocument, oldKey.split('.'));
        if (node === undefined || !(node instanceof SingleLineScalarNode)) {
            return undefined;
        }
        const newPath = newKey.split('.');
        const parentNode = traverseOrCreateDict(translationsDocument, newPath.slice(0, -1));
        parentNode.items.push(new DictEntry(newPath[newPath.length - 1], node, []));
        remove(translationsDocument, oldKey.split('.'));
        return `moved ${oldKey} to ${newKey}`;
    };
};

const migrations: Migration[] = [
    appendToEnd('user.logout', '%username%', ' @'),
    appendToEnd('user.deleteAccount', '%username%', ' @'),
    appendToEnd('crud.download', '%name%', ' '),
    move('nouns.template', 'nouns.template.header'),
    move('nouns.root', 'nouns.template.root'),
    move('pronouns.example', 'pronouns.examples.header'),
];

export const migrateTranslationFiles = async (locale: LocaleCode | '_base') => {
    const translationsFilename = `locale/${locale}/translations.suml`;
    console.log(`migrating ${translationsFilename}`);
    const translationsDocument = await loadDocument(translationsFilename);
    for (const migration of migrations) {
        const result = await migration(translationsDocument);
        if (result) {
            console.log(`  ${result}`);
        }
    }
    await saveDocument(translationsFilename, translationsDocument);
};
