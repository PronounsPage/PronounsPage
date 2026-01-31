export default () => {
    const config = useConfig();
    const route = useRoute();
    const router = useRouter();
    const comprehensive = computed({
        get() {
            return config.pronouns.comprehensive ? Object.hasOwn(route.query, config.pronouns.comprehensive) : false;
        },
        set(value) {
            if (value === comprehensive.value || !config.pronouns.comprehensive) {
                // prevent warning that $router.replace has no effect
                return;
            }
            let query = structuredClone(route.query);
            if (value) {
                query[config.pronouns.comprehensive] = null;
            } else {
                query = Object.fromEntries(
                    Object.entries(query).filter(([key]) => key !== config.pronouns.comprehensive),
                );
            }
            router.replace({ query });
        },
    });
    return comprehensive;
};
