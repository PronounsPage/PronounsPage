import childProcess from 'node:child_process';
import { promisify } from 'node:util';

import { resolvePath } from '@nuxt/kit';
import yamlPlugin from '@rollup/plugin-yaml';
import { defineNuxtConfig } from 'nuxt/config';

import type { Config } from './locale/config.ts';
import localeDescriptions from './locale/locales.ts';
import type { Translations } from './locale/translations.ts';
import sumlPlugin from './plugins/rollup/suml.ts';
import tsvPlugin from './plugins/rollup/tsv.ts';
import { loadSuml } from './server/loader.ts';

const exec = promisify(childProcess.exec);
const version = (await exec('git log -n 1 --pretty=format:"%H"')).stdout;

const config = await loadSuml<Config>('locale/_/config.suml');
const translations = await loadSuml<Translations>('locale/_/translations.suml');

const locale = config.locale;
const title = translations.title as string;
const description = translations.description as string;
const colour = '#C71585';

const codes = ['_', ...localeDescriptions.map((localeDescription) => localeDescription.code)];

const configByLocale: Record<string, Config> = Object.fromEntries(await Promise.all(codes.map(async (localeCode) => {
    return [localeCode, await loadSuml<Config>(`locale/${localeCode}/config.suml`)];
})));

const compilerOptions = {
    allowImportingTsExtensions: true,
    noUncheckedIndexedAccess: false,
};

const esBuildOptions = {
    supported: {
        'top-level-await': true,
    },
};

const expressManagedRoutes = [
    '/api/user/social/**',
    '/api/user/social-redirect/**',
    '/api/connect/**',
];

export default defineNuxtConfig({
    modules: [
        '@pinia/nuxt',
        '@nuxtjs/mdc',
        '@nuxtjs/plausible',
        '@vite-pwa/nuxt',
        '@nuxt/test-utils/module',
        '@nuxt/eslint',
        '@sentry/nuxt/module',
        'nuxt-auth-utils',
        'nuxt-authorization',
    ],
    devtools: {
        enabled: true,
    },
    css: [
        '~/assets/style.scss',
    ],
    vue: {
        compilerOptions: {
            whitespace: 'preserve',
        },
    },
    mdc: {
        components: {
            prose: true,
        },
    },
    runtimeConfig: {
        version,
        public: {
            domainBase: undefined as string | undefined,
            env: 'home',
            publicKey: '',
            turnstileSitekey: '',
            cloudfront: '',
            heartbeatLink: '',
            shopifyStorefrontToken: '',
            plausible: {
                // Disables automatic tracking of page views, meaning we have to do it manually
                // If it's not done manually, a privacy issue occurs, which we *do not want*
                autoPageviews: false,
            },
            sentry: {
                dsn: '',
            },
            discord: {
                clientId: '',
                redirectUri: '',
            },
        },
        discord: {
            token: '',
            clientSecret: '',
        },
    },
    // effectively disabling the feature, see: https://nuxt.com/docs/api/nuxt-config#ignoreprefix
    ignorePrefix: 'IGNORE',
    routeRules: {
        '/kanban': { redirect: { to: 'https://gitlab.com/PronounsPage/PronounsPage/-/boards', statusCode: 301 } },
        '/issues': { redirect: { to: 'https://gitlab.com/PronounsPage/PronounsPage/-/boards', statusCode: 301 } },
        '/design': { redirect: { to: '/brand', statusCode: 301 } },
        '/ulotki': { redirect: { to: 'https://drive.proton.me/urls/FDZ3VD7BJW#FHwMTpTEljhT', statusCode: 301 } },
        '/flyers': { redirect: { to: 'https://drive.proton.me/urls/FDZ3VD7BJW#FHwMTpTEljhT', statusCode: 301 } },
    },
    sourcemap: {
        client: 'hidden',
    },
    compatibilityDate: '2024-07-06',
    nitro: {
        typescript: {
            tsConfig: {
                compilerOptions: {
                    ...compilerOptions,
                    paths: {
                        '#bin/*': ['../bin/*'],
                    },
                },
                include: [
                    '../sentry.server.config.ts',
                    '../bin/**/*',
                ],
            },
        },
        rollupConfig: {
            external: [
                'canvas',
                'sharp',
            ],
            plugins: [yamlPlugin()],
        },
        esbuild: {
            options: esBuildOptions,
        },
        preset: 'node-cluster',
        storage: {
            calendar: {
                driver: 'fs-lite',
                base: 'calendar',
            },
        },
        devStorage: {
            session: {
                driver: 'fs',
                base: './.data/session',
            },
        },
    },
    serverHandlers: expressManagedRoutes.map((route) => ({
        route,
        handler: './server/index.ts',
    })),
    vite: {
        plugins: [
            sumlPlugin(),
            tsvPlugin(),
            yamlPlugin(),
        ],
        css: {
            preprocessorOptions: {
                scss: {
                    silenceDeprecations: ['import'],
                    quietDeps: true,
                },
            },
        },
        define: {
            'import.meta.env.APP_ENV': JSON.stringify(process.env.APP_ENV || process.env.NODE_ENV),
            'import.meta.env.RUN_SNAPSHOT_TESTS': JSON.stringify(process.env.RUN_SNAPSHOT_TESTS),
            'import.meta.env.VERSION': JSON.stringify(version),
        },
        resolve: {
            alias: {
                '~@fortawesome': await resolvePath('node_modules/@fortawesome'),
                '~@vuepic': await resolvePath('node_modules/@vuepic'),
                '~avris-sorter': await resolvePath('node_modules/avris-sorter'),
                '~bootstrap': await resolvePath('node_modules/bootstrap'),
            },
        },
        esbuild: esBuildOptions,
        optimizeDeps: {
            include: [
                // list dependencies which trigger “optimized dependencies changed. reloading”
                // https://github.com/nuxt/nuxt/discussions/27700
                '@floating-ui/vue',
                '@sentry/browser',
                '@vue/devtools-core',
                '@vue/devtools-kit',
                '@vuepic/vue-datepicker',
                '@vueuse/core',
                '@vueuse/router',
                'avris-columnist', // CJS
                'avris-futurus',
                'avris-sorter',
                'chart.js/auto',
                'clipboard',
                'generic-diff', // CJS
                'html2canvas',
                'jose',
                'js-base64',
                'luxon',
                'markdown-it',
                'markdown-it-mark',
                'markdown-it-sub',
                'markdown-it-sup',
                'messageformat',
                'nepali-calendar-js', // CJS
                'qr-code-styling', // CJS
                'sha1', // CJS
                'simple-icons',
                'suml', // CJS
                'ulid',
                'uuid',
                'vuedraggable', // CJS
                'zh_cn_zh_tw', // CJS
            ],
        },
        server: {
            watch: {
                ignored: ['**/test/output/**'],
            },
        },
    },
    typescript: {
        typeCheck: !!process.env.TYPE_CHECK,
        tsConfig: {
            compilerOptions,
            include: ['../locale/**/*.vue', '../test/**/*'],
        },
        nodeTsConfig: {
            compilerOptions: {
                ...compilerOptions,
                paths: {
                    '~~/*': ['../*'],
                    '#shared/*': ['../shared/*'],
                },
            },
            include: [
                '../eslint.config.ts',
                '../sentry.scripts.config.ts',
                '../vitest.config.ts',
                '../shared/types/*.d.ts',
            ],
        },
        sharedTsConfig: {
            compilerOptions,
            include: ['../locale/**/*'],
            exclude: ['../locale/**/*.vue'],
        },
    },
    postcss: {
        plugins: {
            'autoprefixer': {},
            'cssnano': {},
            'postcss-rtl': {},
        },
    },
    hooks: {
        async 'pages:extend'(routes) {
            for (const code of codes) {
                for (const subroute of configByLocale[code].nouns.subroutes || []) {
                    routes.push({
                        path: `/${encodeURIComponent(subroute)}`,
                        name: `nouns-${code}-${subroute}`,
                        file: await resolvePath(`~~/locale/${code}/nouns/${subroute}.vue`),
                    });
                }
            }
        },
        async 'nitro:config'(nitroConfig) {
            nitroConfig.publicAssets ??= [];
            nitroConfig.publicAssets.push(...(await Promise.all(codes.map(async (code) => [{
                baseURL: `/docs/${code}`,
                dir: await resolvePath(`~~/locale/${code}/docs`),
                maxAge: 0,
            }, {
                baseURL: `/img/${code}`,
                dir: await resolvePath(`~~/locale/${code}/img`),
                maxAge: 0,
            }]))).flat());
        },
    },
    auth: {
        webAuthn: true,
    },
    eslint: {
        config: {
            stylistic: {
                indent: 4,
                semi: true,
                braceStyle: '1tbs',
                arrowParens: true,
            },
        },
    },
    pwa: {
        registerType: 'autoUpdate',
        manifest: {
            name: title,
            short_name: title,
            description,
            lang: locale,
            background_color: '#ffffff',
            theme_color: colour,
            // icons generated via `pwa-assets-generator --preset minimal-2023 public/logo/logo-primary.svg`
            // see https://vite-pwa-org.netlify.app/assets-generator/cli
            icons: [
                {
                    src: 'pwa-64x64.png',
                    sizes: '64x64',
                    type: 'image/png',
                },
                {
                    src: 'pwa-192x192.png',
                    sizes: '192x192',
                    type: 'image/png',
                },
                {
                    src: 'pwa-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                },
                {
                    src: 'maskable-icon-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable',
                },
            ],
        },
        workbox: {
            runtimeCaching: [
                {
                    urlPattern: /^\/@/,
                    handler: 'NetworkFirst',
                },
            ],
        },
    },
    sentry: {
        telemetry: false,
        org: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        unstable_sentryBundlerPluginOptions: {
            applicationKey: 'pronounspageapp',
        },
        silent: true,
    },
});
