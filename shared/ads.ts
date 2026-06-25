import type { LocaleCode } from '~~/locale/locales.ts';

export const ENABLED_ADS_PROVIDERS = {
    'Publift': 'publift',
    // 'Geniee': 'geniee',
    // 'AdPushup': 'pushup',
    'None': 'none',
    'Reset (random)': null,
};

interface Ad {
    enabled: boolean;
    locale?: LocaleCode | null;
    countries?: string[];
    image: string;
    placeholders: string[];
    link: string;
    display: string;
    alt: string;
    chance?: number;
}

export type AdsInternal = Record<string, (Ad & { chance: number })[]>;

export const adPlaceholders = {
    'header': { slotId: '22990353741', name: '71161633/PRNNSPG_pronounspage/header' },

    'content-0': { slotId: '22990470028', name: '71161633/PRNNSPG_pronounspage/incontent_1' },
    'content-1': { slotId: '22990353738', name: '71161633/PRNNSPG_pronounspage/incontent_2' },
    'content-footer': { slotId: '22990470040', name: '71161633/PRNNSPG_pronounspage/blog_footer' },
    'content-mobile-0': { slotId: '22990353744', name: '71161633/PRNNSPG_pronounspage/mrec_1' },
    'content-mobile-1': { slotId: '22990470043', name: '71161633/PRNNSPG_pronounspage/mrec_2' },
    'content-mobile-2': { slotId: '22990470046', name: '71161633/PRNNSPG_pronounspage/mrec_3' },

    'aside-left': { slotId: '22990470034', name: '71161633/PRNNSPG_pronounspage/vrec_lhs', sticky: true },
    'aside-right': { slotId: '22990470031', name: '71161633/PRNNSPG_pronounspage/vrec_rhs', sticky: true },

    'footer': { slotId: '22990470037', name: '71161633/PRNNSPG_pronounspage/footer' },
};

export const prepareAdsInternal = (locale: LocaleCode, adsInternal: Ad[], userCountry?: string | null): AdsInternal => {
    const adsInternalPerPlaceholder: Record<string, (Ad & { chance: number })[]> = {};
    for (const ad of adsInternal) {
        const rightLocale = ad.locale === null || ad.locale === locale;
        const rightCountry = !ad.countries || (!!userCountry && ad.countries.includes(userCountry));
        if (!ad.enabled || !rightLocale || !rightCountry) {
            continue;
        }

        for (const placeholder of ad.placeholders) {
            if (!Object.hasOwn(adsInternalPerPlaceholder, placeholder)) {
                adsInternalPerPlaceholder[placeholder] = [];
            }
            adsInternalPerPlaceholder[placeholder].push({ chance: 0.1, ...ad });
        }
    }

    return adsInternalPerPlaceholder;
};
