import { escapeControlSymbols } from '#shared/helpers.ts';
import type { ExampleValues } from '#shared/language/examples.ts';
import type { MorphemeValues } from '#shared/language/morphemes.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { ConfigWithEnabled } from '~~/locale/config.ts';

const escape = (s: string[] | string | null): string => {
    if (Array.isArray(s)) {
        s = s.join('&');
    }
    return (s || '')
        .replace(/,/g, '')
        .replace(/!/g, '')
        .replace(/\./g, '')
        // .replace(/\/', '%2F')
        .replace(/#/g, '%23')
        .replace(/\?/g, '%3F');
};

export interface PronounUsage {
    short: { options: string[]; glue?: string };
    pronoun?: PronounOrInterchangeablePronoun;
}

export type PronounOrInterchangeablePronoun = Pronoun | InterchangeablePronoun;

export type PronounKind = 'canonical' | 'custom' | 'null' | 'emoji' | 'interchangeable';

export class Pronoun {
    config: ConfigWithEnabled<'pronouns'>;
    kind: Exclude<PronounKind, 'interchangeable'>;
    canonicalName: string;
    description: string;
    normative: boolean;
    morphemes: Record<string, string | null>;
    pronunciations: Record<string, string | null>;
    plural: boolean;
    pluralHonorific: boolean;
    aliases: string[];
    history: string;
    pronounceable: boolean;
    thirdForm: string | null;
    smallForm: string | null;
    sourcesInfo: string | null;
    hidden: boolean;
    static DESCRIPTION_MAXLENGTH = 64;

    constructor(
        config: ConfigWithEnabled<'pronouns'>,
        kind: Exclude<PronounKind, 'interchangeable'>,
        canonicalName: string,
        description: string,
        normative: boolean,
        morphemes: Record<string, string | null>,
        plural: boolean,
        pluralHonorific: boolean,
        aliases: string[] = [],
        history: string = '',
        pronounceable: boolean = true,
        thirdForm: string | null = null,
        smallForm: string | null = null,
        sourcesInfo: string | null = null,
        hidden: boolean = false,
    ) {
        this.config = config;
        this.kind = kind;
        this.canonicalName = canonicalName;
        this.description = description;
        this.normative = normative;
        this.morphemes = {};
        this.pronunciations = {};
        for (const [m, value] of Object.entries(morphemes)) {
            const [morpheme, pronunciation] = typeof value === 'string' ? value.split('|') : [null, null];
            this.morphemes[m] = morpheme;
            this.pronunciations[m] = pronunciation;
        }
        this.plural = plural;
        this.pluralHonorific = pluralHonorific;
        this.aliases = aliases;
        this.history = history;
        this.pronounceable = pronounceable;
        this.thirdForm = thirdForm;
        this.smallForm = smallForm;
        this.sourcesInfo = sourcesInfo;
        this.hidden = hidden;
    }

    name(): string {
        const morphemeN = this.morphemes[this.config.pronouns.morphemes[0]] ?? '';
        if (this.config.pronouns.morphemes.length === 1 || this.config.pronouns.shortMorphemes === 1) {
            return morphemeN;
        }
        let morphemeG = this.morphemes[this.config.pronouns.morphemes[1]] ?? '';
        const morphemeGAlt = this.config.pronouns.morphemes.length > 2
            ? this.morphemes[this.config.pronouns.morphemes[2]]
            : null;

        if (morphemeN === morphemeG && morphemeGAlt && this.config.pronouns.shortMorphemes !== 3) {
            morphemeG = morphemeGAlt;
        }
        // If there is no secondary option, don't include a `/`
        let nameOption = morphemeG ? `${morphemeN}/${morphemeG}` : morphemeN;
        if (this.config.pronouns.shortMorphemes === 3) {
            let thirdForm = this.morphemes[this.config.pronouns.morphemes[2]] ?? '';
            if (this.config.locale === 'ru' || this.config.locale === 'ua') {
                thirdForm = `[-${thirdForm}]`;
            }
            nameOption += `/${thirdForm}`;
        } else if (this.thirdForm && this.morphemes[this.thirdForm]) {
            nameOption += `/${this.morphemes[this.thirdForm]}`;
        }

        return nameOption;
    }

    clone(removeDescription: boolean = false): Pronoun {
        return new Pronoun(
            this.config,
            this.kind,
            this.canonicalName,
            removeDescription ? '' : this.description,
            this.normative,
            structuredClone(this.morphemes),
            this.plural,
            this.pluralHonorific,
            [...this.aliases],
            this.history,
            this.pronounceable,
        );
    }

    equals(other: Pronoun, ignoreBaseDescription = false): boolean {
        return this.toString() === other.clone(ignoreBaseDescription).toString();
    }

    toMorphemeValues(counter = 0): MorphemeValues {
        return Object.fromEntries(Object.entries(this.morphemes)
            .filter(([_morpheme, spelling]) => spelling !== null)
            .map(([morpheme, spelling]) => {
                if (spelling === null) {
                    return [morpheme, undefined];
                }
                const spellingOptions = spelling.split('&');
                let pronunciation: string | false | undefined;
                if (this.pronounceable) {
                    const pronunciationOptions = this.pronunciations[morpheme]?.split('&');
                    pronunciation = pronunciationOptions
                        ? pronunciationOptions[counter % pronunciationOptions.length]
                        : undefined;
                } else {
                    pronunciation = false;
                }
                return [morpheme, {
                    spelling: spellingOptions[counter % spellingOptions.length],
                    pronunciation,
                }];
            }));
    }

    toExampleValues(counter = 0): ExampleValues {
        return {
            morphemeValues: this.toMorphemeValues(counter),
            kind: this.kind,
            plural: this.plural,
            pluralHonorific: this.pluralHonorific,
        };
    }

    format(str: string): string {
        return str.replace(/{[^}]+}/g, (m) => (this.morphemes[m.substring(1, m.length - 1)] || '').split('&')[0]);
    }

    toArray(): string[] {
        const elements = Object.values(this.morphemes).map((s) => escape(s));
        // TODO #136
        // Object.values(this.pronunciations).forEach((p, i) => {
        //     if (p) {
        //         elements[i] += '|' + escape(p);
        //     }
        // });
        if (this.config.pronouns.plurals) {
            elements.push(this.plural ? '1' : '0');
            if (this.config.pronouns.honorifics) {
                elements.push(this.pluralHonorific ? '1' : '0');
            }
        }
        elements.push(escape(this.description));
        return elements;
    }

    toString(): string {
        return this.toArray().join(',');
    }

    toStringSlashes(translator: Translator): string | null {
        if (!this.config.pronouns.generator?.enabled || !this.config.pronouns.generator.slashes) {
            return null;
        }

        let chunks;
        if (Array.isArray(this.config.pronouns.generator.slashes)) {
            chunks = this.config.pronouns.generator.slashes.map((m: string) => this.morphemes[m]);
        } else {
            chunks = Object.values(this.morphemes);
        }
        chunks = chunks.map((chunk: string | null): string => {
            if (chunk === null) {
                return '~';
            } else if (chunk === '') {
                // use an extra space because double slashes get replaced by a single one during a request
                return ' ';
            } else {
                return escapeControlSymbols(chunk)!;
            }
        });

        if (this.plural) {
            chunks.push(`:${translator.translate('pronouns.slashes.plural')}`);
        }
        if (this.pluralHonorific) {
            chunks.push(`:${translator.translate('pronouns.slashes.pluralHonorific')}`);
        }
        if (this.description && !Array.isArray(this.description)) {
            const escapedDescription = escapeControlSymbols(this.description);
            chunks.push(`:${translator.translate('pronouns.slashes.description')}=${escapedDescription}`);
        }

        // encode a trailing space so that it does not get removed during a request
        return chunks.join('/').replace(/ $/, encodeURI(' '));
    }

    static from(data: (string | null)[], config: ConfigWithEnabled<'pronouns'>): Pronoun | null {
        if (!data) {
            return null;
        }

        let extraFields = 1; // description

        if (config.locale === 'pl') {
            try {
                if (['0', '1'].includes(data[data.length - 1]!)) {
                    data.push(''); // description
                }

                if (data.length === 22) {
                    data.splice(2, 0, data[4]);
                    data.splice(8, 0, data[8]);
                    data.splice(8, 0, data[8]);
                } else if (data.length === 23) {
                    data.splice(2, 0, data[4]);
                    data.splice(8, 0, data[8]);
                } else if (data.length === 24) {
                    data.splice(2, 0, data[4]);
                }

                if (data.length < 30) {
                    data = [
                        data[0],
                        data[1],
                        // g
                        data[2],
                        data[1],
                        data[1]!.replace(/^je/, 'nie'),
                        // d
                        data[4]!.replace(/^je/, ''),
                        data[4],
                        data[4]!.replace(/^je/, 'nie'),
                        // a
                        data[5]!.replace(/^je/, ''),
                        data[5],
                        data[5]!.replace(/^je/, 'nie'),
                        // rest
                        ...data.slice(6),
                    ];
                }

                if (data.length < 31) {
                    data = [
                        ...data.slice(0, data.length - 8),
                        data[data.length - 8],
                        ...data.slice(data.length - 8),
                    ];
                }
            } catch {
                return null;
            }
        }

        if (config.pronouns.plurals) {
            extraFields += 1;
            if (![0, 1].includes(parseInt(data[config.pronouns.morphemes.length]!))) {
                return null;
            }
            if (config.pronouns.honorifics) {
                extraFields += 1;
                if (![0, 1].includes(parseInt(data[config.pronouns.morphemes.length + 1]!))) {
                    return null;
                }
            }
        }

        if (data.length === config.pronouns.morphemes.length + extraFields - 1) {
            data.push(''); // description
        }

        if (data.length !== config.pronouns.morphemes.length + extraFields ||
            data[0]!.length === 0 ||
            data[data.length - 1]!.length > Pronoun.DESCRIPTION_MAXLENGTH ||
            data.slice(1, data.length - extraFields).filter((s) => s !== null && s.length > 24).length
        ) {
            return null;
        }

        const m: Record<string, string> = {};
        for (const i in config.pronouns.morphemes) {
            m[config.pronouns.morphemes[parseInt(i)]] = data[parseInt(i)]!;
        }

        return new Pronoun(
            config,
            'custom',
            `${m[config.pronouns.morphemes[0]]}/${m[config.pronouns.morphemes[1]]}`,
            data[data.length - 1]!,
            false,
            m,
            config.pronouns.plurals ? parseInt(data[config.pronouns.morphemes.length]!) === 1 : false,
            config.pronouns.honorifics ? parseInt(data[config.pronouns.morphemes.length + 1]!) === 1 : false,
            [],
            '__generator__',
            false,
        );
    }
}

export class InterchangeablePronoun {
    kind: Extract<PronounKind, 'interchangeable'> = 'interchangeable';
    memberPronouns: readonly Pronoun[];

    constructor(memberPronouns: Pronoun[]) {
        this.memberPronouns = memberPronouns;
    }

    get canonicalName(): string {
        return this.memberPronouns.map((memberPronoun) => memberPronoun.canonicalName).join('&');
    }

    description(glue: string): string {
        return this.memberPronouns.map((memberPronoun) => memberPronoun.description).join(glue);
    }

    name(glue: string): string {
        return this.memberPronouns.map((memberPronoun) => memberPronoun.name()).join(glue);
    }

    toMorphemeValues(counter = 0): MorphemeValues {
        return this.getMemberPronounForCounter(counter).toMorphemeValues(Math.floor(counter / this.memberPronouns.length));
    }

    toExampleValues(counter = 0): ExampleValues {
        return {
            morphemeValues: this.toMorphemeValues(counter),
            kind: this.kind,
            plural: this.getMemberPronounForCounter(counter).plural,
            pluralHonorific: this.getMemberPronounForCounter(counter).pluralHonorific,
        };
    }

    getMemberPronounForCounter(counter = 0) {
        return this.memberPronouns[counter % this.memberPronouns.length];
    }
}
