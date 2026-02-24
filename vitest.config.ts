import { defineVitestProject } from '@nuxt/test-utils/config';
import { defineConfig } from 'vitest/config';

const setupFiles = ['./test/setup.ts'];

export default defineConfig({
    test: {
        projects: [
            await defineVitestProject({
                test: {
                    name: 'nuxt',
                    include: ['test/nuxt/*.test.ts'],
                    environment: 'nuxt',
                    environmentOptions: {
                        nuxt: {
                            domEnvironment: 'jsdom',
                        },
                    },
                    setupFiles,
                    hookTimeout: 30_000,
                },
            }),
        ],
        reporters: ['default', 'junit'],
        outputFile: 'test/results/nuxt/junit.xml',
        coverage: {
            enabled: true,
            // This is needed as bun does not support the v8 coverage provider
            // https://vitest.dev/guide/coverage.html#v8-provider
            provider: 'istanbul',
            include: ['app/**', 'server/**', 'shared/**'],
            exclude: [
                '**/spa-loading-template.html',
                '**/.DS_Store',
                '**/*.tsv', // the `./app/assets/locations.tsv` file seems to error with coverage
            ],
            reporter: ['text-summary', 'lcov'],
            reportsDirectory: './test/results/nuxt/coverage',
        },
    },
});
