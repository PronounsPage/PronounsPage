import { defineVitestConfig } from '@nuxt/test-utils/config';

export default defineVitestConfig({
    test: {
        exclude: ['new', 'node_modules'],
        coverage: {
            include: ['app/**', 'server/**', 'src/**'],
            reporter: ['text', 'cobertura'],
        },
        environmentOptions: {
            nuxt: {
                domEnvironment: 'jsdom',
            },
        },
    },
});
