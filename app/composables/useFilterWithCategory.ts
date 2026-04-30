import { useRouteHash, useRouteQuery } from '@vueuse/router';
import type { Ref } from 'vue';

import type { Filter } from '#shared/classes.ts';

const convertQueryToSingleString = (query: string | string[] | null | undefined): string => {
    if (Array.isArray(query)) {
        return query.join('');
    }
    return query ?? '';
};

export default () => {
    const filterQuery = useRouteQuery('filter');
    const categoryQuery = useRouteQuery('category');
    const hash = useRouteHash();

    const filter: Ref<Filter> = ref({ text: '', category: '', moderation: undefined });

    watchEffect(async () => {
        const element = hash.value?.slice(1);
        if (element && !document.getElementById(element)) {
            filterQuery.value = element;
            categoryQuery.value = undefined;
            hash.value = undefined;
        }
    });

    watchEffect(() => {
        filter.value = {
            ...filter.value,
            text: convertQueryToSingleString(filterQuery.value),
            category: convertQueryToSingleString(categoryQuery.value),
        };
    });

    watch(filter, async () => {
        filterQuery.value = filter.value.text || undefined;
        categoryQuery.value = filter.value.category || undefined;
    }, {
        deep: true,
    });

    return filter;
};
