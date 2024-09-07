import { describe, expect, test } from 'vitest';
import useFilterWithCategory from '~/composables/useFilterWithCategory.ts';

const examples = [
    {
        hash: '',
        text: '',
        category: '',
    }, {
        hash: 'term',
        text: 'term',
        category: '',
    }, {
        hash: ':code',
        text: '',
        category: 'code',
    }, {
        hash: ':code/term',
        text: 'term',
        category: 'code',
    }, {
        hash: '`:escaped`/symbols`,in``text',
        text: ':escaped/symbols,in`text',
        category: '',
    }, {
        hash: ':`:escaped`/symbols`,in``category',
        text: '',
        category: ':escaped/symbols,in`category',
    },
];

describe('filter with category', () => {
    test.each(examples)('$hash yields filter $text and category $category', (example) => {
        const hash = ref(example.hash);
        const filter = useFilterWithCategory(hash);
        expect(filter.value.text).toEqual(example.text);
        expect(filter.value.category).toEqual(example.category);
    });

    test.each(examples)('$text with category $category yields hash $hash', async (example) => {
        const hash = ref('');
        const filter = useFilterWithCategory(hash);
        filter.value.text = example.text;
        filter.value.category = example.category;
        await nextTick();
        expect(hash.value).toBe(example.hash);
    });
});
