import fs from 'node:fs/promises';

import {
    DictEntry,
    DictNode, ListItem, InlineListNode,
    ListNode,
    SingleLineScalarNode,
    VerbatimStringNode,
} from '../translation/shared/sumlAst.ts';

import { defineCommand } from '#bin/commands/command.ts';
import locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';
import { loadTsv } from '~~/server/loader.ts';
import { rootDir } from '~~/server/paths.ts';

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

export default defineCommand({
    command: 'migrate',
    describe: 'Migrate pronoun example sentences to MF2 syntax',
    handler: async () => {
        for (const locale of locales) {
            await convertExampleSentences(locale.code);
        }
    },
});
