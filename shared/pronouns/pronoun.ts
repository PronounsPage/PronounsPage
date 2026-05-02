import { buildDict, escapeControlSymbols } from '#shared/helpers.ts';
import type { ExampleValues } from '#shared/language/examples.ts';
import type { MorphemeValues } from '#shared/language/morphemes.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { ConfigWithEnabled } from '~~/locale/config.ts';

function clone<T extends object>(mainObject: T): T {
    const objectCopy = {} as T;
    for (const [key, value] of Object.entries(mainObject)) {
        objectCopy[key as keyof T] = value;
    }
    return objectCopy;
}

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
    pronoun?: Pronoun;
}

export class Pronoun {
    config: ConfigWithEnabled<'pronouns'>;
    canonicalName: string;
    description: string | string[];
    normative: boolean;
    morphemes: Record<string, string | null>;
    pronunciations: Record<string, string | null>;
    plural: boolean[];
    pluralHonorific: boolean[];
    aliases: string[];
    history: string;
    pronounceable: boolean;
    thirdForm: string | null;
    smallForm: string | null;
    sourcesInfo: string | null;
    hidden: boolean;
    nullPronoun: boolean;
    static DESCRIPTION_MAXLENGTH = 64;

    constructor(
        config: ConfigWithEnabled<'pronouns'>,
        canonicalName: string,
        description: string | string[],
        normative: boolean,
        morphemes: Record<string, string | null>,
        plural: boolean[],
        pluralHonorific: boolean[],
        aliases: string[] = [],
        history: string = '',
        pronounceable: boolean = true,
        thirdForm: string | null = null,
        smallForm: string | null = null,
        sourcesInfo: string | null = null,
        hidden: boolean = false,
        nullPronoun: boolean = false,
    ) {
        this.config = config;
        this.canonicalName = canonicalName;
        this.description = description || '';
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
        this.nullPronoun = nullPronoun;
    }

    nameOptions(): string[] {
        const options: Set<string> = new Set();
        const optionsN = (this.morphemes[this.config.pronouns.morphemes[0]] || '').split('&');
        if (this.config.pronouns.morphemes.length === 1 || this.config.pronouns.shortMorphemes === 1) {
            return optionsN;
        }
        const optionsG: string[] = (this.morphemes[this.config.pronouns.morphemes[1]] || '').split('&');
        const optionsGAlt = this.config.pronouns.morphemes.length > 2
            ? (this.morphemes[this.config.pronouns.morphemes[2]] || '').split('&')
            : [];

        for (let i = 0; i < optionsN.length; i++) {
            const optionN = optionsN[i];
            let optionG = optionsG[i < optionsG.length - 1 ? i : optionsG.length - 1];
            if (optionN === optionG && optionsGAlt.length && this.config.pronouns.shortMorphemes !== 3) {
                optionG = optionsGAlt[i < optionsGAlt.length - 1 ? i : optionsGAlt.length - 1];
            }
            // If there is no secondary option, don't include a `/`
            let nameOption = optionG ? `${optionN}/${optionG}` : optionN;
            if (this.config.pronouns.shortMorphemes === 3) {
                let thirdForms = (this.morphemes[this.config.pronouns.morphemes[2]] || '').split('&');
                if (this.config.locale === 'ru' || this.config.locale === 'ua') {
                    thirdForms = thirdForms.map((x) => `[-${x}]`);
                }
                nameOption += `/${thirdForms[i]}`;
            } else if (this.thirdForm) {
                nameOption += `/${this.morphemes[this.thirdForm]?.split('&')[i]}`;
            }

            options.add(nameOption);
        }

        return [...options];
    }

    name(glue?: string): string {
        return this.nameOptions().join(glue);
    }

    clone(removeDescription: boolean = false): Pronoun {
        return new Pronoun(
            this.config,
            this.canonicalName,
            removeDescription ? '' : this.description,
            this.normative,
            clone(this.morphemes),
            [...this.plural],
            [...this.pluralHonorific],
            [...this.aliases],
            this.history,
            this.pronounceable,
        );
    }

    equals(other: Pronoun, ignoreBaseDescription = false): boolean {
        return this.toString() === other.clone(ignoreBaseDescription).toString();
    }

    merge(other: Pronoun): Pronoun {
        const descriptionA = Array.isArray(this.description) ? this.description : [this.description];
        const descriptionB = Array.isArray(other.description) ? other.description : [other.description];
        const config = this.config;
        return new Pronoun(
            this.config,
            `${this.canonicalName}&${other.canonicalName}`,
            [...descriptionA, ...descriptionB],
            this.normative && other.normative,
            buildDict(function* (that, other) {
                for (const morpheme of config.pronouns.morphemes) {
                    yield [morpheme, `${that.morphemes[morpheme] || ''}&${other.morphemes[morpheme] || ''}`];
                    // yield [morpheme, buildMorpheme(that.morphemes[morpheme], that.plural) + '&' + buildMorpheme(other.morphemes[morpheme], other.plural)]
                }
            }, this, other),
            [...this.plural, ...other.plural],
            [...this.pluralHonorific, ...other.pluralHonorific],
            [],
            '',
            false,
        );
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
            kind: this.nullPronoun ? 'null' : undefined,
            plural: this.isPlural(counter),
            pluralHonorific: this.isPluralHonorific(counter),
        };
    }

    isPlural(counter = 0): boolean {
        return this.plural[counter % this.plural.length];
    }

    isPluralHonorific(counter = 0): boolean {
        return this.pluralHonorific[counter % this.pluralHonorific.length];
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
            elements.push(this.plural.map((p) => p ? 1 : 0).join(''));
            if (this.config.pronouns.honorifics) {
                elements.push(this.pluralHonorific.map((p) => p ? 1 : 0).join(''));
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

        if (this.plural[0]) {
            chunks.push(`:${translator.translate('pronouns.slashes.plural')}`);
        }
        if (this.pluralHonorific[0]) {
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
            `${m[config.pronouns.morphemes[0]]}/${m[config.pronouns.morphemes[1]]}`,
            data[data.length - 1]!,
            false,
            m,
            config.pronouns.plurals ? data[config.pronouns.morphemes.length]!.split('').map((p) => parseInt(p) === 1) : [false],
            config.pronouns.honorifics ? data[config.pronouns.morphemes.length + 1]!.split('').map((p) => parseInt(p) === 1) : [false],
            [],
            '__generator__',
            false,
        );
    }
}
