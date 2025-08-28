import assert from 'node:assert';
import fs from 'node:fs';

import type { LocaleObject, Directions } from '@nuxtjs/i18n';
import YAML from 'yaml';

type Nullable<Base> = Base | null | undefined;

interface LocaleCodeMap<C extends string> {
    /** ISO 639-1 code */
    iso639_1: C;
    /** ISO 639-2 code */
    iso639_2?: Nullable<string>;
    /** ISO 639-3 code */
    iso639_3?: Nullable<string>;
    /** WALS code */
    wals?: Nullable<string>;
    /** IETF code */
    itef?: Nullable<string>;
}

interface LocaleMisc {
    /** Text direction */
    dir?: Directions;
    /** Region */
    region?: Nullable<string>;
    /** Script */
    script?: Nullable<string>;
    /** Variant */
    variant?: Nullable<string>;
}

export interface LocaleInit<C extends string> {
    /** Language codes */
    code: LocaleCodeMap<C>;
    /** Language name (localized) */
    name: string;
    /** Language name (in English) */
    nameEnglish: string;
    /** URL of the localization */
    url: string;
    /** Whether the localization is published */
    published: boolean;
    /** Symbol used for the localization */
    symbol: string;
    /** Language family */
    family: string;
    /** Extra information about the localization */
    extra?: string | null;
    /** Miscellaneous information */
    misc?: LocaleMisc;
}

export interface LocaleInterface<C extends string> extends LocaleInit<C> {
    /** Full name of the localization */
    fullName: string;
    /** i18n locale object */
    i18nLocale: LocaleObject<C>;
    /** Configuration object loaded from YAML file */
    config: Record<string, unknown>;
    /** Check if the locale matches a given filter string */
    matches(filter: string): boolean;
}

export class Locale<C extends string> implements LocaleInterface<C> {
    code: LocaleCodeMap<C>;
    name: string;
    nameEnglish: string;
    url: string;
    published: boolean;
    symbol: string;
    family: string;
    extra: string | null = null;
    misc?: LocaleMisc;
    constructor(init: LocaleInit<C>) {
        this.code = init.code;
        this.name = init.name;
        this.nameEnglish = init.nameEnglish;
        this.url = init.url;
        this.published = init.published;
        this.symbol = init.symbol;
        this.family = init.family;
        this.extra = init.extra ?? null;
        this.misc = init.misc;
    }

    get fullName(): string {
        return this.extra ? `${this.name} (${this.extra})` : this.name;
    }

    get i18nLocale() {
        return {
            code: this.code.iso639_1,
            name: this.nameEnglish,
            file: `${this.code.iso639_1}.yaml`,
            dir: this.misc?.dir ?? 'ltr',
            language: this.code.itef ?? this.code.iso639_1,
            domain: this.url.replace(/^https?:\/\//, ''),
        } as LocaleObject<C>;
    }

    get config(): Record<string, unknown> {
        const configPath = `./configs/${this.code.iso639_1}.yaml`;
        assert(fs.existsSync(configPath));
        const file = fs.readFileSync(configPath, 'utf8');
        return YAML.parse(file) as Record<string, unknown>;
    }

    matches(filter: string): boolean {
        const filterNormalised = filter.toLocaleLowerCase();

        return [
            this.name,
            this.nameEnglish,
            this.extra ?? '',
            this.code.iso639_1,
            this.code.iso639_2 ?? '',
            this.code.iso639_3 ?? '',
            this.code.wals ?? '',
            this.code.itef ?? '',
        ].some((value) => value.toLocaleLowerCase().includes(filterNormalised));
    }
}
