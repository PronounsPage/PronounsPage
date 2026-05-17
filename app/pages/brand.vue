<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import useSimpleHead from '../composables/useSimpleHead.ts';

import { colours } from '#shared/opinions.ts';
import PropertyDisplay from '~/components/PropertyDisplay.vue';

const fonts = [
    {
        label: 'Headings',
        class: 'h5',
    },
    {
        label: 'Text',
        class: '',
    },
];

const formatFont = (value: string): string => value.split(',')[0].replaceAll('"', '');

const graphColours = ['#c71585', '#8b0f7a', '#15c79c'];
const accentColours = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark', 'light'];

const formatHex = (value: string): string => {
    return parseInt(value.trim()).toString(16)
        .padStart(2, '0');
};

const rgbToHex = (rgb: string): string => {
    if (!rgb.startsWith('rgb(')) {
        return rgb;
    }
    const [r, g, b] = rgb.replace(/^rgb\(/, '').replace(/\)$/, '')
        .split(',');
    return `#${formatHex(r)}${formatHex(g)}${formatHex(b)}`;
};

interface Image {
    label: string;
    links: Record<string, string>;
    meaning?: string | { name: string };
    warning?: string;
}

const config = useConfig();
const images: Image[] = [
    {
        label: 'Project logo',
        links: {
            '/logo/logo-primary.svg': 'Magenta',
            '/logo/logo.svg': 'Black',
            '/logo/logo-light.svg': 'White',
        },
        meaning: 'https://en.pronouns.page/logo',
    },
    {
        label: 'Team logo',
        links: {
            [`/img/${config.locale}/logo/logo-full-path.svg`]: 'SVG',
            [`/img/${config.locale}/logo/logo-full.png`]: 'PNG',
        },
        meaning: { name: 'team' },
        warning: 'This logo might be different in other language versions.',
    },
    {
        label: 'Background',
        links: {
            '/bg.png': 'Light',
            '/bg-dark.png': 'Dark',
        },
    },
    {
        label: 'Background',
        links: {
            '/bg-gradient.png': 'Gradient',
        },
    },
];

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: translator.translate('contact.contribute.design.header'),
}, translator);

const getPrimaryUri = (links: Record<string, string>) => {
    return Object.entries(links)[0][0];
};
</script>

<template>
    <Page ref="page">
        <h2>
            <Icon v="palette" />
            <T>contact.contribute.design.header</T>
        </h2>

        <p>
            Even though we're not a commercial project, the concept of <strong>brand identity</strong>
            is still very important! Sticking to a few (flexible) rules lets us stay <strong>consistent and recognisable</strong>.
            If you're a contributor creating some kind of visual content for the project,
            here's a bunch of <strong>guidelines and assets</strong> that you might find useful:
        </p>

        <section>
            <h3>Values and mission</h3>

            <p>
                We're a queer collective – and that guides everything we do.
                Whatever you create, please keep <nuxt-link :to="{ name: 'team' }">our mission</nuxt-link>
                and <a href="https://en.pronouns.page/blog/we-are-inclusive">our values</a> in mind.
                Make things inclusive and accessible!
            </p>
        </section>

        <section>
            <h3>Tone</h3>

            <p>
                Try to find a good <strong>balance</strong>.
                Remember your audience: which language(s) to use,
                what tone to use, how detailed to get – it all depends on who you're talking to.
            </p>

            <p>
                We're a grassroots initiative built on voluntary cooperation –
                so let's not sound like a huge faceless corporation.
                Keep it <strong>casual, but professional</strong>.
            </p>

            <p>
                Be <strong>kind, warm and friendly</strong> – but when it comes to defending our community
                from hate and discrimination, being <strong>fierce and snarky</strong> is the way to go.
            </p>

            <p>
                Even though our approach to language is <strong>revolutionary</strong> and rejecting “authorities”
                on how queer people are allowed to express ourselves, it doesn't mean we can be sloppy, inaccurate or click-baity.
                Our content should be <strong>factual, rational</strong> and applying academic rigour when necessary.
            </p>
        </section>

        <section>
            <h3>Fonts</h3>
            <ul>
                <li v-for="font in fonts" :key="font.label" :class="font.class">
                    <strong>{{ font.label }}:</strong>
                    <PropertyDisplay property="font-family" :format="formatFont" />
                </li>
                <li class="small">
                    ⚠️
                    We might be using different fonts for non-Latin scripts.
                    Please check this page in the relevant language version.
                </li>
            </ul>
        </section>

        <section>
            <h3>Symbols</h3>
            <ul>
                <li>
                    <strong>Icons:</strong>
                    <a href="https://fontawesome.com/v5/search?o=r&s=light&f=classic" target="_blank" rel="noopener">
                        <Icon v="external-link-alt" class="small" />
                        FontAwesome v5
                    </a>
                    (light)
                </li>
                <li>
                    <strong>Emoji:</strong>
                    <a href="https://fonts.google.com/noto/specimen/Noto+Color+Emoji" target="_blank" rel="noopener">
                        <Icon v="external-link-alt" class="small" />
                        Noto Color Emoji
                    </a>
                </li>
                <li>
                    <a href="https://simpleicons.org/?q=pronounspage" target="_blank" rel="noopener">
                        <Icon v="external-link-alt" class="small" />
                        Simple Icons
                    </a>
                    – a brand icon library that includes our logo
                </li>
            </ul>
        </section>

        <section>
            <h3>Colours</h3>
            <div class="d-flex border rounded mb-3">
                <div
                    v-for="colour in graphColours"
                    :key="colour"
                    class="text-center p-2 flex-grow-1 text-white"
                    :style="`background-color: ${colour}`"
                >
                    {{ colour }}
                </div>
            </div>
            <div ref="accentColoursElement" class="d-flex border rounded mb-3">
                <div
                    v-for="name in accentColours"
                    :key="name"
                    :class="['text-center', 'p-2', 'flex-grow-1', `text-bg-${name}`]"
                >
                    <strong>{{ name }}</strong>
                    <br>
                    <PropertyDisplay property="background-color" :format="rgbToHex" />
                </div>
            </div>
            <div class="d-flex border rounded mb-3">
                <div
                    v-for="name in colours"
                    :key="name"
                    :class="['text-center', 'p-2', 'flex-grow-1', `colour-${name}`]"
                >
                    <strong>{{ name || 'default' }}</strong>
                    <br>
                    <PropertyDisplay property="color" :format="rgbToHex" />
                </div>
            </div>

            Colours might differ between light and dark mode to ensure appropriate contrast.
            <div class="text-center">
                <ModeSwitch />
            </div>
        </section>

        <section>
            <h3>Images</h3>
            <div class="row">
                <div v-for="{ label, links, meaning, warning } in images" :key="label" class="col-6 col-lg-3 mb-3">
                    <div class="card">
                        <img
                            :src="getPrimaryUri(links)"
                            class="w-100 card-img-top"
                            style="background-color: #f8f9fa;"
                            :alt="label"
                        >
                        <div class="card-body">
                            <p class="h5">
                                {{ label }}
                            </p>
                            <a
                                v-for="(linkLabel, uri) in links"
                                :key="linkLabel"
                                :href="uri"
                                target="_blank"
                                rel="noopener"
                                download
                                class="btn btn-sm btn-outline-primary m-1"
                            >
                                <Icon v="cloud-download" />
                                {{ linkLabel }}
                            </a>
                        </div>
                        <div v-if="meaning" class="card-footer small">
                            <nuxt-link :to="meaning">
                                <Icon v="arrow-right" />
                                Meaning
                            </nuxt-link>
                        </div>
                        <div v-if="warning" class="card-footer small">
                            ⚠️ {{ warning }}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </Page>
</template>
