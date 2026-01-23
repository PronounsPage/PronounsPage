<script setup lang="ts">
interface TableRow {
    pronoun: string;
    formal?: boolean;
    romanised: string;
    ipa: string;
    meaning: string;
}

defineProps<{
    table: TableRow[];
}>();
</script>

<template>
    <div class="table-responsive">
        <table class="table text-nowrap">
            <thead>
                <tr>
                    <th>Japanese</th>
                    <th v-if="table[0].formal !== undefined">
                        Formal?
                    </th>
                    <th>Romanised</th>
                    <th>IPA pronunciation</th>
                    <th>Meaning</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="{ pronoun, formal, romanised, ipa, meaning } in table" :key="pronoun">
                    <th>
                        <LinkedText :text="pronoun" />
                    </th>
                    <td v-if="formal !== undefined">
                        {{ formal ? 'Yes' : 'No' }}
                    </td>
                    <td>
                        {{ romanised }}
                    </td>
                    <td>
                        {{ ipa }}
                    </td>
                    <td>
                        {{ meaning }}
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
