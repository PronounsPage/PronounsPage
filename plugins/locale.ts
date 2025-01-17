export default defineNuxtPlugin({
    enforce: 'pre',
    async setup() {
        const config = await loadConfig();
        return {
            provide: {
                // identifier must be different to config because it is already reserved for Nuxt runtime config
                localeConfig: config,
            },
        };
    },
});
