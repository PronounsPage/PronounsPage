<script setup lang="ts">
const { $translator: translator } = useNuxtApp();
</script>

<template>
    <div>
        <ul class="list-unstyled">
            <li v-for="key of translator.keys('links.zine.submissions.rules')" :key class="mb-2">
                <h4>
                    <T>links.zine.submissions.rules.{{ key }}.header</T>
                </h4>
                <T list>links.zine.submissions.rules.{{ key }}.content</T>
            </li>
        </ul>

        <p class="small">
            <Icon v="info-circle" />
            <T>links.zine.submissions.disclaimer</T>
        </p>
    </div>
</template>
