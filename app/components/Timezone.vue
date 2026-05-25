<script setup lang="ts">
import { DateTime } from 'luxon';

import type { Timezone } from '#shared/profile.ts';
import { buildWeekdayFormatter } from '#shared/translations/intl.ts';
import useTimezone from '~/composables/useTimezone.ts';

const props = defineProps<{
    value: Timezone;
    isStatic?: boolean;
}>();

const config = useConfig();
const { $translator: translator } = useNuxtApp();

const { getTimezoneInfo } = useTimezone();
const timezone = ref(props.value ? getTimezoneInfo(props.value.tz) : null);
const dt = ref<DateTime | undefined>(undefined);

const formatWeekday = buildWeekdayFormatter(config.locale, translator);

onMounted(() => {
    if (!props.value) {
        return;
    }

    update();
    setInterval(update, 500);
});

const update = () => {
    dt.value = DateTime.local().setZone(props.value.tz);
};
</script>

<template>
    <div v-if="timezone && dt">
        <p v-if="!isStatic">
            <Icon v="clock" />
            <T
                :params="{
                    time: dt.toLocaleString(DateTime.TIME_SIMPLE),
                    weekday: formatWeekday(dt.weekday),
                }"
            >
                profile.timezone.time
            </T>
            <small class="text-muted">(UTC{{ timezone.offset ? timezone.offsetFormatted : '' }})</small>
            <!-- (<Tooltip :text="timezone.long">{{timezone.short}}</Tooltip>) -->
        </p>
        <p v-if="value.area || value.loc">
            <template v-if="value.area">
                <Icon :v="timezone.icon" />
                <T>profile.timezone.areas.{{ timezone.area }}</T>
            </template>
            <span v-if="value.area && value.loc">/</span>
            <template v-if="value.loc">
                <Icon v="map-marked-alt" />
                {{ timezone.displayLocation }}
                <br><small class="text-muted"><T>profile.timezone.approximate</T></small>
            </template>
        </p>
    </div>
</template>
