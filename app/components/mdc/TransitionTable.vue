<script setup lang="ts">
defineProps<{
    filename: string,
    headColumns: string[],
    columns: string[],
    rows: Record<string, { accent: string }>,
    footColumns: string[],
    footRows: Record<string, { label: string, accent: string, emphasise?: boolean }>,
}>();
</script>

<template>
    <div class="wide-escape">
        <div class="table-responsive">
            <table class="table table-striped table-balanced">
                <thead>
                <tr>
                    <th rowspan="2"></th>
                    <template v-for="(columnChildren, columnGroup) in headColumns" :key="columnGroup">
                        <th v-if="columnChildren.length" :colspan="columnChildren.length">{{ columnGroup }}</th>
                        <th v-else rowspan="2">{{ columnGroup }}</th>
                    </template>
                </tr>
                <tr>
                    <template v-for="(columnChildren, columnGroup) in headColumns" :key="columnGroup">
                        <th v-for="column in columnChildren" :key="column">{{ column }}</th>
                    </template>
                </tr>
                </thead>
                <tbody>
                <!-- TODO -->
                <tr class="accent-success">
                    <th>
                        już przeszł_m proces
                        <br><small class="text-muted">/ przechodzę, we wszystkich obszarach życia</small>
                        <br><small class="text-muted">/ przeszł_m już wszystkie zabiegi, które chcę przejść</small>
                    </th>
                    <td><JsonStat :filename item="transitionSocial.przechodzę, we wszystkich obszarach życia" optional after="%" /></td>
                    <td><JsonStat :filename item="transitionName.już przeszł_m proces" optional after="%" /></td>
                    <td>
                        <JsonStat :filename item="transitionMarker.już przeszł_m proces zmiany na drugi znacznik binarny" optional after="%" />
                        <br><small class="text-muted">na znacznik binarny</small><br>
                        <JsonStat :filename item="transitionMarker.już przeszł_m proces zmiany na opcję neutraną" optional after="%" />
                        <br><small class="text-muted">na opcję neutralną</small>
                    </td>
                    <td><JsonStat :filename item="transitionPhysical.już przeszł_m proces" optional after="%" /></td>
                    <td><JsonStat :filename item="transitionHormonal.już przeszł_m proces" optional after="%" /></td>
                    <td><JsonStat :filename item="transitionSurgical.przeszł_m już wszystkie zabiegi, które chcę przejść" optional after="%" /></td>
                </tr>
                <tr class="accent-success">
                    <th>
                        jestem w trakcie
                        <br><small class="text-muted">/ w części miejsc tak, w części nie</small>
                        <br><small class="text-muted">/ przeszł_m część z zabiegów, które chcę przejść</small>
                    </th>
                    <td><JsonStat :filename item="transitionSocial.w części miejsc tak, w części nie" optional after="%" /></td>
                    <td><JsonStat :filename item="transitionName.jestem w trakcie" optional after="%" /></td>
                    <td>
                        <JsonStat :filename item="transitionMarker.jestem w trakcie procesu zmiany na drugi znacznik binarny" optional after="%" />
                        <br><small class="text-muted">na znacznik binarny</small><br>
                        <JsonStat :filename item="transitionMarker.jestem w trakcie procesu zmiany na opcję neutraną" optional after="%" />
                        <br><small class="text-muted">na opcję neutralną</small>
                    </td>
                    <td><JsonStat :filename item="transitionPhysical.tak" optional after="%" /></td>
                    <td>
                        <JsonStat :filename item="transitionHormonal.przyjmuję hormony" optional after="%" />
                        <br><JsonStat :filename item="transitionHormonal.stosuję microdosing" optional after="%" />
                        <br><small class="text-muted">microdosing</small>
                    </td>
                    <td><JsonStat :filename item="transitionSurgical.przeszł_m część z zabiegów, które chcę przejść" optional after="%" /></td>
                </tr>
                <tr class="accent-success">
                    <th>zamierzam zacząć / przejść w przyszłości</th>
                    <td><JsonStat :filename item="transitionSocial.zamierzam zacząć w przyszłości" optional after="%" /></td>
                    <td><JsonStat :filename item="transitionName.zamierzam przejść w przyszłości" optional after="%" /></td>
                    <td>
                        <JsonStat :filename item="transitionMarker.zamierzam przejść w przyszłości, na znacznik binarny" optional after="%" />
                        <br><small class="text-muted">na znacznik binarny</small><br>
                        <JsonStat :filename item="transitionMarker.zamierzam przejść w przyszłości, tylko jeśli w Polsce będzie dostępna opcja neutralna" optional after="%" />
                        <br><small class="text-muted">jeśli będzie opcja neutralna</small><br>
                        <JsonStat :filename item="transitionMarker.zamierzam przejść w przyszłości, tylko jeśli w Polsce będzie możliwe usunięcie znacznika" optional after="%" />
                        <br><small class="text-muted">jeśli bez znacznika</small>
                    </td>
                    <td><JsonStat :filename item="transitionPhysical.zamierzam zacząć w przyszłości" optional after="%" /></td>
                    <td><JsonStat :filename item="transitionHormonal.zamierzam zacząć w przyszłości" optional after="%" /></td>
                    <td><JsonStat :filename item="transitionSurgical.zamierzam przejść w przyszłości" optional after="%" /></td>
                </tr>
                <!-- /TODO -->

                <tr v-for="({accent}, rowKey) in rows" :key="rowKey" :class="`accent-${accent}`">
                    <th>{{ rowKey }}</th>
                    <td v-for="column in columns" :key="column">
                        <JsonStat :filename :item="`${column}.${rowKey}`" optional after="%" />
                    </td>
                </tr>
                </tbody>
                <tfoot>
                <tr v-for="({label, accent, emphasise}, rowKey) in footRows" :key="rowKey" :class="`table-${accent}`">
                    <th>{{ label }}</th>
                    <td v-for="column in footColumns" :key="column" :class="emphasise ? 'fw-bold' : ''">
                        <JsonStat :filename :item="`${column}.${rowKey}`" optional after="%" />
                    </td>
                </tr>
                </tfoot>
            </table>
        </div>
    </div>
</template>
