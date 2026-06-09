<script setup lang="ts">
import { DateTime } from 'luxon';
import { setPageLayout, useNuxtApp, useRoute } from 'nuxt/app';

import { Day, iterateMonth } from '#shared/calendar/helpers.ts';
import { buildWeekdayFormatter } from '#shared/translations/intl.ts';
import useConfig from '~/composables/useConfig.ts';
import { loadCalendar } from '~/src/data.ts';

definePageMeta({
    name: 'calendarPrintMont',
    translatedPaths: (config) => {
        if (!config.calendar?.enabled) {
            return [];
        }
        return [`/${encodeURIComponent(config.calendar.route)}/print/:year(\\d\\d\\d\\d)-:month(\\d\\d)`];
    },
});

setPageLayout('print');

const { $translator: translator } = useNuxtApp();
const route = useRoute();
const config = useConfig();

const year = parseInt(route.params.year as string);
const month = parseInt(route.params.month as string);

const formatWeekday = buildWeekdayFormatter(config.locale, translator);

const startingDayOfWeek = new Day(year, month, 1).dayOfWeek;
const weekdays = [...Array(7).keys()].map((index) => DateTime.utc(year, month, index + 9 - startingDayOfWeek));

const calendarYear = (await loadCalendar()).getYear(year);
</script>

<template>
    <div v-if="config.calendar?.enabled && calendarYear" class="page d-flex flex-column">
        <h1 class="d-flex justify-content-between">
            <span>
                <strong><T>calendar.months.{{ month }}</T></strong>
                <small>{{ year }}</small>
            </span>

            <div class="d-flex flex-column text-end">
                <p>
                    <Logo style="position: relative; top: -0.1em; font-size: 1.25em" />
                    <T>title</T>
                </p>

                <p>
                    <Icon v="calendar-star" />
                    <T>calendar.headerLong</T>
                </p>
            </div>
        </h1>

        <div class="calendar">
            <div v-for="weekday of weekdays" :key="weekday.weekday">
                <h3 class="h5 text-muted text-center m-2">
                    {{ formatWeekday(weekday) }}
                </h3>
            </div>
        </div>
        <div class="calendar flex-grow-1">
            <div v-for="i in (startingDayOfWeek - 1)" :key="i"></div>
            <div
                v-for="d in iterateMonth(year, month)"
                :key="d.toString()"
                :to="calendarDayRoute(d)"
                :class="['day']"
            >
                <p class="day-number">
                    {{ d.day }}
                </p>
                <ul class="list-unstyled mb-0">
                    <template v-for="event in calendarYear!.eventsByDate[d.toString()] || []" :key="event.name">
                        <li v-if="event.length() === 1 || event.isFirstDay(d)" class="mb-2 day-event">
                            <Logo v-if="event.display.name === '_zaimki'" style="position: relative; top: -0.2em; font-size: 1.5em" />
                            <Flag
                                v-else-if="event.display.type === 'flag'"
                                :img="`/flags/${event.display.name}.png`"
                                alt=""
                                :style="event.display.name === '_black-ribbon' ? 'bg-dark' : ''"
                            />
                            <Icon v-else :v="event.display.name" />

                            <!-- eslint-disable-next-line no-irregular-whitespace -->
                            {{ translator.translate(`calendar.events.${(event.name)}`, {}, event.name).replaceAll('/', '/​') }}

                            <span
                                v-if="event.length() > 1"
                                class="badge bg-primary text-white"
                            >
                                {{ event.getRange(year) }}
                            </span>
                        </li>
                    </template>
                </ul>
            </div>
        </div>
    </div>
    <NotFound v-else />
</template>

<style lang="scss">
h1 {
    font-size: 3rem;
    margin-block-end: 1rem !important;
    > div {
        font-size: 1.3rem;
        > p {
            margin-bottom: 0.25em;
        }
    }
}

.calendar {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    grid-column-gap: 4px;
    grid-row-gap: 4px;
    .day {
        background: rgba(0, 0, 0, 0.3);
        padding: 0.6em;
        .day-number {
            font-size: 2rem;
            font-weight: bold;
        }
        .flag-mini {
            height: 1.5em;
        }
        day-event {
            text-wrap: balance;
        }
    }
}
</style>
