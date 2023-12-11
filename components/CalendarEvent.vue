<template>
    <span>
        <nuxt-link :to="`/${config.calendar.route}/${eventDays[0]}`" v-if="range" class="badge bg-primary text-white">{{ event.getRange(year) }}</nuxt-link>
        <Flag v-if="event.flag" :alt="$t('flags_alt.' + event.flag.replace(/'/g, '*').replace(/ /g, '_')) || ''" :img="`/flags/${event.flag}.png`"/>
        <Icon v-else v="arrow-circle-right"/>
        <a v-if="select" href="#" @click.prevent="$emit('add', eventName)">
            <T v-if="$te(`calendar.events.${eventName}`, true)" :params="{param: eventParam}" disableLinks>calendar.events.{{eventName}}</T>
            <LinkedText v-else :text="eventName" disableLinks/>
        </a>
        <template v-else>
            <T v-if="$te(`calendar.events.${eventName}`, true)" :params="{param: eventParam}">calendar.events.{{eventName}}</T>
            <LinkedText v-else :text="eventName"/>
        </template>
        <a v-if="ics" :href="`/api/queer-calendar-${config.locale}-${year}-${event.getUuid()}.ics`" class="small" :aria-label="$t('crud.download') + ' .ics'" :title="$t('crud.download') + ' .ics'">
            <Icon v="calendar-plus"/>
        </a>
        <small v-if="event.localCalendar">({{event.localCalendar}})</small>
    </span>
</template>

<script>
    export default {
        props: {
            event: { required: true },
            year: { 'default': () => (new Date).getFullYear() },
            range: { type: Boolean },
            ics: { type: Boolean },
            select: { type: Boolean },
        },
        computed: {
            eventDays() {
                return this.event.getDays(this.year);
            },
            eventName() {
                return this.event.name.split('$')[0];
            },
            eventParam() {
                return this.event.name.split('$')[1] || null;
            },
        },
    }
</script>

