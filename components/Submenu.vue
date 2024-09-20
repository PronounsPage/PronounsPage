<script setup lang="ts">
interface Link {
    name: string;
    route: string;
    icon: string;
    iconInverse?: boolean;
    routesExtra?: string[];
    condition?: boolean;
}

const props = withDefaults(defineProps<{
    prefix?: string;
    links: Link[];
    extraClass?: string;
}>(), {
    prefix: '',
    extraClass: '',
});

const visibleLinks = computed((): Link[] => {
    return props.links.filter((l) => l.condition === undefined || l.condition);
});

const buildRoute = (route: string): string => {
    return `${props.prefix}/${route}`;
};

const route = useRoute();
const isActiveRoute = (path: string, routesExtra?: string[]): boolean => {
    if (routesExtra && route.name && routesExtra.includes((route.name as string).split(':')[0])) {
        return true;
    }

    let current = decodeURIComponent(route.fullPath).replace(/\/$/, '');
    if (current.includes('#')) {
        current = current.substring(0, current.indexOf('#'));
    }
    const expected = buildRoute(path).replace(/\/$/, '');

    return current === expected || current.startsWith(`${expected}/`);
};
</script>

<template>
    <section v-if="visibleLinks.length" class="mt-4 mt-lg-0 d-print-none">
        <div class="d-none d-md-inline-flex btn-group btn-block mb-2 w-100">
            <router-link
                v-for="{ name, icon, iconInverse, route, routesExtra } in visibleLinks"
                :key="name"
                :to="buildRoute(route)"
                :class="['btn', isActiveRoute(route, routesExtra) ? 'btn-primary' : 'btn-outline-primary']"
            >
                <Icon :v="icon" :inverse="iconInverse === undefined ? false : iconInverse || isActiveRoute(route)" />
                <T>{{ name }}</T>
            </router-link>
        </div>
        <div class="d-block-force d-md-none btn-group-vertical btn-block mb-2 w-100">
            <router-link
                v-for="{ name, icon, iconInverse, route, routesExtra } in visibleLinks"
                :key="name"
                :to="buildRoute(route)"
                :class="['btn', isActiveRoute(route, routesExtra) ? 'btn-primary' : 'btn-outline-primary']"
            >
                <Icon :v="icon" :inverse="iconInverse === undefined ? false : iconInverse || isActiveRoute(route)" />
                <T>{{ name }}</T>
            </router-link>
        </div>
    </section>
</template>
