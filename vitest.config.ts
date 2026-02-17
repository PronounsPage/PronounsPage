import { defineVitestProject } from '@nuxt/test-utils/config';
import { defineConfig } from 'vitest/config';

const setupFiles = ['./test/setup.ts'];

export default defineConfig({
    test: {
        projects: [
            {
                test: {
                    name: 'unit',
                    include: ['test/**/*.test.ts'],
                    exclude: ['test/**/*.nuxt.test.ts'],
                    environment: 'node',
                    alias: {
                        '~~': new URL('.', import.meta.url).pathname,
                        '~': new URL('./app', import.meta.url).pathname,
                    },
                    setupFiles,
                },
            },
            await defineVitestProject({
                test: {
                    name: 'nuxt',
                    include: ['test/**/*.nuxt.test.ts'],
                    environment: 'nuxt',
                    environmentOptions: {
                        nuxt: {
                            domEnvironment: 'jsdom',
                        },
                    },
                    setupFiles,
                },
            }),
        ],
        reporters: ['default', 'junit'],
        outputFile: 'junit.xml',
        coverage: {
            // This is needed as bun does not support the v8 coverage provider
            // https://vitest.dev/guide/coverage.html#v8-provider
            provider: 'istanbul',
            include: ['app/**', 'server/**', 'shared/**'],
            exclude: [
                '**/spa-loading-template.html',
                '**/.DS_Store',
                '**/*.tsv', // the `./app/assets/locations.tsv` file seems to error with coverage
            ],
            reporter: ['text-summary', 'cobertura', 'lcov', 'clover'],
            reportsDirectory: './coverage',
        },
    },
});
