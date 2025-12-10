<script lang="ts" setup>
const props = defineProps<{
    self: string;
    attraction: string;
}>();

// TODO localisation
// TODO plurals ("mAn loving mEn")
const GENDERS = {
    'F': 'Women',
    'W': 'Women',
    'f': 'Feminine',
    'M': 'Men',
    'm': 'Masculine',
    'L': 'Androgyne',
    'l': 'Androgynous',
    'NB': 'Non-Binary',
    'N': 'Neutral or Neutrois',
    'A': 'Agender',
    'a': 'Agenine',
    'Q': 'Queer',
    'X': 'Xenic',
    'x': 'Xenine',
    'O': 'Outherine or Other',
    '?': 'Unknown or Unspecified',
    '@': 'All or any genders',
    '2': '2 genders (any number can be used)', // TODO
} as Record<string, string>;

const NOTATION = {
    'x': 'attracted to', // TODO "loving", TODO duplicates "xenine"
    '&': 'and',
    '/': 'or',
    '+': 'and more',
    '%': '-ish',
    '#': 'and similar',
    '!': 'not',
    '~': 'Fluctuating',
    '^': 'preferring',
} as Record<string, string>;

const describe = (char: string): string => {
    return GENDERS[char] || NOTATION[char] || '???';
};
</script>

<template>
    <Icon v="times-hexagon" />
    <span class="no-whitespace"><Tooltip v-for="char in props.self" :text="describe(char)" class="small">{{ char }}</Tooltip></span>
    <Tooltip :text="NOTATION.x" class="small">
        x
    </Tooltip>
    <span class="no-whitespace"><Tooltip v-for="char in props.attraction" :text="describe(char)" class="small">{{ char }}</Tooltip></span>
</template>

<style>
.no-whitespace {
    display: inline-flex;
    gap: 0;
}
</style>
