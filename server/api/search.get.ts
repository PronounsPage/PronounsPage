import fs from 'node:fs/promises';

import { JSDOM } from 'jsdom';
import marked from 'marked';
import MiniSearch from 'minisearch';
import type { MatchInfo, SearchResult, AsPlainObject, Options } from 'minisearch';

import type { Config } from '~/locale/config.ts';
import { getPosts } from '~/server/blog.ts';
import { getInclusiveEntries } from '~/server/express/inclusive.ts';
import { getNounEntries } from '~/server/express/nouns.ts';
import { getSourcesEntries } from '~/server/express/sources.ts';
import { getTermsEntries } from '~/server/express/terms.ts';
import { loadSuml, loadSumlFromBase } from '~/server/loader.ts';
import { rootDir } from '~/server/paths.ts';
import { parsePronouns } from '~/src/buildPronoun.ts';
import { buildCalendar } from '~/src/calendar/calendar.ts';
import { Day } from '~/src/calendar/helpers.ts';
import { genders, gendersWithNumerus } from '~/src/classes.ts';
import { clearLinkedText, buildImageUrl } from '~/src/helpers.ts';
import parseMarkdown from '~/src/parseMarkdown.ts';
import { normaliseQuery, type SearchDocument, validateQuery } from '~/src/search.ts';
import { Translator } from '~/src/translator.ts';
import { loadTsv } from '~/src/tsv.ts';

const translations = loadSuml('translations');
const baseTranslations = loadSumlFromBase('locale/_base/translations');

const translator = new Translator(translations, baseTranslations, global.config);

interface SearchKind {
    kind: SearchDocument['kind'];
    getDocuments(config: Config): Promise<SearchDocument[]>;
    transformDocument?(transformed: SearchDocument, termsByField: Record<string, string[]>): void;
}

interface LoadedSearchKind {
    kind: SearchKind;
    documents: SearchDocument[];
    index: MiniSearch<SearchDocument>;
}

const MINISEARCH_OPTIONS: Options<SearchDocument> = {
    fields: ['title', 'titleSmall', 'content'],
    storeFields: ['kind'],
};

const getSearchDocumentsAndIndex = defineCachedFunction(async (
    kind: SearchKind,
    config: Config,
): Promise<{ documents: SearchDocument[]; index: MiniSearch<SearchDocument> | AsPlainObject }> => {
    const documents = await kind.getDocuments(config);
    const index = new MiniSearch<SearchDocument>(MINISEARCH_OPTIONS);
    index.addAll(documents);
    return { documents, index };
}, {
    name: 'search',
    getKey: (kind) => kind.kind,
    maxAge: 24 * 60 * 60,
});

const loadSearchDocumentsAndIndex = async (kind: SearchKind, config: Config): Promise<LoadedSearchKind> => {
    const { documents, index } = await getSearchDocumentsAndIndex(kind, config);
    if (!(index instanceof MiniSearch)) {
        return { kind, documents, index: MiniSearch.loadJS(index, MINISEARCH_OPTIONS) };
    }
    return { kind, documents, index };
};

const loadIndices = async (
    kinds: SearchKind[],
    config: Config,
): Promise<Map<SearchDocument['kind'], LoadedSearchKind>> => {
    const promises = kinds.map((kind) => loadSearchDocumentsAndIndex(kind, config));
    const indices = await Promise.all(promises);
    return new Map(indices.map((loadedKind) => [loadedKind.kind.kind, loadedKind]));
};

const searchIndices = (indices: Map<SearchDocument['kind'], LoadedSearchKind>, query: string): SearchResult[] => {
    return [...indices.values()]
        .flatMap(({ index }) => {
            return index.search(query, { prefix: true, fuzzy: 1 });
        })
        .toSorted((resultA, resultB) => {
            return resultB.score - resultA.score;
        });
};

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
    const termsRegex = terms && terms.length > 0
        ? new RegExp(`(?<!\\p{L}|\\p{N})(${terms.join('|')})(?!\\p{L}|\\p{N})`, 'iug')
        : undefined;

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

const transformResult = (indices: Map<SearchDocument['kind'],
    LoadedSearchKind>, result: SearchResult): SearchDocument => {
    const { documents, kind } = indices.get(result.kind)!;
    const document = documents[result.id];
    const termsByField = getTermsByField(result.match);
    const transformed = structuredClone(document);
    transformed.title = highlightMatches(document.title, termsByField.title);
    transformed.content = highlightMatches(document.content, termsByField.content, true);
    if (kind.transformDocument) {
        kind.transformDocument(transformed, termsByField);
    }
    return transformed;
};

const kinds: SearchKind[] = [
    {
        kind: 'pronoun',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.pronouns.enabled) {
                return [];
            }

            const pronouns = parsePronouns(config, loadTsv(`${rootDir}/data/pronouns/pronouns.tsv`));
            return Object.values(pronouns).map((pronoun, id): SearchDocument => {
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
                    kind: this.kind,
                    url: `/${encodeURIComponent(pronoun.canonicalName)}`,
                    title: pronoun.name(),
                    titleSmall: pronoun.smallForm ? pronoun.getMorpheme(pronoun.smallForm) ?? undefined : undefined,
                    content: `${description}: ${history} ${morphemes}`,
                };
            });
        },
        transformDocument(transformed: SearchDocument, termsByField: Record<string, string[]>) {
            transformed.title = `<strong>${transformed.title}</strong>`;
            if (transformed.titleSmall) {
                const titleSmall = highlightMatches(transformed.titleSmall, termsByField.titleSmall);
                transformed.title += `/<small>${titleSmall}</small>`;
                delete transformed.titleSmall;
            }
        },
    },
    {
        kind: 'noun',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.nouns.enabled) {
                return [];
            }

            const base = encodeURIComponent(config.nouns.route);

            const db = useDatabase();
            const nouns = await getNounEntries(db, () => false);
            return nouns.map((noun, id): SearchDocument => {
                const firstWords = genders
                    .filter((gender) => noun[gender])
                    .map((gender) => noun[gender].split('|')[0]);
                return {
                    id,
                    kind: this.kind,
                    url: `/${base}?filter=${firstWords[0]}`,
                    title: firstWords.join(' – '),
                    content: gendersWithNumerus
                        .filter((genderWithNumerus) => noun[genderWithNumerus])
                        .map((genderWithNumerus) => noun[genderWithNumerus].replaceAll('|', ', '))
                        .join(' – '),
                };
            });
        },
    },
    {
        kind: 'source',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.sources.enabled) {
                return [];
            }

            const runtimeConfig = useRuntimeConfig();

            const base = encodeURIComponent(config.sources.route);

            const db = useDatabase();
            const sources = await getSourcesEntries(db, () => false, undefined);
            return sources.map((source, id): SearchDocument => {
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
                    kind: this.kind,
                    url: `/${base}?filter=${source.title}`,
                    title,
                    image: image ? { src: image } : undefined,
                    content,
                };
            });
        },
    },
    {
        kind: 'link',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.links.enabled) {
                return [];
            }
            const base = config.links.route;

            return config.links.links.map((link, id) => {
                return {
                    id,
                    kind: this.kind,
                    url: link.url ?? base,
                    title: link.headline ?? '',
                    content: `${link.extra ?? ''} ${link.quote ?? ''} ${link.response ?? ''}`,
                };
            });
        },
    },
    {
        kind: 'faq',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.faq.enabled) {
                return [];
            }

            const faqs = translator.get<Record<string, { question: string; answer: string[] }>>('faq.questions');
            return Object.entries(faqs).map(([key, { question, answer }], id) => {
                return {
                    id,
                    kind: this.kind,
                    url: `/${config.faq.route}#${key}`,
                    title: question,
                    content: answer.map((text) => clearLinkedText(text, false)).join(' '),
                };
            });
        },
    },
    {
        kind: 'blog',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.links.enabled || !config.links.blog) {
                return [];
            }

            const documents: SearchDocument[] = [];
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
                        kind: this.kind,
                        url: `/${encodeURIComponent(config.links.blogRoute)}/${post.slug}`,
                        title: post.title,
                        date: post.date,
                        authors: post.authors,
                        image: post.hero,
                        content: text,
                    });
                }
            }
            return documents;
        },
    },
    {
        kind: 'term',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.terminology.enabled) {
                return [];
            }

            const runtimeConfig = useRuntimeConfig();

            const base = encodeURIComponent(config.terminology.route);

            const db = useDatabase();
            const terms = await getTermsEntries(db, () => false);
            return terms.map((term, id): SearchDocument => {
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
                    kind: this.kind,
                    url: `/${base}?filter=${term.key}`,
                    title,
                    image: image ? { src: image } : undefined,
                    content,
                };
            });
        },
    },
    {
        kind: 'inclusive',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.inclusive.enabled) {
                return [];
            }

            const base = encodeURIComponent(config.inclusive.route);

            const db = useDatabase();
            const inclusiveEntries = await getInclusiveEntries(db, () => false);
            return inclusiveEntries.map((inclusiveEntry, id): SearchDocument => {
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
                    kind: this.kind,
                    url: `/${base}?filter=${insteadOf[0]}`,
                    title: `${insteadOf[0]} – ${say[0]}`,
                    content,
                };
            });
        },
    },
    {
        kind: 'calendar',
        async getDocuments(config: Config): Promise<SearchDocument[]> {
            if (!config.calendar?.enabled) {
                return [];
            }
            const base = config.calendar?.route;

            const runtimeConfig = useRuntimeConfig();

            const calendar = buildCalendar(runtimeConfig.public.baseUrl);
            const year = Day.today().year;

            return (calendar.getYear(year)?.events ?? [])
                .map((event) => ({ event, firstEventDay: event.getDays(year)[0] }))
                .filter(({ firstEventDay }) => firstEventDay !== undefined)
                .map(({ event, firstEventDay }, id): SearchDocument => {
                    let eventName = event.name.split('$')[0];
                    const translationKey = `calendar.events.${eventName}`;
                    if (translator.has(translationKey)) {
                        eventName = translator.translate(translationKey);
                    }
                    eventName = clearLinkedText(eventName, false);

                    const date = translator.translate(
                        `calendar.dates.${firstEventDay.month}`,
                        { day: event.getRange(year) },
                    );

                    return {
                        id,
                        kind: this.kind,
                        url: `${encodeURIComponent(base)}/${firstEventDay}`,
                        title: eventName,
                        image: { src: `/flags/${event.display.name}.png` },
                        content: '',
                        date,
                    };
                });
        },
    },
];

const SEARCH_LIMIT = 20;

export default defineEventHandler(async (event) => {
    const query = getQuery(event).query as string;
    const normalisedQuery = normaliseQuery(query);
    const queryValidation = validateQuery(normalisedQuery);
    if (queryValidation !== undefined) {
        throw createError({
            status: 400,
            statusMessage: 'Bad Request',
        });
    }

    const indices = await loadIndices(kinds, global.config);
    return searchIndices(indices, normalisedQuery)
        .slice(0, SEARCH_LIMIT)
        .map((result) => transformResult(indices, result));
});
