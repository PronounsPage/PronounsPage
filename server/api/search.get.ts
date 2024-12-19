import fs from 'node:fs/promises';

import { JSDOM } from 'jsdom';
import marked from 'marked';
import MiniSearch from 'minisearch';
import type { MatchInfo, SearchResult } from 'minisearch';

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
import { buildImageUrl, clearLinkedText } from '~/src/helpers.ts';
import parseMarkdown from '~/src/parseMarkdown.ts';
import type { SearchDocument } from '~/src/search.ts';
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
const SEARCH_LIMIT = 20;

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

abstract class SearchIndex {
    documents: SearchDocument[];
    index: MiniSearch<SearchDocument>;

    abstract TYPE: SearchDocument['type'];

    constructor() {
        this.documents = [];
        this.index = new MiniSearch({
            fields: ['url', 'title', 'titleSmall', 'content'],
            storeFields: ['type'],
        });
    }

    async init(config: Config) {
        this.documents = await this.getDocuments(config);
        this.index.addAll(this.documents);
    }

    abstract getDocuments(config: Config): Promise<SearchDocument[]>;

    transform(result: SearchResult): SearchDocument {
        const document = this.documents[result.id];
        const termsByField = getTermsByField(result.match);
        const transformed = structuredClone(document);
        transformed.title = highlightMatches(document.title, termsByField.title);
        transformed.content = highlightMatches(document.content, termsByField.content, true);
        this.transformAdditionalFields(transformed, termsByField);
        return transformed;
    }

    transformAdditionalFields(_transformed: SearchDocument, _termsByField: Record<string, string[]>) {}
}

class SearchIndexPronoun extends SearchIndex {
    TYPE = 'pronoun' as const;

    async getDocuments(config: Config): Promise<SearchDocument[]> {
        if (!config.pronouns.enabled) {
            return [];
        }

        const pronouns = parsePronouns(config, loadTsv(`${rootDir}/data/pronouns/pronouns.tsv`));
        return Object.values(pronouns).map((pronoun, id): SearchDocument => {
            const morphemes = Object.values(pronoun.morphemes)
                .filter((value) => value !== null)
                .flatMap((value) => value.split('&'))
                .join(', ');
            const description = Array.isArray(pronoun.description) ? pronoun.description.join() : pronoun.description;
            return {
                id,
                type: this.TYPE,
                url: `/${encodeURIComponent(pronoun.canonicalName)}`,
                title: pronoun.name(),
                titleSmall: pronoun.smallForm ? pronoun.getMorpheme(pronoun.smallForm) ?? undefined : undefined,
                content: `${description}: ${pronoun.history.replaceAll('@', ' ')} ${morphemes}`,
            };
        });
    }

    override transformAdditionalFields(transformed: SearchDocument, termsByField: Record<string, string[]>) {
        transformed.title = `<strong>${transformed.title}</strong>`;
        if (transformed.titleSmall) {
            transformed.title += `/<small>${highlightMatches(transformed.titleSmall, termsByField.titleSmall)}</small>`;
            delete transformed.titleSmall;
        }
    }
}

export type SearchResultNoun = SearchDocument;

class SearchIndexNoun extends SearchIndex {
    TYPE = 'noun' as const;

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

class SearchIndexSource extends SearchIndex {
    TYPE = 'source' as const;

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
                title += `(${source.extra})`;
            }
            title += `, ${source.year}`;

            let content = '';
            if (source.comment) {
                content += `${source.comment} `;
            }
            content += source.fragments
                .replaceAll('[[', '')
                .replaceAll(']]', '')
                .replaceAll('|', ' ');

            const images = source.images ? source.images.split(',') : [];
            const image = images.length > 0
                ? buildImageUrl(runtimeConfig.public.cloudfront, images[0], 'thumb')
                : undefined;

            return {
                id,
                type: this.TYPE,
                url: `/${base}?filter=${source.title}`,
                title,
                image: image ? { src: image } : undefined,
                content,
            };
        });
    }
}

class SearchIndexLink extends SearchIndex {
    TYPE = 'link' as const;

    async getDocuments(config: Config): Promise<SearchDocument[]> {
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
}

class SearchIndexFaq extends SearchIndex {
    TYPE = 'faq' as const;

    async getDocuments(config: Config): Promise<SearchDocument[]> {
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
                    content: answer.join(' '),
                };
            });
    }
}

class SearchIndexBlog extends SearchIndex {
    TYPE = 'blog' as const;

    async getDocuments(config: Config): Promise<SearchDocument[]> {
        if (!config.links.enabled || !config.links.blog) {
            return [];
        }

        const documents: SearchDocument[] = [];
        for (const post of (await getPosts())) {
            const content = await fs.readFile(`${rootDir}/data/blog/${post.slug}.md`, 'utf-8');
            // exclude title, date and author from searchable content
            const lines = content.split('\n').filter((l) => !!l);
            const markdown = marked(lines.slice(2).join('\n'));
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
                    image: post.hero,
                    content: text,
                });
            }
        }
        return documents;
    }
}

class SearchIndexTerm extends SearchIndex {
    TYPE = 'term' as const;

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
                content += `${clearLinkedText(term.original.replaceAll('|', ';'))}`;
            }
            content += ` ${clearLinkedText(term.definition)}`;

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
                image: image ? { src: image } : undefined,
                content,
            };
        });
    }
}

class SearchIndexCalendar extends SearchIndex {
    TYPE = 'calendar' as const;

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
                eventName = clearLinkedText(eventName);

                return {
                    id,
                    type: this.TYPE,
                    url: `${encodeURIComponent(base)}/${firstEventDay}`,
                    title: eventName,
                    image: { src: `/flags/${event.display.name}.png` },
                    content: '',
                    date: translator.translate(`calendar.dates.${firstEventDay.month}`, { day: event.getRange(year) }),
                };
            });
    }
}

class SearchIndexInclusive extends SearchIndex {
    TYPE = 'inclusive' as const;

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
                type: this.TYPE,
                url: `/${base}?filter=${inclusiveEntry.insteadOf[0]}`,
                title: `${insteadOf[0]} – ${say[0]}`,
                content,
            };
        });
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
            new SearchIndexCalendar(),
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
        .slice(0, SEARCH_LIMIT)
        .map((result) => {
            return indices[result.type].transform(result);
        });
});
