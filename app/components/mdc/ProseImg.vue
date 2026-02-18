<template>
    <img v-if="typeof $attrs.class === 'string' && $attrs.class.includes('no-prose')" v-bind="$attrs" loading="lazy" />
    <div v-else class="mb-3 text-center">
        <img class="border" v-bind="$attrs" loading="lazy">
    </div>
</template>
