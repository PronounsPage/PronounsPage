<script setup lang="ts">
import type { Name } from '#shared/classes.ts';
import { clearUrl } from '#shared/helpers.ts';
import useConfig from '~~/app/composables/useConfig.ts';

defineProps<{
    name: Name;
}>();

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const namedaysString = (name: Name) => {
    if (!name.namedays.length) {
        return '';
    }

    const days = name.namedays.map((d) => {
        const [month, day] = d.split('-').map((s) => parseInt(s, 10));
        return translator.translate(`calendar.dates.${month}`, { day });
    });

    return days.join(', ');
};
</script>

<template>
    <div>
        <div class="d-flex justify-content-between">
            <h3>{{ name.name }}</h3>
            <slot></slot>
        </div>
        <div class="d-flex flex-column flex-md-row">
            <ul class="list-unstyled w-md-50">
                <li v-if="name.origin" class="mb-2">
                    <Icon v="map-marked-alt" />
                    <strong><T>names.origin</T><T>quotation.colon</T></strong>
                    {{ name.origin }}
                </li>
                <li v-if="name.meaning" class="mb-2">
                    <Icon v="comment-exclamation" />
                    <strong><T>names.meaning</T><T>quotation.colon</T></strong>
                    <Spelling :text="name.meaning" escape markdown links />
                </li>
                <li v-if="name.usage" class="mb-2">
                    <Icon v="user-friends" />
                    <strong><T>names.usage</T><T>quotation.colon</T></strong>
                    {{ name.usage }}
                </li>
                <li v-if="config.names.legally && name.legally" class="mb-2">
                    <Icon v="file-contract" />
                    <strong><T>names.legally</T><T>quotation.colon</T></strong>
                    {{ name.legally }}
                </li>
                <li v-if="config.names.count" class="mb-2">
                    <Icon v="users" />
                    <strong><T>names.count</T><T>quotation.colon</T></strong>
                    <NameCount :name="name.name" />
                </li>
                <li v-if="config.names.namedays && name.namedays.length">
                    <Icon v="glass-cheers" />
                    <strong><T>names.namedays</T><T>quotation.colon</T></strong>
                    {{ namedaysString(name) }}
                    <p v-if="name.namedaysComment" class="small">
                        (<Spelling :text="name.namedaysComment" escape markdown links />)
                    </p>
                </li>
            </ul>
            <ul class="list-unstyled w-md-50">
                <li v-for="pro in name.pros" :key="pro" class="mb-2">
                    <Icon v="plus-circle" />
                    <Spelling :text="pro" escape markdown links />
                </li>
                <li v-for="con in name.cons" :key="con" class="mb-2">
                    <Icon v="minus-circle" />
                    <Spelling :text="con" escape markdown links />
                </li>
                <li v-for="person in name.notablePeople" :key="person" class="mb-2">
                    <Icon v="user" />
                    <Spelling :text="person" escape markdown links />
                </li>
                <li v-for="link in name.links" :key="link" class="mb-2">
                    <Icon v="external-link" />
                    <a :href="link.trim()" target="_blank" rel="noopener">{{ clearUrl(link) }}</a>
                </li>
            </ul>
        </div>
    </div>
</template>
