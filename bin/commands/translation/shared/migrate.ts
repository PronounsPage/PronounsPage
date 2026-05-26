import fs from 'node:fs/promises';

import {
    traverse,
    loadDocument,
    saveDocument,
    traverseOrCreateDict,
    remove,
} from './functions.ts';
import {
    DictEntry,
    DictNode, FoldedStringNode, ListItem, InlineListNode,
    ListNode,
    SingleLineScalarNode,
    VerbatimStringNode,
} from './sumlAst.ts';
import type { Node } from './sumlAst.ts';

import type { LocaleCode } from '~~/locale/locales.ts';
import { loadTsv } from '~~/server/loader.ts';
import { rootDir } from '~~/server/paths.ts';

type Migration = (translationsDocument: Node) => Promise<string | undefined>;

interface PronounExamplesData {
    singular: string;
    plural?: string;
    null?: string;
    null_plural?: string;
    isHonorific?: boolean;
    categories?: string;
}

export const placeholderRegex = /{([^}]+)}/g;
export const morphemeRegex = /^(?<capitalise>'?)(?<morpheme>[a-z0-9_]+)$/;
export const nounRegex = /^:noun (?<stems>\S+) (?<nounClass>\S+) (?<caseAbbreviation>\w+) (?<numerus>singular|plural)$/;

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

export const convertExampleSentences = async (locale: LocaleCode) => {
    console.log(locale);
    const examplesData = await loadTsv<PronounExamplesData>(`locale/${locale}/pronouns/examples.tsv`);
    const document = new ListNode([], []);
    for (const exampleData of examplesData) {
        document.items.push(new ListItem(convertExample(exampleData), []));
    }
    if (document.items.length === 0) {
        return;
    }
    await fs.writeFile(`${rootDir}/locale/${locale}/pronouns/examples.suml`, `${document.toString()}\n`);
};

export const convertExample = (exampleData: PronounExamplesData) => {
    let textNode;
    if (!exampleData.plural && !exampleData.null && !exampleData.null_plural) {
        textNode = new SingleLineScalarNode(convertText(exampleData.singular), []);
    } else {
        const matchesNumerus = !!exampleData.plural || !!exampleData.null_plural;
        const matchesNull = !!exampleData.null || !!exampleData.null_plural;
        if (matchesNumerus && matchesNull) {
            throw new Error('not implemented');
        }
        let selector;
        if (matchesNumerus) {
            if (exampleData.isHonorific) {
                selector = 'numerusHonorific';
            } else {
                selector = 'numerus';
            }
        } else {
            selector = 'kind';
        }

        const lines = [];
        lines.push(`.input {$pronoun.${selector} :string}`);
        lines.push(`.match $pronoun.${selector}`);
        lines.push(`* {{${convertText(exampleData.singular)}}}`);
        if (matchesNumerus) {
            lines.push(`plural {{${convertText(exampleData.plural!)}}}`);
        }
        if (matchesNull) {
            lines.push(`null {{${convertText(exampleData.null!)}}}`);
        }
        textNode = new VerbatimStringNode(lines);
    }

    if (!exampleData.categories && exampleData.isHonorific !== true) {
        return textNode;
    }
    const items: DictEntry[] = [];
    items.push(new DictEntry('text', textNode, []));
    if (exampleData.categories) {
        items.push(new DictEntry('categories', new InlineListNode([new SingleLineScalarNode(exampleData.categories, [])]), []));
    }
    if (exampleData.isHonorific === true) {
        items.push(new DictEntry('isHonorific', new SingleLineScalarNode(true, []), []));
    }
    return new DictNode(items, []);
};

export const convertText = (text: string) => {
    let converted = '';
    let lastPosition = 0;

    const processStaticText = (match: RegExpExecArray) => {
        converted += text.substring(lastPosition, match.index);
        lastPosition = match.index + match[0].length;
    };

    for (const match of text.matchAll(placeholderRegex)) {
        const morphemeMatch = match[1].match(morphemeRegex);
        if (morphemeMatch && morphemeMatch.groups) {
            processStaticText(match);
            converted += `{#morpheme name=${morphemeMatch.groups.morpheme}${morphemeMatch.groups.capitalise ? ' capitalise=true' : ''} /}`;
            continue;
        }
        const nounMatch = match[1].match(nounRegex);
        if (nounMatch && nounMatch.groups) {
            processStaticText(match);
            converted += `{#noun stems=${nounMatch.groups.stems} class=${nounMatch.groups.nounClass} case=${nounMatch.groups.caseAbbreviation}${nounMatch.groups.numerus ? ` numerus=${nounMatch.groups.numerus}` : ''} /}`;
        }
    }
    converted += text.substring(lastPosition);

    return converted;
};
