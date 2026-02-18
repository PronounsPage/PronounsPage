<script setup lang="ts">
defineProps<{
    filename: string;
    headColumns: Record<string, string[]>;
    columns: string[];
    rows: Record<string, {
        accent: string;
        aliases?: string[];
        columns: Record<string, string | Record<string, string | null>>;
    }>;
    footColumns: string[];
    footRows: Record<string, {
        label: string;
        accent: string;
        emphasise?: boolean;
    }>;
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
                            <th v-if="columnChildren.length" :colspan="columnChildren.length">
                                {{ columnGroup }}
                            </th>
                            <th v-else rowspan="2">
                                {{ columnGroup }}
                            </th>
                        </template>
                    </tr>
                    <tr>
                        <template v-for="(columnChildren, columnGroup) in headColumns" :key="columnGroup">
                            <th v-for="column in columnChildren" :key="column">
                                {{ column }}
                            </th>
                        </template>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="({ accent, aliases, columns: rowOverrides }, rowKey) in rows" :key="rowKey" :class="`accent-${accent}`">
                        <th>
                            {{ rowKey }}
                            <template v-for="alias in aliases || []" :key="alias">
                                <br><small class="text-muted">/ {{ alias }}</small>
                            </template>
                        </th>
                        <td v-for="column in columns" :key="column">
                            <template v-if="typeof (rowOverrides?.[column]) === 'object'">
                                <template v-for="(label, answerKey) in rowOverrides![column]" :key="answerKey">
                                    <JsonStat :filename :item="`${column}.${answerKey}`" optional after="%" />
                                    <br><small class="text-muted">{{ label }}</small><br>
                                </template>
                            </template>
                            <template v-else>
                                <JsonStat :filename :item="`${column}.${rowOverrides?.[column] || rowKey}`" optional after="%" />
                            </template>
                        </td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr v-for="({ label, accent, emphasise }, rowKey) in footRows" :key="rowKey" :class="`table-${accent}`">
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
