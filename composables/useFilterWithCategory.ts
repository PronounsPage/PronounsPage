import type { Ref } from 'vue';
import { escapeControlSymbols, splitSlashes, unescapeControlSymbols } from '~/src/helpers.ts';
import type { Filter } from '~/src/classes.ts';

export default (hash: Ref<string>) => {
    const filter: Ref<Filter> = ref({ text: '', category: '' });

    watchEffect(() => {
        let chunks = splitSlashes(hash.value);
        if (chunks.length === 1) {
            chunks = chunks[0].startsWith(':') ? [chunks[0], ''] : ['', chunks[0]];
        }
        filter.value = {
            text: unescapeControlSymbols(chunks[1]) ?? '',
            category: unescapeControlSymbols(chunks[0].slice(1)) ?? '',
        };
    });

    watch(filter, () => {
        const chunks = [
            filter.value.category ? `:${escapeControlSymbols(filter.value.category)}` : null,
            escapeControlSymbols(filter.value.text),
        ];
        hash.value = chunks.filter((chunk) => chunk).join('/');
    }, {
        deep: true,
    });

    return filter;
};
