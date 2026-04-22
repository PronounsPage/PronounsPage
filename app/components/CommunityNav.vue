<script setup lang="ts">
import { useMainStore } from '~/store/index.ts';

const communityRoutes = useCommunityRoutes();

const store = useMainStore();
const darkMode = store.darkMode;
</script>

<template>
    <Submenu
        v-if="communityRoutes.length > 1"
        :links="[{
            header: 'terminology.header',
            name: 'terminology',
            icon: 'flag',
            condition: communityRoutes.includes('terminology'),
        }, {
            header: 'inclusive.header',
            name: 'inclusive',
            icon: 'book-heart',
            condition: communityRoutes.includes('inclusive'),
        }, {
            header: 'calendar.header',
            name: 'calendar',
            namesExtra: ['calendarDay'],
            icon: 'calendar-star',
            condition: communityRoutes.includes('calendar'),
        }, {
            header: 'mutualAid.header',
            name: 'mutualAid',
            namesExtra: ['mutualAid-submit'],
            icon: 'hand-holding-heart',
            condition: communityRoutes.includes('mutualAid'),
        }, {
            header: 'names.header',
            name: 'names',
            icon: 'signature',
            condition: communityRoutes.includes('names'),
        }, {
            header: 'census.header',
            name: 'census',
            icon: 'user-chart',
            condition: communityRoutes.includes('census'),
        }, {
            header: 'people.header',
            name: 'people',
            icon: 'user-friends',
            condition: communityRoutes.includes('people'),
        }, {
            header: 'contact.team.nameShort',
            name: 'team',
            icon: 'collective-logo.svg',
            iconInverse: darkMode,
        }, {
            header: 'workshops.header',
            name: 'workshops',
            icon: 'chalkboard-teacher',
            condition: communityRoutes.includes('workshops'),
        }]"
    />
</template>
