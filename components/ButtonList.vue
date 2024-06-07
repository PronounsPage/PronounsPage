<template>
    <div>
        <draggable
            v-model="iVal"
            tag="ul"
            ghost-class="ghost"
            :group="ulid"
            class="list-inline border rounded drop-empty px-3 py-2"
            :item-key="(element: string) => element"
            @end="$emit('input', iVal)"
        >
            <template #item="{ element }">
                <li v-if="options[element]" :key="element" class="list-inline-item py-1">
                    <a
                        href="#"
                        class="badge bg-light text-dark border p-2"
                        @click.prevent="$emit('input', iVal.filter(v => v !== element))"
                    >
                        <slot :v="element" :desc="options[element]">
                            {{ element }}
                        </slot>
                        <span class="text-danger">
                            <Icon v="times" />
                        </span>
                    </a>
                </li>
            </template>
        </draggable>
        <div class="input-group py-1">
            <input v-model="search" class="form-control" :placeholder="$t('crud.search')">
            <button v-if="search" type="button" class="btn btn-light btn-sm border text-danger" @click.prevent="search = ''">
                <Icon v="times" />
            </button>

            <button v-if="all" type="button" class="btn btn-light btn-sm border" @click.prevent="all = false">
                <Icon v="caret-up" />
            </button>
            <button v-else type="button" class="btn btn-light btn-sm border" @click.prevent="all = true">
                <Icon v="caret-down" />
            </button>
        </div>

        <draggable
            v-model="remainingOptions"
            tag="ul"
            ghost-class="ghost"
            class="list-inline"
            :group="ulid"
            :item-key="(element: string) => element"
            @end="$emit('input', iVal)"
        >
            <template #item="{ element }">
                <li v-if="isRemainingOptionVisible(element)" class="list-inline-item py-1">
                    <a
                        href="#"
                        class="badge bg-light text-dark p-2"
                        @click.prevent="$emit('input', [...iVal, element])"
                    >
                        <slot :v="element" :desc="options[element]">
                            {{ element }}
                        </slot>
                        <span class="text-success">
                            <Icon v="plus" />
                        </span>
                    </a>
                </li>
            </template>
        </draggable>
    </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { defineComponent } from 'vue';
import draggable from 'vuedraggable';
import { ulid } from 'ulid';

export default defineComponent({
    components: {
        draggable,
    },
    props: {
        value: { required: true, type: Array as PropType<string[]> },
        options: { required: true, type: Object as PropType<Record<string, string>> },
    },
    data() {
        return {
            iVal: this.value,
            remainingOptions: [] as string[],
            ulid: ulid(),
            search: '',
            all: false,
        };
    },
    watch: {
        value() {
            this.iVal = this.value;
            this.remainingOptions = this.buildRemainingOptions();
            this.search = '';
        },
    },
    created() {
        this.remainingOptions = this.buildRemainingOptions();
    },
    methods: {
        buildRemainingOptions(): string[] {
            return Object.keys(this.options).filter((o) => !this.value.includes(o));
        },
        isRemainingOptionVisible(val: string): boolean {
            if (this.search) {
                return this.options[val].toLowerCase().includes(this.search.toLowerCase());
            }

            return this.all;
        },
    },
});
</script>


<style lang="scss" scoped>
    .ghost {
        opacity: 0.5;
        background: #c8ebfb;
    }

    .drop-empty:empty {
        min-height: 3em;
    }
</style>
