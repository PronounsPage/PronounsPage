import childProcess from 'node:child_process';
import { promisify } from 'node:util';
import path from 'path';

import { resolvePath } from '@nuxt/kit';
import yamlPlugin from '@rollup/plugin-yaml';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import { defineNuxtConfig } from 'nuxt/config';

import { PermissionPolicy } from './helpers/security.ts';
import type { Config } from './locale/config.ts';
import localeDescriptions from './locale/locales.ts';
import type { Translations } from './locale/translations.ts';
import mdPlugin from './plugins/rollup/md.ts';
import sumlPlugin from './plugins/rollup/suml.ts';
import tsvPlugin from './plugins/rollup/tsv.ts';
import { loadSuml } from './server/loader.ts';

const exec = promisify(childProcess.exec);
const version = (await exec('git log -n 1 --pretty=format:"%H"')).stdout;

const config = await loadSuml<Config>('locale/_/config.suml');
const translations = await loadSuml<Translations>('locale/_/translations.suml');

const locale = config.locale;
const title = translations.title;
const description = translations.description;
const colour = '#C71585';

const codes = ['_', ...localeDescriptions.map((localeDescription) => localeDescription.code)];

const configByLocale: Record<string, Config> = Object.fromEntries(await Promise.all(codes.map(async (localeCode) => {
    return [localeCode, await loadSuml<Config>(`locale/${localeCode}/config.suml`)];
})));

let __dirname = new URL('.', import.meta.url).pathname;
if (process.platform === 'win32') {
    // A small hack, for Windows can't have nice things.
    __dirname = __dirname.slice(1);
}

const compilerOptions = {
    allowImportingTsExtensions: true,
    noUncheckedIndexedAccess: false,
};

const esBuildOptions = {
    supported: {
        'top-level-await': true,
    },
};

export default defineNuxtConfig({
    modules: [
        '@pinia/nuxt',
        '@nuxtjs/plausible',
        '@vite-pwa/nuxt',
        '@nuxt/test-utils/module',
        '@nuxt/eslint',
        'nuxt-security',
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
        },
    },
    // effectively disabling the feature, see: https://nuxt.com/docs/api/nuxt-config#ignoreprefix
    ignorePrefix: 'IGNORE',
    sourcemap: true,
    compatibilityDate: '2024-07-06',
    nitro: {
        typescript: {
            tsConfig: {
                compilerOptions,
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
    serverHandlers: [
        {
            route: '/api/**',
            handler: '~~/server/index.ts',
        },
    ],
    vite: {
        plugins: [
            mdPlugin(),
            sumlPlugin(),
            tsvPlugin(),
            yamlPlugin(),
            sentryVitePlugin({
                disable: !process.env.SENTRY_AUTH_TOKEN,
                telemetry: false,
                org: process.env.SENTRY_ORG,
                project: process.env.SENTRY_PROJECT,
                authToken: process.env.SENTRY_AUTH_TOKEN,
            }),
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
                '~@fortawesome': path.resolve(__dirname, 'node_modules/@fortawesome'),
                '~@vuepic': path.resolve(__dirname, 'node_modules/@vuepic'),
                '~avris-sorter': path.resolve(__dirname, 'node_modules/avris-sorter'),
                '~bootstrap': path.resolve(__dirname, 'node_modules/bootstrap'),
            },
        },
        esbuild: esBuildOptions,
        optimizeDeps: {
            include: [
                // list dependencies which trigger “optimized dependencies changed. reloading”
                // https://github.com/nuxt/nuxt/discussions/27700
                '@floating-ui/vue',
                '@vuepic/vue-datepicker',
                '@vueuse/core',
                'avris-columnist',
                'avris-futurus',
                'avris-sorter',
                'chart.js/auto',
                'clipboard',
                'generic-diff',
                'html2canvas',
                'markdown-it',
                'markdown-it-mark',
                'markdown-it-sub',
                'markdown-it-sup',
                'nepali-calendar-js',
                'qr-code-styling',
                'suml',
                'uuid',
                'vuedraggable',
                'zh_cn_zh_tw',
            ],
        },
        server: {
            watch: {
                ignored: ['**/test/output/**'],
            },
        },
    },
    typescript: {
        typeCheck: !process.env.RUN_SNAPSHOT_TESTS &&
            (process.env.APP_ENV || process.env.NODE_ENV) !== 'production',
        tsConfig: {
            compilerOptions,
            include: ['../locale/**/*.vue', '../test/**/*'],
        },
        nodeTsConfig: {
            compilerOptions: {
                ...compilerOptions,
                paths: {
                    '~~/*': ['../*'],
                },
            },
            include: ['../eslint.config.ts', '../vitest.config.ts', '../shared/types/*.d.ts', '../helpers/**/*'],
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
            nitroConfig.virtual ??= {};
            // workaround to have a dynamic import with variables which currently does not work in Rollup
            // https://github.com/rollup/rollup/issues/2097
            nitroConfig.virtual['#virtual/calendar/events.ts'] = () => {
                const imports = localeDescriptions.map((locale) => {
                    return `${locale.code}: async () =>
                            (await import('~~/locale/${locale.code}/calendar/events.ts')).default`;
                });
                return `export default {${imports.join(', ')}};`;
            };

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
    security: {
        corsHandler: {
            maxAge: String(864e2),
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'User-Agent'],
        },
        headers: {
            contentSecurityPolicy: {}, // ! TODO: setup CSP directives
            permissionsPolicy: {
                'hid': new PermissionPolicy({ none: true }).parse(),
                'usb': new PermissionPolicy({ none: true }).parse(),
                'midi': new PermissionPolicy({ none: true }).parse(),
                'camera': new PermissionPolicy({ none: true }).parse(),
                'serial': new PermissionPolicy({ none: true }).parse(),
                'battery': new PermissionPolicy({ none: true }).parse(),
                'gamepad': new PermissionPolicy({ none: true }).parse(),
                'payment': new PermissionPolicy({ none: true }).parse(),
                'autoplay': new PermissionPolicy({ none: true }).parse(),
                'web-share': new PermissionPolicy({ none: true }).parse(),
                'bluetooth': new PermissionPolicy({ none: true }).parse(),
                'gyroscope': new PermissionPolicy({ none: true }).parse(),
                'fullscreen': new PermissionPolicy({ self: true }).parse(),
                'microphone': new PermissionPolicy({ none: true }).parse(),
                'geolocation': new PermissionPolicy({ none: true }).parse(),
                'magnetometer': new PermissionPolicy({ none: true }).parse(),
                'accelerometer': new PermissionPolicy({ none: true }).parse(),
                'idle-detection': new PermissionPolicy({ none: true }).parse(),
                'storage-access': new PermissionPolicy({ none: true }).parse(),
                'otp-credentials': new PermissionPolicy({ none: true }).parse(),
                'browsing-topics': new PermissionPolicy({ none: true }).parse(),
                'local-fonts': new PermissionPolicy({ wildcard: true }).parse(),
                'screen-wake-lock': new PermissionPolicy({ none: true }).parse(),
                'display-capture': new PermissionPolicy({ none: true }).parse(),
                'document-domain': new PermissionPolicy({ none: true }).parse(),
                'encrypted-media': new PermissionPolicy({ none: true }).parse(),
                'speaker-selection': new PermissionPolicy({ none: true }).parse(),
                'window-management': new PermissionPolicy({ none: true }).parse(),
                'xr-spatial-tracking': new PermissionPolicy({ none: true }).parse(),
                'ambient-light-sensor': new PermissionPolicy({ none: true }).parse(),
                'picture-in-picture': new PermissionPolicy({ wildcard: true }).parse(),
                'identity-credentials-get': new PermissionPolicy({ self: true }).parse(),
                'publickey-credentials-get': new PermissionPolicy({ self: true }).parse(),
                'execution-while-not-rendered': new PermissionPolicy({ none: true }).parse(),
                'publickey-credentials-create': new PermissionPolicy({ self: true }).parse(),
                'execution-while-out-of-viewport': new PermissionPolicy({ none: true }).parse(),
            },
            strictTransportSecurity: {
                includeSubdomains: true,
                preload: true,
                maxAge: 31536e3,
            },
            crossOriginEmbedderPolicy: 'credentialless',
            crossOriginResourcePolicy: 'cross-origin',
            crossOriginOpenerPolicy: 'same-origin',
            xContentTypeOptions: 'nosniff',
            xDNSPrefetchControl: 'off',
            xDownloadOptions: 'noopen',
            xFrameOptions: 'DENY',
            xPermittedCrossDomainPolicies: 'none',
            xXSSProtection: '1; mode=block',
            referrerPolicy: 'strict-origin',
        },
        hidePoweredBy: true,
    },
});
