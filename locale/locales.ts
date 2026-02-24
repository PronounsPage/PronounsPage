export type LocaleCode =
    | '_'
    | 'de'
    | 'es'
    | 'eo'
    | 'en'
    | 'et'
    | 'fo'
    | 'fr'
    | 'ga'
    | 'gl'
    | 'he'
    | 'hu'
    | 'it'
    | 'lad'
    | 'hbs'
    | 'nl'
    | 'nb'
    | 'nn'
    | 'no'
    | 'pl'
    | 'pt'
    | 'ro'
    | 'sv'
    | 'tr'
    | 'vi'
    | 'ar'
    | 'ru'
    | 'ua'
    | 'ja'
    | 'ko'
    | 'yi'
    | 'zh'
    | 'tok';

export class LocaleDescription {
    constructor(
        public readonly code: LocaleCode,
        public readonly walsCode: string | null,
        public readonly name: string,
        public readonly nameEnglish: string,
        public readonly url: string,
        public readonly published: boolean,
        public readonly symbol: string,
        public readonly family: string,
        public readonly extra: string | null = null,
    ) {
    }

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

        return [this.name, this.nameEnglish, this.extra ?? '', this.code, this.walsCode ?? '']
            .some((value) => value.toLocaleLowerCase().includes(filterNormalised));
    }
}

const locales = [
    new LocaleDescription('_', null, 'Base', 'Base', 'https://pronouns.page', false, '_', 'germanic'),
    new LocaleDescription('de', 'ger', 'Deutsch', 'German', 'https://pronomen.net', true, 'ß', 'germanic'),
    new LocaleDescription('es', 'spa', 'Español', 'Spanish', 'https://pronombr.es', true, 'ñ', 'romance'),
    new LocaleDescription('eo', null, 'Esperanto', 'Esperanto', 'https://pronomejo.net', true, 'ĥ', 'constructed'),
    new LocaleDescription('en', 'eng', 'English', 'English', 'https://en.pronouns.page', true, 'þ', 'germanic'),
    new LocaleDescription('et', 'est', 'Eesti keel', 'Estoanian', 'https://et.pronouns.page', true, 'õ', 'finnish'),
    new LocaleDescription('fo', 'far', 'Føroyskt', 'Faroese', 'https://fornovn.fo', true, 'ð', 'germanic'),
    new LocaleDescription('fr', 'fre', 'Français', 'French', 'https://pronoms.fr', true, 'ç', 'romance'),
    new LocaleDescription('ga', 'gle', 'Gaeilge', 'Irish', 'https://ga.pronouns.page', false, 'á', 'celtic'),
    new LocaleDescription('gl', 'glc', 'Galego', 'Galician', 'https://gl.pronouns.page', false, 'ñ', 'romance'),
    new LocaleDescription('he', 'heb', 'עברית', 'Hebrew', 'https://he.pronouns.page', false, 'ע', 'semitic'),
    new LocaleDescription('hu', 'hun', 'Magyar', 'Hungarian', 'https://hu.pronouns.page', false, 'ő', 'uralic'),
    new LocaleDescription('it', 'ita', 'Italiano', 'Italian', 'https://pronom.it', true, 'à', 'romance'),
    new LocaleDescription('lad', 'lno', 'Ladino', 'Ladin', 'https://lad.pronouns.page', true, 'ny', 'romance', 'Djudezmo'),
    new LocaleDescription('hbs', 'hbs', 'Naški', 'BCMS', 'https://hbs.pronouns.page', false, 'ć', 'slavic', 'BCMS'),
    new LocaleDescription('nl', 'dut', 'Nederlands', 'Dutch', 'https://nl.pronouns.page', true, 'ĳ', 'germanic'),
    new LocaleDescription('nb', 'nor', 'Norsk', 'Norwegian', 'https://nb.pronouns.page', true, 'æ', 'germanic', 'Bokmål'),
    new LocaleDescription('nn', 'nor', 'Norsk', 'Norwegian', 'https://nn.pronouns.page', true, 'æ', 'germanic', 'Nynorsk'),
    new LocaleDescription('pl', 'pol', 'Polski', 'Polish', 'https://zaimki.pl', true, 'ą', 'slavic'),
    new LocaleDescription('pt', 'por', 'Português', 'Portuguese', 'https://pt.pronouns.page', true, 'ã', 'romance'),
    new LocaleDescription('ro', 'rom', 'Română', 'Romanian', 'https://ro.pronouns.page', true, 'ă', 'romance'),
    new LocaleDescription('sv', 'swe', 'Svenska', 'Swedish', 'https://sv.pronouns.page', true, 'å', 'germanic'),
    new LocaleDescription('tr', 'tur', 'Türkçe', 'Turkish', 'https://tr.pronouns.page', true, 'ğ', 'turkic'),
    new LocaleDescription('vi', 'vie', 'Tiếng Việt', 'Vietnamese', 'https://vi.pronouns.page', true, 'ớ', 'vietic'),
    new LocaleDescription('ar', 'ams', 'العربية', 'Arabic', 'https://ar.pronouns.page', true, 'ش', 'semitic', 'الفصحى'),
    new LocaleDescription('ru', 'rus', 'Русский', 'Russian', 'https://ru.pronouns.page', true, 'й', 'slavic'),
    new LocaleDescription('ua', 'ukr', 'Українська', 'Ukrainian', 'https://ua.pronouns.page', true, 'ї', 'slavic'),
    new LocaleDescription('ja', 'jpn', '日本語', 'Japanese', 'https://ja.pronouns.page', true, 'の', 'japonic'),
    new LocaleDescription('ko', 'kor', '한국어', 'Korean', 'https://ko.pronouns.page', false, '인', 'koreanic'),
    new LocaleDescription('yi', 'ydd', 'ייִדיש', 'Yiddish', 'https://yi.pronouns.page', false, 'ש', 'germanic'),
    new LocaleDescription('zh', 'mnd', '中文', 'Mandarin Chinese', 'https://zh.pronouns.page', true, '人', ''),
    new LocaleDescription('tok', null, 'toki pona', 'Toki Pona', 'https://tok.pronouns.page', false, '⊡', 'constructed'),
];

export default locales;

export const localeCodes: LocaleCode[] = locales.map((locale) => locale.code);

export const findLocaleDescription = (code: LocaleCode): LocaleDescription => {
    return locales.find((locale) => locale.code === code)!;
};
