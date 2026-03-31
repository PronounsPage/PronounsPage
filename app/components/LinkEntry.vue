<script setup lang="ts">
import type { Link } from '~~/locale/config.ts';

defineProps<{
    link: Link;
}>();
</script>

<template>
    <li class="my-2">
        <Icon :v="link.icon" :set="link.iconSet || 'l'" />
        <span v-for="lang in link.lang || []" :key="lang" class="badge bg-light text-dark border">{{ lang }}</span>
        <template v-if="link.headline">
            <a v-if="link.url" :href="link.url" target="_blank" rel="noopener">
                <RenderMF2 :text="link.headline" />
            </a>
            <RenderMF2 v-else :text="link.headline" />
        </template>
        <RenderMF2 :text="link.extra || ''" />
        <p v-for="quote in link.quote ? Array.isArray(link.quote) ? link.quote : [link.quote] : []" :key="quote" class="small pl-4">
            <T>quotation.start</T><RenderMF2 :text="quote" /><T>quotation.end</T>
        </p>
        <blockquote v-if="link.response">
            <div v-if="Array.isArray(link.response)">
                <Icon v="comment-dots" />
                <RenderMF2 :text="link.response[0]" />
                <ul class="small">
                    <template v-for="(p, i) in link.response">
                        <li v-if="i !== 0" :key="i">
                            <RenderMF2 :text="p" />
                        </li>
                    </template>
                </ul>
            </div>
            <div v-else>
                <Icon v="comment-dots" />
                <RenderMF2 :text="link.response" />
            </div>
        </blockquote>
    </li>
</template>
