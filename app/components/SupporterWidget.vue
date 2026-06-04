<script setup lang="ts">
import { useMainStore } from '~/store/index.ts';
import type { SubscriptionManagementData } from '~~/shared/supporter.ts';

const { $setToken: setToken, $translator: translator } = useNuxtApp();
const store = useMainStore();

const PRICING = {
    monthly: '€3',
    yearly: '€30',
};
const plan = ref<'monthly' | 'yearly'>('monthly');
const loading = ref(false);
const count = ref(1);

const init = async () => {
    loading.value = true;
    window.location.href = await $fetch(`/api/supporter/checkout-link/${plan.value}?count=${count.value}`);
};

const managementData = ref<SubscriptionManagementData | undefined>(undefined);
onMounted(async () => {
    managementData.value = await $fetch('/api/supporter/manage');
    if (managementData.value?.hasActiveSubscription && !store.user?.activeSubscription) {
        const fresh = await $fetch('/api/user/current');
        await setToken(fresh?.token ?? null);
    }
});
</script>

<template>
    <div>
        <div class="row my-3">
            <div class="col-md-6">
                <div v-if="managementData?.hasActiveSubscription">
                    <p class="thank-you-hearts">
                        🩷🖤
                    </p>
                    <T>supporter.thanks</T>
                </div>
                <T v-else>supporter.description</T>
            </div>
            <div class="col-md-6">
                <h3><T>supporter.benefits.header</T></h3>
                <ul class="list-unstyled">
                    <li class="my-1">
                        ✅ <T>supporter.benefits.badgeBefore</T>
                        <SupporterBadge />
                        <T>supporter.benefits.badgeAfter</T>
                    </li>
                    <li class="my-1">
                        ✅ <T>supporter.benefits.noAds</T>
                    </li>
                    <li class="my-1">
                        ✅ <T>supporter.benefits.noAdsVisitors</T>
                    </li>
                    <li v-if="$te('supporter.benefits.adsDisclaimer')" class="my-1 small text-muted">
                        <T>supporter.benefits.adsDisclaimer</T>
                    </li>
                    <li class="my-1">
                        ✅ <T>supporter.benefits.satisfaction</T>
                    </li>
                </ul>
                <h3><T>supporter.cost.header</T></h3>
                <p><T :params="PRICING">supporter.cost.price</T></p>
            </div>
        </div>

        <Loading :value="managementData">
            <div class="row text-center my-5">
                <div v-if="!managementData?.hasActiveSubscription" class="col">
                    <div class="btn-group" role="group" aria-label="Basic radio toggle button group">
                        <template v-for="(price, planName) in PRICING" :key="planName">
                            <input
                                :id="`plan-${planName}`"
                                v-model="plan"
                                type="radio"
                                class="btn-check"
                                name="plan"
                                autocomplete="off"
                                :value="planName"
                            >
                            <label class="btn btn-outline-primary btn-sm" :for="`plan-${planName}`"><T :params="{ price }">supporter.cost.{{ planName }}</T></label>
                        </template>
                        <template v-if="count > 1">
                            <button class="btn btn-outline-secondary btn-sm" type="button" @click="count--">
                                <Icon v="minus" />
                            </button>
                            <button class="btn btn-outline-secondary btn-sm disabled" type="button" disabled>
                                × {{ count }}
                            </button>
                        </template>
                        <button class="btn btn-outline-secondary btn-sm" type="button" @click="count++">
                            <Icon v="plus" />
                        </button>
                    </div>

                    <div class="mt-3">
                        <button v-if="loading" type="button" class="btn btn-primary btn-lg disabled" disabled>
                            <Spinner size="3rem" />
                        </button>
                        <button v-else type="button" :class="['btn btn-primary btn-lg', $user() ? '' : 'disabled']" :disabled="!$user()" @click="init">
                            <Icon v="shopping-basket" />
                            <T>supporter.cta.button</T>
                        </button>
                    </div>

                    <p class="small text-muted">
                        <span v-if="$user()">
                            <T :params="{ username: $user()!.username }">supporter.cta.user</T>
                        </span>
                        <span v-else>
                            <T>supporter.cta.anonymous</T>
                        </span>
                    </p>
                </div>
                <div v-if="managementData?.portalUrl" class="col">
                    <a :href="managementData!.portalUrl!" target="_blank" rel="noopener" class="btn btn-primary btn-lg mb-2">
                        <Icon v="wrench" />
                        <T>supporter.manage.header</T>
                    </a>
                    <p v-if="managementData?.subscriptionData?.createdAt" class="small text-muted mb-1">
                        <T :params="{ date: $date(managementData!.subscriptionData!.createdAt) }">supporter.manage.createdAt</T>
                    </p>
                    <p v-if="managementData?.subscriptionData?.endsAt" class="small text-danger mb-1">
                        <T :params="{ date: $date(managementData!.subscriptionData!.endsAt) }">supporter.manage.endsAt</T>
                    </p>
                    <p v-else-if="managementData?.subscriptionData?.renewsAt" class="small text-muted mb-1">
                        <T :params="{ date: $date(managementData!.subscriptionData!.renewsAt) }">supporter.manage.renewsAt</T>
                    </p>
                </div>
            </div>
        </Loading>

        <section itemscope itemtype="https://schema.org/FAQPage">
            <Answer
                v-for="question in translator.keys('supporter.faq')"
                :id="question"
                :key="question"
                :ref="question.replace(/-/g, '_')"
                :question="question"
                base="supporter.faq"
            />
        </section>


        <!-- <SupporterGoalsWidget /> -->
    </div>
</template>

<style lang="scss" scoped>
.thank-you-hearts {
    font-size: 3em;
    text-align: center;
}
</style>
