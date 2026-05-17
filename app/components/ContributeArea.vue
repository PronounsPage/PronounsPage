<script setup lang="ts">
defineProps<{
    area: string;
    icon: string;
}>();
</script>

<template>
    <div>
        <h4 class="h4 mt-3">
            <Icon :v="icon" />
            <T>contact.contribute.{{ area }}.header</T>
        </h4>
        <T>contact.contribute.{{ area }}.description</T>
    </div>
</template>
