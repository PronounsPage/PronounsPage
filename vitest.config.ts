import { defineVitestProject } from '@nuxt/test-utils/config';
import { defineConfig } from 'vitest/config';
import type { TestProjectInlineConfiguration } from 'vitest/config';

const setupFiles = [
    './test/matchers.ts',
];

function defineProjectConfig(
    name: string,
    environment: string,
    miscConfig: Partial<TestProjectInlineConfiguration['test']> = {},
): TestProjectInlineConfiguration {
    return {
        test: {
            name,
            include: [`test/${name}/**/*.test.ts`],
            environment,
            alias: {
                '~~': import.meta.dirname,
                '~': `${import.meta.dirname}/app`,
                '#shared': `${import.meta.dirname}/shared`,
            },
            hookTimeout: 30_000,
            setupFiles,
            ...miscConfig,
        },
    };
}

export default defineConfig({
    test: {
        projects: [
            defineProjectConfig('unit', 'node'),
            defineProjectConfig('snapshot', 'node'),
            await defineVitestProject(
                defineProjectConfig('nuxt', 'nuxt', {
                    environmentOptions: { nuxt: { domEnvironment: 'jsdom' } },
                    hookTimeout: 45_000,
                }),
            ),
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
