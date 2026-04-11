import { defineVitestProject } from '@nuxt/test-utils/config';
import { defineConfig } from 'vitest/config';

const setupFiles = [
    './test/matchers.ts',
];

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
                        '~~': import.meta.dirname,
                        '~': `${import.meta.dirname}/app`,
                        '#shared': `${import.meta.dirname}/shared`,
                    },
                    hookTimeout: 30_000,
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
                    hookTimeout: 45_000,
                    setupFiles,
                },
            }),
        ],
        reporters: ['default', 'junit'],
        outputFile: 'junit.xml',
        coverage: {
            include: ['app/**', 'server/**', 'shared/**'],
            exclude: [
                '**/spa-loading-template.html',
                '**/.DS_Store',
            ],
            reporter: ['text-summary', 'cobertura', 'lcov'],
            reportsDirectory: './coverage',
        },
    },
});
