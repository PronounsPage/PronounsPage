import fs from 'node:fs/promises';

import { JSDOM } from 'jsdom';
import marked from 'marked';
import MiniSearch from 'minisearch';
import type { MatchInfo, SearchResult } from 'minisearch';

import type { Config } from '~/locale/config.ts';
import { getPosts, type PostMetadata } from '~/server/blog.ts';
import { getInclusiveEntries } from '~/server/express/inclusive.ts';
import { getNounEntries } from '~/server/express/nouns.ts';
import { getSourcesEntries } from '~/server/express/sources.ts';
import { getTermsEntries } from '~/server/express/terms.ts';
import { loadSuml, loadSumlFromBase } from '~/server/loader.ts';
import { rootDir } from '~/server/paths.ts';
import { parsePronouns } from '~/src/buildPronoun.ts';
import { genders, gendersWithNumerus } from '~/src/classes.ts';
import { clearLinkedText, buildImageUrl } from '~/src/helpers.ts';
import parseMarkdown from '~/src/parseMarkdown.ts';
import { Translator } from '~/src/translator.ts';
import { loadTsv } from '~/src/tsv.ts';

const translations = loadSuml('translations');
const baseTranslations = loadSumlFromBase('locale/_base/translations');

const translator = new Translator(translations, baseTranslations, global.config);

const getTermsByField = (matches: MatchInfo): Record<string, string[]> => {
    const termsByField: Record<string, string[]> = {};
    for (const [term, fields] of Object.entries(matches)) {
        if (term.length === 1) {
            continue;
        }
        for (const field of fields) {
            if (!Object.hasOwn(termsByField, field)) {
                termsByField[field] = [];
            }
            termsByField[field].push(term);
        }
    }
    return termsByField;
};

const FRAGMENT_MAX_WORDCOUNT = 24;

const highlightMatches = (field: string, terms: string[] | undefined, fragment: boolean = false): string => {
    const termsRegex = terms && terms.length > 0 ? new RegExp(`\\b(${terms.join('|')})\\b`, 'ig') : undefined;

    if (fragment) {
        const words = field.split(' ');
        const firstMatch = termsRegex !== undefined ? words.findIndex((word) => word.match(termsRegex)) : 0;
        const start = Math.max(Math.min(firstMatch - 2, words.length - FRAGMENT_MAX_WORDCOUNT), 0);
        const end = Math.min(start + FRAGMENT_MAX_WORDCOUNT, words.length);
        field = `${start > 0 ? '[…] ' : ''}${words.slice(start, end).join(' ')}${end < words.length ? ' […]' : ''}`;
    }

    if (termsRegex === undefined) {
        return field;
    }
    return field.replaceAll(termsRegex, `<mark>$1</mark>`);
};

abstract class SearchIndex<D, R> {
    documents: D[];
    index: MiniSearch<D>;

    protected constructor(fields: (keyof D)[]) {
        this.documents = [];
        this.index = new MiniSearch({
            fields: fields as string[],
            storeFields: ['type'],
        });
    }

    async init(config: Config) {
        this.documents = await this.getDocuments(config);
        this.index.addAll(this.documents);
    }

    abstract getDocuments(config: Config): Promise<D[]>;

    abstract transform(result: SearchResult): R;
}

interface SearchDocumentPronoun {
    id: number;
    type: SearchIndexPronoun['TYPE'];
    url: string;
    short: string;
    small: string | undefined;
    content: string;
}

export type SearchResultPronoun = SearchDocumentPronoun;

class SearchIndexPronoun extends SearchIndex<SearchDocumentPronoun, SearchResultPronoun> {
    TYPE = 'pronoun' as const;

    constructor() {
        super(['url', 'short', 'small', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentPronoun[]> {
        if (!config.pronouns.enabled) {
            return [];
        }

        const pronouns = parsePronouns(config, loadTsv(`${rootDir}/data/pronouns/pronouns.tsv`));
        return Object.values(pronouns).map((pronoun, id): SearchDocumentPronoun => {
            const description = Array.isArray(pronoun.description)
                ? pronoun.description.join()
                : pronoun.description;
            const history = clearLinkedText(pronoun.history.replaceAll('@', ' '), false);
            const morphemes = Object.values(pronoun.morphemes)
                .filter((value) => value !== null)
                .flatMap((value) => value.split('&'))
                .join(', ');

            return {
                id,
                type: this.TYPE,
                url: `/${encodeURIComponent(pronoun.canonicalName)}`,
                short: pronoun.name(),
                small: pronoun.smallForm ? pronoun.getMorpheme(pronoun.smallForm) ?? undefined : undefined,
                content: `${description}: ${history} ${morphemes}`,
            };
        });
    }

    override transform(result: SearchResult): SearchResultPronoun {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            short: highlightMatches(document.short, termsByField.short),
            small: document.small ? highlightMatches(document.small, termsByField.small) : undefined,
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

interface SearchDocumentNoun {
    id: number;
    type: SearchIndexNoun['TYPE'];
    url: string;
    title: string;
    content: string;
}

export type SearchResultNoun = SearchDocumentNoun;

class SearchIndexNoun extends SearchIndex<SearchDocumentNoun, SearchResultNoun> {
    TYPE = 'noun' as const;

    constructor() {
        super(['url', 'title', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentNoun[]> {
        if (!config.nouns.enabled) {
            return [];
        }

        const base = encodeURIComponent(config.nouns.route);

        const db = useDatabase();
        const nouns = await getNounEntries(db, () => false);
        return nouns.map((noun, id): SearchDocumentNoun => {
            const firstWords = genders
                .filter((gender) => noun[gender])
                .map((gender) => noun[gender].split('|')[0]);
            return {
                id,
                type: this.TYPE,
                url: `/${base}?filter=${firstWords[0]}`,
                title: firstWords.join(' – '),
                content: gendersWithNumerus
                    .filter((genderWithNumerus) => noun[genderWithNumerus])
                    .map((genderWithNumerus) => noun[genderWithNumerus].replaceAll('|', ', '))
                    .join(' – '),
            };
        });
    }

    override transform(result: SearchResult): SearchResultNoun {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            title: highlightMatches(document.title, termsByField.title),
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

interface SearchDocumentSource {
    id: number;
    type: SearchIndexSource['TYPE'];
    url: string;
    title: string;
    image: string | undefined;
    content: string;
}

export type SearchResultSource = SearchDocumentSource;

class SearchIndexSource extends SearchIndex<SearchDocumentSource, SearchResultSource> {
    TYPE = 'source' as const;

    constructor() {
        super(['url', 'title', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentSource[]> {
        if (!config.sources.enabled) {
            return [];
        }

        const runtimeConfig = useRuntimeConfig();

        const base = encodeURIComponent(config.sources.route);

        const db = useDatabase();
        const sources = await getSourcesEntries(db, () => false, undefined);
        return sources.map((source, id): SearchDocumentSource => {
            let title = '';
            if (source.author) {
                title += `${source.author.replace('^', '')} – `;
            }
            title += source.title;
            if (source.extra) {
                title += ` (${source.extra})`;
            }
            title += `, ${source.year}`;

            let content = '';
            if (source.comment) {
                content += `${source.comment} `;
            }
            content += source.fragments
                .replaceAll('[[', '')
                .replaceAll(']]', '')
                .replaceAll('|', ' ')
                .replaceAll(/(?<!\\)@/g, '; ');

            const images = source.images ? source.images.split(',') : [];
            const image = images.length > 0
                ? buildImageUrl(runtimeConfig.public.cloudfront, images[0], 'thumb')
                : undefined;

            return {
                id,
                type: this.TYPE,
                url: `/${base}?filter=${source.title}`,
                title,
                image,
                content,
            };
        });
    }

    override transform(result: SearchResult): SearchResultSource {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            title: highlightMatches(document.title, termsByField.title),
            image: document.image,
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

interface SearchDocumentLink {
    id: number;
    type: SearchIndexLink['TYPE'];
    url: string;
    title: string;
    content: string;
}

export type SearchResultLink = SearchDocumentLink;

class SearchIndexLink extends SearchIndex<SearchDocumentLink, SearchResultLink> {
    TYPE = 'link' as const;

    constructor() {
        super(['url', 'title', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentLink[]> {
        if (!config.links.enabled) {
            return [];
        }
        const base = config.links.route;

        return config.links.links.map((link, id) => {
            return {
                id,
                type: this.TYPE,
                url: link.url ?? base,
                title: link.headline ?? '',
                content: `${link.extra ?? ''} ${link.quote ?? ''} ${link.response ?? ''}`,
            };
        });
    }

    override transform(result: SearchResult): SearchResultLink {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            title: highlightMatches(document.title, termsByField.title),
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

interface SearchDocumentFaq {
    id: number;
    type: SearchIndexFaq['TYPE'];
    url: string;
    title: string;
    content: string;
}

export type SearchResultFaq = SearchDocumentFaq;

class SearchIndexFaq extends SearchIndex<SearchDocumentFaq, SearchResultFaq> {
    TYPE = 'faq' as const;

    constructor() {
        super(['url', 'title', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentFaq[]> {
        if (!config.faq.enabled) {
            return [];
        }

        return Object.entries(translator.get<Record<string, { question: string; answer: string[] }>>('faq.questions'))
            .map(([key, { question, answer }], id) => {
                return {
                    id,
                    type: this.TYPE,
                    url: `/${config.faq.route}#${key}`,
                    title: question,
                    content: answer.map((text) => clearLinkedText(text, false)).join(' '),
                };
            });
    }

    override transform(result: SearchResult): SearchResultFaq {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            title: highlightMatches(document.title, termsByField.title),
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

interface SearchDocumentBlog extends PostMetadata {
    id: number;
    type: SearchIndexBlog['TYPE'];
    url: string;
    content: string;
}

export type SearchResultBlog = SearchDocumentBlog;

class SearchIndexBlog extends SearchIndex<SearchDocumentBlog, SearchResultBlog> {
    TYPE = 'blog' as const;

    constructor() {
        super(['url', 'title', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentBlog[]> {
        if (!config.links.enabled || !config.links.blog) {
            return [];
        }

        const documents: SearchDocumentBlog[] = [];
        for (const post of (await getPosts())) {
            const content = await fs.readFile(`${rootDir}/data/blog/${post.slug}.md`, 'utf-8');
            // exclude title, date and author from searchable content
            const trimmed = content.replace(/^(.+\n+){2}/, '');
            const markdown = marked(trimmed);
            const parsed = await parseMarkdown(markdown, translator);
            const text = JSDOM.fragment(parsed.content ?? '').textContent;
            if (text !== null && config.links.enabled && config.links.blog) {
                documents.push({
                    id: documents.length,
                    type: this.TYPE,
                    url: `/${encodeURIComponent(config.links.blogRoute)}/${post.slug}`,
                    title: post.title,
                    date: post.date,
                    authors: post.authors,
                    hero: post.hero,
                    content: text,
                });
            }
        }
        return documents;
    }

    override transform(result: SearchResult): SearchResultBlog {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            title: highlightMatches(document.title, termsByField.title),
            date: document.date,
            authors: document.authors,
            hero: document.hero,
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

interface SearchDocumentTerm {
    id: number;
    type: SearchIndexTerm['TYPE'];
    url: string;
    title: string;
    image: string | undefined;
    content: string;
}

export type SearchResultTerm = SearchDocumentTerm;

class SearchIndexTerm extends SearchIndex<SearchDocumentTerm, SearchResultTerm> {
    TYPE = 'term' as const;

    constructor() {
        super(['url', 'title', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentTerm[]> {
        if (!config.terminology.enabled) {
            return [];
        }

        const runtimeConfig = useRuntimeConfig();

        const base = encodeURIComponent(config.terminology.route);

        const db = useDatabase();
        const terms = await getTermsEntries(db, () => false);
        return terms.map((term, id): SearchDocumentTerm => {
            const title = term.term.replaceAll('|', ', ');

            let content = '';
            if (term.original) {
                content += `${clearLinkedText(term.original.replaceAll('|', ';'), false)}`;
            }
            content += ` ${clearLinkedText(term.definition, false)}`;

            let image = undefined;
            const flags = JSON.parse(term.flags);
            if (flags.length > 0) {
                image = `/flags/${flags[0]}.png`;
            } else if (term.images) {
                image = buildImageUrl(runtimeConfig.public.cloudfront, term.images.split(',')[0], 'flag');
            }

            return {
                id,
                type: this.TYPE,
                url: `/${base}?filter=${term.key}`,
                title,
                image,
                content,
            };
        });
    }

    override transform(result: SearchResult): SearchResultTerm {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            title: highlightMatches(document.title, termsByField.title),
            image: document.image,
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

interface SearchDocumentInclusive {
    id: number;
    type: SearchIndexInclusive['TYPE'];
    url: string;
    title: string;
    content: string;
}

export type SearchResultInclusive = SearchDocumentInclusive;

class SearchIndexInclusive extends SearchIndex<SearchDocumentInclusive, SearchResultInclusive> {
    TYPE = 'inclusive' as const;

    constructor() {
        super(['url', 'title', 'content']);
    }

    async getDocuments(config: Config): Promise<SearchDocumentInclusive[]> {
        if (!config.inclusive.enabled) {
            return [];
        }

        const base = encodeURIComponent(config.inclusive.route);

        const db = useDatabase();
        const inclusiveEntries = await getInclusiveEntries(db, () => false);
        return inclusiveEntries.map((inclusiveEntry, id): SearchDocumentInclusive => {
            const insteadOf = inclusiveEntry.insteadOf.split('|');
            const say = inclusiveEntry.say?.split('|') ?? [];
            let content = `${translator.translate('inclusive.insteadOf')}: ${insteadOf.join(', ')}` +
                ` – ${translator.translate('inclusive.say')}: ${say.join(', ')}`;
            if (inclusiveEntry.clarification) {
                content += `; ${inclusiveEntry.clarification}`;
            }
            content += `; ${inclusiveEntry.because}`;

            return {
                id,
                type: this.TYPE,
                url: `/${base}?filter=${insteadOf[0]}`,
                title: `${insteadOf[0]} – ${say[0]}`,
                content,
            };
        });
    }

    override transform(result: SearchResult): SearchResultInclusive {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        return {
            id: document.id,
            type: document.type,
            url: document.url,
            title: highlightMatches(document.title, termsByField.title),
            content: highlightMatches(document.content, termsByField.content, true),
        };
    }
}

export default defineEventHandler(async (event) => {
    const indices = Object.fromEntries(
        [
            new SearchIndexPronoun(),
            new SearchIndexNoun(),
            new SearchIndexSource(),
            new SearchIndexLink(),
            new SearchIndexFaq(),
            new SearchIndexBlog(),
            new SearchIndexTerm(),
            new SearchIndexInclusive(),
        ].map((index) => [index.TYPE, index]),
    );
    await Promise.all(Object.values(indices).map((index) => index.init(config)));

    const query = getQuery(event);
    const text = query.text as string;
    return Object.values(indices)
        .flatMap((index) => {
            return index.index.search(text, { prefix: true, fuzzy: 1 });
        })
        .toSorted((resultA, resultB) => {
            return resultB.score - resultA.score;
        })
        .map((result) => {
            return indices[result.type as keyof typeof indices].transform(result);
        });
});
