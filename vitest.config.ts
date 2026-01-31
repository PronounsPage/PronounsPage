import { defineVitestProject } from '@nuxt/test-utils/config';
import { defineConfig } from 'vitest/config';

const setupFiles = ['./test/setup.ts'];

Object.defineProperty(globalThis.navigator, 'hardwareConcurrency', {
    value: 4,
    configurable: true,
});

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
