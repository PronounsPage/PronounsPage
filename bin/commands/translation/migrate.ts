import { defineCommand } from '#bin/commands/command.ts';
import { traverse, loadDocument, saveDocument, traverseOrCreateDict, remove } from '#bin/commands/translation/shared/functions.ts';
import { DictEntry, DictNode, FoldedStringNode, InlineListNode, ListNode, SingleLineScalarNode, VerbatimStringNode } from '#bin/commands/translation/shared/sumlAst.ts';
import type { Node } from '#bin/commands/translation/shared/sumlAst.ts';
import locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export default defineCommand({
    command: 'migrate',
    describe: 'Migrate translation files with respect to schema changes \
        like renamed keys, removed keys, added parameters, format changes',
    handler: async () => {
        await migrateTranslationFiles('_base');
        for (const locale of locales) {
            await migrateTranslationFiles(locale.code);
        }
    },
});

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
        if (node.value.includes(search) || node.value.includes(search.replace(/%(\w+)%/, '{$$$1}'))) {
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

const convertToMF2 = (): Migration => {
    return async (translationsDocument) => {
        const modified = convertNodeToMF2(translationsDocument);
        if (!modified) {
            return undefined;
        }
        return 'converted to MessageFormat 2';
    };
};

const convertNodeToMF2 = (node: Node): boolean => {
    if (node instanceof DictNode || node instanceof ListNode) {
        return node.items.reduce((modified, item) => convertNodeToMF2(item.value) || modified, false);
    } else if (node instanceof InlineListNode) {
        return node.items.reduce((modified, item) => convertNodeToMF2(item) || modified, false);
    } else if (node instanceof VerbatimStringNode || node instanceof FoldedStringNode) {
        const converted = applyToMultilineString(node.lines, convertTextToMF2);
        const modified = node.lines.some((line, index) => line !== converted[index]);
        node.lines = converted;
        return modified;
    } else if (node instanceof SingleLineScalarNode) {
        if (node.value === null) {
            return false;
        }
        if (typeof node.value !== 'string') {
            throw new Error(`translations must be string: ${node}`);
        }
        const converted = convertTextToMF2(node.value);
        const modified = node.value !== converted;
        node.value = converted;
        return modified;
    } else {
        throw new Error(`unsupported node type: ${node}`);
    }
};

const applyToMultilineString = (lines: string[], callback: (text: string) => string): string[] => {
    return callback(lines.join('\n')).split('\n');
};

const convertTextToMF2 = (text: string): string => {
    // character sequences that are distinct to migrated translation strings
    if (text.includes('{$') || text.includes('{#') || text.startsWith('{{') || text.includes('[[')) {
        return text;
    }

    let type: 'link' | 'icon' | undefined = undefined;
    let isEscape = false;
    let buffer = '';
    let linkBuffer = '';

    let converted = '';

    const push = () => {
        if (!buffer) {
            return;
        }
        if (type === 'link') {
            if (linkBuffer) {
                converted += `{#link to=|${linkBuffer}|}${buffer}{/link}`;
            } else {
                converted += `{${buffer}}`;
            }
        } else if (type === 'icon') {
            if (buffer.startsWith('kan')) {
                // false positive for japanese
                converted += `[${buffer}]`;
            } else if (buffer.includes(':')) {
                converted += `{#icon name=|${buffer}|/}`;
            } else {
                converted += `{#icon name=${buffer}/}`;
            }
        } else {
            converted += buffer;
        }
        buffer = '';
        linkBuffer = '';
    };

    for (const character of text) {
        if (character === '{') {
            push();
            type = 'link';
            continue;
        } else if (character === '}') {
            push();
            type = undefined;
            continue;
        } else if (type === 'link' && character === '=') {
            if (linkBuffer) {
                linkBuffer += '=';
            }
            linkBuffer += buffer;
            buffer = '';
            continue;
        } else if (character === '[') {
            push();
            if (isEscape) {
                isEscape = false;
            } else {
                type = 'icon';
                continue;
            }
        } else if (character === ']') {
            push();
            if (type === 'icon') {
                type = undefined;
                continue;
            }
        } else if (character === '\\') {
            isEscape = true;
            continue;
        } else if (isEscape) {
            buffer += '\\';
            isEscape = false;
        }
        buffer += character;
    }
    push();

    converted = converted
        .replaceAll(/\{(\w+)}/g, '{#morpheme name=$1/}')
        .replaceAll(/<(?:em|i)>/g, '{#italics}')
        .replaceAll(/<\/(?:em|i)>/g, '{/italics}')
        .replaceAll(/<(?:strong|b)>/g, '{#bold}')
        .replaceAll(/<\/(?:strong|b)>/g, '{/bold}')
        .replaceAll(/<u>/g, '{#underline}')
        .replaceAll(/<\/u>/g, '{/underline}')
        .replaceAll(/<a href="%link%" target="_blank" rel="noopener">/g, '{#link to=$link}')
        .replaceAll(/<\/a>/g, '{/link}')
        .replaceAll(/<(code|kbd)>/g, '{#$1}')
        .replaceAll(/<\/(code|kbd)>/g, '{/$1}')
        .replaceAll(/<br>/g, '{#break/}')
        .replaceAll(/%([a-z_]+)%/g, `{$$$1}`)
        .replaceAll('\\', '\\\\');

    if (converted.startsWith('.')) {
        return `{{${converted}}}`;
    }
    return converted;
};

const convertToMatch = (key: string): Migration => {
    return async (translationsDocument) => {
        const path = key.split('.');
        const node = traverse(translationsDocument, path);
        if (node === undefined) {
            return undefined;
        }
        if (node instanceof VerbatimStringNode) {
            return undefined;
        }
        if (!(node instanceof DictNode)) {
            return undefined;
        }

        const parentNode = traverseOrCreateDict(translationsDocument, path.slice(0, -1));
        const entry = parentNode.items.find((entry) => entry.key === path[path.length - 1])!;
        entry.value = new VerbatimStringNode([
            '.input {$variant :string}',
            '.match $variant',
            ...node.items.map((item) => `    ${item.key} {{${(item.value as SingleLineScalarNode).value}}}`),
            '    * {{{$variant}}}',
        ]);
        return `converted ${key} to match`;
    };
};

const convertGroupShortToMatch = (): Migration => {
    return async (translationsDocument) => {
        const path = 'pronouns.any.group'.split('.');
        const node = traverse(translationsDocument, path);
        if (node === undefined) {
            const parent = traverse(translationsDocument, path.slice(0, -1));
            if (parent === undefined || !(parent instanceof DictNode)) {
                return undefined;
            }
            const index = parent.items.findIndex((entry) => entry.key === 'short');
            const short = parent.items[index].value as SingleLineScalarNode;
            parent.items.splice(index + 1, 0, new DictEntry('group', new DictNode([
                new DictEntry('short', new SingleLineScalarNode(`${short.value} {$group}`, [], undefined), []),
            ], []), []));
            return 'added pronouns.any.group.short';
        }
        if (!(node instanceof DictNode) || node.items.some((item) => item.key === 'short')) {
            return undefined;
        }

        const fallback = traverse(translationsDocument, 'pronouns.any.short'.split('.'));
        const entry = new DictEntry('short', new VerbatimStringNode([
            '.input {$group :string}',
            '.match $group',
            ...node.items.map((item) => {
                return `    ${item.key} {{${((item.value as DictNode).items[0].value as SingleLineScalarNode).value}}}`;
            }),
            `    * {{${(fallback as SingleLineScalarNode).value} {$group}}}`,
        ]), []);
        node.items = [entry];
        return 'converted pronouns.any.group.short to match';
    };
};

const convertLabel = (from: string, to: string = from): Migration => {
    return async (translationDocument) => {
        const fromPath = from.split('.');
        const toPath = to.split('.');
        const node = traverse(translationDocument, fromPath);
        if (node === undefined || !(node instanceof SingleLineScalarNode) || typeof node.value !== 'string') {
            return undefined;
        }
        const value = removeParenthesisAndEllipsis(node.value);
        if ((from === to && value === node.value) || (from !== to && traverse(translationDocument, toPath) !== undefined)) {
            return undefined;
        }
        node.value = value;
        if (from !== to) {
            const fromParent = traverse(translationDocument, fromPath.slice(0, -1));
            if (fromParent === undefined || !(fromParent instanceof DictNode)) {
                return undefined;
            }
            fromParent.items = fromParent.items.filter((entry) => entry.key !== fromPath[fromPath.length - 1]);

            const toParent = traverse(translationDocument, toPath.slice(0, -1));
            if (toParent === undefined || !(toParent instanceof DictNode)) {
                return undefined;
            }
            // assumes that we go one level up, if from and to are in a different relationship, requires change
            const index = toParent.items.findIndex((entry) => entry.key === fromPath[fromPath.length - 2]);
            toParent.items.splice(index, 0, new DictEntry(toPath[toPath.length - 1], node, []));
        }
        return `converted label ${from} → ${to}`;
    };
};

const removeParenthesisAndEllipsis = (text: string) => {
    return text.replace(/^\((.+)\)$/, '$1').replace(/(?:…|\.{3})$/, '');
};

const migrations: Migration[] = [
    appendToEnd('user.logout', '%username%', ' @'),
    appendToEnd('user.deleteAccount', '%username%', ' @'),
    appendToEnd('crud.download', '%name%', ' '),
    move('nouns.template', 'nouns.template.header'),
    move('nouns.root', 'nouns.template.root'),
    move('pronouns.example', 'pronouns.examples.header'),
    convertToMF2(),
    convertToMatch('pronouns.null.header'),
    convertToMatch('pronouns.null.short'),
    convertToMatch('pronouns.mirror.header'),
    convertToMatch('pronouns.mirror.short'),
    convertToMatch('pronouns.ask.header'),
    convertToMatch('pronouns.ask.short'),
    convertGroupShortToMatch(),
    convertLabel('profile.opinions.description'),
    convertLabel('profile.opinions.colours._', 'profile.opinions.colour'),
    convertLabel('profile.opinions.styles._', 'profile.opinions.style'),
];

const migrateTranslationFiles = async (locale: LocaleCode | '_base') => {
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
