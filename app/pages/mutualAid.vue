<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import type { MutualAidFlyer } from '#shared/mutualAid';
import type { User } from '#shared/user';
import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.mutualAid),
});

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('mutualAid.header'),
    description: translator.translateList('mutualAid.description')[0],
}, translator);

const config = useConfig();

const SECTION_ICONS = {
    crowdfunding: 'piggy-bank',
    research: 'poll-people',
    bulletin: 'thumbtack',
};

const fixtures: Record<string, MutualAidFlyer[]> = {
    crowdfunding: [
        {
            id: '01KGTJY1C0AT89CGQJ3W8DRG8W',
            category: 'crowdfunding',
            title: 'Loren Kamrat / Protect This Doll – Daj Jej Na Tranzycję',
            content: 'Cześć mam na imię Loren, urodziłam się w 2002 roku, rozpoczęłam przyjmować hormony w 2023 roku, a pół roku później udało mi się zmienić imię w urzędzie. Dla każdego tranzycja to jest inna historia, inny zestaw doświadczeń, niemniej jest to droga wyboista – pełna wzlotów i upadków, euforii i frustracji. Dzięki, że to czytasz! A teraz proszę, dotrzyj do końca.',
            link: new URL('https://zrzutka.pl/9hspdw'),
            expiresAt: new Date(2026, 4, 7),
            user: { username: 'loren' } as User,
            reactions: {
                known: 22,
                gave: 105,
                suspicious: 1,
            },
        },
    ],
    research: [
        {
            id: '01KKQ97XC05MF7TYP915PF8EMW',
            category: 'research',
            title: 'Ankieta dla osób niebinarnych w Polsce',
            content: 'Cześć! Nazywam się Alex i jestem studentką psychologii na Uniwersytecie Warszawskim. Obecnie prowadzę badania dotyczące doświadczeń osób niebinarnych w Polsce i ich wpływu na zdrowie psychiczne. Twoja anonimowa odpowiedź na tę ankietę pomoże mi lepiej zrozumieć te kwestie i przyczynić się do poprawy wsparcia dla społeczności niebinarnej.',
            link: new URL('https://forms.gle/abcd1234efgh5678'),
            expiresAt: new Date(2026, 5, 15),
            user: { username: 'alex' } as User,
            reactions: {
                filled: 13,
                suspicious: 0,
            },
        },
        {
            id: '01KNT44QR05BDESBF8WMMMG07B',
            category: 'research',
            title: 'Badanie nad doświadczeniami osób transpłciowych w miejscu pracy',
            content: 'Hej! Jestem Jordan, doktorantem na Uniwersytecie Jagiellońskim, i prowadzę badania nad doświadczeniami osób transpłciowych w miejscu pracy w Polsce. Celem mojego badania jest zrozumienie wyzwań, z jakimi borykają się osoby transpłciowe w środowisku zawodowym, oraz identyfikacja strategii, które mogą poprawić ich sytuację. Twoja anonimowa odpowiedź na tę ankietę będzie niezwykle cenna dla mojego badania.',
            link: new URL('https://forms.gle/wxyz9876uvwx5432'),
            expiresAt: new Date(2026, 6, 10),
            user: { username: 'jordan' } as User,
            reactions: {
                filled: 8,
                suspicious: 0,
            },
        },
    ],
    bulletin: [
        {
            id: '01KQTG2PR040WNN6AY4PXKNS7D',
            category: 'bulletin',
            title: 'Poszukiwane osoby wolontariackie do pomocy przy organizacji wydarzenia LGBTQ+',
            content: 'Cześć! Organizujemy wydarzenie wspierające społeczność LGBTQ+ w naszym mieście i szukamy wolontariuszy, którzy pomogą nam w różnych zadaniach, takich jak rejestracja uczestników, koordynacja działań podczas wydarzenia oraz pomoc logistyczna. Jeśli jesteś zainteresowany/a wsparciem nas i spędzeniem czasu w świetnym towarzystwie, prosimy o kontakt!',
            link: new URL('mailto:foobar@example.com'),
            expiresAt: new Date(2026, 7, 5),
            user: { username: 'eventorg' } as User,
            reactions: {
                like: 12,
                suspicious: 0,
            },
        },
    ],
};
</script>

<template>
    <Page v-if="config.mutualAid?.enabled" wide>
        <div class="container">
            <CommunityNav/>
        </div>

        <h2>
            <Icon v="hand-holding-heart" />
            <T>mutualAid.header</T>
        </h2>

        <section>
            <T>mutualAid.description</T>
        </section>

        <section class="row">
            <div v-for="(sectionIcon, section) in SECTION_ICONS" :key="section" class="col-12 col-lg-4">
                <h3>
                    <Icon :v="sectionIcon" />
                    <T>mutualAid.{{ section }}.header</T>
                </h3>
                <p>
                    <T>mutualAid.{{ section }}.description</T>
                </p>
                <MutualAidFlyer v-for="flyer in fixtures[section]" :key="flyer.id" :flyer="flyer" />
                <p class="text-center">
                    <button type="button" class="btn btn-primary">
                        <Icon v="plus-circle" />
                        <T>mutualAid.add.action</T>
                    </button>
                </p>
            </div>
        </section>
    </Page>
</template>
