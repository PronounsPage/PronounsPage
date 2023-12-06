<template>
    <ul class="list-unstyled mb-0">
        <li v-if="events.length === 0" class="text-center">—</li>
        <li v-for="event in events" class="mb-2">
            <CalendarEvent v-if="visible(event)" :event="event" :year="year.year" range :key="event.name"/>
        </li>
    </ul>
</template>

<script>
    import { iterateMonth } from '../src/calendar/helpers';

    export default {
        props: {
            year: { required: true },
            month: { required: true },
            filter: { default: '' },
        },
        computed: {
            events() {
                let events = [];
                for (let day of iterateMonth(this.year.year, this.month)) {
                    for (let event of this.year.eventsByDate[day.toString()] || []) {
                        if (event.isFirstDay(day) && this.visible(event)) {
                            events.push(event);
                        }
                    }
                }
                return events;
            }
        },
        methods: {
            visible(event) {
                if (!this.filter) { return true; }
                const [name, param] = event.name.split('$');
                const translatedName = this.$te(`calendar.events.${name}`, true) ? this.$t(`calendar.events.${name}`, {param}) : name;
                return translatedName.toLowerCase().includes(this.filter.toLowerCase());
            }
        }
    }
</script>
