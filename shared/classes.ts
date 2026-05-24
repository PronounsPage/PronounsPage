import type { Config } from '../locale/config.ts';

import { clearHtml, fromUnionEntries, removeSuffix } from './helpers.ts';

import { genders, numeri } from '#shared/nouns.ts';
import type { NounWords, NounWordsRaw, NounWord, NounDeclensionsByFirstCase, NounClassInstance, NounConvention, Gender, Numerus, NounWordRaw } from '#shared/nouns.ts';
import type { PronounLibrary } from '#shared/pronouns/pronounLibrary.ts';
import type { WithKey } from '#shared/utils/entriesWithKeys.ts';
import type { NounTemplatesData } from '~~/locale/data.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export interface Category {
    key: string;
    text: string;
    icon?: string;
}

export const moderationFilters = ['unapproved', 'no key', 'no image', 'no category'] as const;

export interface Filter {
    text: string;
    /** {@link Category.key} */
    category: string;
    moderation: typeof moderationFilters[number] | undefined;
}

export interface Entry {
    id: string;
    approved: boolean;
    base: string | null;

    matches(filter: Filter | string): boolean;
}

export type SourceType = '' | 'Book' | 'Article' | 'Movie' | 'Series' | 'Song' | 'Poetry' | 'Comics' | 'Game' | 'Other';

export interface SourceRaw {
    id: string;
    pronouns: string;
    type: SourceType;
    author: string | null;
    title: string;
    extra: string | null;
    year: number | null;
    fragments?: string;
    comment?: string | null;
    link?: string | null;
    spoiler?: boolean;
    submitter?: string | null;
    approved: boolean;
    base_id?: string | null;
    key?: string | null;
    versions?: SourceRaw[];
    locale?: LocaleCode;
    images?: string | null;
}

export class Source implements Entry {
    id: string;
    pronouns: string[];
    type: SourceType;
    author: string | null;
    title: string;
    extra: string | null;
    year: number | null;
    fragments: string[];
    comment: string | null;
    link: string | null;
    spoiler: boolean;
    submitter: string | null;
    approved: boolean;
    base: string | null;
    key: string | null;
    versions: Source[];
    locale: LocaleCode;
    images: string[];
    typePriority?: number;
    sortString?: string;
    index?: string;

    constructor(config: Config, {
        id, pronouns, type, author, title, extra, year, fragments = '',
        comment = null, link = null, spoiler = false,
        submitter = null, approved, base_id = null,
        key = null, versions = [], locale = config.locale,
        images = null,
    }: SourceRaw) {
        this.id = id;
        this.pronouns = pronouns ? pronouns.split(';') : [];
        this.type = type;
        this.author = author;
        this.title = title;
        this.extra = extra;
        this.year = year;
        this.fragments = fragments
            ? fragments.replace(/\|/g, '\n').replace(/\\@/g, '###')
                    .split('@')
                    .map((x) => x.replace(/###/g, '@'))
            : [];
        this.comment = comment;
        this.link = link;
        this.spoiler = !!spoiler;
        this.submitter = submitter;
        this.approved = approved;
        this.base = base_id;
        this.key = key;
        this.versions = versions.map((v) => new Source(config, v));
        this.locale = locale;
        this.images = images ? images.split(',') : [];
    }

    static get TYPES(): Record<SourceType, string> {
        return {
            '': 'clipboard-list',
            'Book': 'book-open',
            'Article': 'newspaper',
            'Movie': 'film',
            'Series': 'tv',
            'Song': 'music',
            'Poetry': 'scroll',
            'Comics': 'file-image',
            'Game': 'gamepad-alt',
            'Other': 'comment-alt-lines',
        };
    }

    static get TYPES_PRIORITIES(): Record<SourceType, number> {
        return {
            '': 4,
            'Book': 1,
            'Article': 2,
            'Movie': 3,
            'Series': 3,
            'Song': 0,
            'Poetry': 0,
            'Comics': 4,
            'Game': 4,
            'Other': 4,
        };
    }

    icon(): string {
        return Source.TYPES[this.type];
    }

    matches(filter: Filter | string) {
        filter = filter as Filter;
        return (!filter.text || !!this.index?.includes(filter.text.toLowerCase())) &&
            (!filter.category || this.type === filter.category) &&
            this.matchesModeration(filter.moderation);
    }

    matchesModeration(moderationFilter: Filter['moderation']) {
        switch (moderationFilter) {
            case undefined:
                return true;
            case 'unapproved':
                return !this.approved;
            case 'no key':
                return !this.key;
            default:
                return false;
        }
    }
}

export class SourceLibrary {
    sources: Source[];
    map: Record<string, Source[]>;
    countApproved: number;
    countPending: number;
    pronouns: string[];
    multiple: string[];
    cache: Record<string, Source[]>;

    constructor(config: Config, rawSources: SourceRaw[]) {
        this.sources = rawSources.map((s) => new Source(config, s));
        this.map = {};
        const multiple = new Set<string>();
        const pronouns = new Set<string>();
        this.countApproved = 0;
        this.countPending = 0;

        for (const source of this.sources) {
            this[source.approved ? 'countApproved' : 'countPending']++;

            if (!source.pronouns.length) {
                if (this.map[''] === undefined) {
                    this.map[''] = [];
                }
                this.map[''].push(source);
                continue;
            }
            for (const pronoun of source.pronouns) {
                if (this.map[pronoun] === undefined) {
                    this.map[pronoun] = [];
                }
                this.map[pronoun].push(source);

                pronouns.add(pronoun);
                if (pronoun.includes('&')) {
                    multiple.add(pronoun);
                }
            }
        }
        this.pronouns = [...pronouns];
        this.multiple = [...multiple];
        this.cache = {};
    }

    getForPronoun(pronoun: string, pronounLibrary: PronounLibrary | null = null): Source[] {
        if (this.cache[pronoun] === undefined) {
            let sources = this.map[pronoun] || [];

            if (pronoun === '') {
                for (const p of this.pronouns) {
                    if (pronounLibrary && !pronounLibrary.isCanonical(p)) {
                        sources = [...sources, ...this.map[p]];
                    }
                }
            }

            this.cache[pronoun] = sources
                .map((s) => this.addMetaData(s))
                .sort((a, b) => {
                    if (a.typePriority !== b.typePriority) {
                        return b.typePriority! - a.typePriority!;
                    }

                    return a.sortString!.localeCompare(b.sortString!);
                });
        }

        return this.cache[pronoun];
    }

    getForPronounExtended(pronoun: string): Record<string, Source[] | undefined> {
        const sources: Record<string, Source[] | undefined> = {};
        const s = this.getForPronoun(pronoun);
        sources[pronoun] = s.length ? s : undefined;

        if (pronoun.includes('&')) {
            for (const option of pronoun.split('&')) {
                const s = this.getForPronoun(option);
                sources[option] = s.length ? s : undefined;
            }
        }

        return sources;
    }

    addMetaData(source: Source): Source {
        source.typePriority = Source.TYPES_PRIORITIES[source.type];

        source.sortString = source.author || `ZZZZZ${source.title}`; // if no author, put on the end
        if (source.sortString.includes('^')) {
            const index = source.sortString.indexOf('^');
            source.sortString = `${source.sortString.substring(index + 1)} ${source.sortString.substring(0, index)}`;
        }

        source.index = clearHtml([
            (source.author || '').replace('^', ''),
            source.title,
            source.extra,
            source.year,
            ...source.fragments,
            source.comment,
            source.link,
        ].join(' ').toLowerCase());

        return source;
    }
}

export interface NounRaw {
    id: string;
    key?: string | null;
    words: NounWordsRaw;
    classInstance?: NounClassInstance | null;
    categories?: string[];
    sources?: string[];
    sourcesData?: SourceRaw[];
    approved?: boolean;
    base?: string | null;
    author?: string | null;
}

const loadWord = (
    config: Config,
    declensionsByFirstCase: NounDeclensionsByFirstCase,
    wordRaw: string | NounWordRaw,
    numerus: Numerus,
): NounWord => {
    const word = typeof wordRaw === 'string'
        ? { stems: { default: wordRaw } }
        : { stems: { default: wordRaw.spelling }, ...wordRaw };
    if (config.nouns.declension?.enabled && config.nouns.declension.detect) {
        for (const [declensionSuffix, declensionKey] of Object.entries(declensionsByFirstCase[numerus])) {
            if (word.stems.default.endsWith(declensionSuffix)) {
                return {
                    stems: { default: removeSuffix(word.stems.default, declensionSuffix) },
                    declension: declensionKey,
                };
            }
        }
    }
    return word;
};

export interface NounRawWithLoadedWords extends Omit<NounRaw, 'words'> {
    words: NounWords;
}

export const loadWords = (
    nounRaw: NounRaw,
    config: Config,
    declensionsByFirstCase: NounDeclensionsByFirstCase,
): NounRawWithLoadedWords => {
    const words = Object.fromEntries(Object.entries(nounRaw.words).map(([gender, wordsOfGender]) => {
        return [gender, Object.fromEntries(Object.entries(wordsOfGender).map(([numerus, wordsOfNumerus]) => {
            return [numerus, wordsOfNumerus
                .map((wordRaw) => loadWord(config, declensionsByFirstCase, wordRaw, numerus as Numerus))];
        }))];
    }));

    return { ...nounRaw, words };
};

export const filterWordsForConvention = (
    nounRaw: NounRawWithLoadedWords,
    nounConvention: WithKey<NounConvention> | undefined = undefined,
): NounRawWithLoadedWords | undefined => {
    const words = Object.fromEntries(Object.entries(nounRaw.words).map(([gender, wordsOfGender]) => {
        return [gender, Object.fromEntries(Object.entries(wordsOfGender).map(([numerus, wordsOfNumerus]) => {
            return [numerus, wordsOfNumerus
                .filter((word) => {
                    return nounConvention === undefined ||
                        ['masc', 'fem'].includes(gender) || word.convention === nounConvention.key;
                })];
        }))];
    }));

    if (nounConvention !== undefined && !hasWordOfGender(words, 'neutr') && !hasWordOfGender(words, 'nb')) {
        return undefined;
    }
    return { ...nounRaw, words };
};

const hasWordOfGender = (words: NounWords, gender: Gender): boolean => {
    return Object.values(words[gender] ?? {}).flatMap((wordsOfNumerus) => wordsOfNumerus).length > 0;
};

export class Noun implements Entry {
    id: string;
    key: string;
    words: NounWords;
    classInstance: NounClassInstance | null;
    categories: string[];
    sources: string[];
    sourcesData: Source[];
    approved: boolean;
    base: string | null;
    author: string | null;

    constructor(config: Config, nounRaw: NounRawWithLoadedWords) {
        this.id = nounRaw.id;
        this.key = nounRaw.key ?? '';
        this.words = nounRaw.words;
        this.classInstance = nounRaw.classInstance ?? null;
        this.categories = nounRaw.categories ?? [];
        this.sources = nounRaw.sources ?? [];
        this.sourcesData = nounRaw.sourcesData?.filter((s) => !!s).map((s) => new Source(config, s)) ?? [];
        this.approved = nounRaw.approved ?? true;
        this.base = nounRaw.base ?? null;
        this.author = nounRaw.author ?? null;
    }

    get firstWords(): string[] {
        return Object.values(this.words)
            .map((wordsByNumerus) => wordsByNumerus.singular?.[0])
            .filter((word) => word !== undefined)
            .map((word) => word.stems.default);
    }

    matches(filter: Filter | string) {
        filter = filter as Filter;
        return this.matchesText(filter.text) &&
            (!filter.category || this.categories.includes(filter.category)) &&
            this.matchesModeration(filter.moderation);
    }

    matchesText(filter: string): boolean {
        if (!filter) {
            return true;
        }

        const words = Object.values(this.words)
            .flatMap((wordsByNumerus) => Object.values(wordsByNumerus))
            .flatMap((words) => words);
        for (const word of words) {
            const value = word.stems.default.toLowerCase();
            if (filter.startsWith('-') && value.endsWith(filter.substring(1))) {
                return true;
            } else if (filter.endsWith('-') && value.startsWith(filter.substring(0, filter.length - 1))) {
                return true;
            } else if (value.indexOf(filter.toLowerCase()) > -1) {
                return true;
            }
        }
        return false;
    }

    matchesModeration(moderationFilter: Filter['moderation']) {
        switch (moderationFilter) {
            case undefined:
                return true;
            case 'unapproved':
                return !this.approved;
            case 'no category':
                return this.categories.length === 0;
            default:
                return false;
        }
    }

    compare(other: Noun, collator: Intl.Collator): number {
        if (this.approved && !other.approved) {
            return 1;
        }
        if (!this.approved && other.approved) {
            return -1;
        }
        return collator.compare(this.key, other.key);
    }
}

export class NounTemplate {
    masc: string[];
    fem: string[];
    neutr: string[];
    nb: string[];
    mascPl: string[];
    femPl: string[];
    neutrPl: string[];
    nbPl: string[];

    constructor(masc: string[], fem: string[], neutr: string[], nb: string[], mascPl: string[], femPl: string[], neutrPl: string[], nbPl: string[]) {
        this.masc = masc;
        this.fem = fem;
        this.neutr = neutr;
        this.nb = nb;
        this.mascPl = mascPl;
        this.femPl = femPl;
        this.neutrPl = neutrPl;
        this.nbPl = nbPl;
    }

    static from(data: NounTemplatesData): NounTemplate {
        return new NounTemplate(
            data.masc?.split('/') ?? [],
            data.fem?.split('/') ?? [],
            data.neutr?.split('/') ?? [],
            data.nb?.split('/') ?? [],
            data.mascPl?.split('/') ?? [],
            data.femPl?.split('/') ?? [],
            data.neutrPl?.split('/') ?? [],
            data.nbPl?.split('/') ?? [],
        );
    }

    fill(stem: string): Omit<NounRawWithLoadedWords, 'id'> {
        return {
            key: stem,
            words: fromUnionEntries(genders.map((gender) => {
                return [gender, fromUnionEntries(numeri.map((numerus) => {
                    const genderWithNumerus = `${gender}${numerus === 'singular' ? '' : 'Pl'}` as const;
                    return [numerus, this[genderWithNumerus].map((word) => ({
                        stems: { default: word.replace('-', stem) },
                    }))];
                }))];
            })),
            categories: [],
            sources: [],
            base: null,
        };
    }

    toString(): string {
        return [this.masc, this.fem, this.neutr, this.mascPl, this.femPl, this.neutrPl]
            .map((es) => es.join('/'))
            .join(', ')
        ;
    }
}

export interface InclusiveEntryRaw {
    id: string;
    insteadOf: string;
    say: string;
    because: string;
    author: string;
    approved?: boolean;
    base_id?: string | null;
    categories?: string | null;
    links?: string | null;
    clarification?: string | null;
}

export class InclusiveEntry implements Entry {
    id: string;
    insteadOf: string[];
    say: string[];
    because: string;
    author: string;
    approved: boolean;
    base: string | null;
    categories: string[];
    links: string[];
    clarification: string | null;

    constructor({
        id, insteadOf, say, because, author, approved = true, base_id = null, categories = '', links = '[]',
        clarification = null,
    }: InclusiveEntryRaw) {
        this.id = id;
        this.insteadOf = insteadOf.split('|');
        this.say = say.split('|');
        this.because = because;
        this.author = author;
        this.approved = !!approved;
        this.base = base_id;
        this.categories = categories ? categories.split(',') : [];
        this.links = links ? JSON.parse(links) : [];
        this.clarification = clarification || null;
    }

    matches(filter: Filter | string) {
        filter = filter as Filter;
        return this.matchesText(filter.text) &&
            (!filter.category || this.categories.includes(filter.category)) &&
            this.matchesModeration(filter.moderation);
    }

    matchesText(filter: string): boolean {
        if (!filter) {
            return true;
        }

        for (const field of ['insteadOf', 'say'] as const) {
            for (const value of this[field]) {
                if (value.toLowerCase().indexOf(filter.toLowerCase()) > -1) {
                    return true;
                }
            }
        }
        return false;
    }

    matchesModeration(moderationFilter: Filter['moderation']) {
        switch (moderationFilter) {
            case undefined:
                return true;
            case 'unapproved':
                return !this.approved;
            case 'no category':
                return this.categories.length === 0;
            default:
                return false;
        }
    }
}

export interface TermsEntryRaw {
    id: string;
    term: string;
    original: string | null;
    key?: string | null;
    definition: string;
    author: string | null;
    category?: string | null;
    flags?: string;
    images?: string;
    approved?: boolean;
    base_id?: string | null;
    locale: LocaleCode;
    versions?: TermsEntryRaw[];
}

export interface TermsEntryBasics {
    id: string;
    term: string;
    original: string | null;
    key?: string | null;
}

export class TermsEntry implements Entry {
    id: string;
    term: string[];
    original: string[];
    key: string | null;
    definition: string;
    author: string | null;
    categories: string[];
    flags: string[];
    images: string[];
    approved: boolean;
    base: string | null;
    locale: LocaleCode;
    versions: TermsEntry[];

    constructor({
        id, term, original, key = null, definition, author, category = null, flags = '[]', images = '', approved = true,
        base_id = null, locale, versions = [],
    }: TermsEntryRaw) {
        this.id = id;
        this.term = term.split('|');
        this.original = original ? original.split('|') : [];
        this.key = key || null;
        this.definition = definition;
        this.author = author;
        this.categories = category ? category.split(',') : [];
        this.flags = JSON.parse(flags);
        this.images = images ? images.split(',') : [];
        this.approved = !!approved;
        this.base = base_id;
        this.locale = locale;
        this.versions = versions.map((v) => new TermsEntry(v));
    }

    matches(filter: Filter | string) {
        filter = filter as Filter;
        return this.matchesText(filter.text) &&
            (!filter.category || this.categories.includes(filter.category)) &&
            this.matchesModeration(filter.moderation);
    }

    matchesText(filter: string): boolean {
        if (!filter) {
            return true;
        }

        if (this.key && this.key.toLowerCase().indexOf(filter.toLowerCase()) > -1) {
            return true;
        }

        for (const field of ['term', 'original'] as const) {
            for (const value of this[field]) {
                if (value.toLowerCase().indexOf(filter.toLowerCase()) > -1) {
                    return true;
                }
            }
        }
        return false;
    }

    matchesModeration(moderationFilter: Filter['moderation']) {
        switch (moderationFilter) {
            case undefined:
                return true;
            case 'unapproved':
                return !this.approved;
            case 'no key':
                return !this.key;
            case 'no image':
                return this.flags.length === 0 && this.images.length === 0;
            case 'no category':
                return this.categories.length === 0;
            default:
                return false;
        }
    }
}

export interface NameRaw {
    id: string;
    name: string;
    origin: string | null;
    meaning: string | null;
    usage: string | null;
    legally: string | null;
    pros: string | null;
    cons: string | null;
    notablePeople: string | null;
    links: string | null;
    namedays: string | null;
    namedaysComment: string | null;
    approved: boolean;
    base_id: string | null;
    author: string | null;
}

export class Name implements Entry {
    id: string;
    name: string;
    origin: string | null;
    meaning: string | null;
    usage: string | null;
    legally: string | null;
    pros: string[];
    cons: string[];
    notablePeople: string[];
    links: string[];
    namedays: string[];
    namedaysComment: string | null;
    approved: boolean;
    base: string | null;
    author: string | null;

    constructor({
        id, name, origin, meaning, usage, legally, pros, cons, notablePeople, links, namedays, namedaysComment,
        approved, base_id = null, author = null,
    }: NameRaw) {
        this.id = id;
        this.name = name;
        this.origin = origin;
        this.meaning = meaning;
        this.usage = usage;
        this.legally = legally;
        this.pros = pros ? pros.split('|') : [];
        this.cons = cons ? cons.split('|') : [];
        this.notablePeople = notablePeople ? notablePeople.split('|') : [];
        this.links = links ? links.split('|') : [];
        this.namedays = namedays ? namedays.split('|') : [];
        this.namedaysComment = namedaysComment;
        this.approved = !!approved;
        this.base = base_id;
        this.author = author;
    }

    matches(filter: Filter | string) {
        filter = filter as string;
        if (!filter) {
            return true;
        }

        for (const field of ['name', 'meaning'] as const) {
            if ((this[field] || '').toLowerCase().indexOf(filter.toLowerCase()) > -1) {
                return true;
            }
        }

        return false;
    }
}

export interface AbuseReport {
    id: string;
    profiles: string;
    susUsername: string;
    reporterUsername: string;
    comment: string;
    isAutomatic: 0 | 1;
    isHandled: 0 | 1;
    snapshot: string;
}

export interface AuditLogEntry {
    id: string;
    userId: string;
    username: string;
    aboutUserId: string | null;
    event: string;
    payload: string | null;
}
