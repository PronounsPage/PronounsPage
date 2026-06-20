import { defineVitestProject } from '@nuxt/test-utils/config';
import { defineConfig } from 'vitest/config';
import type { TestProjectInlineConfiguration } from 'vitest/config';

const setupFiles = [
    './test/matchers.ts',
];

function defineProjectConfig(name: string, environment: string): TestProjectInlineConfiguration {
    const config: TestProjectInlineConfiguration = {
        test: {
            name,
            include: [`test/${name}/**/*.test.ts`],
            environment,
            alias: {
                '~~': import.meta.dirname,
                '~': `${import.meta.dirname}/app`,
                '#shared': `${import.meta.dirname}/shared`,
            },
            setupFiles,

            // Changes for the nuxt environment
            hookTimeout: environment === 'nuxt' ? 45_000 : 30_000,
            environmentOptions: environment === 'nuxt'
                ? {
                        nuxt: {
                            domEnvironment: 'jsdom',
                        },
                    }
                : undefined,
        },
    };

    return config;
}

export default defineConfig({
    test: {
        projects: [
            defineProjectConfig('unit', 'node'),
            defineProjectConfig('snapshot', 'node'),
            await defineVitestProject(defineProjectConfig('nuxt', 'nuxt')),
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
