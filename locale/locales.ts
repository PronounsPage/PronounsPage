interface LocaleData<C extends string> {
    code: C;
    name: string;
    nameEnglish: string;
    url: string;
    published: boolean;
    family: string;
    extra?: string | null;
}

const parseLocaleData = <C extends string>(
    data: LocaleData<C>,
): LocaleDescription<C> => {
    return new LocaleDescription(
        data.code,
        data.name,
        data.nameEnglish,
        data.url,
        data.published,
        data.family,
        data.extra ?? null,
    );
};

const localeData = [
    {
        code: '_',
        name: 'Base',
        nameEnglish: 'Base',
        url: 'https://pronouns.page',
        published: false,
        family: 'germanic',
    },
    {
        code: 'de',
        name: 'Deutsch',
        nameEnglish: 'German',
        url: 'https://pronomen.net',
        published: true,
        family: 'germanic',
    },
    {
        code: 'es',
        name: 'Español',
        nameEnglish: 'Spanish',
        url: 'https://pronombr.es',
        published: true,
        family: 'romance',
    },
    {
        code: 'eo',
        name: 'Esperanto',
        nameEnglish: 'Esperanto',
        url: 'https://pronomejo.net',
        published: true,
        family: 'constructed',
    },
    {
        code: 'en',
        name: 'English',
        nameEnglish: 'English',
        url: 'https://en.pronouns.page',
        published: true,
        family: 'germanic',
    },
    {
        code: 'et',
        name: 'Eesti keel',
        nameEnglish: 'Estoanian',
        url: 'https://et.pronouns.page',
        published: true,
        family: 'finnish',
    },
    {
        code: 'fo',
        name: 'Føroyskt',
        nameEnglish: 'Faroese',
        url: 'https://fornovn.fo',
        published: true,
        family: 'germanic',
    },
    {
        code: 'fr',
        name: 'Français',
        nameEnglish: 'French',
        url: 'https://pronoms.fr',
        published: true,
        family: 'romance',
    },
    {
        code: 'ga',
        name: 'Gaeilge',
        nameEnglish: 'Irish',
        url: 'https://ga.pronouns.page',
        published: false,
        family: 'celtic',
    },
    {
        code: 'gl',
        name: 'Galego',
        nameEnglish: 'Galician',
        url: 'https://gl.pronouns.page',
        published: false,
        family: 'romance',
    },
    {
        code: 'he',
        name: 'עברית',
        nameEnglish: 'Hebrew',
        url: 'https://he.pronouns.page',
        published: false,
        family: 'semitic',
    },
    {
        code: 'hu',
        name: 'Magyar',
        nameEnglish: 'Hungarian',
        url: 'https://hu.pronouns.page',
        published: false,
        family: 'uralic',
    },
    {
        code: 'it',
        name: 'Italiano',
        nameEnglish: 'Italian',
        url: 'https://pronom.it',
        published: true,
        family: 'romance',
    },
    {
        code: 'lad',
        name: 'Ladino',
        nameEnglish: 'Ladin',
        url: 'https://lad.pronouns.page',
        published: true,
        family: 'romance',
        extra: 'Djudezmo',
    },
    {
        code: 'hbs',
        name: 'Naški',
        nameEnglish: 'BCMS',
        url: 'https://hbs.pronouns.page',
        published: false,
        family: 'slavic',
        extra: 'BCMS',
    },
    {
        code: 'nl',
        name: 'Nederlands',
        nameEnglish: 'Dutch',
        url: 'https://nl.pronouns.page',
        published: true,
        family: 'germanic',
    },
    {
        code: 'nb',
        name: 'Norsk',
        nameEnglish: 'Norwegian',
        url: 'https://nb.pronouns.page',
        published: true,
        family: 'germanic',
        extra: 'Bokmål',
    },
    {
        code: 'nn',
        name: 'Norsk',
        nameEnglish: 'Norwegian',
        url: 'https://nn.pronouns.page',
        published: true,
        family: 'germanic',
        extra: 'Nynorsk',
    },
    {
        code: 'pl',
        name: 'Polski',
        nameEnglish: 'Polish',
        url: 'https://zaimki.pl',
        published: true,
        family: 'slavic',
    },
    {
        code: 'pt',
        name: 'Português',
        nameEnglish: 'Portuguese',
        url: 'https://pt.pronouns.page',
        published: true,
        family: 'romance',
    },
    {
        code: 'ro',
        name: 'Română',
        nameEnglish: 'Romanian',
        url: 'https://ro.pronouns.page',
        published: true,
        family: 'romance',
    },
    {
        code: 'sv',
        name: 'Svenska',
        nameEnglish: 'Swedish',
        url: 'https://sv.pronouns.page',
        published: true,
        family: 'germanic',
    },
    {
        code: 'tr',
        name: 'Türkçe',
        nameEnglish: 'Turkish',
        url: 'https://tr.pronouns.page',
        published: true,
        family: 'turkic',
    },
    {
        code: 'vi',
        name: 'Tiếng Việt',
        nameEnglish: 'Vietnamese',
        url: 'https://vi.pronouns.page',
        published: true,
        family: 'vietic',
    },
    {
        code: 'ar',
        name: 'العربية',
        nameEnglish: 'Arabic',
        url: 'https://ar.pronouns.page',
        published: true,
        family: 'semitic',
        extra: 'الفصحى',
    },
    {
        code: 'ru',
        name: 'Русский',
        nameEnglish: 'Russian',
        url: 'https://ru.pronouns.page',
        published: true,
        family: 'slavic',
    },
    {
        code: 'ua',
        name: 'Українська',
        nameEnglish: 'Ukrainian',
        url: 'https://ua.pronouns.page',
        published: true,
        family: 'slavic',
    },
    {
        code: 'ja',
        name: '日本語',
        nameEnglish: 'Japanese',
        url: 'https://ja.pronouns.page',
        published: true,
        family: 'japonic',
    },
    {
        code: 'ko',
        name: '한국어',
        nameEnglish: 'Korean',
        url: 'https://ko.pronouns.page',
        published: false,
        family: 'koreanic',
    },
    {
        code: 'yi',
        name: 'ייִדיש',
        nameEnglish: 'Yiddish',
        url: 'https://yi.pronouns.page',
        published: false,
        family: 'germanic',
    },
    {
        code: 'zh',
        name: '中文',
        nameEnglish: 'Mandarin Chinese',
        url: 'https://zh.pronouns.page',
        published: true,
        family: '',
    },
    {
        code: 'tok',
        name: 'toki pona',
        nameEnglish: 'Toki Pona',
        url: 'https://tok.pronouns.page',
        published: false,
        family: 'constructed',
    },
] as const satisfies readonly LocaleData<string>[];

type Macrolanguages = 'no';

export type LocaleCode = typeof localeData[number]['code'] | Macrolanguages;

export const localeCodes = localeData.map<LocaleCode>((locale) => locale.code).concat('no');

// The specific values used in the generic are needed to ensure that internally, the class knows that the `code` is a string,
// and externally, that the code will always be a LocaleCode.
export class LocaleDescription<
    Code extends string = LocaleCode,
> {
    constructor(
        public readonly code: Code,
        public readonly name: string,
        public readonly nameEnglish: string,
        public readonly url: string,
        public readonly published: boolean,
        public readonly family: string,
        public readonly extra: string | null = null,
    ) {}

    /**
    * The full name of the locale, including the extra information if available.
    *
    * @example
    * ```ts
    * const locale = new LocaleDescription('nn', 'nor', 'Norsk', 'Norwegian', 'https://nn.pronouns.page', true, 'æ', 'germanic', 'Nynorsk');
    * console.log(locale.fullName); // 'Norsk (Nynorsk)'
    * ```
    */
    get fullName(): string {
        return this.extra ? `${this.name} (${this.extra})` : this.name;
    }

    matches(filter: string): boolean {
        const filterNormalised = filter.toLocaleLowerCase();

        return [this.name, this.nameEnglish, this.extra ?? '', this.code]
            .some((value) => value.toLocaleLowerCase().includes(filterNormalised));
    }
}

const locales = localeData.map(parseLocaleData);

export default locales;

export const findLocaleDescription = (code: LocaleCode): LocaleDescription => {
    return locales.find((locale) => locale.code === code)!;
};
