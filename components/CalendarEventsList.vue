<template>
    <div>
        <input type="text" v-model="filter" :placeholder="$t('crud.filterLong')" class="form-control form-control-sm"/>
        <div class="columns-3">
            <div v-for="i in 12" class="py-3">
                <h3 class="text-center"><T>calendar.months.{{i}}</T></h3>
                <CalendarMonthEvents :year="year" :month="i" class="small my-3" :filter="filter">
                    <template v-slot:additional="s">
                        <slot name="additional" :eventName="s.eventName"></slot>
                    </template>
                </CalendarMonthEvents>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        year: { required: true },
    },
    data() {
        return {
            filter: '',
        }
    },
};
</script>
