import assert from 'node:assert';
import fs from 'node:fs';

import type { LocaleObject, Directions } from '@nuxtjs/i18n';
import YAML from 'yaml';

interface LocaleCodeMap<C extends string = string> {
    iso639_3: C;
    wals?: string;
    itef?: string;
}

interface LocaleMisc {
    dir?: Directions;
    nativeName?: string;
    region?: string;
    script?: string;
    variant?: string;
}

export interface LocaleInit<C extends string = string> {
    code: LocaleCodeMap<C>;
    name: string;
    nameEnglish: string;
    url: string;
    published: boolean;
    symbol: string;
    family: string;
    extra?: string | null;
    misc?: LocaleMisc;
}

export interface LocaleInterface<C extends string = string> extends LocaleInit<C> {
    fullName: string;
    i18nLocale: LocaleObject<C>;
    config: Record<string, unknown>;
    matches(filter: string): boolean;
}

export class Locale<C extends string = string> implements LocaleInterface<C> {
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
            code: this.code.iso639_3,
            name: this.nameEnglish,
            file: `${this.code.iso639_3}.yaml`,
            dir: this.misc?.dir ?? 'ltr',
            language: this.code.itef ?? this.code.iso639_3,
            domain: this.url.replace(/^https?:\/\//, ''),
        } as LocaleObject<C>;
    }

    get config(): Record<string, unknown> {
        const configPath = `./configs/${this.code.iso639_3}.yaml`;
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
            this.code.iso639_3,
            this.code.wals ?? '',
            this.code.itef ?? '',
        ].some((value) => value.toLocaleLowerCase().includes(filterNormalised));
    }
}
