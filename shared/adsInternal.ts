interface Ad {
    enabled: boolean;
    locale?: string | null;
    image: string;
    placeholders: string[];
    link: string;
    display: string;
    alt: string;
    chance?: number;
}

export const adsInternal: Ad[] = [
    {
        enabled: true,
        locale: 'en',
        image: 'bobi-adulting-hoodie-vt.png',
        placeholders: ['aside-left', 'aside-right'],
        link: 'https://bobi.wtf/clothing/169-3821-adulting-hoodie.html#/2-size-s/20-color-black',
        display: 'd-none d-md-block',
        alt: 'Six seven! Because adulting be like: NOPE! BOBI! Click before adulthood finds you again!',
    },
    {
        enabled: true,
        locale: 'en',
        image: 'bobi-adulting-tote-vt.png',
        placeholders: ['aside-left', 'aside-right'],
        link: 'https://bobi.wtf/accessories/171-3883-adulting-eco-tote-bag.html#/20-color-black',
        display: 'd-none d-md-block',
        alt: 'Six seven! Because adulting be like: NOPE! BOBI! Click before adulthood finds you again!',
    },
];

export default (locale: string): Record<string, (Ad & { chance: number })[]> => {
    const adsInternalPerPlaceholder: Record<string, (Ad & { chance: number })[]> = {};
    for (const ad of adsInternal) {
        const rightLocale = ad.locale === null || ad.locale === locale;
        if (!ad.enabled || !rightLocale) {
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
