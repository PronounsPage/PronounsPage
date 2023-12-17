<template>
    <Homepage v-if="config.header"/>
    <Select v-else/>
</template>

<script>
    import Homepage from '../routes/homepage.vue';
    import Select from '../routes/select.vue';

    export default {
        components: { Homepage, Select },
    }
</script>
