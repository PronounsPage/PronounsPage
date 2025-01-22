// TODO: replace with more concrete type

export interface TranslationPart {
    [key: string]: string | string[] | TranslationPart | undefined;
}

export interface Translations extends TranslationPart {
    title?: string;
    domain?: string;
    description?: string;
    home?: TranslationPart;
    pronouns?: TranslationPart & {
        examples?: TranslationPart;
        alt?: TranslationPart;
        null?: TranslationPart;
        emoji?: TranslationPart;
        any?: TranslationPart;
        ask?: TranslationPart;
        slashes?: TranslationPart;
    };
    pronunciation?: TranslationPart;
    sources?: TranslationPart;
    nouns?: TranslationPart;
    community?: TranslationPart;
    inclusive?: TranslationPart;
    terminology?: TranslationPart;
    faq?: TranslationPart & {
        questions?: { [key: string]: {
            question?: string;
            answer?: string[];
        }; };
    };
    links?: TranslationPart;
    people?: TranslationPart;
    english?: TranslationPart;
    contact?: TranslationPart;
    workshops?: TranslationPart;
    support?: TranslationPart;
    user?: TranslationPart;
    profile?: TranslationPart;
    share?: TranslationPart;
    crud?: TranslationPart;
    search?: TranslationPart;
    footer?: TranslationPart;
    notFound?: TranslationPart;
    authRequired?: TranslationPart;
    confirm?: TranslationPart;
    terms?: TranslationPart;
    privacy?: TranslationPart;
    admin?: TranslationPart;
    table?: TranslationPart;
    api?: TranslationPart;
    quotation?: TranslationPart;
    localise?: TranslationPart;
    images?: TranslationPart;
    error?: TranslationPart;
    captcha?: TranslationPart;
    mode?: TranslationPart;
    ban?: TranslationPart;
    report?: TranslationPart;
    translationMode?: TranslationPart;
    flags?: TranslationPart;
    flags_alt?: TranslationPart;
    calendar?: TranslationPart & {
        months?: { [key in 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12]: string; };
        dates?: { [key in 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12]: string; };
        events?: { [key: string]: string };
    };
    supportBanner?: TranslationPart;
    seo?: TranslationPart;
    form?: TranslationPart;
}
