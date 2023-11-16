<template>
    <span><Spelling escape :text="prepend + pronoun.getMorpheme(morpheme, counter) + append"/></span>
</template>

<script>
    export default {
        props: {
            pronoun: { required: true },
            morpheme: { required: true },
            counter: { default: 0 },

            prepend: { default: '' },
            append: { default: '' },
        },
    }
</script>
